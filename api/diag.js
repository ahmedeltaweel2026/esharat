// Esharat send-path diagnostics (Vercel serverless function)
// Reads the state of the WhatsApp phone number and business account via
// the Graph API using the WHATSAPP_TOKEN env var, to find why accepted
// messages are not being delivered. The token is never returned.

export default async function handler(req, res) {
  const token = process.env.WHATSAPP_TOKEN;
  if (!token) {
    return res.status(200).json({ ok: false, error: 'not_configured' });
  }
  const phoneId = process.env.WHATSAPP_PHONE_ID || '1541109429075120';
  const wabaId = '1475460288056014';
  const base = 'https://graph.facebook.com/v21.0/';
  const headers = { 'Authorization': 'Bearer ' + token };

  async function get(url) {
    try {
      const r = await fetch(url, { headers });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        return { error: data && data.error ? data.error.message : 'unknown' };
      }
      return data;
    } catch (e) {
      return { error: 'network' };
    }
  }

  const phone = await get(base + phoneId +
    '?fields=display_phone_number,verified_name,quality_rating,messaging_limit_tier,account_mode,code_verification_status,platform_type,is_official_business_account,name_status,new_name_status,throughput');
  const waba = await get(base + wabaId +
    '?fields=name,account_review_status,business_verification_status,primary_funding_id,currency,timezone_id');

  return res.status(200).json({ ok: true, phone, waba });
}
