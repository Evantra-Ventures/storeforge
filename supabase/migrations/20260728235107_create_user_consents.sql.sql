BEGIN;

-- ============================================================
-- Evantra Identity
--
-- User Consent
--
-- Records which scopes an account has
-- granted to a registered client.
-- ============================================================

CREATE TABLE identity.user_consents (

    id                  TEXT PRIMARY KEY,

    account_id          TEXT NOT NULL,

    client_id           TEXT NOT NULL,

    scope               TEXT NOT NULL,

    granted_at          TIMESTAMPTZ NOT NULL,

    revoked_at          TIMESTAMPTZ,

    CONSTRAINT fk_user_consent_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_consent_client
        FOREIGN KEY (client_id)
        REFERENCES identity.clients(id)
        ON DELETE CASCADE

);

CREATE UNIQUE INDEX idx_user_consent
ON identity.user_consents (
    account_id,
    client_id,
    scope
);

ALTER TABLE identity.user_consents
ENABLE ROW LEVEL SECURITY;

COMMIT;