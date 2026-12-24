import re
from ..schemas import ExtractedResume, QualityReport, QualityIssue

ACTION_VERBS = {
    "built", "designed", "implemented", "developed", "created", "led", "managed",
    "improved", "reduced", "increased", "delivered", "launched", "automated",
    "optimized", "engineered", "architected", "migrated", "refactored",
    "deployed", "integrated", "analyzed", "researched", "collaborated",
    "mentored", "owned", "drove", "achieved", "spearheaded", "streamlined",
}
WEAK_PHRASES = [
    "responsible for", "worked on", "helped with", "helped in",
    "involved in", "assisted with", "duties included", "tasked with",
]
COMMON_TYPOS = {
    "recieve": "receive",
    "seperate": "separate",
    "teh": "the",
    "managment": "management",
    "occured": "occurred",
    "definately": "definitely",
    "acheive": "achieve",
    "enviroment": "environment",
    "adress": "address",
    "sucessful": "successful",
    "langauge": "language",
    "responsibilty": "responsibility",
}
GENERIC_PHRASES = [
    "seeking a challenging position",
    "hard working individual",
    "team player",
    "seeking a challenging role",
    "looking for an opportunity",
]


def _bullets(lines: list[str]) -> list[str]:
    out = []
    for l in lines:
        s = l.strip()
        if s.startswith(("\u2022", "-", "*", "\u00b7")):
            out.append(s)
        elif s and s[0].isdigit() and "." in s[:4]:
            out.append(s)
    return out


def _first_word(line: str) -> str:
    s = re.sub(r"^[\s\u2022\-*\u00b7\d.]+", "", line).strip()
    m = re.match(r"([A-Za-z]+)", s)
    return m.group(1).lower() if m else ""


def analyze_quality(ext: ExtractedResume, raw_text: str) -> QualityReport:
    issues: list[QualityIssue] = []
    passed: list[str] = []

    def add(_id, cat, sev, msg, sug):
        issues.append(QualityIssue(
            id=_id, category=cat, severity=sev, message=msg, suggestion=sug,
        ))

    # Contact
    if not ext.email:
        add("contact.email", "contact", "critical",
            "No email address found.",
            "Add a professional email near the top (name@domain.com).")
    else:
        passed.append("contact.email")

    if not ext.phone:
        add("contact.phone", "contact", "warning",
            "No phone number found.",
            "Add a phone number with country code.")
    else:
        passed.append("contact.phone")

    if not (ext.linkedin or ext.github):
        add("contact.linkedin", "contact", "info",
            "No LinkedIn/GitHub link found.",
            "Add LinkedIn or GitHub - recruiters look for these.")
    else:
        passed.append("contact.linkedin")

    # Sections
    for sec, sev in [
        ("skills", "critical"),
        ("education", "critical"),
        ("experience", "warning"),
        ("projects", "warning"),
        ("summary", "warning"),
    ]:
        if sec in ext.sections_found:
            passed.append(f"section.{sec}")
        else:
            add(f"section.{sec}", "structure", sev,
                f"Missing a clear '{sec}' section.",
                f"Add a '{sec.title()}' section with a standard header so ATS can parse it.")

    # Length
    wc = ext.word_count
    if wc < 200:
        add("length.wordcount", "length", "warning",
            f"Resume is short (~{wc} words).",
            "Aim for 300-800 words (1 page for freshers). Add projects, internships, and impact.")
    elif wc > 1000:
        add("length.wordcount", "length", "warning",
            f"Resume is long (~{wc} words).",
            "Trim to 1-2 pages. Keep only the strongest, most relevant content.")
    else:
        passed.append("length.wordcount")

    # Bullets in experience
    exp_bullets = _bullets(ext.experience)
    if ext.experience and not exp_bullets:
        add("bullet.usage", "formatting", "warning",
            "Experience section does not use bullet points.",
            "Use short bullet points, one achievement per bullet.")
    else:
        passed.append("bullet.usage")

    # Action verbs
    if exp_bullets:
        weak = [b for b in exp_bullets if _first_word(b) and _first_word(b) not in ACTION_VERBS]
        if weak:
            add("verbs.action", "impact", "warning",
                f"{len(weak)} experience bullet(s) do not start with a strong action verb.",
                "Start each bullet with a verb: Built, Designed, Implemented, Automated, Reduced, Improved.")
        else:
            passed.append("verbs.action")

    # Quantification
    if ext.experience:
        has_number = any(re.search(r"\d", b) for b in (exp_bullets or ext.experience))
        if not has_number:
            add("metrics.quantified", "impact", "warning",
                "No numbers or percentages found in experience bullets.",
                "Add measurable impact: 'Reduced load time by 40%', 'Handled 10k+ requests/day'.")
        else:
            passed.append("metrics.quantified")

    # Weak phrases
    low = raw_text.lower()
    found_weak = [p for p in WEAK_PHRASES if p in low]
    if found_weak:
        add("phrases.weak", "impact", "warning",
            f"Found weak phrases: {', '.join(found_weak)}.",
            "Replace 'responsible for' / 'worked on' with strong verbs + specific outcomes.")
    else:
        passed.append("phrases.weak")

    # First person pronouns
    if re.search(r"\b(I|my|me)\b", raw_text):
        add("pronouns.first", "style", "info",
            "First-person pronouns ('I', 'my', 'me') detected.",
            "Prefer implied first person: 'Built X' instead of 'I built X'.")
    else:
        passed.append("pronouns.first")

    # Skills count
    n = len(ext.skills)
    if n < 5:
        add("skills.count", "skills", "warning",
            f"Only {n} skills listed.",
            "List 8-20 relevant technical skills with clear names.")
    elif n > 35:
        add("skills.count", "skills", "info",
            f"{n} skills listed - looks unfocused.",
            "Keep 12-25 skills most relevant to the roles you're applying for.")
    else:
        passed.append("skills.count")

    # Typos
    found_typos = [t for t in COMMON_TYPOS if t in low]
    if found_typos:
        add("typos.common", "language", "warning",
            f"Possible typos found: {', '.join(found_typos)}.",
            "Fix: " + "; ".join(f"'{t}' -> '{COMMON_TYPOS[t]}'" for t in found_typos[:3]))
    else:
        passed.append("typos.common")

    # Generic objective
    found_generic = [g for g in GENERIC_PHRASES if g in low]
    if found_generic:
        add("generic.objective", "style", "info",
            f"Generic phrases found: {', '.join(found_generic)}.",
            "Replace with a specific 1-2 line summary: role + years + top skills + goal.")
    else:
        passed.append("generic.objective")

    # Final score
    weights = {"critical": 10, "warning": 4, "info": 1}
    penalty = sum(weights[i.severity] for i in issues)
    score = max(0, 100 - penalty)
    return QualityReport(score=score, issues=issues, passed=passed)
