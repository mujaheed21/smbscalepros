import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { authorized } from '../../../lib/access.mjs';
import { latestLeads } from '../../../lib/db.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title:'Team lead inbox', robots:{ index:false, follow:false } };
const formatDate = new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'});

export default async function LeadInbox() {
  if (!authorized((await headers()).get('authorization'), process.env.LEAD_INBOX_SECRET)) notFound();
  let leads, unavailable = false;
  try { leads = await latestLeads(); }
  catch { unavailable = true; console.error('Team inbox storage unavailable'); }
  return <main className="shell inbox-page">
    <a href="/">Borough Growth</a>
    <div className="inbox-heading"><h1>Lead inbox</h1><p>Latest 50 enquiries, newest first. Times shown in New York.</p></div>
    {unavailable ? <p role="alert">The inbox is temporarily unavailable.</p>
      : leads.length ? <div className="lead-list">{leads.map((lead,index) => <article className="card lead-card" key={index}>
        <h2>{lead.business}</h2>
        <p className="lead-meta">{formatDate.format(lead.created_at)} · {lead.market} · {lead.interest}</p>
        <p>{lead.name} · <a href={'mailto:' + encodeURIComponent(lead.email)}>{lead.email}</a></p>
        {lead.website && <p>Website: {lead.website}</p>}
        <p className="lead-message">{lead.challenge}</p>
      </article>)}</div> : <p>No enquiries yet.</p>}
  </main>;
}
