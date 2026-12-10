BEGIN;

-- ============================================================
-- Evantra Identity Platform
--
-- Core identity tables.
-- ============================================================

-- ============================================================
-- Accounts
-- ============================================================

CREATE TABLE identity.accounts (

    id                  TEXT PRIMARY KEY,

    evantra_id          TEXT NOT NULL UNIQUE,

    contact_email       TEXT NOT NULL UNIQUE,

    status              TEXT NOT NULL,

    created_at          TIMESTAMPTZ NOT NULL,

    updated_at          TIMESTAMPTZ NOT NULL

);

-- ============================================================
-- Credentials
-- ============================================================

CREATE TABLE identity.credentials (

    account_id          TEXT PRIMARY KEY,

    password_hash       TEXT NOT NULL,

    created_at          TIMESTAMPTZ NOT NULL,

    updated_at          TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_credentials_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE

);

-- ============================================================
-- Email Verifications
-- ============================================================

CREATE TABLE identity.verifications (

    id                  TEXT PRIMARY KEY,

    account_id          TEXT NOT NULL,

    token               TEXT NOT NULL UNIQUE,

    expires_at          TIMESTAMPTZ NOT NULL,

    verified_at         TIMESTAMPTZ,

    created_at          TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_verifications_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE

);

-- ============================================================
-- Sessions
-- ============================================================

CREATE TABLE identity.sessions (

    id                  TEXT PRIMARY KEY,

    account_id          TEXT NOT NULL,

    created_at          TIMESTAMPTZ NOT NULL,

    expires_at          TIMESTAMPTZ NOT NULL,

    ended_at            TIMESTAMPTZ,

    CONSTRAINT fk_sessions_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE

);

-- ============================================================
-- Password Recovery
-- ============================================================

CREATE TABLE identity.recoveries (

    id                  TEXT PRIMARY KEY,

    account_id          TEXT NOT NULL,

    token               TEXT NOT NULL UNIQUE,

    expires_at          TIMESTAMPTZ NOT NULL,

    used_at             TIMESTAMPTZ,

    created_at          TIMESTAMPTZ NOT NULL,

    CONSTRAINT fk_recoveries_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE

);

COMMIT;