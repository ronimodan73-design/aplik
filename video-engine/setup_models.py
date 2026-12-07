"""מוריד את המודלים המקומיים (פעם אחת לכל סביבה): קול עברי BlueTTS v3 + מתמלל עברי ivrit-ai.
הרצה: HF_HUB_DISABLE_XET=1 /home/user/studio-cache/venv/bin/python video-engine/setup_models.py"""
import os
from huggingface_hub import snapshot_download
CACHE = os.environ.get("STUDIO_CACHE", "/home/user/studio-cache")
snapshot_download("notmax123/BlueV3-onnx", local_dir=f"{CACHE}/bluev3", allow_patterns=[
    "onnx/*.json", "onnx/stats.npz", "onnx/uncond.npz", "onnx/text_encoder.onnx", "onnx/duration_predictor_style.onnx",
    "onnx/vector_estimator.onnx", "onnx/vocoder.onnx", "voices/*.json", "frontend/renikud/*", "bluetts/*"])
snapshot_download("ivrit-ai/whisper-large-v3-turbo-ct2", local_dir=f"{CACHE}/whisper-he")
print("OK:", CACHE)
