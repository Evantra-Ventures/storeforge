BEGIN;

-- ============================================================
-- Evantra Identity
--
-- OAuth Refresh Tokens
--
-- Used to obtain new access tokens
-- without requiring the user to
-- authenticate again.
-- ============================================================

CREATE TABLE identity.refresh_tokens (

    id                  TEXT PRIMARY KEY,

    access_token_id     TEXT NOT NULL,

    account_id          TEXT NOT NULL,

    client_id           TEXT NOT NULL,

    token               TEXT NOT NULL UNIQUE,

    expires_at          TIMESTAMPTZ NOT NULL,

    revoked_at          TIMESTAMPTZ,

    created_at          TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_refresh_access_token
        FOREIGN KEY (access_token_id)
        REFERENCES identity.access_tokens(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_refresh_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_refresh_client
        FOREIGN KEY (client_id)
        REFERENCES identity.clients(id)
        ON DELETE CASCADE

);

CREATE INDEX idx_refresh_token
ON identity.refresh_tokens(token);

CREATE INDEX idx_refresh_account
ON identity.refresh_tokens(account_id);

CREATE INDEX idx_refresh_client
ON identity.refresh_tokens(client_id);

ALTER TABLE identity.refresh_tokens
ENABLE ROW LEVEL SECURITY;

COMMIT;