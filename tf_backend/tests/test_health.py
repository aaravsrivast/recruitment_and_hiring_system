import os

os.environ.setdefault(
    "SECRET_KEY",
    "test-secret-key-for-unit-tests-min-32-chars",
)

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_openapi_schema():
    r = client.get("/openapi.json")
    assert r.status_code == 200
    assert "Recruitment" in r.json()["info"]["title"]
