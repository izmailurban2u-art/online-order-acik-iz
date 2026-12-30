revoke execute on function public.place_order_with_promo(text,text,text,text,jsonb,text,text) from authenticated;
revoke execute on function public.place_preorder_with_promo(text,text,jsonb,text,text,timestamp with time zone) from authenticated;
revoke execute on function public.track_order(text) from authenticated;
do $verify$
begin
  if has_function_privilege('authenticated','public.place_order_with_promo(text,text,text,text,jsonb,text,text)','EXECUTE')
     or has_function_privilege('authenticated','public.place_preorder_with_promo(text,text,jsonb,text,text,timestamp with time zone)','EXECUTE')
     or has_function_privilege('authenticated','public.track_order(text)','EXECUTE') then
    raise exception 'Customer RPCs must not be executable by authenticated role.';
  end if;
  if not has_function_privilege('anon','public.place_order_with_promo(text,text,text,text,jsonb,text,text)','EXECUTE')
     or not has_function_privilege('anon','public.place_preorder_with_promo(text,text,jsonb,text,text,timestamp with time zone)','EXECUTE')
     or not has_function_privilege('anon','public.track_order(text)','EXECUTE') then
    raise exception 'Anon customer RPC access was not preserved.';
  end if;
end;
$verify$;
