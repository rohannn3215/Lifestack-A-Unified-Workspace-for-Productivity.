ALTER TABLE tasks
    ADD COLUMN IF NOT EXISTS is_daily BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS recurrence_group_id UUID;

CREATE INDEX IF NOT EXISTS idx_tasks_user_daily
    ON tasks (user_id, is_daily, task_date);

CREATE UNIQUE INDEX IF NOT EXISTS uq_tasks_recurrence_group_date
    ON tasks (recurrence_group_id, task_date)
    WHERE recurrence_group_id IS NOT NULL;
