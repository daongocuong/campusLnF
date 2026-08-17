ALTER TABLE item_posts
    ALTER COLUMN moderation_status SET DEFAULT 'PENDING',
    DROP CONSTRAINT IF EXISTS ck_item_posts_moderation_status,
    ADD CONSTRAINT ck_item_posts_moderation_status CHECK (
        moderation_status IN ('PENDING', 'VISIBLE', 'HIDDEN')
    );
