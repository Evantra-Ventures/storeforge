BEGIN;

-- ============================================================
-- Evantra Identity
--
-- OAuth / OpenID Connect Clients
--
-- Every application that trusts
-- Evantra Identity is registered here.
-- ============================================================

CREATE TABLE identity.clients (

    id                  TEXT PRIMARY KEY,

    name                TEXT NOT NULL,

    slug                TEXT NOT NULL UNIQUE,

    client_id           TEXT NOT NULL UNIQUE,

    client_secret_hash  TEXT NOT NULL,

    redirect_uri        TEXT NOT NULL,

    homepage_url        TEXT,

    description         TEXT,

    first_party         BOOLEAN NOT NULL DEFAULT FALSE,

    active              BOOLEAN NOT NULL DEFAULT TRUE,

    created_at          TIMESTAMPTZ NOT NULL,

    updated_at          TIMESTAMPTZ NOT NULL

);

-- ============================================================
-- Indexes
-- ============================================================

CREATE INDEX idx_clients_client_id
ON identity.clients (client_id);

CREATE INDEX idx_clients_slug
ON identity.clients (slug);

-- ============================================================
-- Security
-- ============================================================

ALTER TABLE identity.clients
ENABLE ROW LEVEL SECURITY;

COMMIT;