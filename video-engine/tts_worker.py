"""רץ בתוך סביבת הקול (venv של BlueTTS). מקבל JSON ב-stdin: model, voice, speed, jobs=[[text, out.wav]]."""
import json, sys
import soundfile as sf
from blue_onnx import BlueTTS

spec = json.loads(sys.stdin.read())
tts = BlueTTS(onnx_dir=f"{spec['model']}/onnx", style_json=f"{spec['model']}/voices/{spec['voice']}.json")
for text, out in spec["jobs"]:
    a, sr = tts.synthesize(text, lang="he", speed=spec.get("speed", 1.0))
    sf.write(out, a, sr)
    print(f"{out}\t{len(a) / sr:.2f}", flush=True)
