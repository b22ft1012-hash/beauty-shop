// Botxon webhook: төлбөр төлөгдмөгц Botxon энэ URL руу POST хийнэ.
// URL: https://<project-ref>.supabase.co/functions/v1/qpay-callback
// Deploy: supabase functions deploy qpay-callback --no-verify-jwt
// Botxon нэг л удаа, 8 секундын дотор 2xx хүлээнэ — тиймээс хурдан хариулна.
// Алдагдсан тохиолдолд Payment хуудасны polling (check-payment) нөөцөлнө.
import { corsHeaders, markPaid, verifySignature } from "../_shared/qpay.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  // Гарын үсгийг raw body дээр, JSON.parse-аас ӨМНӨ шалгана
  const raw = await req.text();
  if (!(await verifySignature(raw, req.headers.get("x-botxon-signature")))) {
    // BOTXON_WEBHOOK_SECRET буруу/тохируулаагүй эсвэл хуурамч хүсэлт
    console.warn("Webhook: гарын үсэг таарсангүй — BOTXON_WEBHOOK_SECRET-ээ шалгана уу");
    return new Response("bad signature", { status: 401 });
  }

  try {
    const evt = JSON.parse(raw);
    console.log(`Webhook ирлээ: ${evt.event}, захиалга #${evt.orderRef}, дүн ${evt.amount}`);
    if (evt.event === "invoice.paid") {
      // Гарын үсэг зөв ч дүнг захиалгын дүнтэй тулгана (markPaid дотор) — дутуу төлбөрөөс сэргийлнэ
      await markPaid(Number(evt.orderRef), evt.amount, evt.paymentId, evt.paidAt);
    }
  } catch (e) {
    console.error("botxon webhook:", e);
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
});
