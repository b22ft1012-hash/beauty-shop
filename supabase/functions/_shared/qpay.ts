// Botxon gateway (QPay) -тай ажиллах нийтлэг функцууд.
// Түлхүүрүүдийг `supabase secrets set ...`-ээр тохируулна — код дотор, .env-д хэзээ ч бичихгүй.
//   BOTXON_GATEWAY_KEY    = gw_live_...
//   BOTXON_WEBHOOK_SECRET = whsec_...
import { createClient } from "npm:@supabase/supabase-js@2";
import QRCode from "npm:qrcode@1";

export const GATEWAY_URL = Deno.env.get("BOTXON_GATEWAY_URL") ?? "https://botxon.chat";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// RLS-ийг тойрч захиалгын төлвийг шинэчлэх эрхтэй клиент (зөвхөн сервер талд)
export const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// Хүсэлт илгээсэн хэрэглэгчийг JWT-ээс тодорхойлно
export async function getUser(req: Request) {
  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data } = await client.auth.getUser();
  return data.user;
}

const GATEWAY_ERRORS: Record<number, string> = {
  400: "Дүн буруу байна",
  401: "Botxon API key буруу эсвэл тохируулаагүй байна",
  404: "Нэхэмжлэл олдсонгүй",
  429: "Хэт олон хүсэлт илгээлээ, түр хүлээгээд дахин оролдоно уу",
  502: "QPay дээр нэхэмжлэл үүсгэж чадсангүй, дахин оролдоно уу",
};

async function gateway(path: string, init: RequestInit = {}) {
  const key = Deno.env.get("BOTXON_GATEWAY_KEY");
  if (!key) throw new Error("BOTXON_GATEWAY_KEY тохируулаагүй байна");
  const res = await fetch(`${GATEWAY_URL}/api/gateway/v1${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  });
  if (!res.ok) {
    // Оношлогоонд зориулж gateway-ийн хариуг лог-д бичнэ (түлхүүр бичигдэхгүй)
    console.error(`Botxon ${init.method ?? "GET"} ${path} → ${res.status}: ${(await res.text()).slice(0, 300)}`);
    throw new Error(GATEWAY_ERRORS[res.status] ?? `Gateway алдаа: ${res.status}`);
  }
  return res.json();
}

// Нэхэмжлэл үүсгэнэ → { id, qrText, qrImage, shortUrl, urls, amount, orderRef }
export async function createInvoice(orderId: number, amount: number) {
  // Баримт бичгийн жишээтэй адил хамгийн энгийн хүсэлт: зөвхөн ASCII тайлбар, customerName илгээхгүй
  // (зарим банкны апп кирилл/тусгай тэмдэгт, төлөгчийн нэртэй нэхэмжлэх дээр гүйлгээгээ цуцалдаг)
  const inv = await gateway("/invoices", {
    method: "POST",
    body: JSON.stringify({
      amount,
      description: `Bloom Beauty order ${orderId}`,
      orderRef: String(orderId),
    }),
  });
  // Баримт бичгийн дагуу: QPay-ийн бэлэн QR зургийг (qrImage) түрүүлж ашиглана,
  // байхгүй үед л qrText-ээс өөрсдөө зурна.
  if (inv.qrImage) {
    if (!String(inv.qrImage).startsWith("data:")) inv.qrImage = `data:image/png;base64,${inv.qrImage}`;
  } else if (inv.qrText) {
    inv.qrImage = await QRCode.toDataURL(inv.qrText, { width: 320, margin: 2, errorCorrectionLevel: "M" });
  }
  console.log(`Нэхэмжлэх үүслээ: захиалга #${orderId}, дүн ${inv.amount}, id ${inv.id}, qrImage ${inv.qrImage ? "бий" : "байхгүй"}, banks ${(inv.urls ?? []).length}`);
  return inv;
}

// Төлбөрийн эцсийн үнэн: GET /invoices/{id} → { status: 'paid' | 'pending' | 'failed', amount, orderRef, paidAt }
export function getInvoice(invoiceId: string) {
  return gateway(`/invoices/${encodeURIComponent(invoiceId)}`);
}

// Захиалгыг 'paid' болгоно (зөвхөн pending байвал, дүн хүрэлцсэн үед)
export async function markPaid(orderId: number, amount: number, paymentId?: string, paidAt?: string) {
  const { data: order } = await admin.from("orders").select("id, total, status").eq("id", orderId).single();
  if (!order) return false;
  if (order.status === "paid") return true;
  if (Number(amount) < order.total) {
    console.warn(`Захиалга #${orderId}: дутуу төлбөр ${amount} < ${order.total}`);
    return false;
  }
  await admin.from("orders").update({
    status: "paid",
    qpay_payment_id: paymentId ?? null,
    paid_at: paidAt ?? new Date().toISOString(),
  }).eq("id", orderId).eq("status", "pending");
  return true;
}

// Polling (нөөц арга): Botxon-оос нэхэмжлэлийн төлвийг асууж, төлөгдсөн бол 'paid' болгоно
export async function verifyAndMarkPaid(orderId: number) {
  const { data: order } = await admin.from("orders").select("status, invoice_id").eq("id", orderId).single();
  if (!order) throw new Error("Захиалга олдсонгүй");
  if (order.status === "paid") return { paid: true, status: "paid" };
  if (!order.invoice_id) return { paid: false, status: order.status };

  const inv = await getInvoice(order.invoice_id);
  if (inv.status === "paid" && String(inv.orderRef) === String(orderId)) {
    const ok = await markPaid(orderId, inv.amount, undefined, inv.paidAt);
    return { paid: ok, status: ok ? "paid" : order.status };
  }
  return { paid: false, status: order.status, invoice_status: inv.status };
}

// Webhook-ийн X-Botxon-Signature (sha256=<hmac hex>)-ийг raw body дээр шалгана
export async function verifySignature(raw: string, header: string | null) {
  const secret = Deno.env.get("BOTXON_WEBHOOK_SECRET");
  if (!secret || !header) return false;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  const expected = "sha256=" + Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
  // constant-time харьцуулалт
  if (header.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= header.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
