BEGIN;

-- ============================================================
-- Browser Sessions
--
-- Represents the current state of an authenticated
-- Browser Session.
--
-- This table is the persistence model for the
-- BrowserSession aggregate.
-- ============================================================

CREATE TABLE identity.browser_sessions (

    -- ========================================================
    -- Aggregate Identity
    -- ========================================================

    id                              TEXT PRIMARY KEY,

    -- ========================================================
    -- SessionIdentity
    -- ========================================================

    session_id                      TEXT NOT NULL UNIQUE,

    account_id                      TEXT NOT NULL,

    evantra_id                      TEXT NOT NULL,

    client_id                       TEXT,

    application_id                  TEXT,

    organization_id                 TEXT,

    workspace_id                    TEXT,

    tenant_id                       TEXT,

    -- ========================================================
    -- SessionAuthentication
    -- ========================================================

    authentication_method           TEXT NOT NULL,

    authentication_level            TEXT NOT NULL,

    authenticated_at                TIMESTAMPTZ NOT NULL,

    mfa_verified                    BOOLEAN NOT NULL,

    step_up_required                BOOLEAN NOT NULL,

    verified                        BOOLEAN NOT NULL,

    -- ========================================================
    -- SessionDevice
    -- ========================================================

    device_id                       TEXT NOT NULL,

    fingerprint                     TEXT NOT NULL,

    device_name                     TEXT NOT NULL,

    device_type                     TEXT NOT NULL,

    operating_system                TEXT NOT NULL,

    operating_system_version        TEXT NOT NULL,

    browser                         TEXT NOT NULL,

    browser_version                 TEXT NOT NULL,

    platform                        TEXT NOT NULL,

    trusted                         BOOLEAN NOT NULL,

    device_verified                 BOOLEAN NOT NULL,

    last_seen_at                    TIMESTAMPTZ NOT NULL,

    -- ========================================================
    -- SessionNetwork
    -- ========================================================

    ip_address                      INET NOT NULL,

    forwarded_ip_address            INET,

    country                         TEXT,

    region                          TEXT,

    city                            TEXT,

    internet_service_provider       TEXT,

    autonomous_system_number        TEXT,

    network_type                    TEXT NOT NULL,

    vpn_detected                    BOOLEAN NOT NULL,

    proxy_detected                  BOOLEAN NOT NULL,

    tor_detected                    BOOLEAN NOT NULL,

    -- ========================================================
    -- SessionSecurity
    -- ========================================================

    trust_level                     TEXT NOT NULL,

    remember_me                     BOOLEAN NOT NULL,

    locked                          BOOLEAN NOT NULL,

    continuous_validation           BOOLEAN NOT NULL,

    cookie_version                  INTEGER NOT NULL,

    key_version                     INTEGER NOT NULL,

    session_version                 INTEGER NOT NULL,

    -- ========================================================
    -- SessionLifecycle
    -- ========================================================

    status                          TEXT NOT NULL,

    created_at                      TIMESTAMPTZ NOT NULL,

    last_activity_at                TIMESTAMPTZ NOT NULL,

    idle_timeout_at                 TIMESTAMPTZ NOT NULL,

    expires_at                      TIMESTAMPTZ NOT NULL,

    revoked_at                      TIMESTAMPTZ,

    terminated_at                   TIMESTAMPTZ,

    updated_at                      TIMESTAMPTZ NOT NULL,

    -- ========================================================
    -- Constraints
    -- ========================================================

    CONSTRAINT fk_browser_sessions_account
        FOREIGN KEY (account_id)
        REFERENCES identity.accounts(id)
        ON DELETE CASCADE

);

-- ============================================================
-- Indexes
-- ============================================================

CREATE INDEX idx_browser_sessions_account
    ON identity.browser_sessions(account_id);

CREATE INDEX idx_browser_sessions_evantra
    ON identity.browser_sessions(evantra_id);

CREATE INDEX idx_browser_sessions_session
    ON identity.browser_sessions(session_id);

CREATE INDEX idx_browser_sessions_client
    ON identity.browser_sessions(client_id);

CREATE INDEX idx_browser_sessions_device
    ON identity.browser_sessions(device_id);

CREATE INDEX idx_browser_sessions_status
    ON identity.browser_sessions(status);

CREATE INDEX idx_browser_sessions_last_activity
    ON identity.browser_sessions(last_activity_at);

CREATE INDEX idx_browser_sessions_expires
    ON identity.browser_sessions(expires_at);

COMMIT;