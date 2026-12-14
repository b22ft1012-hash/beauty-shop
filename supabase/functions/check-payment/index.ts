// Хэрэглэгч "Төлбөр шалгах" дарахад (эсвэл хуудас хэдэн секунд тутамд) Botxon-оос төлбөрийг шалгана.
// Webhook ирэхгүй тохиолдолд (жишээ нь sandbox) энэ нь нөөц арга болно.
import { admin, corsHeaders, getUser, json, verifyAndMarkPaid } from "../_shared/qpay.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const user = await getUser(req);
    if (!user) return json({ error: "Нэвтэрсэн байх шаардлагатай" }, 401);

    const { order_id } = await req.json();
    const { data: order } = await admin.from("orders").select("user_id").eq("id", order_id).single();
    if (!order || order.user_id !== user.id) return json({ error: "Захиалга олдсонгүй" }, 404);

    return json(await verifyAndMarkPaid(Number(order_id)));
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
