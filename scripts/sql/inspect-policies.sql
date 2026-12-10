select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname in ('storeforge', 'public', 'identity')
order by schemaname, tablename, policyname;
