import Header from '../components/header';
import LeadForm from '../components/lead-form';

export default function Home() {
 return <>
  <a className="skip-link" href="#main">Skip to content</a>
  <Header />
<main id="main">
<section className="hero"><div className="shell hero-grid">
  <div className="hero-copy"><p className="badge">Built for New York service businesses</p>
    <h1>Turn local search into <span>booked work.</span></h1>
    <p className="lede">Get found for the jobs you want and make it easy for customers to call, request a quote, or book. We connect local SEO, websites, and paid search so you can see what drives enquiries.</p>
    <div className="actions"><a href="#sprint" className="button">Explore the five-page sprint</a><a href="#contact" className="button secondary">Start a brief</a></div>
    <p className="hero-note"><span aria-hidden="true">✓</span> Start with five pages, not a long-term retainer.</p>
  </div>
  <figure className="hero-demo" aria-labelledby="demo-caption">
    <div className="browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>borough / planning</span></div>
    <div className="demo-body">
      <div className="demo-heading"><div><span className="demo-label">Search opportunity</span><strong>Local growth plan</strong></div><span className="demo-tag">Sample</span></div>
      <div className="demo-tiles"><div><small>First priority</small><strong>Brooklyn</strong><span>Priority service area</span></div><div><small>Starting scope</small><strong>5 pages</strong><span>Service and location pages</span></div></div>
      <div className="demo-table"><div><strong>Page plan</strong><span>Proposed action</span></div><div>Roof repair in Brooklyn<span>Refine title &amp; H1</span></div><div>Emergency roof repair<span>Add a clear call button</span></div><div>Roof replacement<span>Add local job photos</span></div></div>
      <figcaption id="demo-caption">Illustrative audit. Not client results.</figcaption>
    </div>
  </figure>
</div></section>
<div className="proof"><div className="shell proof-grid">
  <div><strong>Five-page pilot</strong><span>A focused first project</span></div><div><strong>Local search</strong><span>Built around services and areas</span></div><div><strong>Direct access</strong><span>Work with the founding team</span></div><div><strong>Clear measurement</strong><span>Track enquiries, not just clicks</span></div>
</div></div>

<section className="section" id="services"><div className="shell">
  <div className="section-heading"><p className="badge">Services</p><h2>From search to your next customer</h2><p>Start with the pages and channels that can help customers find and choose you.</p></div>
  <div className="cards services">
    <article className="card"><div className="icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></svg></div><h3>Local SEO</h3><p>Match your priority services to the boroughs and neighborhoods you actually serve. Give customers useful local information and proof, not copy-paste city pages.</p></article>
    <article className="card"><div className="icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-13 5h8m-8 3h4"/></svg></div><h3>Conversion-focused websites</h3><p>Build fast mobile pages that answer the questions people ask before booking and make it easy to call or request a quote.</p></article>
    <article className="card"><div className="icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 4v16h16M8 15l4-4 3 2 5-6"/></svg></div><h3>Paid search</h3><p>Organize Google Ads around the jobs and locations you want, send clicks to relevant landing pages, and track the actions that matter.</p></article>
  </div>
</div></section>


<section className="section industry-section" id="industries" aria-labelledby="industry-title"><div className="shell">
  <div className="section-heading"><p className="badge">Who we help</p><h2 id="industry-title">Built for New York home-service businesses</h2><p>Whether you’re booking roof repairs, electrical service calls, or renovation estimates, we build around the jobs you want more of.</p></div>
  <div className="cards industry-grid">
    <figure className="industry-card"><img src="/images/brooklyn-roofing.webp" alt="Roofer inspecting a flat roof above a row of brick homes" width="960" height="640" loading="lazy" decoding="async" /><figcaption>Roofing</figcaption></figure>
    <figure className="industry-card"><img src="/images/queens-electrical.webp" alt="Electrician reviewing a tablet beside a closed electrical panel" width="960" height="640" loading="lazy" decoding="async" /><figcaption>Electrical services</figcaption></figure>
    <figure className="industry-card"><img src="/images/nyc-renovation.webp" alt="Contractor measuring a window opening in a rowhouse" width="960" height="640" loading="lazy" decoding="async" /><figcaption>Remodeling and window installation</figcaption></figure>
  </div>
  <p className="industry-note">AI-generated illustrations. These do not depict client projects.</p>
</div></section>

<section className="section surface" id="sprint"><div className="shell">
  <div className="section-heading"><p className="badge">Flagship offer</p><h2>The five-page SEO sprint</h2><p>Pick five service or location pages with real business value. We audit them, prioritize the fixes, and agree what to implement.</p></div>
  <div className="cards offers">
    <article className="card"><p className="mini">Audit</p><h3>Find what’s holding the pages back</h3><p>Review keyword and location fit, title tags, descriptions, heading structure, internal links, FAQs, photos and calls to action.</p></article>
    <article className="card featured"><p className="mini">Improve</p><h3>Make the five pages more useful</h3><p>Write clearer headlines and metadata, add verified local proof and accurate image descriptions, and give visitors an obvious next step.</p><a className="button" href="#contact">Start a sprint brief</a></article>
    <article className="card"><p className="mini">Measure</p><h3>Know what changed</h3><p>Get a record of the updates and a plan for monitoring search visibility and qualified calls, forms or quote requests.</p></article>
  </div>
</div></section>

<section className="section" id="agencies"><div className="shell agency">
  <div><p className="badge">For agency partners</p><h2>Need another set of hands for on-page SEO?</h2><p>Start with a white-label five-page pilot under your brand. We can turn briefs into page updates and deliver a QA checklist your team can review before anything goes live.</p><a className="button secondary" href="#contact">Start a partner brief</a></div>
</div></section>

<section className="section surface" id="founders"><div className="shell">
  <div className="section-heading"><p className="badge">Our team</p><h2>Work with the founders</h2><p>The people who help scope the work stay close to delivery.</p></div>
  <div className="cards founders">
    <article className="card person"><span aria-hidden="true">MK</span><div><h3>Mujahid Khalid</h3><p>Co-founder</p></div></article>
    <article className="card person"><span aria-hidden="true">MA</span><div><h3>Mustapha Adam</h3><p>Co-founder</p><p className="founder-bio">Former Head of QA. Completed 5,000+ tasks across SEO and quality assurance.</p></div></article>
    <article className="card person"><span aria-hidden="true">HD</span><div><h3>Huzaifa Dokaji</h3><p>Co-founder</p></div></article>
  </div>
</div></section>

<section className="section" id="faq"><div className="shell">
  <div className="section-heading"><p className="badge">FAQs</p><h2>Frequently asked questions</h2></div>
  <div className="accordion">
    <details><summary>Who is Borough Growth for?</summary><p>New York service businesses that want more qualified enquiries, especially home-service contractors, and agencies that need reliable on-page delivery capacity.</p></details>
    <details><summary>Do I need a new website to start?</summary><p>No. The five-page sprint works with an existing site. If you’re starting from scratch or need a rebuild, we can scope that separately.</p></details>
    <details><summary>What does a five-page sprint cost?</summary><p>We agree a fixed scope and quote after seeing the site and deciding whether you need an audit, implementation, or both.</p></details>
    <details><summary>Do you guarantee rankings or leads?</summary><p>No. We agree what to improve and how to measure it. Rankings and enquiries also depend on the market, competition, and your offer.</p></details>
  </div>
</div></section>

<section className="contact" id="contact"><div className="shell contact-layout">
  <div><p className="badge">Let’s talk</p><h2>Which jobs do you want more of?</h2><p>Tell us which jobs you want more of and where you want to win them. We’ll review your enquiry and follow up by email.</p></div>
  <LeadForm />
</div></section>
</main>

<footer className="site-footer"><div className="shell footer-grid">
  <div><a href="#top" className="brand"><img src="/logo-mark.svg" alt="" width="38" height="38" /><span>Borough<span>Growth</span></span></a><p>Local SEO, websites, and paid search for New York service businesses.</p></div>
  <nav aria-label="Footer navigation"><a href="#services">Services</a><a href="#sprint">SEO Sprint</a><a href="#agencies">For Agencies</a><a href="#faq">FAQs</a><a href="/privacy">Privacy</a></nav>
  <small>© {new Date().getFullYear()} Borough Growth.</small>
</div></footer>
 </>;
}
