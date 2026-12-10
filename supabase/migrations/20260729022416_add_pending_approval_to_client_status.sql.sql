BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Extend Client Lifecycle
--
-- Adds PENDING_APPROVAL to the
-- allowed client lifecycle states.
-- ============================================================

ALTER TABLE identity.clients
DROP CONSTRAINT chk_client_status;

ALTER TABLE identity.clients
ADD CONSTRAINT chk_client_status
CHECK (
    status IN (
        'PENDING_APPROVAL',
        'ACTIVE',
        'DISABLED',
        'REVOKED'
    )
);

COMMIT;