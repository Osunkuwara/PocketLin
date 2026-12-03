import type {Metadata, Viewport} from 'next';
import './globals.css'; // Global styles

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: 'LINUX BOX — Pocket-Sized Linux Laboratory',
  description: 'Hybrid Android Linux Desktop & Isolated Experimental Laboratory',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'LINUX BOX',
  },
  openGraph: {
    title: 'LINUX BOX — Pocket-Sized Linux Laboratory',
    description: 'Hybrid Android Linux Desktop & Isolated Experimental Laboratory',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LINUX BOX — Pocket-Sized Linux Laboratory',
    description: 'Hybrid Android Linux Desktop & Isolated Experimental Laboratory',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="dark h-full">
      <body suppressHydrationWarning className="h-full bg-slate-950 text-slate-100 antialiased overflow-hidden">{children}</body>
    </html>
  );
}
