"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { NoteField, StructuredNote } from "@/lib/types";

const exampleText = `Namaste. Main OPD nurse hoon. Aaj aapko kis baat ki takleef hai?\nMujhe teen din se bukhar hai. Kal raat se halka sar dard aur badan dard bhi hai.\nBukhar ke saath thand, ulti, khansi, ya saans lene mein dikkat?\nRaat ko bukhar zyada lagta hai. Thand kabhi kabhi lagti hai. Ulti nahi, khansi nahi, aur saans lene mein dikkat nahi.\nPehle se koi health problem? Sugar ya BP?\nDoctor ne pehle kaha tha ki sugar badhi hui hai, lekin diabetes ka diagnosis mujhe nahi pata. BP ki purani reading yaad nahi.\nAaj ya kal koi dawa li? Koi medicine allergy?\nKal raat paracetamol ki ek tablet li thi. Penicillin se allergy hai, lekin exact reaction yaad nahi.\nBukhar teen din se, kal raat se sar aur badan dard, kabhi thand; ulti, khansi, saans lene ki dikkat nahi. Sugar badhne ka purana zikr hai, diagnosis clear nahi; BP record yaad nahi. Kal raat paracetamol li aur penicillin allergy reported. Kya ye sab sahi hai?\nHaan, ye sab sahi hai. Vitals aur physical examination abhi record nahi hue.`;

const statusCopy: Record<string, string> = {
  "needs-review": "Review",
  confirmed: "Confirmed",
  unclear: "Unclear",
  "not-mentioned": "Not stated",
  denied: "Denied",
};

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (name === "mic") return <svg {...common}><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v4m-4 0h8"/></svg>;
  if (name === "file") return <svg {...common}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M13 2v7h7M8 14h8M8 18h8"/></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6"/></svg>;
  if (name === "download") return <svg {...common}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>;
  if (name === "spark") return <svg {...common}><path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16z"/></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>;
}

function blankNote(): StructuredNote {
  return { capturedAt: new Date().toISOString(), wordCount: 0, languageSignals: [], fields: [
    { id: "age", label: "Age / demographics", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "presenting", label: "Presenting concern", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "fever", label: "Fever", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "pain", label: "Pain", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "timeline", label: "Onset / timeline", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "associated", label: "Associated symptoms", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "sugar", label: "Sugar / glucose", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "bp", label: "Blood pressure", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "medications", label: "Medicines", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "allergies", label: "Allergies", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "vitals", label: "Vitals", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
    { id: "examination", label: "Examination", value: "Waiting for speech", evidence: "", state: "not-mentioned" },
  ] };
}

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [note, setNote] = useState<StructuredNote>(blankNote);
  const [capture, setCapture] = useState(false);
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Ready for a synthetic demo");
  const [elapsed, setElapsed] = useState(0);
  const [lastUpdated, setLastUpdated] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryMode, setSummaryMode] = useState("");
  const [summaryMessage, setSummaryMessage] = useState("");
  const [summaryBusy, setSummaryBusy] = useState(false);
  const [summaryReviewed, setSummaryReviewed] = useState(false);
  const [llmConfigured, setLlmConfigured] = useState(false);
  const [syntheticConfirmed, setSyntheticConfirmed] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const updateRef = useRef(0);

  const structureText = useCallback(async (value: string) => {
    if (!value.trim()) { setNote(blankNote()); setBusy(false); return; }
    const current = ++updateRef.current;
    setBusy(true);
    try {
      const response = await fetch("/api/structure", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not structure text");
      if (current === updateRef.current) { setNote(data as StructuredNote); setMessage("Draft updated from received text"); setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })); }
    } catch (error) {
      if (current === updateRef.current) setMessage(error instanceof Error ? error.message : "Parser unavailable; keep source and review manually.");
    } finally { if (current === updateRef.current) setBusy(false); }
  }, []);

  useEffect(() => {
    void fetch("/api/health").then((response) => response.json()).then((data) => setLlmConfigured(Boolean(data.llmConfigured))).catch(() => setLlmConfigured(false));
  }, []);

  useEffect(() => {
    if (!transcript.trim()) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void structureText(transcript), 320);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [transcript, structureText]);

  useEffect(() => {
    if (!capture) return;
    const interval = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(interval);
  }, [capture]);

  const completedCount = useMemo(() => note.fields.filter((field) => field.state === "confirmed").length, [note.fields]);
  const clock = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  function startCapture() {
    if (approved) setApproved(false);
    setCapture(true);
    setMessage("Capture session open — start Wispr Flow Dictation");
    window.setTimeout(() => textRef.current?.focus(), 50);
  }

  function finishCapture() {
    setCapture(false);
    setMessage("Capture paused — review the draft with the patient");
  }

  function loadExample() {
    setApproved(false);
    setCapture(false);
    setElapsed(0);
    setTranscript(exampleText);
    setSummary(""); setSummaryMode(""); setSummaryReviewed(false); setSyntheticConfirmed(false);
    setMessage("Exact video-script conversation loaded");
  }

  function updateField(id: string, patch: Partial<NoteField>) {
    setApproved(false);
    setNote((current) => ({ ...current, fields: current.fields.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  }

  async function generateSummary() {
    if (!transcript.trim()) { setMessage("Add conversation text before summarizing"); return; }
    if (!llmConfigured) { setSummaryMessage("Gemini API key required. Configure GEMINI_API_KEY on the server or in Render to generate the history."); return; }
    if (!syntheticConfirmed) { setSummaryMessage("Confirm the transcript is synthetic or approved de-identified demo text before sending it to Gemini."); return; }
    setSummaryBusy(true); setSummaryMessage(""); setSummaryReviewed(false); setApproved(false);
    try {
      const response = await fetch("/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: transcript, syntheticConfirmed }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not summarize the conversation");
      setSummary(data.summary); setSummaryMode(data.mode); setSummaryMessage(data.message || "");
    } catch (error) { setSummaryMessage(error instanceof Error ? error.message : "Summary unavailable; review source text manually."); }
    finally { setSummaryBusy(false); }
  }

  function exportCsv() {
    if (!approved) { setMessage("Review and approve the note before exporting"); return; }
    const rows = [["Field", "Reviewed value", "Review status", "Source phrase"], ...note.fields.map((item) => [item.label, item.value, statusCopy[item.state], item.evidence]), ["History summary", summary, summaryReviewed ? "Reviewed" : "Not reviewed", summaryMode]];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "bolnote-reviewed-draft.csv"; anchor.click(); URL.revokeObjectURL(url);
  }

  function printNote() { if (!approved) { setMessage("Review and approve the note before exporting"); return; } window.print(); }

  return <main className="app-shell">
    <header className="topbar no-print">
      <div className="brand"><div className="brand-mark">b<span>•</span></div><div><strong>BolNote</strong><small>OPD documentation canvas</small></div></div>
      <div className="top-meta"><span className="environment-pill"><i/> Synthetic demo</span><span className="user-chip"><span className="avatar">N</span> Nurse workspace <b>⌄</b></span></div>
    </header>

    <section className="page-heading no-print">
      <div><div className="eyebrow">ENCOUNTER WORKSPACE <span>•</span> OUTPATIENT DEPARTMENT</div><h1>Conversation to clinical history</h1><p>Wispr Flow supplies the conversation; the app drafts an OPD history. The sample button loads the exact video script.</p></div>
      <button className="quiet-button" onClick={loadExample}><Icon name="spark" size={16}/> Load video-script conversation</button>
    </section>

    <section className="privacy-banner no-print"><Icon name="info" size={17}/><span><strong>Demo mode.</strong> Use synthetic content only. Do not enter identifiable patient information.</span><span className="privacy-right">No audio is recorded by BolNote</span></section>

    <section className="encounter-strip no-print">
      <div className="patient-tile"><div className="patient-avatar">DP</div><div><small>DEMO PATIENT <span className="tag">SYNTHETIC</span></small><strong>OPD-1042 <span>·</span> Unidentified patient</strong></div></div>
      <div className="encounter-detail"><small>VISIT TYPE</small><strong>OPD · History taking</strong></div>
      <div className="encounter-detail"><small>NOTE TEMPLATE</small><strong>OPD nursing history <span className="chevron">⌄</span></strong></div>
      <div className="encounter-detail encounter-date"><small>SESSION</small><strong>{capture ? <><i className="live-dot"/> {clock} · Capturing</> : approved ? "Reviewed · Approved" : "Not yet approved"}</strong></div>
    </section>

    <section className="workspace-grid">
      <article className="panel transcript-panel">
        <div className="panel-head"><div className="panel-title"><div className="panel-icon transcript-icon"><Icon name="mic" size={17}/></div><div><h2>Conversation capture</h2><p>Wispr Flow Dictation → received text</p></div></div><span className={`connection ${capture ? "connection-live" : ""}`}><i/> {capture ? "Session open" : "Flow ready"}</span></div>
        <div className={`capture-banner ${capture ? "capturing" : ""}`}><div className="capture-symbol"><Icon name="mic" size={18}/></div><div className="capture-message"><strong>{capture ? "Listening through Wispr Flow" : "Ready when you are"}</strong><span>{capture ? "Speak naturally; Wispr Flow types into the focused transcript area." : "Start one hands-free session for the patient conversation."}</span></div><span className="flow-brand">W<span>✳</span> FLOW</span></div>
        <label className="transcript-label" htmlFor="conversation">RECEIVED WORDS <span>{note.wordCount} words</span></label>
        <textarea ref={textRef} id="conversation" value={transcript} onChange={(event) => { setTranscript(event.target.value); setApproved(false); setSummary(""); setSummaryMode(""); setSummaryReviewed(false); setSummaryMessage(""); }} placeholder="Start capture, then use your configured Wispr Flow shortcut. Recognized words will appear here…" spellCheck="false" />
        <div className="transcript-foot"><span><i className={busy ? "status-dot working" : "status-dot"}/>{message}</span><span>{lastUpdated ? `Updated ${lastUpdated}` : "Text stays in this browser session"}</span></div>
        <div className="capture-controls"><button className={`primary-button ${capture ? "recording-button" : ""}`} onClick={capture ? finishCapture : startCapture}><Icon name={capture ? "check" : "mic"} size={16}/>{capture ? "Pause capture" : "Start capture"}</button><button className="secondary-button" onClick={() => { setTranscript(""); setNote(blankNote()); setApproved(false); setCapture(false); setElapsed(0); setSummary(""); setSummaryMode(""); setSummaryReviewed(false); setSyntheticConfirmed(false); setMessage("Encounter cleared"); }}>Clear encounter</button><span className="capture-hint">Flow types into the selected text area</span></div>
        <div className="flow-notice"><span className="notice-mark">i</span><p><strong>Voice input runs in Wispr Flow on this device.</strong> BolNote does not access your microphone or save audio. Dictation timing and language accuracy depend on Wispr Flow and device settings.</p></div>
      </article>

      <article className="panel note-panel">
        <div className="panel-head note-panel-head"><div className="panel-title"><div className="panel-icon note-icon"><Icon name="file" size={17}/></div><div><h2>OPD history draft</h2><p>Local rules · source-linked · nurse review required</p></div></div><span className={`review-badge ${approved ? "approved" : ""}`}><i/>{approved ? "Approved by nurse" : "Needs review"}</span></div>
        <div className="note-progress"><div><span>{approved ? "Review complete" : "Review the extracted fields"}</span><b>{completedCount}/{note.fields.length} confirmed</b></div><div className="progress-track"><i style={{ width: `${approved ? 100 : completedCount / note.fields.length * 100}%` }}/></div></div>
        <div className="draft-notice"><Icon name="spark" size={15}/><span>Generate a history draft, then check each source phrase before approval.</span></div>
        <section className="summary-card">
          <div className="summary-top"><div><span className="summary-kicker">HISTORY SUMMARY</span><strong>{summaryMode === "gemini" ? "Gemini-generated draft" : "Summary not generated"}</strong></div><span className={`summary-mode ${summaryMode === "gemini" ? "summary-gemini" : ""}`}>{summaryMode === "gemini" ? "GEMINI API" : llmConfigured ? "GEMINI READY" : "AI KEY REQUIRED"}</span></div>
          {llmConfigured && <label className="synthetic-confirm"><input type="checkbox" checked={syntheticConfirmed} onChange={(event) => setSyntheticConfirmed(event.target.checked)}/> I confirm this is synthetic or approved de-identified demo text. It will be sent to Gemini.</label>}
          {summary ? <textarea className="summary-text" value={summary} onChange={(event) => { setSummary(event.target.value); setSummaryReviewed(false); setApproved(false); }} aria-label="Editable history summary"/> : <p className="summary-placeholder">After the conversation, Gemini turns the received text into a concise history draft. {llmConfigured ? "Confirm the synthetic demo text before sending it." : "A Gemini API key is required. Select Summarize conversation to see setup details."}</p>}
          <div className="summary-actions"><button className="summary-generate" onClick={() => void generateSummary()} disabled={!transcript.trim() || summaryBusy || (llmConfigured && !syntheticConfirmed)}><Icon name="spark" size={13}/>{summaryBusy ? "Summarizing…" : summary ? "Regenerate summary" : "Summarize conversation"}</button>{summary && <button className={`summary-confirm ${summaryReviewed ? "checked" : ""}`} onClick={() => { setSummaryReviewed(true); setApproved(false); }}><Icon name="check" size={12}/>{summaryReviewed ? "Summary reviewed" : "Mark summary reviewed"}</button>}</div>
          {summaryMessage && <p className="summary-message">{summaryMessage}</p>}
        </section>
        <div className="field-list">
          {note.fields.map((item) => <div className={`note-field ${item.state === "denied" ? "denied-field" : ""}`} key={item.id}>
            <div className="field-top"><label htmlFor={`field-${item.id}`}>{item.label}</label><span className={`field-status status-${item.state}`}>{item.state === "confirmed" && <Icon name="check" size={12}/>} {statusCopy[item.state]}</span></div>
            <input id={`field-${item.id}`} value={item.value} onChange={(event) => updateField(item.id, { value: event.target.value, state: "needs-review" })} aria-label={`${item.label} note value`} />
            {item.evidence ? <div className="evidence"><span>↳</span><div><small>SOURCE PHRASE</small><p>“{item.evidence}”</p></div></div> : <div className="empty-evidence">No source phrase found · confirm whether this is missing or not asked</div>}
            {item.state !== "not-mentioned" && item.state !== "denied" && item.state !== "unclear" && <button className="confirm-field" onClick={() => updateField(item.id, { state: "confirmed" })}><Icon name="check" size={12}/> Confirm field</button>}
          </div>)}
        </div>
        <div className="language-strip"><span>LANGUAGE SIGNAL</span><strong>{note.languageSignals.length ? note.languageSignals.join(" · ") : "Awaiting text"}</strong><small>Not a language or transcription quality score</small></div>
        <div className="approval-box"><div className="approval-copy"><span className={`approval-icon ${approved ? "done" : ""}`}><Icon name={approved ? "check" : "file"} size={17}/></span><div><strong>{approved ? "Nurse review recorded" : "Human approval required"}</strong><span>{approved ? "This demo marks the draft reviewed in this session." : "Review the generated summary and fields first."}</span></div></div><button className={`approve-button ${approved ? "is-approved" : ""}`} onClick={() => { setApproved(true); setCapture(false); setNote((current) => ({ ...current, fields: current.fields.map((item) => item.state === "needs-review" ? { ...item, state: "confirmed" } : item) })); }} disabled={!transcript.trim() || !summary || !summaryReviewed}><Icon name="check" size={15}/>{approved ? "Approved" : "Review & approve"}</button></div>
      </article>
    </section>

    <footer className="bottom-bar no-print"><div className="footer-left"><span className="secure-dot"/>Local demo session <span className="footer-divider">·</span> No EHR connection</div><div className="footer-actions"><button className="footer-button" onClick={exportCsv} disabled={!transcript.trim() || !approved}><Icon name="download" size={15}/> Export CSV</button><button className="footer-button print-button" onClick={printNote} disabled={!transcript.trim() || !approved}><Icon name="file" size={15}/> Print / Save PDF</button><span className="footer-separator"/><button className="finalize-button" onClick={() => setMessage("Reviewed draft ready for export; no hospital record was updated.")} disabled={!approved}><Icon name="check" size={15}/> Finalize note</button></div></footer>

    <div className="print-only print-document"><h1>BolNote · OPD nursing history</h1><p>Demo draft · OPD-1042 · {approved ? "Nurse reviewed" : "Not yet approved"}</p>{summary && <><hr/><h2>History summary <small>({summaryMode === "gemini" ? "Gemini draft" : "Local rules draft"}; {summaryReviewed ? "reviewed" : "not reviewed"})</small></h2><pre>{summary}</pre></>}<hr/>{note.fields.map((item) => <section key={item.id}><h3>{item.label} <small>({statusCopy[item.state]})</small></h3><p>{item.value}</p>{item.evidence && <blockquote>Source: “{item.evidence}”</blockquote>}</section>)}<hr/><h3>Received conversation</h3><pre>{transcript}</pre><small>Generated in BolNote demo. Confirm independently before use in care.</small></div>
    <footer className="page-disclaimer no-print">BolNote is a workflow demo. It does not diagnose, triage, or write to a hospital record.</footer>
  </main>;
}
