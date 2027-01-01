// @ts-ignore -- Next.js handles CSS imports through its bundler.
import './globals.css';
import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://viral-bargarh.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Viral Bargarh | Local News from Bargarh, Odisha', template: '%s | Viral Bargarh' },
  description: 'Latest news, local updates, stories, events and verified ground reports from Bargarh and across Odisha.',
  applicationName: 'Viral Bargarh',
  keywords: ['Viral Bargarh', 'Bargarh news', 'Bargarh Odisha', 'Odisha news', 'Bargarh local news'],
  openGraph: {
    title: 'Viral Bargarh',
    description: 'Bargarh’s voice. Local news, stories and verified updates from Odisha.',
    url: siteUrl,
    siteName: 'Viral Bargarh',
    locale: 'en_IN',
    type: 'website',
    images: [{ url: '/brand/logo.jpg', width: 600, height: 600, alt: 'Viral Bargarh' }],
  },
  twitter: { card: 'summary_large_image', title: 'Viral Bargarh', description: 'Local news and verified updates from Bargarh, Odisha.' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
