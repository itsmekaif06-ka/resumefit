import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..deps import get_current_user
from ..models import User, Resume
from ..schemas import HistoryItem, HistoryDetail, ExtractedResume, QualityReport, RoleScore

router = APIRouter(prefix="/api/history", tags=["history"])


@router.get("", response_model=list[HistoryItem])
def list_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Resume).filter(Resume.user_id == user.id).order_by(Resume.created_at.desc()).all()
    out = []
    for r in rows:
        roles = json.loads(r.roles_json)
        top = roles[0]["role"] if roles else "-"
        q = json.loads(r.quality_json)
        out.append(HistoryItem(
            id=r.id,
            filename=r.filename,
            overall_fit_score=r.overall_fit_score,
            quality_score=q.get("score", 0),
            top_role=top,
            created_at=r.created_at,
        ))
    return out


@router.get("/{rid}", response_model=HistoryDetail)
def get_history(rid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    r = db.get(Resume, rid)
    if not r or r.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Report not found")
    roles_raw = json.loads(r.roles_json)
    all_roles = [RoleScore(**x) for x in roles_raw]
    return HistoryDetail(
        id=r.id,
        filename=r.filename,
        created_at=r.created_at,
        extracted=ExtractedResume(**json.loads(r.extracted_json)),
        quality=QualityReport(**json.loads(r.quality_json)),
        top_roles=all_roles[:3],
        all_roles=all_roles,
    )


@router.delete("/{rid}", status_code=204)
def delete_history(rid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    r = db.get(Resume, rid)
    if not r or r.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Report not found")
    db.delete(r)
    db.commit()
    return None
