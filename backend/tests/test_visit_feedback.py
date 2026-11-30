import uuid

import pytest
from sqlmodel import select
from tesda_track.models import TrainingProvider, VisitFeedback

PATH = "/api/v1/feedback/visits"
HEADERS = {"X-Requested-With": "XMLHttpRequest"}


@pytest.fixture
def center(session):
    provider = TrainingProvider(name="Truck Driving Academy", region_code="NCR")
    session.add(provider)
    session.flush()
    return provider


@pytest.fixture
def answer(center):
    return {"receipt": str(uuid.uuid4()), "center_kind": "training", "center_key": str(center.id),
            "rating": 4, "routed": True}


def test_answers_build_up_on_one_receipt_without_an_account_link(client, session, answer, learner, center):
    assert client.post(PATH, json=answer, headers=HEADERS).status_code == 204
    later = {**answer, "decision": "no", "reason": "too_far", "comment": "  Malayo po sa amin.  "}
    assert client.post(PATH, json=later, headers={**HEADERS, **learner}).status_code == 204
    [saved] = session.exec(select(VisitFeedback)).all()
    session.refresh(saved)
    assert (saved.rating, saved.decision, saved.reason, saved.comment) == (4, "no", "too_far", "Malayo po sa amin.")
    assert saved.center_name == center.name
    assert saved.signed_in is True
    assert not hasattr(saved, "learner_id")


@pytest.mark.parametrize("change", [
    {"rating": 0}, {"rating": 6}, {"decision": "yes", "reason": "cost"}, {"reason": "cost"},
    {"comment": "x" * 501}, {"center_kind": "qualification"}, {"goal": "secret"},
])
def test_rejects_invalid_answers(client, answer, change):
    assert client.post(PATH, json={**answer, **change}, headers=HEADERS).status_code == 422


def test_needs_the_header_a_real_center_and_one_center_per_receipt(client, session, answer, center):
    assert client.post(PATH, json=answer).status_code == 403
    assert client.post(PATH, json={**answer, "center_key": "100000000"}, headers=HEADERS).status_code == 404
    assert client.post(PATH, json={**answer, "qualification_code": "NOPE-NC-IX"}, headers=HEADERS).status_code == 404
    assert client.post(PATH, json=answer, headers=HEADERS).status_code == 204
    other = TrainingProvider(name="Other Center", region_code="NCR")
    session.add(other)
    session.flush()
    assert client.post(PATH, json={**answer, "center_key": str(other.id)}, headers=HEADERS).status_code == 409


def test_only_admins_see_the_summary(client, session, answer, admin, learner):
    for rating, decision, reason in [(5, "yes", None), (2, "no", "cost"), (3, None, None)]:
        body = {**answer, "receipt": str(uuid.uuid4()), "rating": rating, "decision": decision, "reason": reason,
                "comment": "Ok" if decision == "yes" else None}
        assert client.post(PATH, json=body, headers=HEADERS).status_code == 204
    assert client.get(PATH).status_code == 401
    assert client.get(PATH, headers=learner).status_code == 403
    response = client.get(PATH, headers=admin)
    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store"
    summary = response.json()["summary"]
    assert summary["answers"] == 3
    assert summary["average_rating"] == pytest.approx(3.33)
    assert summary["decisions"] == {"yes": 1, "maybe": 0, "no": 1, "unanswered": 1}
    assert summary["reasons"]["cost"] == 1
    assert summary["comments"] == 1
    assert summary["centers"][0]["answers"] == 3 and summary["centers"][0]["going"] == 1
    assert len(response.json()["entries"]) == 3

