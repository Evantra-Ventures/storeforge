-- Bring the live `storeforge.profiles` table in line with Evantra sign-in.
--
-- `20261208000000_move_storeforge_to_schema.sql` introduced `email` and
-- `evantra_subject` on `storeforge.profiles` and dropped the foreign key to
-- `auth.users`. The live project has the `storeforge` schema and tables, but
-- `profiles` is still on the old shape, which made every Evantra callback fail
-- at profile sync with `column profiles.evantra_subject does not exist`.
--
-- This migration is idempotent: it can be applied to a database that already
-- ran the earlier migration without changing anything.
BEGIN;

ALTER TABLE storeforge.profiles
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS evantra_subject text;

-- Evantra owns authentication now, so the auth.users foreign key must go.
DO $$
DECLARE
  constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'storeforge.profiles'::regclass
      AND confrelid = 'auth.users'::regclass
      AND contype = 'f'
  LOOP
    EXECUTE format('ALTER TABLE storeforge.profiles DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END $$;

UPDATE storeforge.profiles AS profile
SET email = lower(auth_user.email)
FROM auth.users AS auth_user
WHERE profile.id = auth_user.id
  AND profile.email IS NULL
  AND auth_user.email_confirmed_at IS NOT NULL;

UPDATE storeforge.profiles
SET email = lower(email)
WHERE email IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_evantra_subject_key
  ON storeforge.profiles (evantra_subject)
  WHERE evantra_subject IS NOT NULL;

GRANT USAGE ON SCHEMA storeforge TO anon, authenticated, service_role;

COMMIT;
