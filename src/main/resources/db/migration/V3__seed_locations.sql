-- Generic development-only location hierarchy.
-- Replace or extend this data through later migrations when real campus names are approved.
WITH campus AS (
    INSERT INTO locations (name, code, location_type, parent_id, description, is_active, created_at, updated_at)
    VALUES (
        'Development Campus',
        'DEV-CAMPUS',
        'CAMPUS',
        NULL,
        'Generic development campus placeholder.',
        TRUE,
        TIMESTAMP '2026-01-01 00:00:00.000000',
        TIMESTAMP '2026-01-01 00:00:00.000000'
    )
    RETURNING id
),
building AS (
    INSERT INTO locations (name, code, location_type, parent_id, description, is_active, created_at, updated_at)
    SELECT
        'Development Building A',
        'DEV-BLDG-A',
        'BUILDING',
        campus.id,
        'Generic development building placeholder.',
        TRUE,
        TIMESTAMP '2026-01-01 00:00:00.000000',
        TIMESTAMP '2026-01-01 00:00:00.000000'
    FROM campus
    RETURNING id
),
floor AS (
    INSERT INTO locations (name, code, location_type, parent_id, description, is_active, created_at, updated_at)
    SELECT
        'Development Floor 1',
        'DEV-BLDG-A-F1',
        'FLOOR',
        building.id,
        'Generic development floor placeholder.',
        TRUE,
        TIMESTAMP '2026-01-01 00:00:00.000000',
        TIMESTAMP '2026-01-01 00:00:00.000000'
    FROM building
    RETURNING id
)
INSERT INTO locations (name, code, location_type, parent_id, description, is_active, created_at, updated_at)
SELECT
    'Development Student Support Area',
    'DEV-BLDG-A-F1-SS',
    'AREA',
    floor.id,
    'Generic development area placeholder for lost-and-found support workflows.',
    TRUE,
    TIMESTAMP '2026-01-01 00:00:00.000000',
    TIMESTAMP '2026-01-01 00:00:00.000000'
FROM floor;
