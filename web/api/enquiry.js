/*
 * Brawn Engineering Services — enquiry endpoint
 *
 * Receives a quote/contact enquiry, sends a branded HTML email via Resend,
 * and posts a short notification to WhatsApp via the Meta Cloud API (optional).
 *
 * Env vars:
 *   RESEND_API_KEY           required
 *   ENQUIRY_FROM_EMAIL       e.g. "BRAWN ENGINEERING <website@brawnengineering.com>"
 *   ENQUIRY_TO_EMAIL         default info@brawnengineering.com
 *   ENQUIRY_FALLBACK_EMAIL   optional interim recipient while Resend domain verifies
 *   WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_TO_NUMBER (optional)
 */

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const hits = new Map();

function clean(value, max = 2000) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
}

function esc(value) {
  return clean(value, 4000).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function rateLimited(ip) {
  const now = Date.now();
  const record = hits.get(ip) || [];
  const recent = record.filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

function isQuote(data) { return data.type === 'quote'; }

function fields(data) {
  const quote = isQuote(data);
  return [
    ['Full name', clean(data.name, 120)],
    ['Organisation', clean(data.org, 120)],
    ['Email', clean(data.email, 160)],
    ['Phone / WhatsApp', clean(data.phone, 60)],
    ['Service', clean(data.service, 120)],
    ['Project type', clean(data.ptype, 80)],
    ['Project location', clean(data.location, 160)],
    ['Preferred contact', clean(data['contact-method'], 40)],
    ['Attachment', clean(data.attachmentName, 160)],
    ['Submitted', new Date().toUTCString()]
  ].filter(([, value]) => value);
}

function buildText(data) {
  const heading = `New ${isQuote(data) ? 'Quote Request' : 'Website Enquiry'} — BRAWN ENGINEERING SERVICES LIMITED`;
  const lines = [heading, '', ...fields(data).map(([k, v]) => `${k}: ${v}`),
    '', 'MESSAGE:', clean(isQuote(data) ? data.desc : data.message, 4000) || '—', ''];
  return lines.join('\n');
}

function buildEmailHtml(data) {
  const quote = isQuote(data);
  const heading = quote ? 'New Quote Request' : 'New Website Enquiry';
  const sub = quote
    ? 'A client has requested a quotation through the Brawn Engineering website.'
    : 'A client has sent an enquiry through the Brawn Engineering website.';
  const message = clean(quote ? data.desc : data.message, 4000) || '—';

  const rows = fields(data).map(([label, value], i) => `
    <tr>
      <td style="padding:10px 14px;background:${i % 2 ? '#FAF7F0' : '#FFFFFF'};border-bottom:1px solid #E9E2F5;font:600 11px Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#1A0F57;width:35%;">${esc(label)}</td>
      <td style="padding:10px 14px;background:${i % 2 ? '#FAF7F0' : '#FFFFFF'};border-bottom:1px solid #E9E2F5;font:14px Arial,Helvetica,sans-serif;color:#100746;">${esc(value)}</td>
    </tr>`).join('');

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#F2EFFA;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2EFFA;padding:28px 12px;">
<tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF;border:1px solid #E2DCF2;">
    <tr><td style="background:#F3A71F;height:6px;font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td style="background:#1A0F57;padding:28px 34px;">
      <div style="font:700 34px Georgia,'Times New Roman',serif;color:#FFFFFF;letter-spacing:.04em;">BRAWN</div>
      <div style="font:700 12px Arial,Helvetica,sans-serif;color:#F3A71F;letter-spacing:.22em;margin-top:4px;">ENGINEERING SERVICES LIMITED</div>
      <div style="font:italic 13px Georgia,serif;color:#F6ECA4;margin-top:12px;">Engineering Reliable Solutions. Building Lasting Value.</div>
    </td></tr>
    <tr><td style="padding:32px 34px 20px;">
      <div style="font:700 24px Georgia,'Times New Roman',serif;color:#100746;">${esc(heading)}</div>
      <div style="font:14px Arial,Helvetica,sans-serif;color:#4A3F6B;margin-top:8px;">${esc(sub)}</div>
      <div style="height:3px;width:56px;background:#F3A71F;margin:20px 0 24px;font-size:0;line-height:0;">&nbsp;</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E9E2F5;">${rows}</table>
      <div style="font:700 11px Arial,Helvetica,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#9A6200;margin:28px 0 10px;">Message / Project Details</div>
      <div style="background:#FAF7F0;border-left:4px solid #F3A71F;padding:16px 18px;font:14px/1.7 Arial,Helvetica,sans-serif;color:#100746;white-space:pre-wrap;">${esc(message)}</div>
      <div style="margin-top:26px;">
        <a href="https://wa.me/2348116981422" style="display:inline-block;background:#F3A71F;color:#100746;text-decoration:none;padding:12px 22px;border-radius:999px;font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;">Reply on WhatsApp</a>
      </div>
    </td></tr>
    <tr><td style="background:#100746;padding:24px 34px;">
      <div style="font:700 13px Arial,Helvetica,sans-serif;color:#F3A71F;letter-spacing:.1em;">BRAWN ENGINEERING SERVICES LIMITED</div>
      <div style="font:12px/1.8 Arial,Helvetica,sans-serif;color:#D9D3EC;margin-top:8px;">
        08116981422 · 07042014406 &nbsp;|&nbsp; info@brawnengineering.com<br>
        Akure, Ondo State · Lagos State · Nationwide<br>
        <a href="https://www.tiktok.com/@adebrown380" style="color:#F6ECA4;text-decoration:none;">TikTok: @adebrown380</a>
      </div>
      <div style="font:11px Arial,Helvetica,sans-serif;color:#8E86AF;margin-top:12px;">This message was generated from the enquiry form at brawnengineering.com.</div>
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

async function postEmail(payload, key) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const text = await res.text().catch(() => '');
  return { ok: res.ok, status: res.status, text };
}

async function sendEmail(data, text) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = process.env.ENQUIRY_TO_EMAIL || 'info@brawnengineering.com';
  const fallback = process.env.ENQUIRY_FALLBACK_EMAIL;
  if (!key || !from) throw new Error('Email delivery is not configured.');

  const payload = {
    from,
    to: [to],
    reply_to: clean(data.email, 160),
    subject: `New ${isQuote(data) ? 'Quote Request' : 'Enquiry'} — BRAWN ENGINEERING`,
    text,
    html: buildEmailHtml(data)
  };

  let result = await postEmail(payload, key);
  if (result.ok) return { deliveredTo: to };

  // While brawnengineering.com is unverified in Resend, the test sender can only
  // deliver to the account address. Use the interim fallback if configured.
  const isTestRestriction = result.status === 403 && /testing emails/i.test(result.text);
  if (isTestRestriction && fallback && fallback !== to) {
    console.warn('Resend test-domain restriction — delivering interim copy to fallback address.');
    result = await postEmail({ ...payload, to: [fallback] }, key);
    if (result.ok) return { deliveredTo: fallback };
  }
  throw new Error(`Email provider error (${result.status}): ${result.text.slice(0, 200)}`);
}

async function sendWhatsApp(text) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_TO_NUMBER || '2348116981422';
  if (!token || !phoneId) return 'skipped';

  const summary = text.length > 3800 ? text.slice(0, 3800) + '\n…(truncated)' : text;
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp', to, type: 'text',
      text: { preview_url: false, body: summary }
    })
  });
  if (!res.ok) {
    console.error('WhatsApp notification failed:', res.status);
    return 'failed';
  }
  return 'sent';
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').toString().split(',')[0];
  if (rateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please call or WhatsApp us instead.' });
  }

  if (req.body && (req.body.website || req.body.company_website)) {
    return res.status(200).json({ ok: true });
  }

  const data = req.body || {};
  if (!clean(data.name) || !clean(data.email) || !clean(data.phone) ||
      !(clean(isQuote(data) ? data.desc : data.message))) {
    return res.status(400).json({ error: 'Please complete all required fields.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(data.email, 160))) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const text = buildText(data);
  try {
    await sendEmail(data, text);
  } catch (err) {
    console.error('Enquiry email failed:', err.message);
    return res.status(503).json({ error: 'We could not send your enquiry right now. Please call or WhatsApp us.' });
  }

  let whatsapp = 'skipped';
  try { whatsapp = await sendWhatsApp(text); } catch (err) {
    console.error('Enquiry WhatsApp failed:', err.message);
    whatsapp = 'failed';
  }
  return res.status(200).json({ ok: true, whatsapp });
};
