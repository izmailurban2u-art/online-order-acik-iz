-- Migration 3: close direct-write / broad-read gaps while preserving owner PIN session.
-- Existing owner UUID is guarded exactly as in the prior security review.

drop policy if exists "Allow customer orders" on public.orders;
revoke insert, truncate on table public.orders from public, anon, authenticated;
revoke truncate on table public.sales, public.promo_codes, public.promo_redemptions from public, anon, authenticated;

-- Replace broad authenticated promo management with owner-only access.
drop policy if exists "KEDAI boleh urus kod diskaun" on public.promo_codes;
create policy "Owner manages promo codes" on public.promo_codes
for all to authenticated
using (auth.uid() = 'ff8e6bcf-d733-48db-b11c-c9ec2aced5f8'::uuid)
with check (auth.uid() = 'ff8e6bcf-d733-48db-b11c-c9ec2aced5f8'::uuid);

-- Promo redemptions are only read by the Kedai owner.
drop policy if exists "KEDAI boleh lihat penggunaan kod" on public.promo_redemptions;
create policy "Owner reads promo redemptions" on public.promo_redemptions
for select to authenticated
using (auth.uid() = 'ff8e6bcf-d733-48db-b11c-c9ec2aced5f8'::uuid);

-- Sales are private to the Kedai owner; keep current read/update UI working for that owner.
drop policy if exists "KEDAI read sales" on public.sales;
create policy "Owner reads sales" on public.sales
for select to authenticated
using (auth.uid() = 'ff8e6bcf-d733-48db-b11c-c9ec2aced5f8'::uuid);
drop policy if exists "KEDAI update payment" on public.sales;
create policy "Owner updates sales payment" on public.sales
for update to authenticated
using (auth.uid() = 'ff8e6bcf-d733-48db-b11c-c9ec2aced5f8'::uuid)
with check (auth.uid() = 'ff8e6bcf-d733-48db-b11c-c9ec2aced5f8'::uuid);
-- Kedai only updates payment_method; owner UUID remains enforced by RLS.
grant update (payment_method) on table public.sales to authenticated;

-- Tracking stays receipt-number-only. It returns no customer PII or order items.
do $verify$
declare v_result text;
begin
  select pg_get_function_result('public.track_order(text)'::regprocedure) into v_result;
  if v_result <> 'TABLE(order_no text, status text, order_type text, created_at timestamp with time zone)' then
    raise exception 'track_order result shape changed unexpectedly: %', v_result;
  end if;
  if not exists (
    select 1 from pg_proc p
    where p.oid = 'public.track_order(text)'::regprocedure
      and p.prosecdef = true
      and has_function_privilege('anon', p.oid, 'EXECUTE')
  ) then
    raise exception 'track_order SECURITY DEFINER / anon EXECUTE verification failed';
  end if;
end;
$verify$;
