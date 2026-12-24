DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def _post_jd(client, headers, docx_bytes, jd_text):
    return client.post(
        "/api/analyze/jd",
        headers=headers,
        data={"jd_text": jd_text},
        files={"file": ("resume.docx", docx_bytes, DOCX_MIME)},
    )


def test_jd_requires_auth(client, sample_docx_bytes):
    r = _post_jd(
        client,
        {},
        sample_docx_bytes,
        "We need Python, Django, Docker, Kubernetes, PostgreSQL, REST APIs and Redis for our backend team.",
    )
    assert r.status_code == 401


def test_jd_match_basic(client, auth_user, sample_docx_bytes):
    jd = (
        "We are hiring a Backend Developer. Required skills: Python, Django, "
        "PostgreSQL, Docker, Kubernetes, REST APIs. Nice to have: Redis."
    )
    r = _post_jd(client, auth_user["headers"], sample_docx_bytes, jd)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["match_id"] > 0
    jd_match = body["jd_match"]
    assert 0 < jd_match["match_score"] <= 100
    assert "python" in jd_match["matched_skills"]
    assert "postgresql" in jd_match["matched_skills"]
    assert "django" in jd_match["missing_skills"]
    assert "kubernetes" in jd_match["missing_skills"]
    assert jd_match["reasons"]
    assert body["analysis"]["extracted"]["email"] == "john@example.com"


def test_jd_too_short_rejected(client, auth_user, sample_docx_bytes):
    r = _post_jd(client, auth_user["headers"], sample_docx_bytes, "too short")
    assert r.status_code == 400


def test_jd_no_skills_found(client, auth_user, sample_docx_bytes):
    jd = (
        "We are looking for a great communicator with a positive attitude "
        "and a strong work ethic to join our team."
    )
    r = _post_jd(client, auth_user["headers"], sample_docx_bytes, jd)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["jd_match"]["match_score"] == 0.0
    assert body["jd_match"]["jd_skills"] == []
