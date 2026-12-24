import json
from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..deps import get_current_user
from ..models import User, Resume, JDMatch
from ..schemas import AnalysisResponse, JDAnalyzeResponse
from ..services.parser import extract_text
from ..services.extractor import extract
from ..services.scorer import score_all
from ..services.quality import analyze_quality
from ..services.jd_matcher import match_resume_to_jd
from ..services.llm import generate_ai_summary

router = APIRouter(prefix="/api", tags=["analyze"])

MAX_BYTES = 5 * 1024 * 1024
MAX_JD_CHARS = 20000


def _run_pipeline(filename: str, content: bytes):
    if len(content) == 0:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Empty file")
    if len(content) > MAX_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "File larger than 5MB")
    try:
        text = extract_text(filename, content)
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))

    ext = extract(text)
    quality = analyze_quality(ext, text)
    roles = score_all(ext, text)
    return ext, quality, roles


def _save_resume(db: Session, user: User, filename: str, size: int, ext, quality, roles) -> Resume:
    row = Resume(
        user_id=user.id,
        filename=filename,
        file_size_bytes=size,
        extracted_json=ext.model_dump_json(),
        quality_json=quality.model_dump_json(),
        roles_json=json.dumps([r.model_dump() for r in roles]),
        overall_fit_score=roles[0].score if roles else 0.0,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = await file.read()
    filename = file.filename or "resume"
    ext, quality, roles = _run_pipeline(filename, content)
    ai_summary = generate_ai_summary(ext, quality, roles)
    row = _save_resume(db, user, filename, len(content), ext, quality, roles)
    return AnalysisResponse(
        resume_id=row.id,
        extracted=ext,
        quality=quality,
        top_roles=roles[:3],
        all_roles=roles,
        ai_summary=ai_summary,
    )


@router.post("/analyze/jd", response_model=JDAnalyzeResponse)
async def analyze_with_jd(
    file: UploadFile = File(...),
    jd_text: str = Form(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if len(jd_text.strip()) < 30:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Job description text is too short (minimum 30 characters).",
        )
    if len(jd_text) > MAX_JD_CHARS:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Job description text too long (max {MAX_JD_CHARS} characters).",
        )

    content = await file.read()
    filename = file.filename or "resume"
    ext, quality, roles = _run_pipeline(filename, content)
    jd_match = match_resume_to_jd(ext, jd_text)
    ai_summary = generate_ai_summary(ext, quality, roles)

    row = _save_resume(db, user, filename, len(content), ext, quality, roles)

    jd_row = JDMatch(
        user_id=user.id,
        resume_id=row.id,
        filename=filename,
        jd_text=jd_text,
        jd_match_json=jd_match.model_dump_json(),
    )
    db.add(jd_row)
    db.commit()
    db.refresh(jd_row)

    analysis = AnalysisResponse(
        resume_id=row.id,
        extracted=ext,
        quality=quality,
        top_roles=roles[:3],
        all_roles=roles,
        ai_summary=ai_summary,
    )
    return JDAnalyzeResponse(match_id=jd_row.id, analysis=analysis, jd_match=jd_match)
