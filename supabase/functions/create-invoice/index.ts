// Захиалгад Botxon-оор QPay нэхэмжлэл үүсгэж QR зураг, банкны апп-уудын линкийг буцаана.
// Дуудах: supabase.functions.invoke('create-invoice', { body: { order_id } })
import { admin, corsHeaders, createInvoice, getUser, json } from "../_shared/qpay.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const user = await getUser(req);
    if (!user) return json({ error: "Нэвтэрсэн байх шаардлагатай" }, 401);

    const { order_id } = await req.json();
    // Дүнг frontend-ээс биш өгөгдлийн сангаас авна — хэрэглэгч үнийг өөрчилж чадахгүй
    const { data: order } = await admin
      .from("orders").select("id, user_id, total, status, profiles(full_name)").eq("id", order_id).single();
    if (!order || order.user_id !== user.id) return json({ error: "Захиалга олдсонгүй" }, 404);
    if (order.status !== "pending") return json({ error: "Энэ захиалга аль хэдийн төлөгдсөн эсвэл цуцлагдсан" }, 400);

    // deno-lint-ignore no-explicit-any
    const name = (order as any).profiles?.full_name || undefined;
    const inv = await createInvoice(order.id, order.total, name);

    await admin.from("orders").update({ invoice_id: inv.id }).eq("id", order.id);

    return json({
      invoice_id: inv.id,
      qr_image: inv.qrImage, // data:image/png;base64,... (qrText-ээс зурсан)
      qr_text: inv.qrText,
      short_url: inv.shortUrl,
      urls: inv.urls ?? [], // [{ name, logo, link }] — банкны апп-ууд
      amount: order.total,
    });
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
