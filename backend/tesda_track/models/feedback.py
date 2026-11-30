"""Learners' answers to "Are you satisfied with this recommendation?", with the numbers behind each recommendation.

Neither the goal's words nor the account are kept with an answer: the goal only as a keyed hash. That is enough to
measure how well matching does, and to recalibrate it, without keeping a record of what anyone typed. A learner who
chooses to share their goal's words gives a SharedGoal, kept apart from the answer.
"""
import uuid
from datetime import date, datetime

from sqlalchemy import CheckConstraint, Column, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel

from tesda_track.models.base import one_of, timestamp_field
from tesda_track.models.stats import GOAL_ORIGINS

FEEDBACK_REASONS = ("wrong_qualification", "readiness_off", "pathway_not_helpful")
# The privacy policy's version (frontend features/privacy/notice.ts) that tells learners what sharing a goal means.
SHARED_GOAL_CONSENT = "2026-10-21"
SUGGESTION_REASONS = ("wrong_qualification", "wrong_center", "outdated_information", "not_relevant", "other")


class SuggestionFeedback(SQLModel, table=True):
    """Feedback for a single result, keyed by an anonymous, per-result receipt."""
    __tablename__ = "suggestion_feedback"
    __table_args__ = (
        CheckConstraint(one_of("result_kind", ("qualification", "training", "assessment")), name="kind_valid"),
        CheckConstraint(
            f"(action = 'rating' AND helpful IS NOT NULL AND reason IS NULL AND shared_goal IS NULL) OR "
            f"(action = 'report' AND helpful IS NULL AND reason IS NOT NULL AND {one_of('reason', SUGGESTION_REASONS)})",
            name="action_valid",
        ),
    )

    receipt: uuid.UUID = Field(primary_key=True)
    action: str = Field(primary_key=True, sa_type=String(6))
    result_kind: str = Field(sa_type=String(13))
    result_key: str = Field(sa_type=String(40))
    result_name: str = Field(sa_type=Text)
    qualification_code: str | None = Field(default=None, sa_type=String(40))
    helpful: bool | None = None
    reason: str | None = Field(default=None, sa_type=String(24))
    shared_goal: str | None = Field(default=None, sa_type=String(1000))
    created_at: datetime = timestamp_field()


class RecommendationFeedback(SQLModel, table=True):
    __tablename__ = "recommendation_feedback"
    __table_args__ = (
        CheckConstraint(one_of("reason", FEEDBACK_REASONS), name="reason_valid"),
        CheckConstraint("reason IS NULL OR NOT satisfied", name="reason_only_when_unsatisfied"),
        CheckConstraint("wanted_qualification_id IS NULL OR reason = 'wrong_qualification'",
                        name="wanted_only_when_wrong"),
        CheckConstraint(f"origin IS NULL OR {one_of('origin', GOAL_ORIGINS)}", name="origin_valid"),
        CheckConstraint("search_mode IS NULL OR search_mode IN ('goal', 'skills')", name="search_mode_valid"),
    )

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    satisfied: bool
    reason: str | None = Field(default=None, sa_type=String(30))
    qualification_id: int = Field(foreign_key="qualification.id", ondelete="RESTRICT", index=True)
    # After "It's the wrong qualification for my goal", the one the learner says they wanted (optional). The
    # convention's name for this key is longer than PostgreSQL's 63 characters, so it is named here.
    wanted_qualification_id: int | None = Field(default=None, sa_column=Column(
        Integer, ForeignKey("qualification.id", ondelete="RESTRICT",
                            name="fk_recommendation_feedback_wanted_qualification"), nullable=True))
    query_hash: str = Field(sa_type=String(64))
    signed_in: bool
    # From the TSP webview: typed there or a tapped TSP profile suggestion. None elsewhere and before it was recorded.
    origin: str | None = Field(default=None, sa_type=String(10))
    # The learner's situation, as matching read it.
    intent: str = Field(sa_type=String(40))
    experience_years: float | None = None
    has_certification: bool | None = None
    # What the learner was shown: how many matches, and the chosen one's place (1 = top) and score among them.
    # No place means the learner picked it from the library.
    match_count: int
    rank: int | None = None
    score: int | None = None
    # The evidence for the chosen qualification, whatever its place: keyword strength (0..1), and its meaning
    # similarity's z-score against the catalog, the number the semantic band is calibrated on (None without the model).
    keyword: float
    z_score: float | None = None
    model: str | None = Field(default=None, sa_type=String(100))
    params: dict | None = Field(default=None, sa_type=JSONB)
    # How the learner searched: "goal" (a sentence) or "skills" (a list of skills or job titles). None before 0027.
    search_mode: str | None = Field(default=None, sa_type=String(10))
    readiness_score: float
    readiness_level: str = Field(sa_type=String(30))
    created_at: datetime = timestamp_field()
    updated_at: datetime = timestamp_field(on_update=True)


class SharedGoal(SQLModel, table=True):
    """A goal's words that a learner chose to share after rating its recommendation, labelled with the qualification
    they say fits, for testing and training matching (backend/training/learner.py collects them for review).

    Linked to no account and no answer, and dated only by the day: the answer's numbers stay unjoinable with the words.
    """
    __tablename__ = "shared_goal"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    goal: str = Field(sa_type=String(1000))
    # The one the learner was satisfied with, or the one they wanted instead of the recommendation.
    qualification_id: int = Field(foreign_key="qualification.id", ondelete="RESTRICT")
    # After "wrong qualification", the one they were recommended: a known wrong answer for this goal.
    shown_qualification_id: int | None = Field(default=None, foreign_key="qualification.id", ondelete="RESTRICT")
    consent_version: str = Field(sa_type=String(20))
    shared_on: date


VISIT_KINDS = ("training", "assessment")
VISIT_DECISIONS = ("yes", "maybe", "no")
VISIT_REASONS = ("too_far", "cost", "schedule", "not_what_i_need", "other")


class VisitFeedback(SQLModel, table=True):
    """The last step of a search: after seeing a center's details and how to get there, how satisfied the learner is,
    whether they plan to go, why not, and anything they want to say.

    Keyed by an anonymous receipt the browser makes, so later answers (the decision, a comment) update the same row.
    No account, no goal text and no location are kept; only whether the learner was signed in.
    """
    __tablename__ = "visit_feedback"
    __table_args__ = (
        CheckConstraint(one_of("center_kind", VISIT_KINDS), name="kind_valid"),
        CheckConstraint("rating BETWEEN 1 AND 5", name="rating_valid"),
        CheckConstraint(f"decision IS NULL OR {one_of('decision', VISIT_DECISIONS)}", name="decision_valid"),
        CheckConstraint(f"reason IS NULL OR (decision IN ('maybe', 'no') AND {one_of('reason', VISIT_REASONS)})",
                        name="reason_valid"),
    )

    receipt: uuid.UUID = Field(primary_key=True)
    center_kind: str = Field(sa_type=String(10))
    center_key: str = Field(sa_type=String(40), index=True)
    center_name: str = Field(sa_type=Text)
    qualification_code: str | None = Field(default=None, sa_type=String(40))
    rating: int
    decision: str | None = Field(default=None, sa_type=String(5))
    reason: str | None = Field(default=None, sa_type=String(20))
    comment: str | None = Field(default=None, sa_type=String(500))
    # Whether the route was drawn on the map (or the learner opened Google Maps) before answering.
    routed: bool
    signed_in: bool
    created_at: datetime = timestamp_field()
    updated_at: datetime = timestamp_field(on_update=True)
