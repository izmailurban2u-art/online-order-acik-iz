-- Migration 4: persistent AcikBot rate limits (HMAC computed inside PostgreSQL).
do $guard_a$
begin
  if to_regclass('private.bot_usage') is not null
     or to_regprocedure('public.acikbot_hit(text)') is not null
     or exists (select 1 from vault.decrypted_secrets where name = 'acikbot_ip_hash_secret') then
    raise exception 'BERHENTI: AcikBot rate-limit objects already exist; do not rerun.';
  end if;
  perform set_config('uji.draf_bot', 'ya', true);
end;
$guard_a$;
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
create table private.bot_usage (
  bucket text not null, window_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  primary key (bucket, window_start)
);
create index bot_usage_window_start_idx on private.bot_usage(window_start);
alter table private.bot_usage enable row level security;
revoke all on table private.bot_usage from public, anon, authenticated, service_role;
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'),'acikbot_ip_hash_secret','Private HMAC key for AcikBot rate-limit IP hashing. Do not expose.');
create or replace function public.acikbot_hit(p_ip text)
returns text language plpgsql security definer set search_path = ''
as $function$
declare
  v_ip inet; v_ip_text text; v_secret text; v_hash text;
  v_now timestamptz := pg_catalog.now(); v_minute timestamptz; v_day timestamptz; v_hits integer;
begin
  if p_ip is null or pg_catalog.length(p_ip) > 45 then return 'ralat'; end if;
  begin v_ip := p_ip::inet;
  exception when invalid_text_representation then return 'ralat'; end;
  if pg_catalog.masklen(v_ip) not in (32,128) then return 'ralat'; end if;
  v_ip_text := pg_catalog.host(v_ip);
  select decrypted_secret into v_secret from vault.decrypted_secrets where name='acikbot_ip_hash_secret' limit 1;
  if v_secret is null or v_secret='' then return 'ralat'; end if;
  v_hash := pg_catalog.encode(extensions.hmac(pg_catalog.convert_to(v_ip_text,'UTF8'),pg_catalog.convert_to(v_secret,'UTF8'),'sha256'),'hex');
  v_minute := pg_catalog.date_trunc('minute',v_now);
  v_day := pg_catalog.date_trunc('day',v_now at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur';
  insert into private.bot_usage(bucket,window_start,hits) values ('m:'||v_hash,v_minute,1)
  on conflict(bucket,window_start) do update set hits=private.bot_usage.hits+1 returning hits into v_hits;
  if v_hits>5 then return 'minit'; end if;
  insert into private.bot_usage(bucket,window_start,hits) values ('d:'||v_hash,v_day,1)
  on conflict(bucket,window_start) do update set hits=private.bot_usage.hits+1 returning hits into v_hits;
  if v_hits>50 then return 'hari'; end if;
  insert into private.bot_usage(bucket,window_start,hits) values ('all',v_day,1)
  on conflict(bucket,window_start) do update set hits=private.bot_usage.hits+1 returning hits into v_hits;
  if v_hits>500 then return 'penuh'; end if;
  return 'ok';
end;
$function$;
revoke all on function public.acikbot_hit(text) from public,anon,authenticated;
grant execute on function public.acikbot_hit(text) to service_role;
select cron.schedule('acikbot-cleanup','0 * * * *',$job$delete from private.bot_usage where window_start < now()-interval '2 days';$job$);
select cron.schedule('acikbot-cron-log-cleanup','23 19 * * *',$job$delete from cron.job_run_details where end_time < now()-interval '7 days';$job$);
do $permission_guard$
declare v_owner oid; v_owner_name text;
begin
  if has_schema_privilege('anon','private','USAGE') or has_schema_privilege('authenticated','private','USAGE') then raise exception 'private schema grant failed'; end if;
  if has_table_privilege('anon','private.bot_usage','SELECT') or has_table_privilege('anon','private.bot_usage','INSERT') or has_table_privilege('anon','private.bot_usage','UPDATE') or has_table_privilege('anon','private.bot_usage','DELETE')
     or has_table_privilege('authenticated','private.bot_usage','SELECT') or has_table_privilege('authenticated','private.bot_usage','INSERT') or has_table_privilege('authenticated','private.bot_usage','UPDATE') or has_table_privilege('authenticated','private.bot_usage','DELETE')
     or has_table_privilege('service_role','private.bot_usage','SELECT') or has_table_privilege('service_role','private.bot_usage','INSERT') or has_table_privilege('service_role','private.bot_usage','UPDATE') or has_table_privilege('service_role','private.bot_usage','DELETE') then raise exception 'bot_usage table grants failed'; end if;
  if has_function_privilege('anon','public.acikbot_hit(text)','EXECUTE') or has_function_privilege('authenticated','public.acikbot_hit(text)','EXECUTE') or not has_function_privilege('service_role','public.acikbot_hit(text)','EXECUTE') then raise exception 'acikbot_hit grants failed'; end if;
  select p.proowner,r.rolname into v_owner,v_owner_name from pg_catalog.pg_proc p join pg_catalog.pg_roles r on r.oid=p.proowner where p.oid='public.acikbot_hit(text)'::regprocedure;
  if v_owner_name<>'postgres' or not has_schema_privilege(v_owner,'private','USAGE') then raise exception 'owner private schema grant failed'; end if;
  if not has_table_privilege(v_owner,'private.bot_usage','SELECT') or not has_table_privilege(v_owner,'private.bot_usage','INSERT') or not has_table_privilege(v_owner,'private.bot_usage','UPDATE') or not has_table_privilege(v_owner,'private.bot_usage','DELETE') then raise exception 'owner bot_usage grants failed'; end if;
end;
$permission_guard$;
do $guard_b$ begin if current_setting('uji.draf_bot',true) is distinct from 'ya' then raise exception 'Guard B failed'; end if; end; $guard_b$;
