export async function notifyTeam(requestId, env = process.env) {
  if (!env.RESEND_API_KEY || !env.LEAD_ALERT_FROM || !env.LEAD_ALERT_TO || !env.SITE_URL) return;
  try {
    const inbox = new URL('/team/leads',env.SITE_URL).href;
    const res = await fetch('https://api.resend.com/emails', {
      method:'POST',
      headers: {
        Authorization:'Bearer ' + env.RESEND_API_KEY,
        'Content-Type':'application/json',
        'Idempotency-Key':'borough-enquiry/' + requestId,
      },
      body:JSON.stringify({
        from:env.LEAD_ALERT_FROM, to:env.LEAD_ALERT_TO.split(',').map(x=>x.trim()).filter(Boolean),
        subject:'New Borough Growth enquiry', text:'Open the private lead inbox: ' + inbox,
      }),
      signal:AbortSignal.timeout(2500),
    });
    if (!res.ok) console.error('Enquiry saved; alert failed');
  } catch { console.error('Enquiry saved; alert failed'); }
}
