import uuid


def test_signup_creates_user_and_returns_token(client):
    email = f"u-{uuid.uuid4().hex[:8]}@example.com"
    r = client.post("/api/auth/signup", json={"email": email, "password": "Password123"})
    assert r.status_code == 201
    body = r.json()
    assert body["email"] == email
    assert len(body["access_token"]) > 20


def test_duplicate_signup_rejected(client):
    email = f"u-{uuid.uuid4().hex[:8]}@example.com"
    payload = {"email": email, "password": "Password123"}
    assert client.post("/api/auth/signup", json=payload).status_code == 201
    assert client.post("/api/auth/signup", json=payload).status_code == 409


def test_login_works_and_wrong_password_rejected(client):
    email = f"u-{uuid.uuid4().hex[:8]}@example.com"
    password = "Password123"
    client.post("/api/auth/signup", json={"email": email, "password": password})
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200
    r = client.post("/api/auth/login", json={"email": email, "password": "WrongPass1"})
    assert r.status_code == 401


def test_me_requires_token(client, auth_user):
    r = client.get("/api/auth/me", headers=auth_user["headers"])
    assert r.status_code == 200
    assert r.json()["email"] == auth_user["email"]

    r = client.get("/api/auth/me")
    assert r.status_code == 401
