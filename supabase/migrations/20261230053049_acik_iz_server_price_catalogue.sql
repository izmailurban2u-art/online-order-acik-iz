-- ACIK IZ ORDER: PRE-LAUNCH MIGRATION DRAFTS
-- READ / REVIEW ONLY. DO NOT RUN UNTIL MAT + SIDI REVIEW AND USER APPROVAL.
-- Target Supabase project: sewsfaphyplkmzavbrer
-- Migration 1: private server-side price catalogue

create schema if not exists private;

create table if not exists private.order_menu_prices (
  item_name text primary key,
  base_price numeric(10,2) not null check (base_price >= 0),
  control_key text not null,
  allowed_choices jsonb not null default '{}'::jsonb check (jsonb_typeof(allowed_choices) = 'object'),
  allowed_addons jsonb not null default '[]'::jsonb check (jsonb_typeof(allowed_addons) = 'array'),
  is_active boolean not null default true
);

create table if not exists private.order_addon_prices (
  addon_name text primary key,
  addon_price numeric(10,2) not null check (addon_price >= 0),
  control_key text not null,
  is_active boolean not null default true
);

revoke all on table private.order_menu_prices, private.order_addon_prices from public, anon, authenticated;

insert into private.order_menu_prices
(item_name, base_price, control_key, allowed_choices, allowed_addons, is_active)
values
('Char Kosong-Kosong', 6.50, 'menu-char-kosong', '{}'::jsonb, '["Extra Kuetiau","Telur Mata","Telur Dadar","Cili Jeruk"]'::jsonb, true),
('Char Budget', 7.50, 'menu-char-budget', '{"Udang":"choice-budget-udang","Kerang":"choice-budget-kerang"}'::jsonb, '["Extra Kuetiau","Extra Udang","Extra Kerang","Telur Mata","Telur Dadar","Cili Jeruk"]'::jsonb, true),
('Char Banjir', 9.00, 'menu-char-banjir', '{}'::jsonb, '["Extra Kuetiau","Extra Udang","Extra Kerang","Telur Mata","Telur Dadar","Cili Jeruk"]'::jsonb, true),
('Char Banjir Kilat', 10.00, 'menu-char-kilat', '{}'::jsonb, '["Extra Kuetiau","Extra Udang","Extra Kerang","Cili Jeruk"]'::jsonb, true),
('Char Budget Cunn', 13.50, 'menu-char-cunn', '{}'::jsonb, '["Cili Jeruk"]'::jsonb, true),
('Char Gempa', 17.00, 'menu-char-gempa', '{}'::jsonb, '["Cili Jeruk"]'::jsonb, true),
('Char Kemarau', 11.00, 'menu-kemarau', '{}'::jsonb, '["Extra Kuetiau","Extra Udang","Extra Kerang","Cili Jeruk"]'::jsonb, true),
('Char Konflik', 10.50, 'menu-konflik', '{}'::jsonb, '["Extra Kuetiau","Extra Udang","Extra Kerang","Cili Jeruk"]'::jsonb, true),
('Char KeBenaran', 10.50, 'menu-kebenaran', '{}'::jsonb, '["Extra Kuetiau","Cili Jeruk"]'::jsonb, true),
('Tora-Tora Single Set', 10.00, 'menu-tora-single', '{"Ayam":"choice-tora-single-ayam","Daging":"choice-tora-single-daging"}'::jsonb, '[]'::jsonb, true),
('Tora-Tora Double Set', 15.00, 'menu-tora-double', '{"Ayam":"choice-tora-double-ayam","Daging":"choice-tora-double-daging"}'::jsonb, '[]'::jsonb, true),
('Manpuku Set', 8.00, 'menu-manpuku', '{"Daging Black Pepper":"choice-manpuku-daging","Ayam Cayenne":"choice-manpuku-ayam"}'::jsonb, '[]'::jsonb, true),
('Pipi Zola Chicken Roll (Mesra Kanak2)', 6.00, 'menu-pipi-zola', '{}'::jsonb, '[]'::jsonb, true),
('Papa Zola Spicy Sardine Roll', 7.00, 'menu-papa-zola', '{}'::jsonb, '[]'::jsonb, true),
('Nachos', 5.50, 'menu-nachos', '{}'::jsonb, '[]'::jsonb, true),
('Udang Spicy', 8.50, 'menu-udang-spicy', '{}'::jsonb, '[]'::jsonb, true),
('Telur Mata', 1.80, 'menu-telur-mata', '{}'::jsonb, '[]'::jsonb, true),
('Telur Dadar', 2.20, 'menu-telur-dadar', '{}'::jsonb, '[]'::jsonb, true),
('Udang Extra', 6.00, 'menu-udang-extra', '{}'::jsonb, '[]'::jsonb, true),
('Kerang Extra', 2.50, 'menu-kerang-extra', '{}'::jsonb, '[]'::jsonb, true),
('Kuetiau Extra', 1.00, 'menu-kuetiau-extra', '{}'::jsonb, '[]'::jsonb, true),
('Kiwami Saigo', 22.00, 'menu-kiwami-saigo', '{"Kiwami Banjir":"choice-kiwami-banjir","Kiwami Goreng":"choice-kiwami-goreng"}'::jsonb, '["Extra Kuetiau","Cili Jeruk"]'::jsonb, true)
on conflict (item_name) do update set
  base_price = excluded.base_price,
  control_key = excluded.control_key,
  allowed_choices = excluded.allowed_choices,
  allowed_addons = excluded.allowed_addons,
  is_active = excluded.is_active;

insert into private.order_addon_prices (addon_name, addon_price, control_key, is_active)
values
('Extra Kuetiau', 1.00, 'addon-extra-kuetiau', true),
('Extra Udang', 6.00, 'addon-extra-udang', true),
('Extra Kerang', 2.50, 'addon-extra-kerang', true),
('Telur Mata', 1.80, 'addon-telur-mata', true),
('Telur Dadar', 2.20, 'addon-telur-dadar', true),
('Cili Jeruk', 0.00, 'addon-cili-jeruk', true)
on conflict (addon_name) do update set
  addon_price = excluded.addon_price,
  control_key = excluded.control_key,
  is_active = excluded.is_active;
