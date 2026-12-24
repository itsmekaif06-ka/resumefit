import os
import uuid
from io import BytesIO

# Point the app at a throwaway test DB BEFORE importing app.*
os.environ["DATABASE_URL"] = "sqlite:///./test_resumefit.db"

import pytest
from docx import Document
from fastapi.testclient import TestClient

from app.main import app
from app.database import Base, engine

SAMPLE_RESUME_TEXT = """John Doe
john@example.com | +91 9999999999 | linkedin.com/in/johndoe | github.com/johndoe

Summary
Backend engineer with 1 year internship building Python APIs at scale.

Skills
Python, FastAPI, SQL, PostgreSQL, Docker, Redis, Git, REST, JWT, JavaScript, React, HTML, CSS

Experience
- Built a REST API handling 10k requests/day reducing latency by 35%
- Automated deployment pipeline using GitHub Actions cutting release time by 60%
- Implemented JWT auth and role-based access control across 12 endpoints

Education
B.Tech Computer Science, XYZ University, 2022-2026, CGPA 8.5

Projects
- ResumeFit: built a resume analyzer with FastAPI, PostgreSQL and Redis
- Portfolio website with React and Tailwind CSS

Certifications
AWS Cloud Practitioner
"""

DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def make_docx_bytes(text: str = SAMPLE_RESUME_TEXT) -> bytes:
    doc = Document()
    for line in text.splitlines():
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


@pytest.fixture(scope="session", autouse=True)
def _setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)
    try:
        os.remove("test_resumefit.db")
    except OSError:
        pass


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def sample_docx_bytes():
    return make_docx_bytes()


@pytest.fixture
def sample_resume_text():
    return SAMPLE_RESUME_TEXT


@pytest.fixture
def auth_user(client):
    """Create a fresh user and return (email, password, token, headers)."""
    email = f"pytest-{uuid.uuid4().hex[:8]}@example.com"
    password = "Password123"
    r = client.post("/api/auth/signup", json={"email": email, "password": password})
    assert r.status_code == 201, r.text
    token = r.json()["access_token"]
    return {
        "email": email,
        "password": password,
        "token": token,
        "headers": {"Authorization": f"Bearer {token}"},
    }
