from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="OrbitGuard API", version="0.1.0",
              description="Demo API for orbital debris monitoring and decision support.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OBJECTS = [
    {"id":"SAT-204","name":"Asteria-4","kind":"Satellite","altitude_km":542,"inclination_deg":53.2,"speed_km_s":7.61,"risk":"Moderate"},
    {"id":"DEB-8821","name":"Fragment 8821","kind":"Debris","altitude_km":548,"inclination_deg":53.4,"speed_km_s":7.58,"risk":"High"},
    {"id":"SAT-119","name":"OrbCom-12","kind":"Satellite","altitude_km":720,"inclination_deg":98.1,"speed_km_s":7.45,"risk":"Low"},
    {"id":"DEB-1930","name":"Fragment 1930","kind":"Debris","altitude_km":561,"inclination_deg":51.8,"speed_km_s":7.59,"risk":"Moderate"},
]
ALERTS = [
    {"id":"ALT-01","primary_object":"SAT-204","secondary_object":"DEB-8821","miss_distance_km":0.84,"time_to_closest_approach_seconds":1122,"risk":"High","status":"Needs review"},
    {"id":"ALT-02","primary_object":"SAT-119","secondary_object":"DEB-1930","miss_distance_km":3.21,"time_to_closest_approach_seconds":9660,"risk":"Moderate","status":"Monitoring"},
]

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def root():
    return {"name":"OrbitGuard API","status":"online","mode":"simulation"}

@app.get("/api/health")
def health():
    return {"status":"ok","timestamp":datetime.now(timezone.utc).isoformat(),"mode":"demo"}

@app.get("/api/objects")
def get_objects():
    return {"count":len(OBJECTS),"items":OBJECTS,"source":"DEMO DATA — NOT LIVE TRACKING"}

@app.get("/api/alerts")
def get_alerts():
    return {"count":len(ALERTS),"items":ALERTS,"source":"SIMULATED CONJUNCTION EVENTS"}

@app.get("/api/sensors")
def get_sensors():
    return {"items":[
        {"id":"NODE-01","name":"LEO optical array","status":"online","signal_quality":96},
        {"id":"NODE-02","name":"Radar station Alpha","status":"online","signal_quality":88},
        {"id":"NODE-03","name":"Onboard proximity sensor","status":"online","signal_quality":99},
        {"id":"NODE-04","name":"Ground relay network","status":"online","signal_quality":92},
    ],"mode":"simulation"}

@app.post("/api/assistant")
def assistant(payload: ChatRequest):
    # Replace this deterministic response with a guarded LLM provider in Set 5.
    return {
        "reply": (
            "I can help assess the scenario. First verify the orbit source and data age, "
            "review uncertainty and time to closest approach, then compare candidate "
            "maneuvers under mission constraints. This is a demo response only; "
            "no real spacecraft command is generated."
        ),
        "mode":"demo",
        "received_message":payload.message,
        "requires_operator_review":True
    }
