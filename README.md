# BolNote demo

A nurse-first OPD history capture demo. Wispr Flow types recognized speech into the focused encounter transcript. A Next.js API route structures source phrases locally. Gemini generates the concise history summary and requires a server-side API key; if the key is missing or Gemini is unavailable, the app clearly reports the problem and does not substitute a rules summary. The nurse reviews the summary and source phrases, confirms fields, and can print/save a PDF or export CSV.

## Run with Docker

```sh
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). The app starts without an API key, but the **Summarize conversation** action requires `GEMINI_API_KEY`. Copy `.env.example` to `.env` and add a Gemini API key for a complete demo. To stop it, press `Ctrl+C` and run `docker compose down`.

## Render

This repository includes a Render Blueprint at `render.yaml`. Connect the repository in Render and create the service from the Blueprint. Render builds the Dockerfile and provides `PORT`; the app listens on that port and binds to `0.0.0.0`. Add `GEMINI_API_KEY` as a secret in the Render service's Environment settings. The public Git repository contains only `.env.example` placeholders; never commit the real key. Without the key, the service starts but the summary action reports that the AI key is required. The public demo uses synthetic text only. Do not enter patient information.

## How to demo

The built-in sample is the exact natural spoken conversation in [the 3-minute video script](docs/bolnote-3-minute-demo-script.md). It contains question-and-answer turns without nurse/patient labels and includes the full synthetic OPD history used by the video. The [implementation plan](docs/bolnote-demo-implementation-plan.md) and [pitch deck](docs/bolnote-pitch-deck.pdf) are included in `docs/`.

1. Click **Start capture**. The transcript area receives focus.
2. Start Wispr Flow Dictation using the shortcut configured on the device. BolNote does not open the microphone or run its own speech recognition.
3. Speak a synthetic nurse-patient conversation. The dictated text appears in the transcript; after a short pause, local rules update the note fields.
4. Click **Summarize conversation**. A Gemini key is required. Confirm the text is synthetic or approved de-identified demo content before sending it to Gemini. Without a key, the app displays an AI-key-required message and creates no summary.
5. Review and edit the summary, click **Mark summary reviewed**, then inspect the field source phrases and click **Review & approve**.
6. Export CSV or use **Print / Save PDF** from the browser print dialog.

Use **Load video-script conversation** to show the exact sample without Wispr Flow. It loads text; it does not demonstrate speech recognition. This is a workflow demonstration, not a clinical tool or EHR integration. The rules are intentionally limited and do not make diagnoses or infer what ambiguous phrases mean.

## Notes

- The demo keeps encounter state in browser memory and does not write it to a database.
- The field extraction route uses local deterministic matching. Gemini is required for the narrative history summary; the key stays server-side.
- PDF export uses the browser's print dialog; CSV export downloads the reviewed fields and evidence.
- Check the selected Wispr Flow mode, institutional approval, data handling, and transcription accuracy before any real-world use.
