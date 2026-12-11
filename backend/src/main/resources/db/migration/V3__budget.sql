-- Monthly spending limits: one per category (its whole branch), plus one
-- overall limit with no category.
CREATE TABLE budget (
    id             UUID PRIMARY KEY,
    category_id    UUID           REFERENCES category (id) ON DELETE CASCADE,
    monthly_amount NUMERIC(18, 2) NOT NULL CHECK (monthly_amount > 0),
    created_at     TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ    NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX budget_category_key ON budget (category_id) WHERE category_id IS NOT NULL;
CREATE UNIQUE INDEX budget_overall_key ON budget ((category_id IS NULL)) WHERE category_id IS NULL;
