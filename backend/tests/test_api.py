from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_history_endpoint_status():
    """
    Validates that the SQLAlchemy DB is successfully connected to the API layer,
    and returns a standard 200 HTTP code alongside a JSON list array.
    """
    response = client.get("/api/history")
    
    assert response.status_code == 200, "API Route Failed"
    assert isinstance(response.json(), list), "History must return a JSON array list"

def test_detect_endpoint_validation():
    """
    Validates that the endpoint instantly throws a 422 HTTP Error 
    if no image payload is provided.
    """
    response = client.post("/api/detect")
    assert response.status_code == 422, "Security Flaw: API did not catch missing payload"
