from app.services.scorer import score_all
from app.services.extractor import extract
from app.services.role_catalog import ROLE_CATALOG
from app.schemas import ExtractedResume

BACKEND_RESUME = """Jane Doe
jane@example.com

Skills
Python, FastAPI, SQL, PostgreSQL, Docker, Redis, Git, REST, JWT, Node.js

Experience
- Built a REST API handling 10k requests/day
- Automated deployment pipeline
- Implemented JWT auth

Projects
- Resume analyzer backend API with PostgreSQL
"""

MECH_RESUME = """Rahul Sharma
rahul@example.com

Skills
SolidWorks, AutoCAD, CATIA, ANSYS, FEA, CFD, GD&T, 3D Printing

Projects
- Designed a mechanical gearbox using SolidWorks and ran stress simulation in ANSYS
- Thermal CFD analysis of heat sink prototype
"""

ECE_RESUME = """Priya Verma
priya@example.com

Skills
VLSI, Verilog, VHDL, FPGA, Embedded C, PCB Design, Arduino, MATLAB, Signal Processing

Projects
- Designed FPGA-based signal processing circuit
- Built IoT sensor prototype with Arduino and PCB design
"""

EEE_RESUME = """Arjun Patel
arjun@example.com

Skills
Power Systems, Electrical Machines, PLC, SCADA, Power Electronics, MATLAB, Simulink, Control Systems

Projects
- Simulated power inverter and motor control using MATLAB Simulink
- PLC automation for substation relay
"""

FINANCE_RESUME = """Neha Gupta
neha@example.com

Skills
Financial Modeling, Accounting, Excel, Tally, Financial Analysis, Budgeting, Power BI

Projects
- Built financial forecasting model and balance sheet audit dashboard in Excel
"""

NURSE_RESUME = """Aisha Khan
aisha@example.com

Skills
Nursing, Patient Care, Clinical, First Aid, Communication

Experience
- Worked in ICU ward, monitored vitals, administered medication
"""


def test_catalog_size_matches_role_count():
    roles = score_all(ExtractedResume())
    assert len(roles) == len(ROLE_CATALOG)


def test_scores_sorted_descending():
    roles = score_all(extract(BACKEND_RESUME))
    scores = [r.score for r in roles]
    assert scores == sorted(scores, reverse=True)


def test_every_role_has_rating():
    roles = score_all(extract(BACKEND_RESUME))
    assert all(r.rating in ("Excellent", "Good", "Low") for r in roles)


def test_every_role_has_reasons():
    roles = score_all(extract(BACKEND_RESUME))
    for r in roles:
        assert len(r.reasons) >= 1, f"{r.role} has no reasons"


def test_backend_resume_ranks_backend_top():
    roles = score_all(extract(BACKEND_RESUME))
    assert "Backend" in roles[0].role or "Full-Stack" in roles[0].role or "DevOps" in roles[0].role, \
        f"got {roles[0].role} ({roles[0].score})"


def test_mechanical_resume_ranks_mechanical_top():
    roles = score_all(extract(MECH_RESUME))
    assert "Mechanical" in roles[0].role, f"got {roles[0].role}"


def test_ece_resume_ranks_ece_or_embedded_top():
    roles = score_all(extract(ECE_RESUME))
    assert roles[0].role in (
        "Electronics & Communication (ECE) Engineer",
        "Embedded Systems Engineer",
        "VLSI Design Engineer",
    ), f"got {roles[0].role}"


def test_eee_resume_ranks_eee_top():
    roles = score_all(extract(EEE_RESUME))
    assert "Electrical" in roles[0].role, f"got {roles[0].role}"


def test_finance_resume_ranks_finance_top():
    roles = score_all(extract(FINANCE_RESUME))
    assert any(x in roles[0].role for x in ("Financial", "Finance", "Accountant")), f"got {roles[0].role}"


def test_nurse_resume_ranks_nurse_top():
    roles = score_all(extract(NURSE_RESUME))
    assert "Nurse" in roles[0].role, f"got {roles[0].role}"


def test_empty_resume_all_scores_low():
    roles = score_all(ExtractedResume())
    assert all(r.score <= 5 for r in roles)


def test_missing_skills_are_reported():
    ext = ExtractedResume(skills=["html", "css"])
    roles = score_all(ext)
    frontend = next(r for r in roles if r.role == "Frontend Developer")
    assert "react" in frontend.missing_skills
    assert "html" in frontend.matched_skills
