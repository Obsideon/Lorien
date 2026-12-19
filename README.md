# Lorien Study Workspace

## Run the app

1. Open a terminal in this folder.
2. Run `npm.cmd install`.
3. Copy `.env.example` to `.env`.
4. Run `npm start`.
5. Open `http://127.0.0.1:4173`.

## Connect a cloned ElevenLabs voice

1. In ElevenLabs, clone a voice using the **Instant Voice Cloning** feature only with the recorded person's informed consent.
2. Copy the cloned voice's **Voice ID**.
3. Create an ElevenLabs API key.
4. Open `.env` and replace:
   - `ELEVENLABS_API_KEY=...`
   - `ELEVENLABS_VOICE_ID=...`
5. Restart Lorien with `npm start`.
6. Open **Audio**, select **My cloned voice**, then press Play.

Keep `.env` private. It is excluded by `.gitignore` and API keys are never sent to the browser.

## Voice consent

Only clone voices when the recorded person has explicitly consented. Keep a written consent record, limit access to the generated voice, and delete recordings or revoke provider access when consent is withdrawn.
