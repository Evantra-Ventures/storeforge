-- Register the correct OAuth callback URLs for the StoreForge client.
-- Previously only the site root (https://storeforge-e2gi.vercel.app/) was
-- registered, so Evantra redirected users back to the marketing homepage and
-- /api/auth/evantra/callback never ran.

do $$
declare
  v_client_id text;
begin
  select id into v_client_id
  from identity.clients
  where client_id = 'cli_d9zrq9njdulzkhsny5zh8gtbo__gz-s-7cuhkpusels';

  if v_client_id is null then
    raise exception 'StoreForge Evantra client not found';
  end if;

  -- Drop the bare-origin redirect that caused the homepage bounce.
  delete from identity.client_redirect_uris
  where client_id = v_client_id
    and redirect_uri = 'https://storeforge-e2gi.vercel.app/';

  insert into identity.client_redirect_uris (id, client_id, redirect_uri, created_at)
  select md5(random()::text || clock_timestamp()::text), v_client_id, uri, now()
  from (values
    ('https://storeforge-e2gi.vercel.app/api/auth/evantra/callback'),
    ('http://localhost:3000/api/auth/evantra/callback')
  ) as uris(uri)
  where not exists (
    select 1 from identity.client_redirect_uris existing
    where existing.client_id = v_client_id and existing.redirect_uri = uris.uri
  );
end $$;

select redirect_uri, primary_redirect
from identity.client_redirect_uris
where client_id = (select id from identity.clients where client_id = 'cli_d9zrq9njdulzkhsny5zh8gtbo__gz-s-7cuhkpusels');
