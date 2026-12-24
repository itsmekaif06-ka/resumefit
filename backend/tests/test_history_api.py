import uuid


def _upload(client, headers, docx_bytes):
    r = client.post(
        "/api/analyze",
        headers=headers,
        files={"file": ("resume.docx", docx_bytes,
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert r.status_code == 200, r.text
    return r.json()["resume_id"]


def test_history_requires_auth(client):
    assert client.get("/api/history").status_code == 401


def test_history_lists_uploaded_reports(client, auth_user, sample_docx_bytes):
    rid = _upload(client, auth_user["headers"], sample_docx_bytes)
    r = client.get("/api/history", headers=auth_user["headers"])
    assert r.status_code == 200
    items = r.json()
    assert any(i["id"] == rid for i in items)


def test_history_detail_matches_upload(client, auth_user, sample_docx_bytes):
    rid = _upload(client, auth_user["headers"], sample_docx_bytes)
    r = client.get(f"/api/history/{rid}", headers=auth_user["headers"])
    assert r.status_code == 200
    d = r.json()
    assert d["id"] == rid
    assert d["extracted"]["email"] == "john@example.com"


def test_cross_user_access_blocked(client, auth_user, sample_docx_bytes):
    rid = _upload(client, auth_user["headers"], sample_docx_bytes)

    email2 = f"u-{uuid.uuid4().hex[:8]}@example.com"
    r = client.post("/api/auth/signup", json={"email": email2, "password": "Password123"})
    token2 = r.json()["access_token"]
    headers2 = {"Authorization": f"Bearer {token2}"}

    r = client.get(f"/api/history/{rid}", headers=headers2)
    assert r.status_code == 404
    r = client.delete(f"/api/history/{rid}", headers=headers2)
    assert r.status_code == 404


def test_delete_removes_report(client, auth_user, sample_docx_bytes):
    rid = _upload(client, auth_user["headers"], sample_docx_bytes)
    r = client.delete(f"/api/history/{rid}", headers=auth_user["headers"])
    assert r.status_code == 204
    r = client.get(f"/api/history/{rid}", headers=auth_user["headers"])
    assert r.status_code == 404
