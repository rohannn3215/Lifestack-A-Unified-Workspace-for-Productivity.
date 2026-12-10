-- LifeStack V5: Daily Job Applications Tracker

CREATE TABLE job_applications (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    applied_on   VARCHAR(40)  NOT NULL
        CHECK (applied_on IN ('GMAIL', 'LINKEDIN', 'NAUKARI', 'COMPANY_CAREER', 'INDEED', 'UNSTOP', 'WELLFOUND', 'BUILT_IN')),
    applied_date DATE         NOT NULL,
    notes        TEXT,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_job_applications_user_date
    ON job_applications (user_id, applied_date DESC, created_at DESC);
