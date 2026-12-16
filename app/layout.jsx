import './globals.css';

const origin = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);

export const metadata = {
  title: { default: 'Local SEO & Websites for New York Service Businesses | Borough Growth', template: '%s | Borough Growth' },
  description: 'Borough Growth helps New York service businesses earn more qualified calls with local SEO, conversion-focused websites, and Google Ads. Start with a five-page SEO sprint.',
  ...(origin && { metadataBase: new URL(origin) }),
  icons: { icon: '/logo-mark.svg' },
  robots: process.env.VERCEL_ENV === 'preview' ? { index: false, follow: false } : undefined,
};

export const viewport = { themeColor: '#f1f5f9' };

export default function Layout({ children }) {
  return <html lang="en-US"><body id="top">{children}</body></html>;
}
