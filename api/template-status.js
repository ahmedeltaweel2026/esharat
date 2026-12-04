// Esharat template status checker (Vercel serverless function)
// Reads the review status of the Meta template "estedaa_hodour" directly
// from the WhatsApp Business account via the Graph API, using the same
// permanent token stored in the WHATSAPP_TOKEN environment variable.
// No Facebook login is needed. The token is never returned in responses.

export default async function handler(req, res) {
  const token = process.env.WHATSAPP_TOKEN;
  if (!token) {
    return res.status(200).json({ ok: false, error: 'not_configured' });
  }
  const wabaId = '1475460288056014';
  const url = 'https://graph.facebook.com/v21.0/' + wabaId +
    '/message_templates?name=estedaa_hodour&fields=name,status,language,category,rejected_reason&limit=10';
  try {
    const r = await fetch(url, {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(200).json({
        ok: false,
        error: 'meta',
        detail: data && data.error ? data.error.message : 'unknown'
      });
    }
    const list = (data && data.data) || [];
    const tpl = list.find((t) => t.name === 'estedaa_hodour');
    if (!tpl) {
      return res.status(200).json({ ok: true, status: 'NOT_FOUND' });
    }
    return res.status(200).json({
      ok: true,
      status: tpl.status || 'UNKNOWN',
      language: tpl.language || '',
      category: tpl.category || '',
      rejected_reason: tpl.rejected_reason || ''
    });
  } catch (e) {
    return res.status(200).json({ ok: false, error: 'network' });
  }
}
