// Emails the shop when an order is placed.
// Deploy as a Supabase edge function; secrets: RESEND_API_KEY, ORDER_INBOX (optional).
// The order is re-read from the database with the service role key, so nothing in
// the request body is trusted beyond the order number and the phone on the order.

const ORDER_NUMBER = /^SL-\d{6}-\d{4}$/;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "content-type": "application/json" },
  });
}

function money(n: number) {
  return `${Number(n).toFixed(2)} EGP`;
}

function esc(s: unknown) {
  return String(s ?? "").replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string)
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const inbox = Deno.env.get("ORDER_INBOX") ?? "mariammohamed67m@gmail.com";

  if (!resendKey) return json({ error: "email_not_configured" }, 503);
  if (!supabaseUrl || !serviceKey) return json({ error: "server_misconfigured" }, 503);

  let payload: { order_number?: string; phone?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "bad_json" }, 400);
  }

  const orderNumber = String(payload.order_number ?? "").trim();
  const phone = String(payload.phone ?? "").replace(/[\s-]/g, "");
  if (!ORDER_NUMBER.test(orderNumber)) return json({ error: "bad_order_number" }, 400);
  if (!/^\+?\d{8,15}$/.test(phone)) return json({ error: "bad_phone" }, 400);

  const auth = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const base = `${supabaseUrl}/rest/v1`;

  const orderRes = await fetch(
    `${base}/orders?order_number=eq.${encodeURIComponent(orderNumber)}&select=*`,
    { headers: auth },
  );
  if (!orderRes.ok) return json({ error: "lookup_failed" }, 502);
  const orders = await orderRes.json();
  const order = Array.isArray(orders) ? orders[0] : null;
  // The order number alone is public enough to guess, so the phone on the order
  // has to match before anything is sent.
  const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "").replace(/^20/, "").replace(/^0/, "");
  if (!order || digits(order.phone) !== digits(phone)) return json({ error: "order_not_found" }, 404);

  // Only orders placed in the last half hour can trigger an email, so a replayed
  // order number cannot be used to spam the inbox.
  const ageMinutes = (Date.now() - new Date(order.created_at).getTime()) / 60000;
  if (!(ageMinutes >= -5 && ageMinutes <= 30)) return json({ error: "order_too_old" }, 409);

  const itemsRes = await fetch(
    `${base}/order_items?order_id=eq.${order.id}&select=name,unit_price,quantity,line_total,options,instructions`,
    { headers: auth },
  );
  if (!itemsRes.ok) return json({ error: "items_lookup_failed" }, 502);
  const items = await itemsRes.json();

  const addr = order.address ?? {};
  const where = [addr.street, addr.building, addr.area, addr.city]
    .filter((v) => typeof v === "string" && v.trim())
    .join(", ");

  const rows = (items as any[]).map((i) => {
    const opts = i.options && typeof i.options === "object" && !Array.isArray(i.options)
      ? Object.values(i.options).filter((v) => typeof v === "string" && v)
      : Array.isArray(i.options) ? i.options.filter((v: unknown) => typeof v === "string") : [];
    return `<tr>
      <td style="padding:6px 8px;border-bottom:1px solid #eee">${esc(i.name)}${
        opts.length ? `<br><span style="color:#666;font-size:12px">${esc(opts.join(", "))}</span>` : ""
      }${i.instructions ? `<br><span style="color:#666;font-size:12px">Note: ${esc(i.instructions)}</span>` : ""}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center">${esc(i.quantity)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${money(i.unit_price)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${money(i.line_total)}</td>
    </tr>`;
  }).join("");

  const html = `
  <div style="font-family:system-ui,sans-serif;max-width:620px">
    <h2 style="margin:0 0 4px">New order ${esc(order.order_number)}</h2>
    <p style="margin:0 0 16px;color:#555">${esc(new Date(order.created_at).toLocaleString("en-GB", { timeZone: "Africa/Cairo" }))} (Cairo)</p>
    <h3 style="margin:16px 0 6px">Customer</h3>
    <p style="margin:0">${esc(order.customer_name)}<br>${esc(order.phone)}${
      order.email ? `<br>${esc(order.email)}` : ""
    }</p>
    <h3 style="margin:16px 0 6px">Delivery</h3>
    <p style="margin:0">${esc(where || "no address given")}${
      addr.notes ? `<br><em>${esc(addr.notes)}</em>` : ""
    }</p>
    <h3 style="margin:16px 0 6px">Items</h3>
    <table style="border-collapse:collapse;width:100%;font-size:14px">
      <tr style="text-align:left;background:#f6f6f6">
        <th style="padding:6px 8px">Item</th><th style="padding:6px 8px;text-align:center">Qty</th>
        <th style="padding:6px 8px;text-align:right">Price</th><th style="padding:6px 8px;text-align:right">Line</th>
      </tr>
      ${rows}
    </table>
    <table style="margin-top:12px;font-size:14px;margin-left:auto">
      <tr><td style="padding:2px 8px">Subtotal</td><td style="padding:2px 8px;text-align:right">${money(order.subtotal)}</td></tr>
      <tr><td style="padding:2px 8px">Delivery</td><td style="padding:2px 8px;text-align:right">${money(order.delivery_fee)}</td></tr>
      ${Number(order.discount) ? `<tr><td style="padding:2px 8px">Discount</td><td style="padding:2px 8px;text-align:right">-${money(order.discount)}</td></tr>` : ""}
      <tr><td style="padding:6px 8px;font-weight:600">Total</td><td style="padding:6px 8px;text-align:right;font-weight:600">${money(order.total)}</td></tr>
    </table>
    <p style="margin-top:16px;color:#555;font-size:13px">
      Payment: ${esc(order.payment_method === "cod" ? "cash on delivery" : "card")} &middot;
      Order id: ${esc(order.id)} &middot; Status: ${esc(order.status)}
      ${order.notes ? `<br>Shop note: ${esc(order.notes)}` : ""}
    </p>
  </div>`;

  const text = [
    `New order ${order.order_number}`,
    `${order.customer_name} / ${order.phone}`,
    `Delivery: ${where || "no address given"}`,
    "",
    ...(items as any[]).map((i) => `${i.quantity} x ${i.name} @ ${money(i.unit_price)} = ${money(i.line_total)}`),
    "",
    `Subtotal ${money(order.subtotal)} + delivery ${money(order.delivery_fee)} - discount ${money(order.discount)} = ${money(order.total)}`,
    `Payment: ${order.payment_method} | Order id: ${order.id}`,
  ].join("\n");

  const send = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "Sushi Lovers <onboarding@resend.dev>",
      to: [inbox],
      subject: `New order ${order.order_number} - ${money(order.total)}`,
      html,
      text,
    }),
  });

  if (!send.ok) {
    const detail = await send.text();
    console.error("resend failed", send.status, detail);
    return json({ error: "send_failed", status: send.status }, 502);
  }

  return json({ sent: true, order_number: order.order_number });
});
