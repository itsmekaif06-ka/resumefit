from app.services.role_catalog import ROLE_CATALOG


def test_analyze_requires_auth(client, sample_docx_bytes):
    r = client.post(
        "/api/analyze",
        files={"file": ("resume.docx", sample_docx_bytes,
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert r.status_code == 401


def test_analyze_full_pipeline(client, auth_user, sample_docx_bytes):
    r = client.post(
        "/api/analyze",
        headers=auth_user["headers"],
        files={"file": ("resume.docx", sample_docx_bytes,
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["resume_id"] > 0
    assert body["extracted"]["email"] == "john@example.com"
    assert len(body["all_roles"]) == len(ROLE_CATALOG)
    assert len(body["top_roles"]) == 3
    assert body["quality"]["score"] >= 80
    assert body["all_roles"][0]["score"] >= body["all_roles"][1]["score"]
    assert "rating" in body["all_roles"][0]


def test_analyze_invalid_file_type_rejected(client, auth_user):
    r = client.post(
        "/api/analyze",
        headers=auth_user["headers"],
        files={"file": ("resume.txt", b"hello", "text/plain")},
    )
    assert r.status_code == 400


def test_analyze_empty_file_rejected(client, auth_user):
    r = client.post(
        "/api/analyze",
        headers=auth_user["headers"],
        files={"file": ("empty.docx", b"",
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert r.status_code == 400
