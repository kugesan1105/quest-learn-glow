import pytest
from fastapi.testclient import TestClient
from main import app
from auth import hash_password
from unittest.mock import patch

client = TestClient(app)

def test_get_tasks_unauthenticated():
    response = client.get("/tasks")
    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}

def test_get_tasks_with_invalid_token():
    response = client.get("/tasks", headers={"Authorization": "Bearer invalidtoken"})
    assert response.status_code == 401
    assert response.json()["detail"] == "Could not validate credentials"

@patch('main.users_collection')
def test_login_and_get_tasks(mock_users_collection):
    # Setup the mock for the users_collection
    test_user = {
        "_id": "some_object_id",
        "email": "test@example.com",
        "name": "Test User",
        "password": hash_password("testpassword"),
        "role": "student",
        "profileImage": None
    }
    mock_users_collection.find_one.return_value = test_user

    # Login to get a valid token
    login_response = client.post("/login", json={"email": "test@example.com", "password": "testpassword"})
    assert login_response.status_code == 200
    token = login_response.json()["token"]

    # Use the token to access the protected endpoint
    with patch('main.tasks_collection') as mock_tasks_collection:
        mock_tasks_collection.find.return_value = [
            {"_id": "task1", "title": "Task 1", "description": "Desc 1", "dueDate": "2024-01-01"},
            {"_id": "task2", "title": "Task 2", "description": "Desc 2", "dueDate": "2024-01-02"},
        ]
        tasks_response = client.get("/tasks", headers={"Authorization": f"Bearer {token}"})
        assert tasks_response.status_code == 200
        assert isinstance(tasks_response.json(), list)
        assert len(tasks_response.json()) == 2
