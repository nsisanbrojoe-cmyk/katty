# What Happens If AI Makes All Your Decisions

A stick-figure explainer video starring **Alex**. It is rendered entirely in plain JavaScript (Canvas 2D through `@napi-rs/canvas`) and encoded with ffmpeg.

- **Final video:** `output/What Happens If AI Makes All Your Decisions.mp4` (1920×1080, 30 fps, 7:08, voiceover only, no music)
- **Thumbnail:** `output/thumbnail.png`

## How it was made
1. `tools/transcribe.py`: the voiceover is transcribed and segmented into lines with an offline Whisper model (sherpa-onnx + Silero VAD). The result is in `build/transcript.json`.
2. Lip sync: [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) is run on the audio with the transcript as dialog text. The resulting `build/mouth.json` holds 2,569 mouth cues using the Preston Blair shapes A–H and X.
3. `src/character.js`: a procedural rig for Alex (yellow hoodie, white tee, dark jeans, black gloves, sneakers), with poses, expressions, blinking, walk cycles, talking gestures and the 9 mouth shapes. The other cast members are Grandma Rose, Jo, Sam, a stranger, researchers and crowds.
4. `src/bg.js` and `src/lib.js`: more than 20 hand-coded cartoon backgrounds plus the props, icons, phone UIs and kinetic text.
5. `src/shots1.js` and `src/shots2.js`: about 190 shots, each timed to a voiceover line. That is a cut roughly every 2.2 s.
6. `src/render.js`: renders frames and pipes them to ffmpeg.

## Re-render
```bash
npm install
node src/render.js video 0 12855 build/video_only.mp4
ffmpeg -i build/video_only.mp4 -i assets/voiceover.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -af apad -t 428.5 out.mp4
```
To preview a contact sheet of a time range:
```bash
node src/render.js sheet 0 60 2 sheet.png
```
