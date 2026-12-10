BEGIN;

-- ============================================================
-- Evantra Identity
--
-- OAuth Authorization Codes
--
-- Stores short-lived authorization
-- codes issued during OAuth 2.1
-- Authorization Code + PKCE flow.
-- ============================================================

CREATE TABLE identity.authorization_codes (

    id                      TEXT PRIMARY KEY,

    client_id               TEXT NOT NULL,

    account_id              TEXT NOT NULL,

    redirect_uri            TEXT NOT NULL,

    code                    TEXT NOT NULL UNIQUE,

    code_challenge          TEXT NOT NULL,

    code_challenge_method   TEXT NOT NULL,

    scope                   TEXT NOT NULL,

    expires_at              TIMESTAMPTZ NOT NULL,

    used_at                 TIMESTAMPTZ,

    created_at              TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_authorization_client
        FOREIGN KEY (client_id)
        REFERENCES identity.clients(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_authorization_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE

);

CREATE INDEX idx_authorization_code
ON identity.authorization_codes(code);

CREATE INDEX idx_authorization_client
ON identity.authorization_codes(client_id);

ALTER TABLE identity.authorization_codes
ENABLE ROW LEVEL SECURITY;

COMMIT;