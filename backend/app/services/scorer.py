from .role_catalog import ROLE_CATALOG
from .role_engine import rank_roles
from ..schemas import ExtractedResume, RoleScore


def _resume_blob(ext: ExtractedResume, raw_text: str) -> str:
    parts = [
        raw_text or "",
        " ".join(ext.skills or []),
        " ".join(ext.projects or []),
        " ".join(ext.experience or []),
        " ".join(ext.education or []),
        " ".join(ext.certifications or []),
    ]
    return " ".join(p for p in parts if p)


def score_all(ext: ExtractedResume, raw_text: str = "") -> list[RoleScore]:
    blob = _resume_blob(ext, raw_text)
    ranked = rank_roles(ROLE_CATALOG, blob, ext.skills)
    return [
        RoleScore(
            role=r["role"],
            score=r["score"],
            rating=r.get("rating", "Low"),
            matched_skills=r["matched_skills"],
            missing_skills=r["missing_skills"],
            reasons=r["reasons"],
        )
        for r in ranked
    ]
