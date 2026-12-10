-- SECURITY REVIEW ONLY: a security definer helper that the anon-aware JWT test can call.
-- It reports whether role-level table privileges would let an anonymous request
-- mutate the given table, without writing any data.
create or replace function storeforge.audit_table_write_grants(p_tables text[])
returns table (table_name text, anon_can_write boolean, authenticated_can_write boolean)
language sql
security definer
set search_path = pg_catalog, public
as $$
  select t.relname::text,
         has_table_privilege('anon', t.oid, 'UPDATE,INSERT,DELETE'),
         has_table_privilege('authenticated', t.oid, 'UPDATE,INSERT,DELETE')
  from pg_class t
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'storeforge' and t.relkind = 'r' and t.relname = any(p_tables);
$$;

grant execute on function storeforge.audit_table_write_grants(text[]) to anon, authenticated, service_role;

select * from storeforge.audit_table_write_grants(array[
  'tenants','profiles','products','categories','product_variants','carts','cart_items','orders','order_items','payments','storefront_settings'
]);
