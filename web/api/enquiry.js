/*
 * Brawn Engineering Services - enquiry endpoint
 *
 * Receives a quote/contact enquiry, sends a branded HTML email via Resend,
 * and posts a short notification to WhatsApp via the Meta Cloud API (optional).
 *
 * Env vars:
 *   RESEND_API_KEY           required
 *   ENQUIRY_FROM_EMAIL       e.g. "BRAWN ENGINEERING <info@brawnengineering.com>"
 *   ENQUIRY_TO_EMAIL         default info@brawnengineering.com
 *   ENQUIRY_FALLBACK_EMAIL   optional interim recipient while Resend domain verifies
 *   SITE_URL                 default https://brawnengineering.com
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

function buildText(data) {
  const quote = isQuote(data);
  return [
    quote ? 'New quote request' : 'New website enquiry',
    'Brawn Engineering Services Limited',
    '',
    `Name: ${clean(data.name, 120)}`,
    `Email: ${clean(data.email, 160)}`,
    `Phone / WhatsApp: ${clean(data.phone, 60)}`,
    `Service: ${clean(data.service, 120) || 'Not specified'}`,
    `Project type: ${clean(data.ptype, 80) || 'Not specified'}`,
    `Location: ${clean(data.location, 160) || 'Not specified'}`,
    `Preferred contact: ${clean(data['contact-method'], 40) || 'Any'}`,
    `Attachment: ${clean(data.attachmentName, 160) || 'None'}`,
    '',
    'Message:',
    clean(quote ? data.desc : data.message, 4000) || '-',
    '',
    `Received ${new Date().toUTCString()} via brawnengineering.com`
  ].join('\n');
}

function buildEmailHtml(data) {
  const base = (process.env.SITE_URL || 'https://brawnengineering.com').replace(/\/$/, '');
  const quote = isQuote(data);
  const heading = quote ? 'Quote request' : 'Website enquiry';
  const message = clean(quote ? data.desc : data.message, 4000) || 'No additional message provided.';
  const pattern = `${base}/assets/pattern-tile.png`;
  const logo = `${base}/assets/logo-white.png`;
  const blueBand = `background-color:#1A0F57;background-image:url('${pattern}');background-repeat:repeat;background-size:600px 600px;`;
  const deepBand = `background-color:#100746;background-image:url('${pattern}');background-repeat:repeat;background-size:600px 600px;`;
  const lbl = 'font:600 11px Arial,Helvetica,sans-serif;letter-spacing:.09em;color:#6E628E;text-transform:uppercase;';
  const val = 'margin-top:6px;font:16px/1.4 Arial,Helvetica,sans-serif;color:#100746;';

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#F3F1F8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F1F8;">
<tr><td align="center" style="padding:36px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF;border:1px solid #E6E1F0;">

    <tr><td style="${blueBand}padding:36px 40px 34px;">
      <img src="${logo}" width="190" alt="Brawn Engineering Services" style="display:block;width:190px;max-width:100%;height:auto;border:0;">
      <div style="height:4px;width:44px;background:#F3A71F;margin-top:22px;font-size:0;line-height:0;">&nbsp;</div>
    </td></tr>

    <tr><td style="padding:40px 40px 26px;">
      <p style="margin:0 0 10px;font:700 11px Arial,Helvetica,sans-serif;letter-spacing:.16em;color:#6E628E;text-transform:uppercase;">New website enquiry</p>
      <h1 style="margin:0;font:700 30px Georgia,'Times New Roman',serif;color:#100746;line-height:1.25;">${esc(heading)}</h1>
      <p style="margin:14px 0 0;font:15px/1.75 Arial,Helvetica,sans-serif;color:#4A3F6B;">A client has reached out through the Brawn Engineering website. Here is what they sent.</p>
    </td></tr>

    <tr><td style="padding:0 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td width="50%" style="padding:16px 16px 18px 0;border-top:1px solid #EAE5F4;vertical-align:top;">
            <div style="${lbl}">Name</div>
            <div style="${val}">${esc(data.name)}</div>
          </td>
          <td width="50%" style="padding:16px 0 18px 16px;border-top:1px solid #EAE5F4;vertical-align:top;">
            <div style="${lbl}">Phone or WhatsApp</div>
            <div style="${val}">${esc(data.phone)}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 16px 18px 0;border-top:1px solid #EAE5F4;vertical-align:top;">
            <div style="${lbl}">Email</div>
            <div style="${val}"><a href="mailto:${esc(data.email)}" style="color:#100746;text-decoration:underline;">${esc(data.email)}</a></div>
          </td>
          <td style="padding:16px 0 18px 16px;border-top:1px solid #EAE5F4;vertical-align:top;">
            <div style="${lbl}">Preferred contact</div>
            <div style="${val}">${esc(data['contact-method']) || 'Any'}</div>
          </td>
        </tr>
      </table>
    </td></tr>

    <tr><td style="padding:22px 40px 0;">
      <p style="margin:0;font:14px/2 Arial,Helvetica,sans-serif;color:#4A3F6B;">
        <strong style="color:#100746;">Service:</strong> ${esc(data.service) || 'Not specified'}<br>
        <strong style="color:#100746;">Project type:</strong> ${esc(data.ptype) || 'Not specified'}<br>
        <strong style="color:#100746;">Location:</strong> ${esc(data.location) || 'Not specified'}${clean(data.attachmentName) ? '<br><strong style="color:#100746;">Attachment:</strong> ' + esc(data.attachmentName) : ''}
      </p>
    </td></tr>

    <tr><td style="padding:24px 40px 40px;">
      <div style="background:#FAF7F0;border-left:3px solid #F3A71F;padding:22px 24px;">
        <div style="${lbl} margin-bottom:10px;">Their message</div>
        <div style="font:15px/1.8 Arial,Helvetica,sans-serif;color:#100746;white-space:pre-wrap;">${esc(message)}</div>
      </div>
      <p style="margin:26px 0 0;font:14px/1.7 Arial,Helvetica,sans-serif;color:#4A3F6B;">Simply reply to this email to reach ${esc(data.name)}, or send a quick WhatsApp message.</p>
      <a href="https://wa.me/2348116981422" style="display:inline-block;margin-top:18px;background:#F3A71F;color:#100746;text-decoration:none;padding:13px 26px;border-radius:999px;font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;">Reply on WhatsApp</a>
    </td></tr>

    <tr><td style="${deepBand}padding:30px 40px 32px;">
      <div style="font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.14em;color:#F3A71F;">BRAWN ENGINEERING SERVICES LIMITED</div>
      <div style="margin-top:10px;font:13px/1.9 Arial,Helvetica,sans-serif;color:#E5DFF4;">
        08116981422 · 07042014406<br>
        info@brawnengineering.com<br>
        Akure, Ondo State · Lagos State · Nationwide
      </div>
      <div style="margin-top:14px;font:11px Arial,Helvetica,sans-serif;color:#A79FD0;">Received via the enquiry form at brawnengineering.com</div>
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
    subject: `New ${isQuote(data) ? 'Quote Request' : 'Enquiry'} - BRAWN ENGINEERING`,
    text,
    html: buildEmailHtml(data)
  };

  let result = await postEmail(payload, key);
  if (result.ok) return { deliveredTo: to };

  const isTestRestriction = result.status === 403 && /testing emails/i.test(result.text);
  if (isTestRestriction && fallback && fallback !== to) {
    console.warn('Resend test-domain restriction - delivering interim copy to fallback address.');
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

  const summary = text.length > 3800 ? text.slice(0, 3800) + '\n...(truncated)' : text;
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
