from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_objects():
    response = client.get("/api/objects")
    assert response.status_code == 200
    assert response.json()["count"] > 0

def test_assistant_is_demo_and_requires_review():
    response = client.post("/api/assistant", json={"message":"Assess a conjunction"})
    assert response.status_code == 200
    assert response.json()["mode"] == "demo"
    assert response.json()["requires_operator_review"] is True
