select table_schema, table_name
from information_schema.tables
where table_schema in ('auth', 'vault', 'supabase_functions')
  and (table_name ilike '%key%' or table_name ilike '%jwt%' or table_name ilike '%sign%' or table_name ilike '%secret%')
order by 1, 2;
