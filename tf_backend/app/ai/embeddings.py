"""Embedding and semantic similarity utilities."""

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


def cosine_sim(a: list[float], b: list[float]) -> float:
    if not a or not b:
        return 0.0
    va = np.array(a).reshape(1, -1)
    vb = np.array(b).reshape(1, -1)
    return float(cosine_similarity(va, vb)[0][0])


def skill_overlap_score(required: list[str], candidate: list[str]) -> float:
    if not required:
        return 5.0
    req = {s.lower().strip() for s in required}
    cand = {s.lower().strip() for s in candidate}
    overlap = len(req & cand) / len(req)
    return min(10.0, overlap * 10)
