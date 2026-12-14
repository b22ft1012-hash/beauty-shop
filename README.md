# Bloom Beauty — QPay төлбөртэй гоо сайхны онлайн дэлгүүр

React + Supabase дээр бүтээсэн full-stack онлайн дэлгүүр. Хэрэглэгч бүтээгдэхүүн хайж, сагсаар захиалаад **QPay QR**-аар төлөхөд webhook-оор захиалга автоматаар «Төлөгдсөн» болно.
SWE334 Интернет програмчлал хичээлийн бие даалтын төсөл.

🔗 **Ажиллаж буй сайт:** https://bloombeauty.business · **GitHub:** https://github.com/b22ft1012-hash/beauty-shop

## Шийдэж буй асуудал
Монголд гоо сайхны бүтээгдэхүүнийг ихэвчлэн сошиал хуудсаар зардаг: үнэ, нөөц, жинхэнэ эсэх тодорхойгүй, төлбөрөө гараар шилжүүлж, захиалгын явцаа хянах боломжгүй. Bloom Beauty-д хэрэглэгч брэнд, ангилал, үнээр хайж харьцуулан, QPay-ээр шууд төлж, захиалгаа хянана. Дэлгүүр эрхлэгч бүтээгдэхүүн, захиалга, хэрэглэгч, төлбөрөө нэг самбараас удирдана. Дэлгэрэнгүй: [docs/requirements.md](./docs/requirements.md)

## Хэрэглэгчийн төрөл ба боломжууд
| Эрх | Боломж |
|---|---|
| **Зочин** | Бүтээгдэхүүн үзэх; нэр, брэндээр хайх; ангилал, үнэ, огноогоор шүүх; эрэмбэлэх; хуудаслах; сэтгэгдэл унших |
| **Хэрэглэгч** | Бүртгүүлэх, нэвтрэх, нууц үг сэргээх; сагс; захиалга; **QPay QR төлбөр**; захиалгын түүх; хүслийн жагсаалт; үнэлгээ өгөх |
| **Админ** | Орлого, захиалга, хэрэглэгчийн **график статистик**; бүтээгдэхүүн CRUD (зураг + 3D дэвсгэргүй PNG Storage-д); захиалгын төлөв; **төлбөрийн бүртгэл**; **хэрэглэгчийн эрх удирдах** |

UI/UX: «Pop 3D» дизайн систем (Tailwind v4 `@theme`). Ангилал бүр өөрийн өнгөтэй, хуудасны дэвсгэр идэвхтэй барааны өнгөөр солигдоно. Нүүр хуудсанд дэвсгэргүй (cutout) барааны зургууд бүхий 3D carousel (← → товч, swipe). Бүх төхөөрөмжид responsive, ачаалж буй (skeleton) / хоосон / алдааны төлөв, toast мэдэгдэл.

## Архитектур
```mermaid
flowchart LR
  U[Хэрэглэгч<br/>browser] -->|HTTPS| V[Vercel<br/>React + Vite SPA]
  V -->|supabase-js<br/>anon key + JWT| S[(Supabase<br/>Auth · PostgreSQL · RLS · Storage · Realtime)]
  V -->|functions.invoke| E[Edge Functions<br/>create-invoice · check-payment]
  E -->|service_role<br/>зөвхөн сервер| S
  E -->|Bearer API key| G[Botxon gateway → QPay]
  G -->|webhook<br/>HMAC гарын үсэг| C[Edge Function<br/>qpay-callback]
  C -->|status = paid| S
  S -->|Realtime| V
```

## Төлбөрийн урсгал (QPay + webhook)
```mermaid
sequenceDiagram
  participant U as Хэрэглэгч
  participant F as React (Vercel)
  participant DB as Supabase DB
  participant EF as Edge Functions
  participant Q as Botxon / QPay
  U->>F: Захиалах
  F->>DB: rpc create_order(items) — үнийг сервер тооцоолно
  DB-->>F: order_id (status = pending)
  F->>EF: create-invoice(order_id)
  EF->>DB: дүнг DB-ээс уншина
  EF->>Q: POST /invoices
  Q-->>EF: invoice_id, qrText
  EF-->>F: QR зураг, банкны линкүүд
  U->>Q: Банкны апп-аар QR уншуулж төлнө
  Q->>EF: webhook qpay-callback (X-Botxon-Signature)
  EF->>EF: HMAC-SHA256 гарын үсэг + дүн шалгана
  EF->>DB: orders.status = 'paid', paid_at
  DB-->>F: Realtime UPDATE → «Төлбөр амжилттай»
  Note over F,EF: Webhook алдагдвал 8 сек тутамд check-payment нөөц шалгалт хийнэ
```

## Технологи
| Технологи | Зориулалт |
|---|---|
| React 18 + Vite | Компонент, state, props, lazy loading |
| React Router 6 | Хуудас хоорондын шилжилт, хамгаалагдсан болон nested admin route |
| Tailwind CSS 4 | Нэгдсэн дизайн систем (`src/index.css` дахь `@theme`, `@utility`) |
| Recharts | Админы орлого, бүтээгдэхүүний график |
| Supabase Auth · PostgreSQL · Storage · Realtime | Нэвтрэлт, өгөгдөл, зураг, төлбөрийн шууд шинэчлэлт |
| Supabase Edge Functions (Deno) | QPay нэхэмжлэх, webhook, төлбөр шалгах |
| QPay (Botxon gateway) | QR төлбөр, webhook |
| GitHub + Vercel | Код хадгалах, өөрийн домэйн дээр HTTPS-ээр байршуулах |

## Өгөгдлийн сан
![ERD](./docs/erd.png)

| Хүснэгт | Зориулалт | Холбоо |
|---|---|---|
| `profiles` | Хэрэглэгч, эрх (`role`) | `auth.users` 1:1 |
| `categories`, `brands` | Ангилал, брэнд | 1:N → `products` |
| `products` | Бүтээгдэхүүн, үнэ, нөөц, `image_url`, `cutout_url` (3D) | |
| `orders` | Захиалга, төлөв, `invoice_id`, `paid_at` | `profiles` 1:N |
| `order_items` | Захиалгын мөр | **N:M** `orders ↔ products` |
| `favorites` | Хүслийн жагсаалт | **N:M** `profiles ↔ products` |
| `reviews` | Үнэлгээ, сэтгэгдэл | `products`, `profiles` 1:N |

**RLS (бүх 8 хүснэгтэд):** хэрэглэгч зөвхөн өөрийн захиалга, хүслийн жагсаалт, сэтгэгдлээ хардаг/өөрчилдөг; `role`-оо өөрчилж чадахгүй (column-level grant); захиалгыг зөвхөн `create_order()`-оор үүсгэнэ; захиалгыг **«Төлөгдсөн» болгох эрх хэрэглэгчид байхгүй** — зөвхөн webhook (Edge Function, `service_role`) хийнэ; админы хэрэглэгчийн мэдээлэл `admin_users()` / `set_user_role()` функцээр зөвхөн `is_admin()` үед.

SQL: [schema.sql](./supabase/schema.sql) · [migrations/](./supabase/migrations/) · [seed.sql](./supabase/seed.sql) · [erd.dbml](./docs/erd.dbml)

## Local орчинд суулгах
```bash
git clone https://github.com/b22ft1012-hash/beauty-shop.git
cd beauty-shop
npm install
cp .env.example .env      # Supabase URL болон publishable (anon) түлхүүрээ бичнэ
npm run dev               # http://localhost:5173
```

Supabase SQL Editor дээр дарааллаар нь: `supabase/schema.sql` → `supabase/migrations/*.sql` → `supabase/seed.sql`.

### Орчны хувьсагч
| Хаана | Хувьсагч | Тайлбар |
|---|---|---|
| `.env` / Vercel | `VITE_SUPABASE_URL` | Supabase төслийн URL |
| `.env` / Vercel | `VITE_SUPABASE_ANON_KEY` | Publishable (anon) түлхүүр — нийтэд ил байх зориулалттай, хамгаалалтыг RLS хийнэ |
| Supabase secrets | `BOTXON_GATEWAY_KEY` | QPay gateway-ийн API түлхүүр (**зөвхөн сервер**) |
| Supabase secrets | `BOTXON_WEBHOOK_SECRET` | Webhook-ийн HMAC гарын үсэг шалгах нууц (**зөвхөн сервер**) |

> `service_role` болон QPay-ийн түлхүүр frontend код, `.env`, GitHub-д **хэзээ ч** ордоггүй — зөвхөн Edge Function-ий орчинд (`Deno.env`) байна. `.env` нь `.gitignore`-д орсон.

## Байршуулах заавар (Vercel + өөрийн домэйн)
1. **Edge Functions:**
   ```bash
   supabase secrets set BOTXON_GATEWAY_KEY=... BOTXON_WEBHOOK_SECRET=...
   supabase functions deploy create-invoice --no-verify-jwt
   supabase functions deploy check-payment --no-verify-jwt
   supabase functions deploy qpay-callback --no-verify-jwt
   ```
   (`create-invoice`, `check-payment` нь JWT-ээ код дотор `getUser()`-ээр шалгадаг; `qpay-callback` нь HMAC гарын үсгээр.)
2. **Botxon dashboard → Webhook URL:** `https://<project-ref>.supabase.co/functions/v1/qpay-callback`
3. **Vercel:** [vercel.com](https://vercel.com) → *Add New Project* → GitHub repo-г сонгоно → Framework: *Vite* → *Environment Variables*-д `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` → *Deploy*. `vercel.json` нь SPA route-уудыг `index.html` руу чиглүүлнэ.
4. **Домэйн:** Vercel → *Settings → Domains* → домэйнээ нэмж, бүртгэгч дээрээ Vercel-ийн заасан DNS бичлэгийг (`A 76.76.21.21` эсвэл `CNAME cname.vercel-dns.com`) тохируулна. HTTPS сертификат автоматаар үүснэ.
5. **Supabase → Authentication → URL Configuration:** *Site URL* = `https://bloombeauty.business`, *Redirect URLs*-д `https://ТАНЫ-ДОМЭЙН/**` нэмнэ (нууц үг сэргээх холбоос зөв ажиллахын тулд).

## Төлбөр турших заавар
1. Сайтад **туршилтын хэрэглэгчээр** нэвтэрнэ (доор).
2. «QPay тест бүтээгдэхүүн»-ийг (1,000₮) сагсанд нэмж → *Захиалга үргэлжлүүлэх* → утас, хаяг бөглөж *Захиалах*.
3. QR код гарч ирнэ. Ямар ч банкны апп-аар (Khan, Golomt, TDB, State …) уншуулж 1,000₮ төлнө. Утсан дээрээс бол банкны логон дээр дарж шууд нээнэ.
4. Төлөгдмөгц QPay → webhook → захиалга `paid` болж, дэлгэц **өөрөө** «Төлбөр амжилттай» болж шилжинэ (Realtime). *Миний захиалга* дээр «Төлөгдсөн», админы *Төлбөр* хуудсанд шинэ гүйлгээ харагдана.

> Gateway нь жинхэнэ QPay тул бодит гүйлгээ хийгдэнэ — туршилтад зөвхөн 1,000₮-ийн бүтээгдэхүүнийг ашиглана уу.

## Туршилтын эрх
| Эрх | Имэйл | Нууц үг |
|---|---|---|
| Энгийн хэрэглэгч | `user@example.com` | `BloomUser2026!` |
| Админ | Багшид тусад нь өгсөн | — |

Админ самбар дахь өнгөрсөн захиалгууд нь график харагдуулах **туршилтын өгөгдөл** (`qpay_payment_id = 'DEMO-SEED'`, *Төлбөр* хуудсанд «Туршилтын өгөгдөл» гэж тэмдэглэгдсэн).

## Кодын бүтэц
```
src/
  components/  Header, Footer, Layout, HeroCarousel (3D), ProductCard, CartDrawer, CheckoutSteps, ProtectedRoute, ConfirmDialog, Pagination, ui
  context/     AuthContext (хэрэглэгч, эрх), CartContext (сагс), ToastContext (мэдэгдэл)
  hooks/       useFavorites
  lib/         supabase.js, format.js, theme.js (ангиллын өнгө, usePageTone)
  pages/       Home, Products, ProductDetail, Checkout, Payment (QPay), Orders, Favorites,
               Login, Register, ForgotPassword, ResetPassword, About, NotFound
  pages/admin/ AdminLayout, AdminDashboard (график), AdminProducts, ProductForm, AdminOrders, AdminPayments, AdminUsers
supabase/
  schema.sql, seed.sql, migrations/
  functions/   _shared/qpay.ts, create-invoice, check-payment, qpay-callback
docs/          requirements.md, erd.png, erd.dbml, user-flow.png, wireframes.png, figma/
```

## Эх сурвалж
- **Дизайны санаа:** нүүр хуудасны 3D carousel-ийн бүтэц (өнгө солигдох дэвсгэр, том «ghost» бичиг, 4 байрлалтай carousel, grain бүрхүүл) нь [motionsites.ai — ToonHub 3D collectible hero](https://www.motionsites.ai/design/3d-collectible-hero)-оос санаа авсан. Код, өнгө, бичвэр, зургийг энэ төсөлд зориулж дахин бичсэн; ToonHub-ийн дүрсүүдийг ашиглаагүй.
- **Бүтээгдэхүүний зургууд:** [Unsplash](https://unsplash.com) (Unsplash License). Дэвсгэргүй хувилбаруудыг (`public/cutouts/*.webp`) [rembg](https://github.com/danielgatis/rembg) (isnet-general-use загвар)-аар гаргасан.
- **Фонт:** Anton, Oswald, Inter — Google Fonts (SIL Open Font License).
- Брэндийн нэрс нь тус брэндүүдийн өмч; үнэ, нөөц нь demo өгөгдөл.

Э.Намжилмаа · B22FT1012 · СЭЗИС
