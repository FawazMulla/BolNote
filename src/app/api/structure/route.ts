import type { NoteField, ReviewState, StructuredNote } from "@/lib/types";

export const dynamic = "force-dynamic";

const rx = (source: string) => new RegExp(source, "iu");
const lexicon = {
  fever: "(?:fever|bukhar|bukhaar|बुखार)",
  pain: "(?:pain|ache|dard|दर्द)",
  sugar: "(?:sugar|shugar|शुगर|diabetes|diabetic)",
  bp: "(?:\\bbp\\b|बीपी|blood pressure)",
};

function sentenceFor(text: string, index: number): string {
  const start = Math.max(text.lastIndexOf(".", index - 1), text.lastIndexOf("?", index - 1), text.lastIndexOf("\n", index - 1)) + 1;
  const ends = [".", "?", "\n"].map((mark) => text.indexOf(mark, index)).filter((n) => n >= 0);
  const end = ends.length ? Math.min(...ends) : text.length;
  return text.slice(start, end).trim().slice(0, 260);
}

function field(id: string, label: string, value: string, evidence: string, state: ReviewState): NoteField {
  return { id, label, value, evidence, state };
}

function symptomField(text: string, id: string, label: string, term: string): NoteField {
  const matcher = rx(term);
  const evidence = text.split(/(?<=[.!?।])\s+|\n+/).map((part) => part.trim()).find((part) => matcher.test(part) && !/[?？]\s*$/.test(part));
  if (!evidence) return field(id, label, "Not stated in an answer", "", "not-mentioned");
  const match = matcher.exec(evidence);
  if (!match || match.index === undefined) return field(id, label, "Unclear", evidence.slice(0, 260), "unclear");
  const before = evidence.slice(Math.max(0, match.index - 30), match.index);
  const after = evidence.slice(match.index + match[0].length, match.index + match[0].length + 30);
  const negation = rx("(?:\\bno\\b|\\bnot\\b|\\bdenies?\\b|\\bwithout\\b|\\bnahi\\b|\\bnahin\\b|नहीं)\\W{0,18}$").test(before)
    || rx("^\\W{0,18}(?:\\bno\\b|\\bnot\\b|\\bdenies?\\b|\\bwithout\\b|\\bnahi\\b|\\bnahin\\b|नहीं)").test(after);
  const value = negation ? `${label} denied in source` : `${label} mentioned in source`;
  return field(id, label, value, evidence.slice(0, 260), negation ? "denied" : "needs-review");
}

function mentionField(text: string, id: string, label: string, term: string): NoteField {
  const evidence = text.split(/(?<=[.!?।])\s+|\n+/).map((part) => part.trim()).find((part) => rx(term).test(part) && !/[?？]\s*$/.test(part));
  if (!evidence) return field(id, label, "Not stated in an answer", "", "not-mentioned");
  return field(id, label, `${label} mentioned — confirm meaning`, evidence.slice(0, 260), "needs-review");
}

function phraseField(text: string, id: string, label: string, pattern: string, absent: string): NoteField {
  const evidence = text.split(/(?<=[.!?।])\s+|\n+/).map((part) => part.trim()).find((part) => rx(pattern).test(part) && !/[?？]\s*$/.test(part));
  if (!evidence) return field(id, label, absent, "", "not-mentioned");
  return field(id, label, evidence.slice(0, 260), evidence.slice(0, 260), "needs-review");
}

function phraseCollection(text: string, id: string, label: string, pattern: string): NoteField {
  const evidence = text.split(/(?<=[.!?।])\s+|\n+/).map((part) => part.trim()).filter((part) => rx(pattern).test(part) && !/[?？]\s*$/.test(part));
  if (!evidence.length) return field(id, label, "Not stated", "", "not-mentioned");
  const source = [...new Set(evidence)].join(" ").slice(0, 520);
  return field(id, label, "Details mentioned — verify positives and negatives", source, "needs-review");
}

function notStatedField(id: string, label: string): NoteField {
  return field(id, label, "Not stated in the conversation", "", "not-mentioned");
}

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { text?: unknown };
    const text = typeof payload.text === "string" ? payload.text.slice(0, 24_000).trim() : "";
    if (!text) return Response.json({ error: "Add dictated or sample text first." }, { status: 400 });

    const fields: NoteField[] = [
      phraseField(text, "age", "Age / demographics", "(?:\\b(?:age|aged|umar|उम्र)\\s*(?:is|:)?\\s*\\d{1,3}|\\b\\d{1,3}\\s*(?:years? old|yrs? old|saal ka|saal ki))", "Not stated"),
      phraseField(text, "presenting", "Presenting concern", "(?:fever|bukhar|bukhaar|बुखार|pain|ache|dard|दर्द|takleef|problem)", "Not stated"),
      symptomField(text, "fever", "Fever", lexicon.fever),
      symptomField(text, "pain", "Pain", lexicon.pain),
      phraseField(text, "timeline", "Onset / timeline", "(?:\\b(?:since|for)\\s+.{1,35}|\\b\\d+\\s+(?:days?|weeks?|months?|din|haft(?:e|ay))\\s+(?:ago|se)|\\b(?:ek|do|teen|char|paanch)\\s+(?:din|haft(?:e|ay))\\s+se)", "Not stated"),
      phraseCollection(text, "associated", "Associated symptoms", "(?:vomit|ulti|nausea|khansi|cough|saans|breath|thand|chills)"),
      mentionField(text, "sugar", "Sugar / glucose", lexicon.sugar),
      mentionField(text, "bp", "Blood pressure", lexicon.bp),
      phraseField(text, "medications", "Medicines", "(?:\\b(?:medicine|medicines|medication|tablet|taking|takes|dawai|paracetamol|aspirin|ibuprofen)\\b|दवा|दवाइ)", "Not mentioned"),
      phraseField(text, "allergies", "Allergies", "(?:\\b(?:allergy|allergic|allergies)\\b|एलर्जी)", "Not mentioned"),
      phraseField(text, "vitals", "Vitals", "(?:(?:vitals?|temperature|pulse|heart rate|BP|blood pressure|SpO2|oxygen saturation)\\s*(?:is|at|=|:)?\\s*\\d{2,3}(?:/\\d{2,3})?(?:\\s*(?:°?c|bpm|%))?|vitals?[^.!?]{0,40}(?:not recorded|not measured|not taken|नहीं लिया|record nahi))", "Not stated"),
      phraseField(text, "examination", "Examination", "(?:physical examination|on examination|exam shows|examination shows|abdominal exam|lungs clear|परीक्षण)", "Not stated"),
    ];
    const languageSignals: string[] = [];
    if (rx("(?:bukhar|bukhaar|dard|nahi|nahin|sugar|shugar)").test(text)) languageSignals.push("Romanized Hindi / Hinglish terms detected");
    if (rx("[\\u0900-\\u097F]").test(text)) languageSignals.push("Devanagari text detected");
    if (!languageSignals.length) languageSignals.push("English or other text — verify source wording");

    const note: StructuredNote = { fields, capturedAt: new Date().toISOString(), languageSignals, wordCount: text.split(/\s+/).filter(Boolean).length };
    return Response.json(note, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The text could not be structured. Keep it visible and review manually." }, { status: 400 });
  }
}
