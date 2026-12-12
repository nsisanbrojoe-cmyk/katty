import sys, json, wave, numpy as np, sherpa_onnx
M = sys.argv[1]; wav = sys.argv[2]; out = sys.argv[3]
w = wave.open(wav); sr = w.getframerate()
samples = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
rec = sherpa_onnx.OfflineRecognizer.from_whisper(
    encoder=f"{M}/sherpa-onnx-whisper-small.en/small.en-encoder.int8.onnx",
    decoder=f"{M}/sherpa-onnx-whisper-small.en/small.en-decoder.int8.onnx",
    tokens=f"{M}/sherpa-onnx-whisper-small.en/small.en-tokens.txt", num_threads=4)
cfg = sherpa_onnx.VadModelConfig()
cfg.silero_vad.model = f"{M}/silero_vad.onnx"; cfg.silero_vad.min_silence_duration = 0.25
cfg.silero_vad.max_speech_duration = 12; cfg.sample_rate = sr
vad = sherpa_onnx.VoiceActivityDetector(cfg, buffer_size_in_seconds=600)
segs = []
ws = cfg.silero_vad.window_size
def drain():
    while not vad.empty():
        s = vad.front; st = s.start / sr; d = len(s.samples) / sr
        stream = rec.create_stream(); stream.accept_waveform(sr, s.samples); rec.decode_stream(stream)
        t = stream.result.text.strip()
        segs.append({"start": round(st, 3), "end": round(st + d, 3), "text": t}); print(f"{st:7.2f} {st+d:7.2f} {t}", flush=True)
        vad.pop()
for i in range(0, len(samples), ws):
    vad.accept_waveform(samples[i:i+ws]); drain()
vad.flush(); drain()
json.dump(segs, open(out, "w"), indent=1)
