// POST /api/invoice  { number, email }
// Looks up an invoice created in the Razorpay Dashboard and returns its Razorpay payment page.
// The amount always comes from Razorpay, so a visitor cannot change what they owe.

const HEALO = require('../lib/config.js').load();
const NOT_FOUND = 'We could not find an open invoice with that number and email. Check both against your invoice.';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // The same switch as the site: paymentsEnabled and the Razorpay line in Vercel or details.js.
  const on = HEALO.paymentsEnabled === true && (HEALO.paymentMethods || []).some((m) => m.enabled === true && m.link === 'invoice-lookup');
  if (!on) return res.status(403).json({ error: 'Online payment is switched off. Please call us.' });

  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { body = null; }
  const number = String((body && body.number) || '').trim();
  const email = String((body && body.email) || '').trim().toLowerCase();
  if (!number || number.length > 40 || !email || email.length > 254) {
    return res.status(400).json({ error: 'Enter your invoice number and email.' });
  }

  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!id || !secret) {
    console.error('RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set in Vercel.');
    return res.status(503).json({ error: 'Online payment is not available yet. Please use the link in your invoice email.' });
  }

  let items;
  try {
    const r = await fetch('https://api.razorpay.com/v1/invoices?type=invoice&receipt=' + encodeURIComponent(number), {
      headers: { Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64') },
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) throw new Error('Razorpay answered HTTP ' + r.status);
    items = (await r.json()).items || [];
  } catch (e) {
    console.error('Invoice lookup failed:', e.message);
    return res.status(502).json({ error: 'We could not reach the payment provider. Try again in a minute.' });
  }

  // Number and email must both match. One shared message, so nobody can test which numbers exist.
  const matches = items.filter((i) =>
    i.receipt === number &&
    String((i.customer_details && i.customer_details.email) || '').trim().toLowerCase() === email &&
    ['issued', 'partially_paid', 'paid', 'expired'].includes(i.status));
  const invoice = matches.find((i) => i.status === 'issued' || i.status === 'partially_paid') || matches[0];
  if (!invoice) return res.status(404).json({ error: NOT_FOUND });

  const open = invoice.status === 'issued' || invoice.status === 'partially_paid';
  let payUrl = null;
  if (open) {
    try {
      const u = new URL(invoice.short_url);
      if (u.protocol === 'https:' && /(^|\.)(rzp\.io|razorpay\.com)$/.test(u.hostname)) payUrl = u.href;
    } catch { /* handled below */ }
    if (!payUrl) {
      console.error('Invoice has no usable payment URL:', invoice.id);
      return res.status(502).json({ error: 'This invoice cannot be paid here. Please use the link in your invoice email.' });
    }
  }

  return res.status(200).json({
    number: invoice.receipt,
    state: open ? 'open' : invoice.status,
    amount: open ? (invoice.amount_due != null ? invoice.amount_due : invoice.amount) : invoice.amount,
    currency: invoice.currency,
    payUrl
  });
};
