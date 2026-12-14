// Захиалгад Botxon-оор QPay нэхэмжлэл үүсгэж QR зураг, банкны апп-уудын линкийг буцаана.
// Дуудах: supabase.functions.invoke('create-invoice', { body: { order_id } })
//
// НЭГ ЗАХИАЛГА = НЭГ НЭХЭМЖЛЭХ. Төлбөрийн хуудас дахин нээгдэх бүрд шинэ нэхэмжлэх үүсгэвэл
// хэрэглэгчийн өмнө нь уншуулсан QR хүчингүй болж банк алдаа өгдөг. Тиймээс:
//   1) Захиалгад нэхэмжлэх байгаа бол Botxon-оос төлвийг нь асууна (эцсийн үнэн нь GET /invoices/{id}).
//      - paid    → захиалгыг 'paid' болгож { paid: true } буцаана
//      - pending → хадгалсан QR-ыг дахин буцаана (шинэ нэхэмжлэх үүсгэхгүй)
//   2) Нэхэмжлэх байхгүй, 'failed' эсвэл 4 минутаас хуучин бол л шинээр үүсгэнэ.
import { admin, corsHeaders, createInvoice, getInvoice, getUser, json, markPaid } from "../_shared/qpay.ts";

// QPay-ийн QR богино хугацаанд хүчингүй болдог тул 4 минутаас хуучин нэхэмжлэхийг шинэчилнэ
const MAX_AGE_MS = 4 * 60 * 1000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const user = await getUser(req);
    if (!user) return json({ error: "Нэвтэрсэн байх шаардлагатай" }, 401);

    const { order_id } = await req.json();
    // Дүнг frontend-ээс биш өгөгдлийн сангаас авна — хэрэглэгч үнийг өөрчилж чадахгүй
    const { data: order } = await admin
      .from("orders")
      .select("id, user_id, total, status, invoice_id, invoice_qr, invoice_urls, invoice_created_at")
      .eq("id", order_id).single();
    if (!order || order.user_id !== user.id) return json({ error: "Захиалга олдсонгүй" }, 404);
    if (["paid", "shipped", "delivered"].includes(order.status)) return json({ paid: true });
    if (order.status !== "pending") return json({ error: "Энэ захиалга цуцлагдсан байна" }, 400);

    // 1) Өмнөх нэхэмжлэхийг дахин ашиглах
    const fresh = order.invoice_created_at && Date.now() - new Date(order.invoice_created_at).getTime() < MAX_AGE_MS;
    if (order.invoice_id) {
      const inv = await getInvoice(order.invoice_id);
      // Хуучин нэхэмжлэх төлөгдсөн бол шинийг үүсгэхгүй
      if (inv.status === "paid") {
        const ok = await markPaid(order.id, inv.amount, undefined, inv.paidAt);
        if (ok) return json({ paid: true });
      }
      if (inv.status === "pending" && order.invoice_qr && fresh) {
        return json({ invoice_id: order.invoice_id, qr_image: order.invoice_qr, urls: order.invoice_urls ?? [], amount: order.total, reused: true });
      }
      // failed эсвэл хугацаа дууссан → доор шинээр үүсгэнэ
    }

    // 2) Шинэ нэхэмжлэх
    const inv = await createInvoice(order.id, Math.round(Number(order.total)));
    await admin.from("orders").update({
      invoice_id: inv.id,
      invoice_qr: inv.qrImage ?? null,
      invoice_urls: inv.urls ?? [],
      invoice_created_at: new Date().toISOString(),
    }).eq("id", order.id);

    return json({
      invoice_id: inv.id,
      qr_image: inv.qrImage,
      short_url: inv.shortUrl,
      urls: inv.urls ?? [], // [{ name, logo, link }] — банкны апп-ууд
      amount: order.total,
    });
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
