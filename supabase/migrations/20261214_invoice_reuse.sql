-- Нэг захиалгад нэг QPay нэхэмжлэх: QR болон банкны линкийг хадгалж, хуудас дахин нээгдэхэд дахин ашиглана.
-- (Өмнө нь хуудас ачаалах бүрд шинэ нэхэмжлэх үүсч, хуучин QR-ыг уншуулахад банк алдаа өгч байсан.)
alter table public.orders add column if not exists invoice_qr text;          -- QR зураг (data URL)
alter table public.orders add column if not exists invoice_urls jsonb;       -- банкны апп-уудын deeplink
alter table public.orders add column if not exists invoice_created_at timestamptz;
