ALTER TABLE item_posts
    DROP CONSTRAINT IF EXISTS ck_item_posts_item_status,
    ADD CONSTRAINT ck_item_posts_item_status CHECK (
        item_status IN ('ACTIVE', 'RESOLVED', 'EXPIRED', 'CLOSED', 'DELETED')
    );

ALTER TABLE audit_logs
    DROP CONSTRAINT IF EXISTS ck_audit_logs_action,
    ADD CONSTRAINT ck_audit_logs_action CHECK (
        action IN (
            'ITEM_HIDDEN',
            'ITEM_DELETED',
            'ITEM_RESTORED',
            'REPORT_IN_REVIEW',
            'REPORT_RESOLVED',
            'REPORT_REJECTED',
            'USER_SUSPENDED',
            'USER_ACTIVATED',
            'USER_ROLE_CHANGED'
        )
    );
