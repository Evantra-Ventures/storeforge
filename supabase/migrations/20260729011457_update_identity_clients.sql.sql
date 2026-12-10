BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Client Secret Lifecycle
--
-- Adds support for secret rotation,
-- expiration, revocation and auditing.
-- ============================================================

ALTER TABLE identity.clients

ADD COLUMN IF NOT EXISTS secret_last_rotated_at TIMESTAMPTZ,

ADD COLUMN IF NOT EXISTS secret_expires_at TIMESTAMPTZ,

ADD COLUMN IF NOT EXISTS secret_revoked_at TIMESTAMPTZ,

ADD COLUMN IF NOT EXISTS secret_version INTEGER
NOT NULL DEFAULT 1;

COMMIT;