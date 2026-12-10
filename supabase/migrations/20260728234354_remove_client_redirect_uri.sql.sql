BEGIN;

ALTER TABLE identity.clients
DROP COLUMN redirect_uri;

COMMIT;