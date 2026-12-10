BEGIN;

-- ============================================================
-- Evantra Identity
--
-- OAuth Access Tokens
--
-- Issued after successful authorization.
-- ============================================================

CREATE TABLE identity.access_tokens (

    id                  TEXT PRIMARY KEY,

    account_id          TEXT NOT NULL,

    client_id           TEXT NOT NULL,

    token               TEXT NOT NULL UNIQUE,

    scope               TEXT NOT NULL,

    expires_at          TIMESTAMPTZ NOT NULL,

    revoked_at          TIMESTAMPTZ,

    created_at          TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_access_token_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_access_token_client
        FOREIGN KEY (client_id)
        REFERENCES identity.clients(id)
        ON DELETE CASCADE

);

CREATE INDEX idx_access_token
ON identity.access_tokens(token);

CREATE INDEX idx_access_token_account
ON identity.access_tokens(account_id);

CREATE INDEX idx_access_token_client
ON identity.access_tokens(client_id);

ALTER TABLE identity.access_tokens
ENABLE ROW LEVEL SECURITY;

COMMIT;