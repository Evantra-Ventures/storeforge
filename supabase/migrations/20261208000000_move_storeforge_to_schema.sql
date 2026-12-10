BEGIN;

CREATE SCHEMA IF NOT EXISTS storeforge;

-- Keep application RPCs available through the same PostgREST schema as tables.
DO $$
DECLARE
  routine RECORD;
BEGIN
  FOR routine IN
    SELECT p.oid, p.proname, p.prokind, pg_get_function_identity_arguments(p.oid) AS arguments
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prokind IN ('f', 'p')
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.classid = 'pg_proc'::regclass
          AND d.objid = p.oid
          AND d.deptype = 'e'
      )
  LOOP
    EXECUTE format('ALTER %s %I.%I(%s) SET SCHEMA storeforge',
      CASE routine.prokind WHEN 'p' THEN 'PROCEDURE' ELSE 'FUNCTION' END,
      'public', routine.proname, routine.arguments);
  END LOOP;
END $$;

-- Move user-defined enums and domains too; table columns retain their types.
DO $$
DECLARE
  data_type RECORD;
BEGIN
  FOR data_type IN
    SELECT t.typname
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typtype IN ('d', 'e', 'r')
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.classid = 'pg_type'::regclass
          AND d.objid = t.oid
          AND d.deptype = 'e'
      )
  LOOP
    EXECUTE format('ALTER TYPE %I.%I SET SCHEMA storeforge', 'public', data_type.typname);
  END LOOP;
END $$;

-- Move application objects while leaving extension-owned objects in public.
DO $$
DECLARE
  relation RECORD;
BEGIN
  FOR relation IN
    SELECT c.relname, c.relkind
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.classid = 'pg_class'::regclass
          AND d.objid = c.oid
          AND d.deptype = 'e'
      )
  LOOP
    IF relation.relkind IN ('v', 'm') THEN
      EXECUTE format('ALTER %s %I.%I SET SCHEMA storeforge',
        CASE relation.relkind WHEN 'v' THEN 'VIEW' ELSE 'MATERIALIZED VIEW' END,
        'public', relation.relname);
    ELSE
      EXECUTE format('ALTER TABLE %I.%I SET SCHEMA storeforge', 'public', relation.relname);
    END IF;
  END LOOP;
END $$;

-- Evantra owns authentication. Keep StoreForge's application profile IDs as
-- UUIDs so existing tenant/order references remain intact, and map the stable
-- Evantra subject onto each profile.
ALTER TABLE storeforge.profiles
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS evantra_subject text;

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
