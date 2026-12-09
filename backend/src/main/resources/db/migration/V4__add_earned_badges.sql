CREATE TABLE IF NOT EXISTS earned_badges (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_type  VARCHAR(30)  NOT NULL CHECK (badge_type IN ('WEEKLY_GOLD', 'MONTHLY_PLATINUM')),
    period_key  VARCHAR(20)  NOT NULL,
    title       VARCHAR(120) NOT NULL,
    subtitle    VARCHAR(200),
    earned_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_earned_badges_user_type_period
    ON earned_badges (user_id, badge_type, period_key);

CREATE INDEX IF NOT EXISTS idx_earned_badges_user_earned
    ON earned_badges (user_id, earned_at DESC);
