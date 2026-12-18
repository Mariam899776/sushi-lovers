// Sends the shop owner an email when an order is placed.
// The site is static, so this runs as one function on the same Vercel project and the
// browser calls it after a successful order. The Resend key never leaves the server.

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

// The shop's own inbox. Nothing else can be chosen by the caller.
const ORDER_INBOX = process.env.ORDER_EMAIL || 'mariammohamed67m@gmail.com';
const FROM = process.env.ORDER_FROM || 'Sushi Lovers <onboarding@resend.dev>';

// A small per-address limit so the endpoint cannot be used to send a flood of mail.
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  let rec = hits.get(ip);
  if (!rec || now > rec.reset) { rec = { count: 0, reset: now + 10 * 60 * 1000 }; hits.set(ip, rec); }
  rec.count += 1;
  if (hits.size > 2000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
  return rec.count > 10;
}

function money(n) {
  return `EGP ${Number(n || 0).toFixed(2)}`;
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = async function notify(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || 'unknown';
  if (tooMany(ip)) { res.status(429).json({ error: 'too_many_requests' }); return; }

  const key = process.env.RESEND_API_KEY;
  if (!key) { res.status(503).json({ error: 'email_not_configured' }); return; }

  const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  const order = body.order || body;
  const number = String(order.order_number || '').trim();
  const customer = order.customer || {};
  const items = Array.isArray(order.items) ? order.items.slice(0, 50) : [];
  if (!/^SL-\d{6}-\d{4}$/.test(number) || items.length === 0) {
    res.status(400).json({ error: 'bad_order' });
    return;
  }

  const lines = items.map((i) => {
    const qty = Number(i.qty || 1);
    const price = Number(i.price || 0);
    return `${qty} x ${i.name || 'item'} — ${money(price * qty)}`;
  });
  const address = customer.address || {};
  const where = [address.street, address.building, address.area, address.city].filter(Boolean).join(', ');

  const text = [
    `New order ${number}`,
    '',
    `Customer: ${customer.name || ''}`,
    `Phone: ${customer.phone || ''}`,
    customer.email ? `Email: ${customer.email}` : null,
    `Delivery: ${where}`,
    customer.zone ? `Zone: ${customer.zone}` : null,
    customer.notes ? `Notes: ${customer.notes}` : null,
    '',
    'Items:',
    ...lines.map((l) => `  ${l}`),
    '',
    `Subtotal: ${money(order.subtotal)}`,
    `Delivery: ${money(order.delivery_fee)}`,
    order.discount ? `Discount: -${money(order.discount)}` : null,
    `Total: ${money(order.total)}`,
    '',
    `Payment: ${order.payment || 'cash on delivery'}`,
  ].filter((l) => l !== null).join('\n');

  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a">
  <h2 style="margin:0 0 4px">New order ${escapeHtml(number)}</h2>
  <p style="margin:0 0 16px;color:#666">${escapeHtml(order.status || 'received')} · ${escapeHtml(order.estimated_minutes || '')} min estimate</p>
  <table cellpadding="6" style="border-collapse:collapse;margin-bottom:16px">
    <tr><td style="color:#666">Customer</td><td><strong>${escapeHtml(customer.name)}</strong></td></tr>
    <tr><td style="color:#666">Phone</td><td>${escapeHtml(customer.phone)}</td></tr>
    ${customer.email ? `<tr><td style="color:#666">Email</td><td>${escapeHtml(customer.email)}</td></tr>` : ''}
    <tr><td style="color:#666">Delivery</td><td>${escapeHtml(where)}</td></tr>
    ${customer.zone ? `<tr><td style="color:#666">Zone</td><td>${escapeHtml(customer.zone)}</td></tr>` : ''}
    ${customer.notes ? `<tr><td style="color:#666">Notes</td><td>${escapeHtml(customer.notes)}</td></tr>` : ''}
  </table>
  <table cellpadding="6" style="border-collapse:collapse;margin-bottom:16px">
    ${items.map((i) => `<tr><td>${escapeHtml(i.qty || 1)} × ${escapeHtml(i.name)}</td><td align="right">${money(Number(i.price || 0) * Number(i.qty || 1))}</td></tr>`).join('')}
  </table>
  <table cellpadding="6" style="border-collapse:collapse">
    <tr><td style="color:#666">Subtotal</td><td align="right">${money(order.subtotal)}</td></tr>
    <tr><td style="color:#666">Delivery</td><td align="right">${money(order.delivery_fee)}</td></tr>
    ${order.discount ? `<tr><td style="color:#666">Discount</td><td align="right">-${money(order.discount)}</td></tr>` : ''}
    <tr><td><strong>Total</strong></td><td align="right"><strong>${money(order.total)}</strong></td></tr>
  </table>
  <p style="color:#666;margin-top:16px">Payment: ${escapeHtml(order.payment || 'cash on delivery')}</p>
</div>`;

  try {
    const r = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [ORDER_INBOX],
        subject: `New order ${number} — ${money(order.total)}`,
        text,
        html,
      }),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('[notify] resend error', r.status, out && out.message);
      res.status(502).json({ error: 'email_failed' });
      return;
    }
    res.status(200).json({ ok: true, id: out.id || null });
  } catch (err) {
    console.error('[notify] failed', err.message);
    res.status(502).json({ error: 'email_failed' });
  }
};

function safeJson(text) {
  try { return JSON.parse(text); } catch { return {}; }
}
