BEGIN;

-- ============================================================
-- Evantra Platform Initialization
--
-- Establishes the application schemas.
-- No tables are created.
-- No data is moved.
-- ============================================================

CREATE SCHEMA IF NOT EXISTS identity;

CREATE SCHEMA IF NOT EXISTS storeforge;

CREATE SCHEMA IF NOT EXISTS headquarters;

COMMIT;