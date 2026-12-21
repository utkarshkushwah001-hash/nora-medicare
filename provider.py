"""Read only Nora's shared Groq settings. Never forward credentials to the browser."""
import json
import os
from pathlib import Path
import urllib.request


def settings():
    path = Path(os.environ.get("NORA_MODEL_CONFIG") or
                Path.home()/"OneDrive/Documents/ChatGPT/unamed/.env")
    allowed = {"GROQ_MODEL", "GROQ_API_KEY", "AI_PROVIDER"}
    cfg = {}
    if path.is_file():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            name, _, value = line.partition("=")
            if name.strip() in allowed:
                cfg[name.strip()] = value.strip().strip("'").strip('"')
    cfg.update({key:os.environ[key] for key in allowed if os.environ.get(key)})
    if cfg.get("AI_PROVIDER","groq") != "groq" or not cfg.get("GROQ_API_KEY"):
        raise RuntimeError("Groq not configured")
    return cfg


def generate(messages):
    cfg = settings()
    payload = {"model":cfg.get("GROQ_MODEL") or "openai/gpt-oss-120b",
               "messages":messages,"temperature":0.2,"max_completion_tokens":850}
    if payload["model"].startswith("openai/gpt-oss"):
        payload["reasoning_effort"]="low"
    req = urllib.request.Request("https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(payload).encode(),headers={"Authorization":"Bearer "+cfg["GROQ_API_KEY"],
        "Content-Type":"application/json","User-Agent":"NoraHealth/1.0"})
    with urllib.request.urlopen(req,timeout=20) as response:
        choice = json.load(response)["choices"][0]
    if choice["finish_reason"] != "stop":
        raise ValueError("Incomplete")
    return choice["message"]["content"].strip()
