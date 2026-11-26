// Esharat automatic WhatsApp sender (Vercel serverless function)
// Sends the approved Meta template "estedaa_hodour" via WhatsApp Cloud API.
// The permanent access token lives ONLY in the Vercel environment variable
// WHATSAPP_TOKEN. It is never stored in this repo or in the site code.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method' });
  }
  const token = process.env.WHATSAPP_TOKEN;
  if (!token) {
    return res.status(200).json({ ok: false, error: 'not_configured' });
  }
  const body = req.body || {};
  // The sending number is linked separately: the site passes the currently
  // linked phone number ID (saved from the standalone linking page), so the
  // number can be added or changed at any time without touching this code.
  const phoneId = String(body.phoneId || '').replace(/[^0-9]/g, '') ||
    process.env.WHATSAPP_PHONE_ID || '1541109429075120';
  const to = String(body.to || '').replace(/[^0-9]/g, '');
  if (!to) {
    return res.status(200).json({ ok: false, error: 'no_phone' });
  }
  const val = (v) => {
    const s = String(v == null ? '' : v).trim();
    return s ? s : '—';
  };
  const payload = {
    messaging_product: 'whatsapp',
    to: to,
    type: 'template',
    template: {
      name: 'estedaa_hodour',
      language: { code: 'ar' },
      components: [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: val(body.name) },
            { type: 'text', text: val(body.caseNo) },
            { type: 'text', text: val(body.year) },
            { type: 'text', text: val(body.date) },
            { type: 'text', text: val(body.time) }
          ]
        }
      ]
    }
  };
  try {
    const r = await fetch('https://graph.facebook.com/v21.0/' + phoneId + '/messages', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const data = await r.json().catch(() => ({}));
    if (r.ok && data && data.messages && data.messages.length) {
      return res.status(200).json({ ok: true });
    }
    return res.status(200).json({
      ok: false,
      error: 'meta',
      detail: data && data.error ? data.error.message : 'unknown'
    });
  } catch (e) {
    return res.status(200).json({ ok: false, error: 'network' });
  }
}
