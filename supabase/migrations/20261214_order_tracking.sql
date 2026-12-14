-- Захиалгын явц: Захиалсан → Төлөгдсөн → Хүргэлтэнд гарсан → Хүргэгдсэн
-- 1) 'delivered' (Хүргэгдсэн) төлөв нэмэх; 'shipped' одоо «Хүргэлтэнд гарсан» гэсэн утгатай
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled'));

-- 2) Алхам бүрийн огноо
alter table public.orders add column if not exists shipped_at timestamptz;
alter table public.orders add column if not exists delivered_at timestamptz;

-- 3) Төлөв солигдоход огноог автоматаар бичнэ (админ зөвхөн төлвийг сонгоход хангалттай)
create or replace function public.set_order_status_dates()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status in ('paid', 'shipped', 'delivered') then new.paid_at := coalesce(new.paid_at, now()); end if;
    if new.status in ('shipped', 'delivered') then new.shipped_at := coalesce(new.shipped_at, now()); end if;
    if new.status = 'delivered' then new.delivered_at := coalesce(new.delivered_at, now()); end if;
  end if;
  return new;
end $$;

drop trigger if exists orders_status_dates on public.orders;
create trigger orders_status_dates before update of status on public.orders
  for each row execute function public.set_order_status_dates();

-- 4) Туршилтын (DEMO-SEED) захиалгуудын огноог бөглөх: 3-аас дээш хоногийн өмнө илгээсэн бол хүргэгдсэн гэж үзнэ
update public.orders set
  shipped_at = coalesce(shipped_at, least(paid_at + interval '1 day', now())),
  delivered_at = case when paid_at < now() - interval '3 days' then least(paid_at + interval '2 days', now()) end,
  status = case when paid_at < now() - interval '3 days' then 'delivered' else status end
where status = 'shipped' and qpay_payment_id = 'DEMO-SEED';
