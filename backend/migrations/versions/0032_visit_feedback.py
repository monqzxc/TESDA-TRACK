"""Satisfaction, go-or-not decision and comments at the end of a search, after a center's route is shown."""

import sqlalchemy as sa
from alembic import op

revision = "0032"
down_revision = "0031"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "visit_feedback",
        sa.Column("receipt", sa.Uuid(), nullable=False),
        sa.Column("center_kind", sa.String(10), nullable=False),
        sa.Column("center_key", sa.String(40), nullable=False),
        sa.Column("center_name", sa.Text(), nullable=False),
        sa.Column("qualification_code", sa.String(40), nullable=True),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("decision", sa.String(5), nullable=True),
        sa.Column("reason", sa.String(20), nullable=True),
        sa.Column("comment", sa.String(500), nullable=True),
        sa.Column("routed", sa.Boolean(), nullable=False),
        sa.Column("signed_in", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("center_kind IN ('training', 'assessment')", name=op.f("ck_visit_feedback_kind_valid")),
        sa.CheckConstraint("rating BETWEEN 1 AND 5", name=op.f("ck_visit_feedback_rating_valid")),
        sa.CheckConstraint("decision IS NULL OR decision IN ('yes', 'maybe', 'no')",
                           name=op.f("ck_visit_feedback_decision_valid")),
        sa.CheckConstraint(
            "reason IS NULL OR (decision IN ('maybe', 'no') AND reason IN "
            "('too_far', 'cost', 'schedule', 'not_what_i_need', 'other'))",
            name=op.f("ck_visit_feedback_reason_valid"),
        ),
        sa.PrimaryKeyConstraint("receipt", name=op.f("pk_visit_feedback")),
    )
    op.create_index(op.f("ix_visit_feedback_center_key"), "visit_feedback", ["center_key"])


def downgrade():
    op.drop_index(op.f("ix_visit_feedback_center_key"), table_name="visit_feedback")
    op.drop_table("visit_feedback")
