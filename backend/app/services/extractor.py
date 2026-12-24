import re
from .role_profiles import KNOWN_SKILLS, SKILL_ALIASES
from ..schemas import ExtractedResume

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){9,12}\d")
LINKEDIN_RE = re.compile(r"(?:https?://)?(?:www\.)?linkedin\.com/[^\s)]+", re.I)
GITHUB_RE = re.compile(r"(?:https?://)?(?:www\.)?github\.com/[^\s)]+", re.I)

SECTION_KEYWORDS = {
    "summary": ["summary", "objective", "profile", "about me"],
    "skills": ["skills", "technical skills", "core competencies", "technologies"],
    "education": ["education", "academic", "qualification", "qualifications"],
    "experience": ["experience", "work experience", "employment", "internship", "internships", "professional experience"],
    "projects": ["projects", "personal projects", "academic projects", "key projects"],
    "certifications": ["certifications", "certificates", "licenses", "courses"],
}


def _detect_skills(text: str) -> list[str]:
    low = " " + text.lower() + " "
    found = set()
    for skill in KNOWN_SKILLS:
        pattern = r"(?<![a-z0-9])" + re.escape(skill) + r"(?![a-z0-9])"
        if re.search(pattern, low):
            found.add(skill)
    for alias, canon in SKILL_ALIASES.items():
        pattern = r"(?<![a-z0-9])" + re.escape(alias) + r"(?![a-z0-9])"
        if re.search(pattern, low):
            found.add(canon)
    return sorted(found)


def _split_sections(text: str) -> dict[str, list[str]]:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    buckets: dict[str, list[str]] = {"_head": []}
    current = "_head"
    for line in lines:
        l_low = line.lower().strip(" :-*")
        if len(line) <= 60:
            hit = None
            for sec, keys in SECTION_KEYWORDS.items():
                if any(l_low == k or l_low.startswith(k + " ") or l_low.startswith(k + ":") for k in keys):
                    hit = sec
                    break
            if hit:
                current = hit
                buckets.setdefault(current, [])
                continue
        buckets.setdefault(current, []).append(line)
    return buckets


def extract(text: str) -> ExtractedResume:
    email_m = EMAIL_RE.search(text)
    phone_m = PHONE_RE.search(text)
    linkedin_m = LINKEDIN_RE.search(text)
    github_m = GITHUB_RE.search(text)

    sections = _split_sections(text)
    present = [k for k in SECTION_KEYWORDS if k in sections and sections[k]]

    return ExtractedResume(
        email=email_m.group(0) if email_m else None,
        phone=phone_m.group(0).strip() if phone_m else None,
        linkedin=linkedin_m.group(0) if linkedin_m else None,
        github=github_m.group(0) if github_m else None,
        skills=_detect_skills(text),
        education=sections.get("education", [])[:15],
        experience=sections.get("experience", [])[:30],
        projects=sections.get("projects", [])[:20],
        certifications=sections.get("certifications", [])[:15],
        sections_found=present,
        word_count=len(text.split()),
        raw_text_len=len(text),
    )
