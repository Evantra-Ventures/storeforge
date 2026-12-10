BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Client Lifecycle
--
-- Replaces the active flag with
-- an explicit lifecycle status.
-- ============================================================

-- Remove the old flag.
ALTER TABLE identity.clients
DROP COLUMN active;

-- Add lifecycle status.
ALTER TABLE identity.clients
ADD COLUMN status TEXT
NOT NULL
DEFAULT 'ACTIVE';

-- Restrict allowed values.
ALTER TABLE identity.clients
ADD CONSTRAINT chk_client_status
CHECK (

    status IN (

        'ACTIVE',

        'DISABLED',

        'REVOKED'

    )

);

COMMIT;