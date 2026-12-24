import io
import pdfplumber
from docx import Document


def extract_text(filename: str, content: bytes) -> str:
    name = filename.lower()
    if name.endswith(".pdf"):
        return _from_pdf(content)
    if name.endswith(".docx") or name.endswith(".doc"):
        return _from_docx(content)
    raise ValueError("Unsupported file type. Upload PDF or DOCX.")


def _from_pdf(content: bytes) -> str:
    parts = []
    with pdfplumber.open(io.BytesIO(content)) as pdf:
        for page in pdf.pages:
            parts.append(page.extract_text() or "")
    text = "\n".join(parts).strip()
    if not text:
        raise ValueError("No text found. Scanned/image PDFs are not supported yet.")
    return text


def _from_docx(content: bytes) -> str:
    doc = Document(io.BytesIO(content))
    lines = [p.text for p in doc.paragraphs if p.text]
    for tbl in doc.tables:
        for row in tbl.rows:
            for cell in row.cells:
                if cell.text:
                    lines.append(cell.text)
    text = "\n".join(lines).strip()
    if not text:
        raise ValueError("No text found in DOCX file.")
    return text
