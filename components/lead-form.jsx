'use client';
import { useRef, useState } from 'react';
import { interests, markets } from '../lib/fields.mjs';

export default function LeadForm() {
  const [state, setState] = useState({kind:'idle', text:''});
  const inFlight = useRef(false);
  const lastAttempt = useRef(null);
  async function submit(e) {
    e.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    const fingerprint = JSON.stringify(payload);
    if (lastAttempt.current?.fingerprint !== fingerprint) {
      lastAttempt.current = { fingerprint, id: crypto.randomUUID() };
    }
    setState({kind:'pending', text:'Sending your enquiry…'});
    try {
      const response = await fetch('/api/enquiries', {
        method:'POST', headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ ...payload, requestId:lastAttempt.current.id }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setState({kind:'error', text:result.message || 'We couldn’t send your enquiry. Please try again.'});
        return;
      }
      form.reset();
      lastAttempt.current = null;
      setState({kind:'success', text:'Enquiry sent. We’ll follow up by email.'});
    } catch {
      setState({kind:'error', text:'We couldn’t confirm receipt. Your details are still here; please try again.'});
    } finally { inFlight.current = false; }
  }
  return <form className="brief-form" onSubmit={submit} id="brief-form">
    <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
    <label>Work email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
    <label>Business<input name="business" autoComplete="organization" required maxLength={150} /></label>
    <label>Primary market<select name="market" required defaultValue=""><option value="" disabled>Choose one</option>{markets.map(x => <option key={x}>{x}</option>)}</select></label>
    <label>What are you interested in?<select name="interest" required defaultValue=""><option value="" disabled>Choose one</option>{interests.map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Website (optional)<input name="website" autoComplete="url" inputMode="url" maxLength={400} placeholder="example.com" /></label>
    <label className="wide">What would you like to improve?<textarea name="challenge" rows={4} required minLength={10} maxLength={2000} placeholder="For example: more roof repair enquiries in Brooklyn" /></label>
    <div className="form-trap" aria-hidden="true"><label>Fax number<input name="fax" tabIndex={-1} autoComplete="off" /></label></div>
    <p className="form-disclosure wide">We’ll use these details to answer your enquiry. <a href="/privacy">Privacy notice</a></p>
    <button className="button wide" type="submit" disabled={state.kind === 'pending'}>{state.kind === 'pending' ? 'Sending…' : 'Send my enquiry'}</button>
    <p className={'form-status wide '+state.kind} role={state.kind === 'error' ? 'alert' : 'status'} aria-live="polite">{state.text}</p>
  </form>;
}
