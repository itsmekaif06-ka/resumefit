import json
import httpx
from ..config import settings
from ..schemas import ExtractedResume, QualityReport, RoleScore


def _build_prompt(ext: ExtractedResume, quality: QualityReport, roles: list[RoleScore]) -> str:
    top = roles[:3]
    data = {
        "skills": (ext.skills or [])[:40],
        "sections_found": ext.sections_found,
        "word_count": ext.word_count,
        "quality_score": quality.score,
        "quality_issues": [
            {"severity": i.severity, "message": i.message}
            for i in (quality.issues or [])[:8]
        ],
        "top_roles": [
            {
                "role": r.role,
                "score": r.score,
                "rating": r.rating,
                "missing_skills": (r.missing_skills or [])[:5],
            }
            for r in top
        ],
    }
    return (
        "You are a concise career coach. Based on this resume analysis JSON, write a "
        "personalized 3-4 sentence summary: best-fit role(s), biggest strengths, and top "
        "2-3 actionable improvements. Do not invent skills or scores. Do not mention "
        "personal contact info.\n\n"
        + json.dumps(data, ensure_ascii=False)
    )


def generate_ai_summary(
    ext: ExtractedResume,
    quality: QualityReport,
    roles: list[RoleScore],
) -> str | None:
    provider = (settings.llm_provider or "").strip().lower()
    key = (settings.llm_api_key or "").strip()
    if not provider or provider == "none" or not key:
        return None

    prompt = _build_prompt(ext, quality, roles)
    try:
        if provider == "groq":
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
            payload = {
                "model": settings.llm_model or "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.4,
                "max_tokens": 220,
            }
            r = httpx.post(url, headers=headers, json=payload, timeout=20)
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"].strip()

        if provider == "openai":
            url = "https://api.openai.com/v1/chat/completions"
            headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
            payload = {
                "model": settings.llm_model or "gpt-4o-mini",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.4,
                "max_tokens": 220,
            }
            r = httpx.post(url, headers=headers, json=payload, timeout=20)
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"].strip()

        if provider == "gemini":
            model = settings.llm_model or "gemini-1.5-flash"
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{model}:generateContent?key={key}"
            )
            payload = {"contents": [{"parts": [{"text": prompt}]}]}
            r = httpx.post(url, json=payload, timeout=20)
            r.raise_for_status()
            return r.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
    except Exception:
        return None
    return None
