BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Client Redirect URIs
--
-- Allows every registered application
-- to have multiple redirect URIs.
-- ============================================================

CREATE TABLE identity.client_redirect_uris (

    id              TEXT PRIMARY KEY,

    client_id       TEXT NOT NULL,

    redirect_uri    TEXT NOT NULL,

    created_at      TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_client_redirect
        FOREIGN KEY (client_id)
        REFERENCES identity.clients(id)
        ON DELETE CASCADE

);

CREATE UNIQUE INDEX idx_client_redirect_uri
ON identity.client_redirect_uris (
    client_id,
    redirect_uri
);

ALTER TABLE identity.client_redirect_uris
ENABLE ROW LEVEL SECURITY;

COMMIT;