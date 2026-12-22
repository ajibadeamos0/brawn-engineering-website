/*
 * Brawn Engineering Services — enquiry endpoint
 *
 * Receives a quote/contact enquiry, sends it to the company email via Resend,
 * and posts a short notification to WhatsApp via the Meta Cloud API.
 *
 * Required env vars: RESEND_API_KEY, ENQUIRY_FROM_EMAIL
 * Optional env vars: ENQUIRY_TO_EMAIL (default info@brawnengineering.com),
 *                    WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID,
 *                    WHATSAPP_TO_NUMBER (default 2348116981422)
 */

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const hits = new Map(); // basic in-memory guard; ephemeral per serverless instance

function clean(value, max = 2000) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
}

function rateLimited(ip) {
  const now = Date.now();
  const record = hits.get(ip) || [];
  const recent = record.filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

function buildMessage(data) {
  const isQuote = data.type === 'quote';
  const lines = [
    `New ${isQuote ? 'quote request' : 'website enquiry'} — Brawn Engineering Services`,
    '',
    `Name: ${clean(data.name, 120)}`,
    `Organisation: ${clean(data.org, 120) || '—'}`,
    `Email: ${clean(data.email, 160)}`,
    `Phone / WhatsApp: ${clean(data.phone, 60)}`,
    `Service: ${clean(data.service, 120) || '—'}`,
    `Project type: ${clean(data.ptype, 80) || '—'}`,
    `Location: ${clean(data.location, 160) || '—'}`,
    `Preferred contact: ${clean(data['contact-method'], 40) || '—'}`,
    `Attachment: ${clean(data.attachmentName, 160) || '—'}`,
    '',
    'Message:',
    clean(isQuote ? data.desc : data.message, 4000) || '—',
    '',
    `Source: ${clean(data.source, 40) || 'website'}`,
    `Submitted: ${new Date().toISOString()}`
  ];
  return lines.join('\n');
}

async function sendEmail(text) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = process.env.ENQUIRY_TO_EMAIL || 'info@brawnengineering.com';
  if (!key || !from) {
    throw new Error('Email delivery is not configured (RESEND_API_KEY / ENQUIRY_FROM_EMAIL).');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: text.match(/Email: ([^\n]+)/)?.[1] || undefined,
      subject: 'New enquiry — Brawn Engineering Services Limited',
      text
    })
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Email provider error (${res.status}): ${detail.slice(0, 200)}`);
  }
  return true;
}

async function sendWhatsApp(text) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_TO_NUMBER || '2348116981422';
  if (!token || !phoneId) return 'skipped';

  const summary = text.length > 3800 ? text.slice(0, 3800) + '\n…(truncated)' : text;
  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { preview_url: false, body: summary }
      })
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('WhatsApp notification failed:', res.status, detail.slice(0, 300));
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

  // Honeypot: bots fill hidden fields; humans never see them.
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

  const text = buildMessage(data);

  try {
    await sendEmail(text);
  } catch (err) {
    console.error('Enquiry email failed:', err.message);
    return res.status(503).json({ error: 'We could not send your enquiry right now. Please call or WhatsApp us.' });
  }

  let whatsapp = 'skipped';
  try {
    whatsapp = await sendWhatsApp(text);
  } catch (err) {
    console.error('Enquiry WhatsApp failed:', err.message);
    whatsapp = 'failed';
  }

  return res.status(200).json({ ok: true, whatsapp });
};

function isQuote(data) {
  return data.type === 'quote';
}
