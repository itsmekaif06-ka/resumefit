# ResumeFit - All-Field Resume Analyzer & Role Recommender

Upload a PDF or DOCX resume to get structured extraction, 65+ role-fit scores across all fields with Excellent/Good/Low ratings, a 17-check quality report, optional job-description matching, and per-user history.

## Features
- Email/password auth (bcrypt + JWT)
- PDF/DOCX resume upload (max 5MB)
- 250+ skill dictionary (Software, Mechanical, ECE, EEE, Civil, Chemical, Finance, Nurse, HR, Marketing)
- 65+ role-fit scores with matched/missing skills and reasons
- 17-check quality report with fix suggestions
- Job Description matching (POST /api/analyze/jd)
- Per-user history (list, view, delete)
- 35 pytest tests

## Tech Stack
- Backend: FastAPI, SQLAlchemy 2, Pydantic v2, pdfplumber, python-docx
- Auth: passlib (bcrypt) + python-jose (JWT)
- Matching: pure-Python TF-IDF + weighted skill overlap
- Frontend: Next.js 16, TypeScript, Tailwind CSS
- CI: GitHub Actions

## Run Locally
Backend: cd backend -> .venv\Scripts\Activate.ps1 -> python -m uvicorn app.main:app --reload
Frontend: cd frontend -> npm run dev
Backend docs: http://localhost:8000/docs
Frontend: http://localhost:3000
