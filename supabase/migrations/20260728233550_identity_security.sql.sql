BEGIN;

-- ============================================================
-- Evantra Identity Security
--
-- Enable Row Level Security.
-- Identity data is only managed by
-- the Evantra Identity application.
-- ============================================================

-- ------------------------------------------------------------
-- Accounts
-- ------------------------------------------------------------

ALTER TABLE identity.accounts
ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- Credentials
-- ------------------------------------------------------------

ALTER TABLE identity.credentials
ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- Verifications
-- ------------------------------------------------------------

ALTER TABLE identity.verifications
ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- Sessions
-- ------------------------------------------------------------

ALTER TABLE identity.sessions
ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- Recoveries
-- ------------------------------------------------------------

ALTER TABLE identity.recoveries
ENABLE ROW LEVEL SECURITY;

COMMIT;