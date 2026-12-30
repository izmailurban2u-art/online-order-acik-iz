-- FOC dual promo migration: one discount code + one free-item code.
drop function if exists public.place_order_with_promo(text,text,text,text,jsonb,text,text);
drop function if exists public.place_preorder_with_promo(text,text,jsonb,text,text,timestamp with time zone);
CREATE OR REPLACE FUNCTION public.place_order_with_promo(p_customer_name text, p_customer_phone text, p_order_type text, p_delivery_address text, p_order_items jsonb, p_notes text, p_discount_code text DEFAULT NULL::text, p_foc_code text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_discount_promo public.promo_codes%rowtype;
  v_foc_promo public.promo_codes%rowtype;
  v_reward_menu private.order_menu_prices%rowtype;
  v_phone text;
  v_discount_code text;
  v_foc_code text;
  v_reward_choice_control text;
  v_reward_available boolean;
  v_discount_found boolean := false;
  v_foc_found boolean := false;
  v_subtotal numeric(10,2) := 0;
  v_discount numeric(10,2) := 0;
  v_total numeric(10,2);
  v_order_id uuid;
  v_order_no text;
  v_item jsonb;
  v_name text;
  v_choice text;
  v_qty integer;
  v_eligible_qty integer;
  v_menu private.order_menu_prices%rowtype;
  v_addon_name text;
  v_addon_price numeric(10,2);
  v_addon_control text;
  v_addon_total numeric(10,2);
  v_line_total numeric(10,2);
  v_addons jsonb;
  v_normalized_addons jsonb;
  v_normalized_items jsonb := '[]'::jsonb;
  v_control text;
  v_available boolean;
begin
  v_phone := pg_catalog.regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g');
  if pg_catalog.length(v_phone) < 8 or pg_catalog.length(v_phone) > 15 then
    raise exception 'Nombor telefon tidak sah.';
  end if;
  if nullif(pg_catalog.btrim(coalesce(p_customer_name, '')), '') is null then
    raise exception 'Nama pelanggan wajib diisi.';
  end if;
  if p_order_type is null or p_order_type not in ('Pickup', 'Delivery') then
    raise exception 'Jenis pesanan tidak sah.';
  end if;
  if p_order_type = 'Delivery' and nullif(pg_catalog.btrim(coalesce(p_delivery_address, '')), '') is null then
    raise exception 'Alamat penghantaran wajib diisi.';
  end if;
  if pg_catalog.jsonb_typeof(p_order_items) <> 'array'
     or pg_catalog.jsonb_array_length(p_order_items) < 1
     or pg_catalog.jsonb_array_length(p_order_items) > 30 then
    raise exception 'Troli pesanan kosong atau tidak sah.';
  end if;

  for v_item in select value from pg_catalog.jsonb_array_elements(p_order_items)
  loop
    if pg_catalog.jsonb_typeof(v_item) <> 'object' then
      raise exception 'Format item pesanan tidak sah.';
    end if;

    v_name := pg_catalog.btrim(coalesce(v_item->>'name', ''));
    select * into v_menu
    from private.order_menu_prices
    where item_name = v_name and is_active = true;
    if not found then
      raise exception 'Menu tidak sah atau tidak tersedia: %', v_name;
    end if;

    select mc.is_available into v_available
    from public.menu_controls mc
    where mc.item_key = v_menu.control_key;
    if not found or coalesce(v_available, false) is not true then
      raise exception 'Menu telah ditutup buat sementara: %', v_name;
    end if;

    if coalesce(v_item->>'quantity', v_item->>'qty', '1') !~ '^[0-9]{1,2}$' then
      raise exception 'Kuantiti item tidak sah.';
    end if;
    v_qty := coalesce(v_item->>'quantity', v_item->>'qty', '1')::integer;
    if v_qty < 1 or v_qty > 30 then
      raise exception 'Kuantiti item di luar had.';
    end if;

    v_choice := nullif(pg_catalog.btrim(coalesce(v_item->>'choice', '')), '');
    if v_menu.allowed_choices <> '{}'::jsonb then
      if v_choice is null or not (v_menu.allowed_choices ? v_choice) then
        raise exception 'Pilihan menu tidak sah: %', v_name;
      end if;
      v_control := v_menu.allowed_choices->>v_choice;
      select mc.is_available into v_available
      from public.menu_controls mc where mc.item_key = v_control;
      if not found or coalesce(v_available, false) is not true then
        raise exception 'Pilihan menu telah ditutup: %', v_choice;
      end if;
    elsif v_choice is not null then
      raise exception 'Menu ini tidak menerima pilihan tambahan.';
    end if;

    v_addons := coalesce(v_item->'addons', '[]'::jsonb);
    if pg_catalog.jsonb_typeof(v_addons) <> 'array' then
      raise exception 'Format add-on tidak sah.';
    end if;
    v_normalized_addons := '[]'::jsonb;
    v_addon_total := 0;

    for v_addon_name in select value from pg_catalog.jsonb_array_elements_text(v_addons)
    loop
      if v_menu.allowed_addons ? v_addon_name is not true then
        raise exception 'Add-on tidak dibenarkan untuk menu %: %', v_name, v_addon_name;
      end if;
      if exists (select 1 from pg_catalog.jsonb_array_elements_text(v_normalized_addons) x where x = v_addon_name) then
        raise exception 'Add-on berganda tidak dibenarkan: %', v_addon_name;
      end if;

      select ap.addon_price, ap.control_key into v_addon_price, v_addon_control
      from private.order_addon_prices ap
      where ap.addon_name = v_addon_name and ap.is_active = true;
      if not found then
        raise exception 'Add-on tidak sah: %', v_addon_name;
      end if;
      select mc.is_available into v_available
      from public.menu_controls mc where mc.item_key = v_addon_control;
      if not found or coalesce(v_available, false) is not true then
        raise exception 'Add-on telah ditutup: %', v_addon_name;
      end if;

      v_addon_total := v_addon_total + v_addon_price;
      v_normalized_addons := v_normalized_addons || pg_catalog.jsonb_build_array(v_addon_name);
    end loop;

    v_line_total := pg_catalog.round((v_menu.base_price + v_addon_total) * v_qty, 2);
    v_subtotal := v_subtotal + v_line_total;
    v_normalized_items := v_normalized_items || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'name', v_name,
        'price', v_menu.base_price,
        'choice', v_choice,
        'addons', v_normalized_addons,
        'quantity', v_qty,
        'item_total', v_line_total
      )
    );
  end loop;

  if v_subtotal <= 0 then
    raise exception 'Jumlah pesanan tidak sah.';
  end if;

  v_discount_code := pg_catalog.upper(pg_catalog.btrim(coalesce(p_discount_code, '')));
  v_foc_code := pg_catalog.upper(pg_catalog.btrim(coalesce(p_foc_code, '')));
  if v_discount_code <> '' and v_foc_code <> '' and v_discount_code = v_foc_code then raise exception 'Gunakan satu kod diskaun dan satu kod FOC yang berlainan.'; end if;
  if v_discount_code <> '' then
    select * into v_discount_promo from public.promo_codes where pg_catalog.upper(code)=v_discount_code for update;
    if not found or not v_discount_promo.is_active then raise exception 'Kod diskaun tidak sah atau tidak aktif.'; end if;
    if v_discount_promo.promo_kind <> 'discount' then raise exception 'Kod pertama mesti kod diskaun biasa.'; end if;
    if v_discount_promo.starts_at is not null and now()<v_discount_promo.starts_at then raise exception 'Kod diskaun belum bermula.'; end if;
    if v_discount_promo.ends_at is not null and now()>v_discount_promo.ends_at then raise exception 'Kod diskaun telah tamat.'; end if;
    if v_discount_promo.min_eligible_subtotal is not null and v_subtotal<v_discount_promo.min_eligible_subtotal then raise exception 'Jumlah minimum kod diskaun belum dicapai.'; end if;
    if exists(select 1 from public.promo_redemptions where promo_code_id=v_discount_promo.id and customer_phone=v_phone) then raise exception 'Nombor telefon ini sudah menggunakan kod diskaun tersebut.'; end if;
    select coalesce(max(qty),0) into v_eligible_qty from (
      select item->>'name' item_name,sum(coalesce((item->>'quantity')::integer,0))::integer qty
      from pg_catalog.jsonb_array_elements(v_normalized_items) item group by item->>'name'
    ) items where item_name in(select pg_catalog.jsonb_array_elements_text(v_discount_promo.eligible_items));
    if v_eligible_qty<v_discount_promo.min_same_item_qty then raise exception 'Kuantiti minimum item promosi belum cukup.'; end if;
    if v_discount_promo.discount_type='fixed' then v_discount:=least(v_discount_promo.discount_value,v_subtotal);
    elsif v_discount_promo.discount_type='percent' then v_discount:=least(pg_catalog.round(v_subtotal*v_discount_promo.discount_value/100,2),v_subtotal);
    else raise exception 'Jenis diskaun tidak disokong.'; end if;
    v_discount_found:=true;
  end if;
  if v_foc_code <> '' then
    select * into v_foc_promo from public.promo_codes where pg_catalog.upper(code)=v_foc_code for update;
    if not found or not v_foc_promo.is_active then raise exception 'Kod FOC tidak sah atau tidak aktif.'; end if;
    if v_foc_promo.promo_kind<>'free_item' then raise exception 'Kod kedua mesti kod FOC item percuma.'; end if;
    if v_foc_promo.starts_at is not null and now()<v_foc_promo.starts_at then raise exception 'Kod FOC belum bermula.'; end if;
    if v_foc_promo.ends_at is not null and now()>v_foc_promo.ends_at then raise exception 'Kod FOC telah tamat.'; end if;
    if v_subtotal<50 or (v_foc_promo.min_eligible_subtotal is not null and v_subtotal<v_foc_promo.min_eligible_subtotal) then raise exception 'Kod FOC hanya layak untuk pesanan sekurang-kurangnya RM50 sebelum diskaun.'; end if;
    if exists(select 1 from public.promo_redemptions where promo_code_id=v_foc_promo.id and customer_phone=v_phone) then raise exception 'Nombor telefon ini sudah menggunakan kod FOC tersebut.'; end if;
    if coalesce(pg_catalog.jsonb_array_length(v_foc_promo.eligible_items),0)>0 then
      select coalesce(max(qty),0) into v_eligible_qty from (
        select item->>'name' item_name,sum(coalesce((item->>'quantity')::integer,0))::integer qty
        from pg_catalog.jsonb_array_elements(v_normalized_items) item group by item->>'name'
      ) items where item_name in(select pg_catalog.jsonb_array_elements_text(v_foc_promo.eligible_items));
      if v_eligible_qty<v_foc_promo.min_same_item_qty then raise exception 'Kuantiti menu untuk kod FOC belum mencukupi.'; end if;
    end if;
    select * into v_reward_menu from private.order_menu_prices where item_name=v_foc_promo.reward_item_name and is_active=true;
    if not found then raise exception 'Menu ganjaran FOC tidak sah atau tidak tersedia.'; end if;
    if v_reward_menu.allowed_choices<>'{}'::jsonb then
      if nullif(pg_catalog.btrim(coalesce(v_foc_promo.reward_choice,'')),'') is null or not(v_reward_menu.allowed_choices ? v_foc_promo.reward_choice) then raise exception 'Pilihan menu ganjaran FOC tidak sah.'; end if;
      v_reward_choice_control:=v_reward_menu.allowed_choices->>v_foc_promo.reward_choice;
      select mc.is_available into v_reward_available from public.menu_controls mc where mc.item_key=v_reward_choice_control;
      if not found or coalesce(v_reward_available,false) is not true then raise exception 'Pilihan menu ganjaran FOC telah ditutup.'; end if;
    elsif nullif(pg_catalog.btrim(coalesce(v_foc_promo.reward_choice,'')),'') is not null then raise exception 'Menu ganjaran FOC ini tidak menerima pilihan tambahan.'; end if;
    select mc.is_available into v_reward_available from public.menu_controls mc where mc.item_key=v_reward_menu.control_key;
    if not found or coalesce(v_reward_available,false) is not true then raise exception 'Menu ganjaran FOC telah ditutup buat sementara.'; end if;
    v_normalized_items:=v_normalized_items||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'name',v_reward_menu.item_name,'price',0,'choice',nullif(pg_catalog.btrim(coalesce(v_foc_promo.reward_choice,'')),''),
      'addons','[]'::jsonb,'quantity',v_foc_promo.reward_quantity,'item_total',0,'is_promo_reward',true));
    v_foc_found:=true;
  end if;
  v_total:=greatest(0,v_subtotal-v_discount);
  insert into public.orders
    (customer_name, customer_phone, delivery_address, order_items, total_amount, order_type, notes, status)
  values
    (pg_catalog.btrim(p_customer_name), v_phone, nullif(pg_catalog.btrim(coalesce(p_delivery_address, '')), ''),
     v_normalized_items, v_total, p_order_type, nullif(pg_catalog.btrim(coalesce(p_notes, '')), ''), 'Baru')
  returning id, order_no into v_order_id, v_order_no;

  if v_discount_found then
    insert into public.promo_redemptions (promo_code_id, customer_phone, order_no, discount_amount) values (v_discount_promo.id,v_phone,v_order_no,v_discount);
  end if;
  if v_foc_found then
    insert into public.promo_redemptions (promo_code_id, customer_phone, order_no, discount_amount) values (v_foc_promo.id,v_phone,v_order_no,0);
  end if;

  return pg_catalog.jsonb_build_object(
    'success', true, 'order_id', v_order_id, 'order_no', v_order_no,
    'subtotal', v_subtotal, 'discount', v_discount, 'total', v_total,
    'discount_code', nullif(v_discount_code,''), 'foc_code', nullif(v_foc_code,''),
    'reward_item', case when v_foc_found then pg_catalog.jsonb_build_object('name',v_foc_promo.reward_item_name,'choice',v_foc_promo.reward_choice,'quantity',v_foc_promo.reward_quantity,'item_total',0) else null end
  );
end;
$function$
;
revoke all on function public.place_order_with_promo(text,text,text,text,jsonb,text,text,text) from public, authenticated;
grant execute on function public.place_order_with_promo(text,text,text,text,jsonb,text,text,text) to anon;
CREATE OR REPLACE FUNCTION public.place_preorder_with_promo(p_customer_name text, p_customer_phone text, p_order_items jsonb, p_notes text, p_discount_code text DEFAULT NULL::text, p_foc_code text DEFAULT NULL::text, p_pickup_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_result jsonb;
  v_local timestamp;
  v_day_key text;
  v_day_number integer;
  v_settings public.store_settings%rowtype;
  v_slot jsonb;
  v_open time;
  v_close time;
  v_slot_end time;
  v_allowed boolean := false;
begin
  if p_pickup_at is null then
    raise exception 'Sila pilih masa pickup.';
  end if;
  if p_pickup_at <= now() then
    raise exception 'Masa pickup mesti pada masa akan datang.';
  end if;

  v_local := p_pickup_at at time zone 'Asia/Kuala_Lumpur';
  v_day_number := extract(isodow from v_local)::integer;
  v_day_key := lower(trim(to_char(v_local, 'Day')));

  if v_day_number = 7 then
    raise exception 'Pra-Tempahan tidak tersedia pada hari Ahad.';
  end if;
  if extract(minute from v_local)::integer not in (0,30)
     or extract(second from v_local) <> 0
     or extract(hour from v_local)::integer < 20
     or extract(hour from v_local)::integer > 23
     or (extract(hour from v_local)::integer = 23 and extract(minute from v_local)::integer > 30) then
    raise exception 'Slot pickup bermula 8:00 malam setiap 30 minit hingga 11:30 malam.';
  end if;

  select * into v_settings from public.store_settings where id=1;
  if not found or v_settings.special_close then
    raise exception '%', coalesce(v_settings.special_close_message, 'Pra-Tempahan tidak tersedia kerana kedai ditutup khas.');
  end if;

  v_slot_end := (v_local + interval '30 minutes')::time;
  for v_slot in
    select value
    from jsonb_array_elements(coalesce(v_settings.operating_hours->v_day_key, '[]'::jsonb))
  loop
    begin
      v_open := nullif(v_slot->>'open','')::time;
      v_close := nullif(v_slot->>'close','')::time;
    exception when others then
      v_open := null;
      v_close := null;
    end;
    if v_open is not null and v_close is not null
       and v_open <= v_local::time
       and (v_close >= v_slot_end or v_close = time '23:59') then
      v_allowed := true;
    end if;
  end loop;

  if not v_allowed then
    raise exception 'Masa pickup ini di luar waktu operasi kedai.';
  end if;

  v_result := public.place_order_with_promo(
    p_customer_name,
    p_customer_phone,
    'Pickup',
    null,
    p_order_items,
    p_notes,
    p_discount_code,
    p_foc_code
  );

  if coalesce((v_result->>'success')::boolean, false) is not true
     or nullif(v_result->>'order_id', '') is null then
    raise exception 'Pesanan Pra-Tempahan gagal disimpan.';
  end if;

  update public.orders
  set is_preorder = true, pickup_at = p_pickup_at
  where id = (v_result->>'order_id')::uuid;

  if not found then
    raise exception 'Rekod Pra-Tempahan tidak dapat dikemas kini.';
  end if;

  return v_result || jsonb_build_object('is_preorder', true, 'pickup_at', p_pickup_at);
end;
$function$
;
revoke all on function public.place_preorder_with_promo(text,text,jsonb,text,text,text,timestamp with time zone) from public, authenticated;
grant execute on function public.place_preorder_with_promo(text,text,jsonb,text,text,text,timestamp with time zone) to anon;
notify pgrst, 'reload schema';
