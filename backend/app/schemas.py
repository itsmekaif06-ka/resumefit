from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    email: str


class UserOut(BaseModel):
    id: int
    email: str
    created_at: datetime


class ExtractedResume(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    skills: List[str] = []
    education: List[str] = []
    experience: List[str] = []
    projects: List[str] = []
    certifications: List[str] = []
    sections_found: List[str] = []
    word_count: int = 0
    raw_text_len: int = 0


class RoleScore(BaseModel):
    role: str
    score: float = Field(ge=0, le=100)
    rating: str = "Low"
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    reasons: List[str] = []


class QualityIssue(BaseModel):
    id: str
    category: str
    severity: str
    message: str
    suggestion: str


class QualityReport(BaseModel):
    score: int = Field(ge=0, le=100)
    issues: List[QualityIssue] = []
    passed: List[str] = []


class AnalysisResponse(BaseModel):
    resume_id: int
    extracted: ExtractedResume
    quality: QualityReport
    top_roles: List[RoleScore]
    all_roles: List[RoleScore]
    ai_summary: Optional[str] = None


class HistoryItem(BaseModel):
    id: int
    filename: str
    overall_fit_score: float
    quality_score: int
    top_role: str
    created_at: datetime


class HistoryDetail(BaseModel):
    id: int
    filename: str
    created_at: datetime
    extracted: ExtractedResume
    quality: QualityReport
    top_roles: List[RoleScore]
    all_roles: List[RoleScore]


class JDMatchResult(BaseModel):
    match_score: float = Field(ge=0, le=100)
    jd_skills: List[str]
    matched_skills: List[str]
    missing_skills: List[str]
    extra_skills: List[str]
    reasons: List[str]


class JDAnalyzeResponse(BaseModel):
    match_id: int
    analysis: AnalysisResponse
    jd_match: JDMatchResult
