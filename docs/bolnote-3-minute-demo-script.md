# BolNote 3-minute demo video script

## Purpose

This is a timed demo script, not a clinical claim. The **conversation block below is the exact text used by the app's “Load video-script conversation” button**. It contains no “nurse says” or “patient says” labels. Read the question-and-answer turns naturally in one Wispr Flow Dictation session; use a small pause or change in intonation between turns. The transcript itself has no speaker tags, so Gemini must use the conversational sequence carefully and preserve uncertainty. Wispr may punctuate or recognize Hinglish differently; review its received text before generating the summary.

Use only this synthetic case. The opening and closing narration happen outside the capture session so they do not get mixed into the patient history.

## Exact conversation to say in the app

```text

hi lagti hai. Ulti nahi, khansi nahi, aur saans lene mein dikkat nahi.
Pehle se koi health problem? Sugar ya BP?
Doctor ne pehle kaha tha ki sugar badhi hui hai, lekin diabetes ka diagnosis mujhe nahi pata. BP ki purani reading yaad nahi.
Aaj ya kal koi dawa li? Koi medicine allergy?
Kal raat paracetamol ki ek tablet li thi. Penicillin se allergy hai, lekin exact reaction yaad nahi.
Bukhar teen din se, kal raat se sar aur badan dard, kabhi thand; ulti, khansi, saans lene ki dikkat nahi. Sugar badhne ka purana zikr hai, diagnosis clear nahi; BP record yaad nahi. Kal raat paracetamol li aur penicillin allergy reported. Kya ye sab sahi hai?
Haan, ye sab sahi hai. Vitals aur physical examination abhi record nahi hue.
```

The script deliberately says that the diabetes diagnosis is unclear, the BP reading is unknown, and vital signs/examination have not been recorded. The demo should show those as mentions or missing details, not infer a diagnosis or invent findings.

## 180-second recording rundown

| Time | What to show | Spoken script / action |
| --- | --- | --- |
| 0:00–0:16 | Show the encounter canvas and synthetic-data notice. | “OPD staff take a patient history through conversation, then still have to turn it into a written note. BolNote is a focused note-drafting demo: it receives Wispr Flow text, organizes the history, and leaves review with the nurse. This example is synthetic.” |
| 0:16–0:23 | Click **Start capture** and activate Wispr Flow Dictation. | Say: “I’m starting one dictation session for the complete conversation.” |
| 0:23–1:27 | Keep the transcript visible; read the exact conversation above at a steady pace. | Read the complete block once. Use natural pauses between questions and answers; the transcript has no role labels. Do not add personal or real patient details. |
| 1:27–1:39 | Stop/submit Wispr dictation; show the received text. | “Wispr Flow supplies the text. BolNote does not record audio. The draft is based on the text that actually arrives here.” |
| 1:39–2:03 | Click **Summarize conversation** and show the history summary. | “Gemini groups the presenting concern and timeline, associated symptoms and denials, past-history mentions, medicines, allergies, and missing observations. The nurse checks the result because this transcript has no speaker labels. A Gemini API key is required for this summary.” |
| 2:03–2:33 | Point to source phrases; edit or confirm representative fields. | “The source phrase stays beside each field. ‘Sugar’ and ‘BP’ remain mentions; the app does not turn them into diagnoses. It leaves missing vitals and examination unfilled. I check the negatives and the allergy against the source.” |
| 2:33–2:48 | Mark the summary reviewed, then click **Review & approve**. | “The nurse reviews and approves the draft. BolNote does not sign for a clinician or write into a hospital record.” |
| 2:48–2:57 | Click **Print / Save PDF** or **Export CSV**. | “The approved demo note can be exported for review. A file export is not an EHR integration.” |
| 2:57–3:00 | Return to the encounter screen. | “BolNote: one conversation, one reviewable OPD history draft.” |

## Expected demo output

- **Presenting concern:** fever reported; headache and body ache reported.
- **Timeline:** fever for three days; pain since the previous night.
- **Associated symptoms:** occasional chills; vomiting, cough, and breathing difficulty denied in the spoken script.
- **Past-history context:** previous high-sugar mention; diabetes diagnosis unclear; prior BP reading unknown.
- **Medicines:** paracetamol reportedly taken the previous night.
- **Allergies:** penicillin allergy reported; exact reaction unclear.
- **Age, vitals, and examination:** not stated or not recorded; remain visibly missing.

The local rules-based field extractor is deliberately narrow. The Gemini summary is a draft, not a verified clinical record. If the Gemini key is missing or Gemini is unavailable, the app shows an error instead of generating a fallback summary. Review and correct the output before approval.

## Capture notes

- Start the Wispr Flow session after the opening narration, and stop it before the explanatory narration. This keeps presenter commentary out of the patient history.
- The exact text is available from **Load video-script conversation** if you need to demonstrate the completed sample quickly. That button loads text; it does not demonstrate speech recognition.
- Wispr may insert text only when the dictation is submitted, depending on its mode and device. The video must show the behavior that actually occurs; do not claim live partial streaming unless it is verified on the recording device.
- Set `GEMINI_API_KEY` in Render's private Environment settings before recording the summarization segment. Never place a real key in the public GitHub repository. Without this key, the app explicitly reports that an AI key is required and does not generate a summary.
