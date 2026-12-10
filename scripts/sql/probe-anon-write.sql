-- Read-only security probe. Everything runs inside a transaction that is
-- ALWAYS rolled back, so no data changes survive.
begin;

-- Simulate an anonymous PostgREST request (no JWT subject).
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
set local search_path = storeforge, public;

select 'anon insert product' as probe,
       (select count(*) from storeforge.tenants) as visible_tenants;

insert into storeforge.products (tenant_id, name, slug, price, status)
values ('6929a250-4086-4a19-a9b9-b135afa7fb29', 'ANON-PROBE', 'anon-probe', 1, 'active');

select 'after insert, anon sees' as probe, count(*) as products from storeforge.products where slug = 'anon-probe';

rollback;

-- Confirm nothing persisted.
select 'persisted rows' as probe, count(*) as products from storeforge.products where slug = 'anon-probe';
