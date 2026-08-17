ALTER TABLE item_posts
    ADD COLUMN resolved_at TIMESTAMP(6);

UPDATE item_posts
SET resolved_at = closed_at
WHERE item_status = 'RESOLVED'
  AND resolved_at IS NULL
  AND closed_at IS NOT NULL;

UPDATE item_posts
SET closed_at = NULL
WHERE item_status = 'RESOLVED';

ALTER TABLE reports
    DROP CONSTRAINT ck_reports_status;

UPDATE reports
SET status = 'ACTION_TAKEN'
WHERE status = 'RESOLVED';

UPDATE reports
SET reason = upper(regexp_replace(btrim(reason), '[^A-Za-z0-9]+', '_', 'g'));

UPDATE reports
SET reason = 'OTHER'
WHERE reason NOT IN (
    'SPAM',
    'SCAM',
    'INAPPROPRIATE_CONTENT',
    'PERSONAL_INFORMATION',
    'DUPLICATE',
    'MISLEADING_INFORMATION',
    'OTHER'
);

UPDATE reports
SET description = left(description, 1000)
WHERE description IS NOT NULL
  AND length(description) > 1000;

ALTER TABLE reports
    ALTER COLUMN item_post_id SET NOT NULL,
    ALTER COLUMN reason TYPE VARCHAR(60),
    ALTER COLUMN description TYPE VARCHAR(1000),
    ADD CONSTRAINT ck_reports_reason CHECK (
        reason IN (
            'SPAM',
            'SCAM',
            'INAPPROPRIATE_CONTENT',
            'PERSONAL_INFORMATION',
            'DUPLICATE',
            'MISLEADING_INFORMATION',
            'OTHER'
        )
    ),
    ADD CONSTRAINT ck_reports_status CHECK (
        status IN ('PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN')
    );

CREATE INDEX idx_item_posts_resolved_at
    ON item_posts (resolved_at);

CREATE INDEX idx_reports_reporter_id
    ON reports (reporter_user_id);

CREATE INDEX idx_reports_item_id
    ON reports (item_post_id);

CREATE INDEX idx_reports_created_at
    ON reports (created_at);

CREATE UNIQUE INDEX ux_reports_pending_reporter_item
    ON reports (reporter_user_id, item_post_id)
    WHERE status = 'PENDING';
