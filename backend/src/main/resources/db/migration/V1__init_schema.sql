-- LifeStack Initial Schema (V1)
-- PostgreSQL 15+ (gen_random_uuid() built-in)

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE tasks (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title        VARCHAR(255) NOT NULL,
    description  TEXT,
    task_date    DATE         NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'COMPLETED', 'CANCELLED')),
    priority     VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM'
        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    completed_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_user_date ON tasks (user_id, task_date);
CREATE INDEX idx_tasks_user_status_date ON tasks (user_id, status, task_date);

CREATE TABLE goals (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    target_date DATE,
    status      VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'COMPLETED', 'ARCHIVED')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_goals_user_status ON goals (user_id, status);
CREATE INDEX idx_goals_user_target_date ON goals (user_id, target_date);

CREATE TABLE milestones (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id      UUID         NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    title        VARCHAR(255) NOT NULL,
    weight       INTEGER      NOT NULL DEFAULT 1 CHECK (weight > 0),
    is_completed BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_milestones_goal_id ON milestones (goal_id);

CREATE TABLE technologies (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name       VARCHAR(120) NOT NULL,
    category   VARCHAR(100) NOT NULL,
    level      VARCHAR(40)  NOT NULL DEFAULT 'BEGINNER'
        CHECK (level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_technologies_user_name_lower ON technologies (user_id, LOWER(name));
CREATE INDEX idx_technologies_user_category ON technologies (user_id, category);

CREATE TABLE technology_topics (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    technology_id UUID         NOT NULL REFERENCES technologies(id) ON DELETE CASCADE,
    title         VARCHAR(200) NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'COMPLETED')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_technology_topics_tech_status ON technology_topics (technology_id, status);

CREATE TABLE code_files (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id  UUID         REFERENCES code_files(id) ON DELETE CASCADE,
    name       VARCHAR(255) NOT NULL,
    type       VARCHAR(10)  NOT NULL CHECK (type IN ('FOLDER', 'FILE')),
    language   VARCHAR(60),
    content    TEXT,
    github_url VARCHAR(500),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_code_files_folder_fields CHECK (
        (type = 'FOLDER' AND language IS NULL AND content IS NULL) OR (type = 'FILE')
    ),
    CONSTRAINT chk_code_files_max_size CHECK (
        content IS NULL OR octet_length(content) <= 512000
    )
);

CREATE UNIQUE INDEX uq_code_files_root_name
    ON code_files (user_id, LOWER(name))
    WHERE parent_id IS NULL;

CREATE UNIQUE INDEX uq_code_files_parent_name
    ON code_files (user_id, parent_id, LOWER(name))
    WHERE parent_id IS NOT NULL;

CREATE INDEX idx_code_files_user_parent ON code_files (user_id, parent_id);
CREATE INDEX idx_code_files_user_updated ON code_files (user_id, updated_at DESC);
CREATE INDEX idx_code_files_user_type_name ON code_files (user_id, type, LOWER(name));
