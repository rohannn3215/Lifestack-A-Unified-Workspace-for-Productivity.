-- LifeStack V6: Multi-user roles, auth provider, login tracking, and activity logs

ALTER TABLE users
    ADD COLUMN role          VARCHAR(20) NOT NULL DEFAULT 'USER'
        CHECK (role IN ('OWNER', 'USER')),
    ADD COLUMN auth_provider VARCHAR(20) NOT NULL DEFAULT 'EMAIL'
        CHECK (auth_provider IN ('EMAIL', 'GOOGLE')),
    ADD COLUMN last_login_at TIMESTAMPTZ,
    ADD COLUMN login_count   INTEGER     NOT NULL DEFAULT 0;

UPDATE users
SET role = 'OWNER'
WHERE LOWER(email) = 'rohanjadhav41247@gmail.com';

CREATE TABLE user_activity_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(40)  NOT NULL,
    description VARCHAR(255) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_activity_logs_created_at
    ON user_activity_logs (created_at DESC);

CREATE INDEX idx_user_activity_logs_user_id
    ON user_activity_logs (user_id, created_at DESC);
