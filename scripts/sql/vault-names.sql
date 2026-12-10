-- Returns the JWT signing secret names only (never the secret values).
select name, description, created_at
from vault.secrets
where name ilike '%jwt%' or name ilike '%key%' or name ilike '%sign%'
order by name;

select count(*) as total_secrets from vault.secrets;
