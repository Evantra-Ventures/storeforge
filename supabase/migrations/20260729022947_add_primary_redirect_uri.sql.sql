BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Client Redirect URIs
--
-- Adds support for a primary
-- redirect URI for each client.
-- ============================================================

ALTER TABLE identity.client_redirect_uris

ADD COLUMN primary_redirect BOOLEAN
NOT NULL
DEFAULT FALSE;

COMMIT;