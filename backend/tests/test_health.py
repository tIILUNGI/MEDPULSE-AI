from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_login_requires_credentials():
    r = client.post("/api/v1/auth/login", json={"email": "admin@medpulse.ai", "password": "wrong"})
    assert r.status_code in (401, 400)
