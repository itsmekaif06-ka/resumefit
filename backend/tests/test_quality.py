from app.services.extractor import extract
from app.services.quality import analyze_quality

GOOD = """John Doe
john@example.com | +91 9999999999 | linkedin.com/in/johndoe | github.com/johndoe

Summary
Backend engineer with 1 year internship building Python APIs.

Skills
Python, FastAPI, SQL, PostgreSQL, Docker, Redis, Git, REST, JWT

Experience
- Built a REST API handling 10k requests/day reducing latency by 35%
- Automated deployment pipeline using GitHub Actions cutting release time by 60%
- Implemented JWT auth and role-based access control across 12 endpoints

Education
B.Tech Computer Science, XYZ University, 2022-2026, CGPA 8.5

Projects
- ResumeFit: built a resume analyzer with FastAPI, PostgreSQL and Redis
"""

BAD = """i am a hard working individual looking for an opportunity
worked on some projects
responsible for some tasks
skills: html
"""


def test_good_resume_passes_with_high_score():
    ext = extract(GOOD)
    q = analyze_quality(ext, GOOD)
    assert q.score >= 85
    assert "contact.email" in q.passed
    assert "section.skills" in q.passed


def test_bad_resume_flags_multiple_issues():
    ext = extract(BAD)
    q = analyze_quality(ext, BAD)
    ids = {i.id for i in q.issues}
    assert "contact.email" in ids
    assert "section.education" in ids
    assert "phrases.weak" in ids
    assert "generic.objective" in ids
    assert q.score < 60


def test_weak_phrase_issue_mentions_trigger_word():
    ext = extract(BAD)
    q = analyze_quality(ext, BAD)
    weak = next(i for i in q.issues if i.id == "phrases.weak")
    assert "responsible for" in weak.message or "worked on" in weak.message
    assert weak.severity == "warning"
    assert len(weak.suggestion) > 20


def test_score_never_below_zero():
    ext = extract(BAD)
    q = analyze_quality(ext, BAD)
    assert 0 <= q.score <= 100
