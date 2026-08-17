ALTER TABLE item_posts
    ADD COLUMN location VARCHAR(255);

UPDATE item_posts item
SET location = LEFT(
        BTRIM(CONCAT_WS(
                ' - ',
                NULLIF(BTRIM(location.name), ''),
                NULLIF(BTRIM(item.location_note), '')
        )),
        255
    )
FROM locations location
WHERE item.location_id = location.id
  AND item.location IS NULL;

ALTER TABLE item_posts
    ALTER COLUMN location SET NOT NULL,
    ADD CONSTRAINT ck_item_posts_location_not_blank CHECK (length(btrim(location)) > 0);

DROP INDEX IF EXISTS idx_item_posts_location_event_time;

ALTER TABLE item_posts
    DROP CONSTRAINT IF EXISTS fk_item_posts_location_id,
    DROP COLUMN location_id;

CREATE INDEX idx_item_posts_location_event_time
    ON item_posts (location, event_time);
