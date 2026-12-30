revoke all on function public.rls_auto_enable() from public, anon, authenticated;
revoke all on function public.sync_order_to_sales() from public, anon, authenticated;
do $verify$
begin
  if has_function_privilege('anon','public.rls_auto_enable()','EXECUTE')
     or has_function_privilege('authenticated','public.rls_auto_enable()','EXECUTE')
     or has_function_privilege('anon','public.sync_order_to_sales()','EXECUTE')
     or has_function_privilege('authenticated','public.sync_order_to_sales()','EXECUTE') then
    raise exception 'Internal trigger function execute privileges remain exposed.';
  end if;
end;
$verify$;
