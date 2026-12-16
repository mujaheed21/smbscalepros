'use client';
import { useState } from 'react';

export default function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="shell nav-row">
    <a href="#top" className="brand" aria-label="Borough Growth home"><img src="/logo-mark.svg" alt="" width="38" height="38" /><span>Borough<span>Growth</span></span></a>
    <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>Menu</button>
    <nav className={open ? 'site-nav open' : 'site-nav'} id="site-nav" aria-label="Primary navigation" onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
      {[['Services','services'],['SEO Sprint','sprint'],['For Agencies','agencies'],['Our Team','founders'],['FAQs','faq']].map(([label,id]) => <a key={id} href={'#'+id} onClick={() => setOpen(false)}>{label}</a>)}
      <a href="#contact" className="button button-small" onClick={() => setOpen(false)}>Start a brief</a>
    </nav>
  </div></header>;
}
