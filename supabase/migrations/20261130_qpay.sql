-- =============================================================
-- QPay төлбөрийн холболт — Supabase SQL Editor дээр нэг удаа ажиллуулна.
-- =============================================================

-- QPay-ийн нэхэмжлэл, төлбөрийн мэдээллийг захиалгад хадгална
alter table orders add column if not exists invoice_id text;
alter table orders add column if not exists qpay_payment_id text;
alter table orders add column if not exists paid_at timestamptz;

-- Төлбөр орж ирэнгүүт хэрэглэгчийн дэлгэц автоматаар шинэчлэгдэхийн тулд Realtime-д нэмнэ.
-- (RLS үйлчилнэ — хэрэглэгч зөвхөн өөрийн захиалгын өөрчлөлтийг хүлээн авна.)
alter publication supabase_realtime add table orders;

-- Анхаар: orders-ийн статусыг хэрэглэгч өөрөө өөрчилж чадахгүй (orders_admin_update policy).
-- 'paid' болгох ажлыг зөвхөн Edge Function service_role түлхүүрээр хийнэ.
