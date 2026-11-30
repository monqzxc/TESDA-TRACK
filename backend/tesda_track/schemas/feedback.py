import uuid
from datetime import datetime
from typing import Literal

from pydantic import UUID4, BaseModel, ConfigDict, Field, model_validator

from tesda_track.schemas.analysis import (
    ORIGIN_DESCRIPTION,
    AnswerCode,
    GoalOrigin,
    GoalText,
    Profile,
    SearchMode,
)

FeedbackReason = Literal["wrong_qualification", "readiness_off", "pathway_not_helpful"]


class FeedbackCreate(BaseModel):
    """The recommendation as the finder asked for it, so the API can work it out again. The goal isn't kept."""
    query: GoalText
    profile: Profile = Field(description="The profile the matches were asked with, follow-up answers included")
    qualification_code: str = Field(max_length=40)
    answers: dict[int, AnswerCode] = Field(max_length=100, description="The readiness answers the result came from")
    satisfied: bool
    origin: GoalOrigin | None = Field(default=None, description=ORIGIN_DESCRIPTION)
    mode: SearchMode = "goal"


class FeedbackReasonUpdate(BaseModel):
    """Each update replaces the reason and the wanted qualification given before."""
    reason: FeedbackReason
    wanted_qualification_code: str | None = Field(
        default=None, max_length=40,
        description='With "wrong_qualification" only: the qualification the learner wanted instead')

    @model_validator(mode="after")
    def wanted_only_when_wrong(self) -> "FeedbackReasonUpdate":
        if self.wanted_qualification_code is not None and self.reason != "wrong_qualification":
            raise ValueError("A wanted qualification goes only with the reason wrong_qualification.")
        return self


class FeedbackPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    satisfied: bool
    reason: FeedbackReason | None
    wanted_qualification_code: str | None = None


class SharedGoalCreate(BaseModel):
    """The goal's words, as they were rated, which the learner agreed to share to improve matching."""
    goal: GoalText
    consent: Literal[True] = Field(description="The learner ticked the box agreeing to share them")


SuggestionKind = Literal["qualification", "training", "assessment"]
SuggestionReason = Literal["wrong_qualification", "wrong_center", "outdated_information", "not_relevant", "other"]


class SuggestionTarget(BaseModel):
    model_config = ConfigDict(extra="forbid")

    receipt: UUID4
    result_kind: SuggestionKind
    result_key: str = Field(min_length=1, max_length=40)
    qualification_code: str | None = Field(default=None, min_length=1, max_length=40)


class SuggestionRating(SuggestionTarget):
    action: Literal["rating"]
    helpful: bool


class SuggestionReport(SuggestionTarget):
    action: Literal["report"]
    reason: SuggestionReason
    shared_goal: SharedGoalCreate | None = None


class SuggestionReportPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    receipt: uuid.UUID
    result_kind: SuggestionKind
    result_key: str
    result_name: str
    qualification_code: str | None
    reason: SuggestionReason
    shared_goal: str | None
    created_at: datetime


VisitKind = Literal["training", "assessment"]
VisitDecision = Literal["yes", "maybe", "no"]
VisitReason = Literal["too_far", "cost", "schedule", "not_what_i_need", "other"]


class VisitFeedbackCreate(BaseModel):
    """The learner's answers at the end of a search. Sent again, with the same receipt, as they add more."""
    model_config = ConfigDict(extra="forbid")

    receipt: UUID4
    center_kind: VisitKind
    center_key: str = Field(min_length=1, max_length=40)
    qualification_code: str | None = Field(default=None, min_length=1, max_length=40)
    rating: int = Field(ge=1, le=5, description="1 = not helpful at all, 5 = very helpful")
    decision: VisitDecision | None = Field(default=None, description="Will the learner go to this center?")
    reason: VisitReason | None = Field(default=None, description='With "maybe" or "no" only: why not')
    comment: str | None = Field(default=None, max_length=500)
    routed: bool = Field(description="The route was shown, or Google Maps opened, before answering")

    @model_validator(mode="after")
    def tidy(self) -> "VisitFeedbackCreate":
        if self.reason is not None and self.decision not in ("maybe", "no"):
            raise ValueError('A reason goes only with the decision "maybe" or "no".')
        if self.comment is not None:
            self.comment = self.comment.strip() or None
        return self


class VisitFeedbackPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    receipt: uuid.UUID
    center_kind: VisitKind
    center_key: str
    center_name: str
    qualification_code: str | None
    rating: int
    decision: VisitDecision | None
    reason: VisitReason | None
    comment: str | None
    routed: bool
    signed_in: bool
    created_at: datetime
    updated_at: datetime


class VisitCenterSummary(BaseModel):
    center_kind: VisitKind
    center_key: str
    center_name: str
    answers: int
    average_rating: float
    going: int = Field(description='Answers of "yes"')


class VisitFeedbackSummary(BaseModel):
    answers: int
    average_rating: float | None
    decisions: dict[str, int] = Field(description="yes, maybe, no and unanswered")
    reasons: dict[str, int]
    comments: int
    centers: list[VisitCenterSummary] = Field(description="The 10 centers with the most answers")


class VisitFeedbackInbox(BaseModel):
    summary: VisitFeedbackSummary
    entries: list[VisitFeedbackPublic]
