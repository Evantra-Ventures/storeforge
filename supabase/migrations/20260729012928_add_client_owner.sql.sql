BEGIN;

-- ============================================================
-- Evantra Identity
--
-- Client Ownership
--
-- Every OAuth Client is owned
-- by an Evantra Identity Account.
-- ============================================================

ALTER TABLE identity.clients

ADD COLUMN owner_account_id TEXT
NOT NULL;

ALTER TABLE identity.clients

ADD CONSTRAINT fk_client_owner

FOREIGN KEY (owner_account_id)

REFERENCES identity.accounts(id)

ON DELETE RESTRICT;

CREATE INDEX idx_clients_owner
ON identity.clients(owner_account_id);

COMMIT;