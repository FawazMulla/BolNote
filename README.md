# BolNote demo

A nurse-first OPD history capture demo. Wispr Flow types recognized speech into the focused encounter transcript. A Next.js API route structures source phrases locally. An optional Gemini API route generates a concise history summary when a server-side key is configured; without a key, it falls back to the local rules summary. The nurse reviews the summary and source phrases, confirms fields, and can print/save a PDF or export CSV.

## Run with Docker

```sh
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). No API key or `.env` file is required. To stop it, press `Ctrl+C` and run `docker compose down`.

## Render

This repository includes a Render Blueprint at `render.yaml`. Connect the repository in Render and create the service from the Blueprint. Render builds the Dockerfile and provides `PORT`; the app listens on that port and binds to `0.0.0.0`. To enable Gemini, add `GEMINI_API_KEY` as a secret in the Render service's Environment settings. The public Git repository contains only `.env.example` placeholders; never commit the real key. With no key set, the app still works using its local rules summary. The public demo uses synthetic text only. Do not enter patient information.

## How to demo

1. Click **Start capture**. The transcript area receives focus.
2. Start Wispr Flow Dictation using the shortcut configured on the device. BolNote does not open the microphone or run its own speech recognition.
3. Speak a synthetic nurse-patient conversation. The dictated text appears in the transcript; after a short pause, local rules update the note fields.
4. Click **Summarize conversation**. With a Gemini key configured, first confirm the text is synthetic or approved de-identified demo content; otherwise the API request is not sent. Without a key, the same action uses the local rules summary.
5. Review and edit the summary, click **Mark summary reviewed**, then inspect the field source phrases and click **Review & approve**.
6. Export CSV or use **Print / Save PDF** from the browser print dialog.

Use **Load sample conversation** to show the flow without Wispr Flow. The sample includes Hinglish and Devanagari vocab tests. This is a workflow demonstration, not a clinical tool or EHR integration. The rules are intentionally limited and do not make diagnoses or infer what ambiguous phrases mean.

## Notes

- The demo keeps encounter state in browser memory and does not write it to a database.
- The field extraction route uses local deterministic matching. Gemini is an optional external LLM for the narrative summary only.
- PDF export uses the browser's print dialog; CSV export downloads the reviewed fields and evidence.
- Check the selected Wispr Flow mode, institutional approval, data handling, and transcription accuracy before any real-world use.
