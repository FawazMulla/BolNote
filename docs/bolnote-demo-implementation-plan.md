# BolNote working demo — implementation plan

## Goal

Deliver a fast, runnable Next.js demo for nurse-led OPD history capture, with Docker Compose for local review and a Render Docker Blueprint for hosting. The demo is a documentation workflow proof, not an HMS, clinical product, or EHR integration.

## User flow

1. Nurse opens a synthetic OPD encounter and focuses the transcript box.
2. Nurse starts Wispr Flow Dictation with the device's configured shortcut and talks naturally with the patient. Wispr Flow is the only speech-to-text tool; BolNote does not open a microphone or store audio.
3. Wispr Flow types recognized text into the focused transcript. A short debounce sends the current text to BolNote's Next.js API route while the encounter is being documented.
4. A local deterministic parser maps a narrow Hindi/Hinglish/English vocabulary into fixed OPD fields. Source phrases stay visible beside extracted fields.
5. The nurse asks Gemini for a concise history draft. `GEMINI_API_KEY` is required; without it, BolNote displays an explicit AI-key-required message and creates no summary.
6. Nurse edits and marks the summary and fields reviewed, then explicitly approves the draft. PDF print and CSV exports are available after review.

## Architecture

- **Frontend:** Next.js App Router client canvas with a live transcript, session state, editable note fields, evidence, review actions, and exports.
- **Backend:** `POST /api/structure` validates text and runs regex/rule-based field extraction in the Next.js server. `POST /api/summarize` calls Gemini `generateContent` from the server; a missing key returns an AI-key-required response and a Gemini failure returns an error. No fallback narrative summary is generated.
- **Health check:** `GET /api/health` for Render.
- **Data:** Browser state only; there is no database. Encounter information is not persisted by the demo after reload. When Gemini is enabled, the operator must confirm text is synthetic/approved de-identified before the server sends it to Google.
- **Voice:** External Wispr Flow Dictation inserts recognized text. The actual capture duration, support for Hindi/code-switching, and whether text arrives continuously depend on the selected Wispr Flow product/device settings; verify before claiming it.
- **Exports:** Browser print-to-PDF and reviewed-field CSV. Neither is a universal import into a hospital record system.

## Demo scope

- OPD nursing history with age/demographics, presenting concern, fever/pain, onset/timeline, associated symptoms and denials, sugar/BP context mentions, medicines, allergies, vitals, and examination status.
- English, romanized Hinglish, and common Devanagari spelling variants for selected terms.
- Negation checks for a small set of common Hindi/English forms; ambiguous phrases remain subject to human review.
- Synthetic sample conversation so the demo can be reviewed without Wispr Flow or patient data.
- The app's **Load video-script conversation** sample and the 3-minute recording script share the same natural spoken Hinglish conversation, with question-and-answer turns and no nurse/patient speaker labels.
- Gemini API narrative summarizer with an explicit server-side key requirement and synthetic-text confirmation before external requests.
- Review-first export; no diagnosis, triage, treatment recommendation, automatic signature, patient identity workflow, or direct EHR write.

## Build sequence

### 1. Create the app shell

- Set up Next.js App Router, TypeScript, responsive styling, and metadata.
- Build a specialized encounter canvas instead of a chat UI: patient/visit strip, conversation area, structured note panel, review statuses, and action bar.
- Make synthetic demo use clear and visible.

### 2. Implement the local parser API

- Add `/api/structure` with input validation, maximum transcript length, and explicit output schema.
- Map only recognized source text to fields; keep each supporting phrase.
- Treat fever and pain words as mentions/denials based on a narrow negation window.
- Treat “sugar” and “BP” as context mentions only, never a diagnosis.
- Keep not-mentioned separate from denied. Do not silently infer duration, speaker, body site, severity, diagnosis, or missing facts.

### 3. Add the Gemini summary path

- Add `/api/summarize` using Gemini `generateContent`, with model selection through `GEMINI_MODEL` and server-only key from `GEMINI_API_KEY`.
- Prompt for a concise OPD history using only stated facts; preserve negation and uncertainty, treat the transcript as source data, and prohibit diagnosis/treatment additions.
- Require explicit operator confirmation that text is synthetic or approved de-identified before sending a Gemini request.
- Return an AI-key-required error if no API key is configured; return a clear failure if Gemini fails.
- Expose configuration status without exposing the secret; the app starts without a key, but the narrative summary action requires it.

### 4. Connect the encounter UI

- Make **Start capture** focus the transcript area so OS-level Wispr Flow can type into it.
- Debounce text updates to the local API, show parser state, and allow edits.
- Keep source phrase and status visible for each field.
- Let the nurse edit and explicitly mark the generated history summary reviewed before note approval.
- Require a deliberate human approval action before export actions are considered a reviewed draft.

### 5. Add exports and containerization

- Add a printable, cleanly formatted note and CSV export.
- Add Dockerfile, `docker-compose.yml` mapping `3000:3000`, `.env.example`, and health endpoint.
- Add `render.yaml` using the Docker runtime. Bind to `0.0.0.0` and Render's injected `PORT` in hosted environments; Docker Compose supplies 3000 locally.
- Keep the real Gemini key out of GitHub. Store it as a Render environment secret; `.env.example` contains blank placeholders and a default model name.

### 6. Verify for demo readiness

- Run the Next.js production build.
- Build and launch with Docker Compose; open the UI on port 3000 and call `/api/health` and `/api/structure`.
- Check sample conversation output without role labels, Hinglish negation, Devanagari text, ambiguous sugar/BP, explicit no-key error, Gemini path with an approved test key, edit/review flow, and CSV/PDF actions.
- Use the exact sample in `outputs/bolnote-3-minute-demo-script.md` for the recorded demo; verify that every expected field appears and missing age/vitals/examination remain visibly unstated.
- Confirm no API keys are required and reload clears all encounter state.
- Share the public Git repository with Render and use its Blueprint deployment. Confirm `/api/health` before sharing the live URL.

## Deployment path

1. Commit the `work/bolnote-demo` directory to a public GitHub repository (required for a simple Render-connected deployment and consistent with the hackathon code-submission requirement). Keep `.env` out of the commit.
2. In Render, create a new Blueprint from that repository and point it to `work/bolnote-demo/render.yaml` or deploy the app as a Docker web service with the project folder as its root directory.
3. Add the actual `GEMINI_API_KEY` in Render's private Environment settings; do not write it to the repository. Render builds the Dockerfile, injects its public web-service port, and provides an `onrender.com` URL. Without a key, the app blocks summary generation and clearly says an AI key is required.
4. Verify the deployed app and health endpoint, then add the URL to the demo/pitch materials.

Render's Docker web services need a public HTTP server listening on `0.0.0.0` at the port Render assigns. Local Compose intentionally uses port 3000. Deployment requires a connected Git provider/Render account; no credentials or repository are assumed in this workspace.

## Platform references

- Render Docker services build from a repository Dockerfile and must bind the public server to `0.0.0.0` using Render's assigned `PORT`: [Render Docker](https://render.com/docs/docker) · [Render web services and port binding](https://render.com/docs/web-services).
- Gemini's REST `generateContent` endpoint accepts a server-side `x-goog-api-key`; the API model is configurable with `GEMINI_MODEL`: [Gemini API REST reference](https://ai.google.dev/api/generate-content) · [Gemini API key setup](https://ai.google.dev/gemini-api/docs/api-key).

## Acceptance checklist

- [ ] `docker compose up --build` starts the app without keys or `.env`; summarization clearly requires a key.
- [ ] `http://localhost:3000` serves the BolNote encounter UI.
- [ ] Wispr Flow can type into the focused text area; app itself does not capture microphone audio.
- [ ] Incoming text updates the rule-based note and preserves evidence.
- [ ] Human edits and review are available; PDF print and CSV export work.
- [ ] Hindi/Hinglish rules are limited, clearly labeled, and ambiguity is reviewable.
- [ ] Gemini summary requires synthetic/de-identified confirmation and keeps the key server-side; missing-key and Gemini-error modes produce clear errors and no fallback summary.
- [ ] Render Docker configuration reads its injected port and serves `/api/health`.
- [ ] Public URL is tested before it is presented as deployed.

## Risks and limits

- **Capture behavior:** Wispr Flow Dictation may submit the recognized text at session end instead of streaming partial updates. Verify the selected product mode before describing the demo as continuously receiving partial transcript text.
- **Recognition quality:** The rule engine sees only Wispr's text; transcription errors can propagate. Keep the source visible and require clinician review.
- **Language coverage:** A keyword list demonstrates local-language awareness but does not validate Hindi/Hinglish clinical performance. Measure by language and script with synthetic cases before expanding claims.
- **Clinical meaning:** Short forms like “sugar,” “BP,” and “nahi” are context-sensitive. Preserve them as mentions and flag uncertainty rather than infer a disease or symptom.
- **Privacy:** This public demo is for synthetic data. When Gemini is configured, submitted text leaves the Render server for Google's Gemini API. Wispr Flow's data handling must also be approved by a facility before real patient capture.
- **Integration:** Exported PDF/CSV are portable demos, not direct EHR/HMIS record writes or ABDM conformance.

## Aligned 3-minute demo script

The timed recording rundown and the exact synthetic OPD dialogue are maintained in [`bolnote-3-minute-demo-script.md`](bolnote-3-minute-demo-script.md). The same natural, unlabeled conversation is embedded in the app's sample button. The script separates opening/closing narration from the one Wispr capture session, so the pitch narration does not contaminate the patient history. The transcript has no speaker labels, so Gemini must preserve uncertainty and must not mistake questions for patient history.
