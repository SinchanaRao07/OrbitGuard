import json
import os
import time
from collections import defaultdict
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel, Field

load_dotenv()
print("GEMINI_API_KEY loaded:", bool(os.getenv("GEMINI_API_KEY")))

app = FastAPI(
    title="OrbitGuard API",
    version="0.1.0",
    description="Demo API for orbital debris monitoring and decision support.",
)

FRONTEND_URL = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if FRONTEND_URL:
    allowed_origins.append(FRONTEND_URL.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OBJECTS = [
    {"id": "SAT-204", "name": "Asteria-4", "kind": "Satellite", "altitude_km": 542, "inclination_deg": 53.2, "speed_km_s": 7.61, "risk": "Moderate"},
    {"id": "DEB-8821", "name": "Fragment 8821", "kind": "Debris", "altitude_km": 548, "inclination_deg": 53.4, "speed_km_s": 7.58, "risk": "High"},
    {"id": "SAT-119", "name": "OrbCom-12", "kind": "Satellite", "altitude_km": 720, "inclination_deg": 98.1, "speed_km_s": 7.45, "risk": "Low"},
    {"id": "DEB-1930", "name": "Fragment 1930", "kind": "Debris", "altitude_km": 561, "inclination_deg": 51.8, "speed_km_s": 7.59, "risk": "Moderate"},
    {"id": "SAT-331", "name": "TerraWatch", "kind": "Satellite", "altitude_km": 610, "inclination_deg": 97.6, "speed_km_s": 7.52, "risk": "Low"},
]

ALERTS = [
    {"id": "ALT-01", "primary_object": "SAT-204", "secondary_object": "DEB-8821", "miss_distance_km": 0.84, "time_to_closest_approach_seconds": 1122, "risk": "High", "status": "Needs review"},
    {"id": "ALT-02", "primary_object": "SAT-119", "secondary_object": "DEB-1930", "miss_distance_km": 3.21, "time_to_closest_approach_seconds": 9670, "risk": "Moderate", "status": "Monitoring"},
    {"id": "ALT-03", "primary_object": "SAT-331", "secondary_object": "DEB-7710", "miss_distance_km": 8.60, "time_to_closest_approach_seconds": 22325, "risk": "Low", "status": "Nominal"},
]

# ---------------- AI assistant setup ----------------

client = None
# Set GEMINI_MODEL in .env to override. Use a model name your key has access to.
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

if os.getenv("GEMINI_API_KEY"):
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = (
    "You are OrbitGuard AI, a decision-support assistant inside a SIMULATED orbital "
    "debris monitoring dashboard built for a student project. Use the simulated data "
    "given below to explain conjunction alerts, risk levels, time to closest approach "
    "and possible response options (for example a small prograde or radial burn, or "
    "continued monitoring). Rules: keep answers under 150 words and in plain language; "
    "say clearly when something is simulated; never present the data as real or live; "
    "never issue or imply commands to real spacecraft; always remind the user that a "
    "human operator must review and approve any action. If asked about something "
    "unrelated to orbital safety, politely steer back to the topic."
)

DEMO_REPLY = (
    "Demo response: first verify the orbit source and data age, review the uncertainty and "
    "time to closest approach, then compare candidate maneuvers under mission constraints. "
    "No real spacecraft command is generated."
)

# very small in-memory rate limit: 10 requests per minute per client
RATE_LIMIT = 10
_hits: dict[str, list[float]] = defaultdict(list)


def check_rate_limit(ip: str) -> None:
    now = time.time()
    _hits[ip] = [t for t in _hits[ip] if now - t < 60]
    if len(_hits[ip]) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many requests. Please wait a minute.")
    _hits[ip].append(now)


class Turn(BaseModel):
    role: str
    text: str = Field(max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[Turn] = []


@app.get("/")
def root():
    return {"name": "OrbitGuard API", "status": "online", "mode": "simulation"}


@app.get("/api/health")
def health():
    return {"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat(), "mode": "demo"}


@app.get("/api/objects")
def get_objects():
    return {"count": len(OBJECTS), "items": OBJECTS, "source": "DEMO DATA — NOT LIVE TRACKING"}


@app.get("/api/alerts")
def get_alerts():
    return {"count": len(ALERTS), "items": ALERTS, "source": "SIMULATED CONJUNCTION EVENTS"}


@app.get("/api/sensors")
def get_sensors():
    return {
        "items": [
            {"id": "NODE-01", "name": "LEO optical array", "status": "online", "signal_quality": 96},
            {"id": "NODE-02", "name": "Radar station Alpha", "status": "online", "signal_quality": 88},
            {"id": "NODE-03", "name": "Onboard proximity sensor", "status": "online", "signal_quality": 99},
            {"id": "NODE-04", "name": "Ground relay network", "status": "online", "signal_quality": 92},
        ],
        "mode": "simulation",
    }


def demo_response(message: str) -> dict:
    return {
        "reply": DEMO_REPLY,
        "mode": "demo",
        "received_message": message,
        "requires_operator_review": True,
    }


@app.post("/api/assistant")
def assistant(payload: ChatRequest, request: Request):
    check_rate_limit(request.client.host if request.client else "unknown")

    # No key configured: fall back to the canned demo reply so the app still works.
    if client is None:
        return demo_response(payload.message)

    # Keep the last 8 turns; drop any leading assistant turns (e.g. the greeting).
    msgs = [
        {"role": t.role, "content": t.text}
        for t in payload.history[-8:]
        if t.role in ("user", "assistant")
    ]
    while msgs and msgs[0]["role"] != "user":
        msgs.pop(0)
    msgs.append({"role": "user", "content": payload.message})

    context = json.dumps({"objects": OBJECTS, "alerts": ALERTS})
    system = f"{SYSTEM_PROMPT}\n\nCurrent simulated data:\n{context}"

    try:
        conversation = "".join(
            f"{m['role'].capitalize()}: {m['content']}\n" for m in msgs
        )

        prompt = (
            f"{system}\n\n"
            f"Conversation:\n\n{conversation}\n"
            "Answer as OrbitGuard AI."
        )

        response = client.models.generate_content(model=MODEL, contents=prompt)

        reply = (response.text or "").strip()
        if not reply:
            return demo_response(payload.message)
    except Exception as e:
        import traceback

        traceback.print_exc()
        print("Error:", e)
        return demo_response(payload.message)

    return {
        "reply": reply,
        "mode": "live",
        "received_message": payload.message,
        "requires_operator_review": True,
    }