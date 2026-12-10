BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Domain constraints and indexes.
-- ============================================================

-- ------------------------------------------------------------
-- Account Status
-- ------------------------------------------------------------

ALTER TABLE identity.accounts
ADD CONSTRAINT chk_account_status
CHECK (
    status IN (
        'PENDING_VERIFICATION',
        'ACTIVE',
        'SUSPENDED',
        'DISABLED',
        'DELETED'
    )
);

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------

CREATE INDEX idx_accounts_evantra_id
ON identity.accounts (evantra_id);

CREATE INDEX idx_accounts_contact_email
ON identity.accounts (contact_email);

CREATE INDEX idx_credentials_account
ON identity.credentials (account_id);

CREATE INDEX idx_verifications_account
ON identity.verifications (account_id);

CREATE INDEX idx_verifications_token
ON identity.verifications (token);

CREATE INDEX idx_sessions_account
ON identity.sessions (account_id);

CREATE INDEX idx_sessions_expires_at
ON identity.sessions (expires_at);

CREATE INDEX idx_recoveries_account
ON identity.recoveries (account_id);

CREATE INDEX idx_recoveries_token
ON identity.recoveries (token);

COMMIT;