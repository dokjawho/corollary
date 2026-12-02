"""
Corollary recommender: content-based roadmap generator.

What it is (honestly): a hand-tuned content-based scorer, not a trained model. There is no
usage data yet, so there is nothing to train on. It walks the curriculum in its fixed
chapter/subtopic order (so prerequisites are always respected) and, inside each subtopic,
ranks the available resources by how well they match the 6 quiz sliders. Each resource is
described by its type, its title/description keywords, its length and its difficulty.
Once people use the site, ROADMAP_ITEM.status (todo/completed) is the training signal: the
weights below are the numbers to fit.

Quiz contract (QUIZ_QUESTION.question_id -> profile feature). Slider is 1..10.
  1 visual_rigor            1 = visual/intuitive      10 = formal proofs
  2 applied_theory          1 = hands-on code         10 = pure/abstract math
  3 calculus_affinity       1 = skip                  10 = deep dive
  4 stats_affinity          1 = skip                  10 = deep dive
  5 interactive_affinity    1 = reading/lectures      10 = sims and games
  6 history_open_affinity   1 = skip                  10 = deep dive
If you add or reorder quiz questions, update QUESTION_KEYS below.
"""

import re
from typing import List, Dict, Any, Optional

QUESTION_KEYS = {
    1: "visual_rigor",
    2: "applied_theory",
    3: "calculus_affinity",
    4: "stats_affinity",
    5: "interactive_affinity",
    6: "history_open_affinity",
}

# Per resource type: how visual/interactive/rigorous/hands-on it tends to be (0..1).
TYPE_WEIGHT_MAP = {
    "simulation":       {"applied": 0.8, "interactive": 1.0, "rigor": 0.2},
    "game":             {"applied": 0.7, "interactive": 1.0, "rigor": 0.1},
    "video":            {"applied": 0.5, "interactive": 0.2, "rigor": 0.4},
    "lecture":          {"applied": 0.4, "interactive": 0.1, "rigor": 0.8},
    "article":          {"applied": 0.5, "interactive": 0.2, "rigor": 0.6},
    "book":             {"applied": 0.4, "interactive": 0.0, "rigor": 0.85},
    "paper":            {"applied": 0.5, "interactive": 0.0, "rigor": 1.0},
    "problem_set":      {"applied": 0.6, "interactive": 0.4, "rigor": 0.9},
    "unsolved_problem": {"applied": 0.3, "interactive": 0.2, "rigor": 0.9},
}
DEFAULT_TYPE = {"applied": 0.5, "interactive": 0.3, "rigor": 0.5}

# Word patterns (prefix match on word boundary, so "data" does not match "database").
CALC_RE = re.compile(r"\b(calculus|jacobian|gradient|derivative|multivariable|differential)")
STATS_RE = re.compile(r"\b(statistic|covariance|pca|principal component|machine learning|data\b|probabilit|regression|recommender|neural|gaussian)")
HISTORY_RE = re.compile(r"\b(conjecture|history|historical|unsolved|open problem|landmark|original|classic)")
CODE_RE = re.compile(r"\b(python|numpy|julia|matlab|jupyter|notebook|code|coding|implement|algorithm|program|computational|numerical|executable)")
PURE_RE = re.compile(r"\b(proof|theorem|abstract|axiom|lemma|conjecture|rigorous|operator|vector space|formal)")
VISUAL_RE = re.compile(r"\b(visual|geometric|geometry|intuition|animat|interactive|picture|illustrat|draggable|drag|3d|grid)")

# Subtopics that are optional "enrichment": hidden if the slider is 1-2, extended if 9-10.
SUBTOPIC_GATES = [
    ("calculus_affinity", re.compile(r"\bcalculus")),
    ("stats_affinity", re.compile(r"\b(statistic|covariance|machine learning)")),
    ("history_open_affinity", re.compile(r"\b(open problem|unsolved|conjecture)")),
]
# Subtopics that collect whole courses or books get a bigger pool, so the choice is visible.
SUBTOPIC_QUOTA = [
    (re.compile(r"\b(full courses|free textbooks)"), 3),
]
SKIP_BELOW = 0.12      # slider 1 or 2
DEEP_DIVE_ABOVE = 0.88  # slider 9 or 10
DIVERSITY_SLACK = 0.10  # prefer a different resource type if it is nearly as good
SOURCE_PENALTY = 0.07   # per earlier pick from the same source, so one site does not take over
LONG_ITEM_MINUTES = 300  # a whole course or book rather than one lecture or article


def _text(resource: Dict[str, Any]) -> str:
    return " ".join(str(resource.get(k) or "") for k in ("title", "description")).lower()


def _closeness(pref: float, attr: float) -> float:
    """-1 (opposite) .. +1 (perfect match); 0 when the user is neutral and the attribute is extreme."""
    return (1.0 - abs(pref - attr) - 0.5) * 2.0


class RoadmapRecommender:
    def __init__(self):
        pass

    # ------------------------------------------------------------------ scoring
    def compute_resource_affinity(self, resource: Dict[str, Any], user_profile: Dict[str, float], progress: float = 0.5) -> float:
        """Higher = better fit. progress is 0 at the start of the roadmap and 1 at the end (gentler items first)."""
        res_type = str(resource.get("type") or "video").lower()
        t = TYPE_WEIGHT_MAP.get(res_type, DEFAULT_TYPE)
        text = _text(resource)

        pref = lambda key: user_profile.get(key, 0.5)
        score = 1.0

        # Q1 visual vs formal. The type says how rigorous the format usually is; the words in the
        # title/description say whether this particular item is picture-driven or proof-driven.
        rigor = t["rigor"]
        if VISUAL_RE.search(text):
            rigor -= 0.2
        if PURE_RE.search(text):
            rigor += 0.2
        rigor = max(0.0, min(1.0, rigor))
        score += 0.30 * _closeness(pref("visual_rigor"), rigor)

        # Q2 hands-on code vs pure math. Type gives the base, keywords nudge it.
        pureness = 1.0 - t["applied"]
        if CODE_RE.search(text):
            pureness -= 0.25
        if PURE_RE.search(text):
            pureness += 0.25
        pureness = max(0.0, min(1.0, pureness))
        score += 0.25 * _closeness(pref("applied_theory"), pureness)

        # Q5 reading vs interactive.
        interactive = t["interactive"]
        if re.search(r"\b(interactive|drag|explorable|simulat)", text):
            interactive = min(1.0, interactive + 0.2)
        score += 0.25 * _closeness(pref("interactive_affinity"), interactive)

        # Q3, Q4, Q6: topic emphasis. Above 5 boosts matching resources, below 5 pushes them down.
        if CALC_RE.search(text):
            score += 0.30 * (pref("calculus_affinity") - 0.5) * 2.0
        if STATS_RE.search(text):
            score += 0.30 * (pref("stats_affinity") - 0.5) * 2.0
        if res_type == "unsolved_problem" or HISTORY_RE.search(text):
            score += 0.30 * (pref("history_open_affinity") - 0.5) * 2.0

        # Difficulty: the level someone wants depends on how formal and abstract they like things,
        # and rises along the roadmap (an easy start, harder items later).
        try:
            difficulty = int(resource.get("difficulty") or 2)
        except (TypeError, ValueError):
            difficulty = 2
        appetite = 0.6 * pref("visual_rigor") + 0.4 * pref("applied_theory")
        target = 1 + (0.6 * appetite + 0.4 * progress) * 4
        score -= 0.07 * abs(difficulty - target)

        # Long items (a whole course or book) are a commitment. Interactive/hands-on readers
        # tolerate them less than people who like to sit with a formal text.
        try:
            minutes = int(resource.get("minutes") or 15)
        except (TypeError, ValueError):
            minutes = 15
        if minutes >= LONG_ITEM_MINUTES:
            score += 0.06 * (pref("visual_rigor") - 0.5)

        return max(score, 0.01)

    def parse_quiz_answers(self, answers: Optional[Dict[Any, Any]]) -> Dict[str, float]:
        """Slider 1..10 -> 0..1. Missing, non-numeric or out-of-range values become neutral/clamped."""
        answers = answers if isinstance(answers, dict) else {}

        def norm(qid: int) -> float:
            raw = answers.get(qid)
            if raw is None:
                raw = answers.get(str(qid))
            try:
                v = float(raw)
            except (TypeError, ValueError):
                v = 5.0
            if v != v:  # NaN
                v = 5.0
            v = max(1.0, min(10.0, v))
            return (v - 1.0) / 9.0

        return {key: norm(qid) for qid, key in QUESTION_KEYS.items()}

    # --------------------------------------------------------------- generation
    def generate_roadmap(
        self,
        chapters: List[Dict[str, Any]],
        subtopics: List[Dict[str, Any]],
        chapter_subtopics: List[Dict[str, Any]],
        resources: List[Dict[str, Any]],
        subtopic_resources: List[Dict[str, Any]],
        quiz_answers: Dict[Any, Any],
        items_per_subtopic: int = 2,
    ) -> List[Dict[str, Any]]:
        """
        1. Chapters in chapter.sort_order, subtopics in chapter_subtopic.sort_order (fixed prerequisite order).
        2. Optional enrichment subtopics (calculus / statistics / open problems) are skipped when the matching
           slider is 1-2 and get one extra resource when it is 9-10.
        3. Inside a subtopic, resources are ranked by affinity (see compute_resource_affinity); a different type
           is preferred when nearly as good, and a source that was already used often loses a little.
        4. A resource appears at most once in the whole roadmap.
        5. Subtopics that collect whole courses/books (chapter "Start Here") show 3 items instead of 2.
        """
        profile = self.parse_quiz_answers(quiz_answers)

        res_by_id = {r["resource_id"]: r for r in resources}
        sub_by_id = {s["subtopic_id"]: s for s in subtopics}

        subtopic_to_res_ids: Dict[int, List[int]] = {}
        for sr in subtopic_resources:
            subtopic_to_res_ids.setdefault(sr["subtopic_id"], []).append(sr["resource_id"])

        chapter_to_subs: Dict[int, List[Dict[str, Any]]] = {}
        for cs in sorted(chapter_subtopics, key=lambda x: (x.get("chapter_id", 0), x.get("sort_order", 0))):
            sub = sub_by_id.get(cs["subtopic_id"])
            if sub:
                chapter_to_subs.setdefault(cs["chapter_id"], []).append(sub)

        items: List[Dict[str, Any]] = []
        used: set = set()
        source_counts: Dict[str, int] = {}
        order = 1

        # How far along the roadmap a chapter is (0..1), counting only the regular chapters.
        # A chapter with sort_order 0 is the "start here" block and gets a neutral 0.5.
        ordered_chapters = sorted(chapters, key=lambda c: (c.get("sort_order", 0), c.get("chapter_id", 0)))
        regular = [c["chapter_id"] for c in ordered_chapters if c.get("sort_order", 1) > 0]

        for chapter in ordered_chapters:
            if chapter["chapter_id"] in regular and len(regular) > 1:
                progress = regular.index(chapter["chapter_id"]) / (len(regular) - 1)
            else:
                progress = 0.5
            for sub in chapter_to_subs.get(chapter["chapter_id"], []):
                name = str(sub.get("name") or "").lower()
                quota = items_per_subtopic
                for pattern, size in SUBTOPIC_QUOTA:
                    if pattern.search(name):
                        quota = max(quota, size)
                skip = False
                for key, pattern in SUBTOPIC_GATES:
                    if pattern.search(name):
                        if profile[key] <= SKIP_BELOW:
                            skip = True
                        elif profile[key] >= DEEP_DIVE_ABOVE:
                            quota += 1
                if skip:
                    continue

                scored = []
                for r_id in subtopic_to_res_ids.get(sub["subtopic_id"], []):
                    res = res_by_id.get(r_id)
                    if res and r_id not in used:
                        scored.append((self.compute_resource_affinity(res, profile, progress), r_id, res))

                chosen: List[Dict[str, Any]] = []
                while scored and len(chosen) < quota:
                    # Re-rank each round: a source that was already used a lot loses a little.
                    ranked = sorted(
                        ((sc - SOURCE_PENALTY * source_counts.get(str(res.get("source_name") or ""), 0), r_id, res) for sc, r_id, res in scored),
                        key=lambda x: (-x[0], x[1]),  # best first, ties by id (deterministic)
                    )
                    pick = ranked[0]
                    if chosen:
                        seen_types = {str(c.get("type")) for c in chosen}
                        for cand in ranked:
                            if str(cand[2].get("type")) not in seen_types and pick[0] - cand[0] <= DIVERSITY_SLACK:
                                pick = cand
                                break
                    scored = [x for x in scored if x[1] != pick[1]]
                    chosen.append(pick[2])
                    source_counts[str(pick[2].get("source_name") or "")] = source_counts.get(str(pick[2].get("source_name") or ""), 0) + 1

                for res in chosen:
                    used.add(res["resource_id"])
                    items.append({
                        "resource_id": res["resource_id"],
                        "sort_order": order,
                        "status": "todo",
                        "chapter_id": chapter["chapter_id"],
                        "chapter_name": chapter.get("name"),
                        "subtopic_id": sub["subtopic_id"],
                        "subtopic_name": sub.get("name"),
                        "resource_title": res.get("title"),
                        "resource_type": res.get("type"),
                        "resource_url": res.get("url"),
                        "minutes": res.get("minutes"),
                        "difficulty": res.get("difficulty"),
                        "description": res.get("description") or "",
                        "source_name": res.get("source_name") or "",
                    })
                    order += 1

        return items
