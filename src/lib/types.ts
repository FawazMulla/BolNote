export type ReviewState = "needs-review" | "confirmed" | "unclear" | "not-mentioned" | "denied";

export type NoteField = {
  id: string;
  label: string;
  value: string;
  evidence: string;
  state: ReviewState;
};

export type StructuredNote = {
  fields: NoteField[];
  capturedAt: string;
  languageSignals: string[];
  wordCount: number;
};
