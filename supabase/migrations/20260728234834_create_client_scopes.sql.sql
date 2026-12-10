BEGIN;

-- ============================================================
-- Evantra Identity
--
-- OAuth Client Scopes
--
-- Defines which OAuth/OpenID scopes
-- each registered client may request.
-- ============================================================

CREATE TABLE identity.client_scopes (

    id              TEXT PRIMARY KEY,

    client_id       TEXT NOT NULL,

    scope           TEXT NOT NULL,

    created_at      TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_client_scope
        FOREIGN KEY (client_id)
        REFERENCES identity.clients(id)
        ON DELETE CASCADE

);

CREATE UNIQUE INDEX idx_client_scope
ON identity.client_scopes (
    client_id,
    scope
);

ALTER TABLE identity.client_scopes
ENABLE ROW LEVEL SECURITY;

COMMIT;