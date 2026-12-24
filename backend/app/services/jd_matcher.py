from .extractor import extract as extract_from_text
from ..schemas import ExtractedResume, JDMatchResult


def detect_skills(text: str) -> list[str]:
    return extract_from_text(text).skills


def match_resume_to_jd(resume: ExtractedResume, jd_text: str) -> JDMatchResult:
    jd_skills = set(detect_skills(jd_text))
    resume_skills = set(resume.skills)

    if not jd_skills:
        return JDMatchResult(
            match_score=0.0,
            jd_skills=[],
            matched_skills=[],
            missing_skills=[],
            extra_skills=sorted(resume_skills),
            reasons=[
                "No recognizable skills found in the job description.",
                "Paste the full JD text or check skill spelling.",
            ],
        )

    matched = sorted(jd_skills & resume_skills)
    missing = sorted(jd_skills - resume_skills)
    extra = sorted(resume_skills - jd_skills)

    coverage = len(matched) / len(jd_skills)
    score = round(coverage * 100, 1)

    reasons = [
        f"Matched {len(matched)}/{len(jd_skills)} skills mentioned in the job description."
    ]
    if missing:
        head = ", ".join(missing[:5])
        tail = "..." if len(missing) > 5 else ""
        reasons.append(f"Missing JD skills: {head}{tail}")
    else:
        reasons.append("All skills from the JD were found in the resume.")

    return JDMatchResult(
        match_score=score,
        jd_skills=sorted(jd_skills),
        matched_skills=matched,
        missing_skills=missing,
        extra_skills=extra,
        reasons=reasons,
    )
