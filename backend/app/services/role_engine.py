import math
import re
from collections import Counter

TOKEN_RE = re.compile(r"[a-z][a-z0-9+#.\-]{1,}")

STOPWORDS = {
    "and", "or", "the", "a", "an", "to", "of", "for", "in", "on", "with",
    "is", "are", "was", "were", "be", "been", "being", "this", "that",
    "as", "by", "at", "from", "we", "our", "you", "your", "it", "its",
    "using", "use", "used", "also", "will", "can", "have", "has", "had",
    "not", "but", "if", "then", "so", "into", "about", "over", "more",
    "than", "such", "which", "who", "what", "when", "where", "how", "all",
    "any", "each", "some", "other", "these", "those", "there", "here",
    "role", "job", "work", "team", "teams", "position", "candidate",
    "required", "requirements", "responsibilities", "nice",
}


def tokenize(text: str) -> list[str]:
    if not text:
        return []
    return [
        t for t in TOKEN_RE.findall(text.lower())
        if t not in STOPWORDS and len(t) > 1
    ]


class TFIDFIndex:
    def __init__(self, documents: list[list[str]]):
        self.n = len(documents)
        self.documents = documents
        self.df = Counter()
        for doc in documents:
            for tok in set(doc):
                self.df[tok] += 1
        self.idf = {
            tok: math.log((1 + self.n) / (1 + c)) + 1.0
            for tok, c in self.df.items()
        }
        self.default_idf = math.log(1 + self.n) + 1.0
        self.doc_vectors = [self._vectorize(doc) for doc in documents]

    def _vectorize(self, tokens: list[str]) -> dict[str, float]:
        tf = Counter(tokens)
        vec = {
            tok: (1.0 + math.log(count)) * self.idf.get(tok, self.default_idf)
            for tok, count in tf.items()
        }
        norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
        return {tok: v / norm for tok, v in vec.items()}

    def similarity(self, tokens: list[str]) -> list[float]:
        q = self._vectorize(tokens)
        scores = []
        for doc_vec in self.doc_vectors:
            if len(q) < len(doc_vec):
                sim = sum(v * doc_vec.get(k, 0.0) for k, v in q.items())
            else:
                sim = sum(v * q.get(k, 0.0) for k, v in doc_vec.items())
            scores.append(sim)
        return scores


def _build_index(catalog: list[dict]) -> TFIDFIndex:
    docs = []
    for role in catalog:
        blob = " ".join([
            role.get("title", ""),
            role.get("description", ""),
            " ".join(role.get("skills", [])),
            " ".join(role.get("keywords", [])),
        ])
        docs.append(tokenize(blob))
    return TFIDFIndex(docs)


def _skill_score(role_skills: list[str], resume_skills: set[str]) -> tuple[float, list[str], list[str]]:
    if not role_skills:
        return 0.0, [], []
    matched = sorted(s for s in role_skills if s in resume_skills)
    missing = sorted(s for s in role_skills if s not in resume_skills)
    score = len(matched) / len(role_skills)
    return score, matched, missing


def _kw_match(kw: str, blob: str) -> bool:
    pattern = r"(?<![a-z0-9])" + re.escape(kw.lower()) + r"(?![a-z0-9])"
    return re.search(pattern, blob) is not None


def _keyword_score(role_keywords: list[str], resume_blob: str) -> tuple[float, list[str]]:
    if not role_keywords:
        return 0.0, []
    hits = [k for k in role_keywords if _kw_match(k, resume_blob)]
    score = min(1.0, len(hits) / max(2, len(role_keywords) / 2))
    return score, hits


def rank_roles(catalog: list[dict], resume_text: str, resume_skills: list[str]) -> list[dict]:
    index = _build_index(catalog)
    resume_tokens = tokenize(resume_text)
    semantic_scores = index.similarity(resume_tokens)
    resume_skills_set = {s.lower() for s in resume_skills}
    resume_blob = (resume_text or "").lower()

    results = []
    for role, sem in zip(catalog, semantic_scores):
        skills_score, matched, missing = _skill_score(role.get("skills", []), resume_skills_set)
        kw_score, kw_hits = _keyword_score(role.get("keywords", []), resume_blob)

        combined = 0.50 * skills_score + 0.30 * min(1.0, sem * 3.0) + 0.20 * kw_score
        score = round(max(0.0, min(100.0, combined * 100)), 1)

        if score >= 70:
            rating = "Excellent"
        elif score >= 45:
            rating = "Good"
        else:
            rating = "Low"

        reasons = []
        if matched:
            reasons.append(f"Matched {len(matched)}/{len(role.get('skills', []))} key skills: {', '.join(matched[:5])}")
        if missing:
            reasons.append(f"Missing key skills: {', '.join(missing[:5])}")
        if kw_hits:
            reasons.append(f"Relevant context keywords: {', '.join(kw_hits[:3])}")
        if not reasons:
            reasons.append("No relevant skills or keywords detected for this role.")

        results.append({
            "role": role["title"],
            "score": score,
            "rating": rating,
            "matched_skills": matched,
            "missing_skills": missing,
            "reasons": reasons,
        })

    results.sort(key=lambda r: r["score"], reverse=True)
    return results
