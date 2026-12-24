from app.services.extractor import extract
from tests.conftest import SAMPLE_RESUME_TEXT


def test_email_phone_links_extracted():
    ext = extract(SAMPLE_RESUME_TEXT)
    assert ext.email == "john@example.com"
    assert ext.phone and "9999999999" in ext.phone
    assert ext.linkedin and "linkedin.com" in ext.linkedin
    assert ext.github and "github.com" in ext.github


def test_known_skills_detected():
    ext = extract(SAMPLE_RESUME_TEXT)
    skills = set(ext.skills)
    must_have = {"python", "fastapi", "sql", "postgresql", "docker",
                 "redis", "git", "rest", "jwt", "javascript", "react"}
    missing = must_have - skills
    assert not missing, f"missing skills: {missing}"


def test_sections_detected():
    ext = extract(SAMPLE_RESUME_TEXT)
    for sec in ("summary", "skills", "education", "experience", "projects"):
        assert sec in ext.sections_found, f"section not found: {sec}"


def test_word_count_positive():
    ext = extract(SAMPLE_RESUME_TEXT)
    assert ext.word_count > 50
