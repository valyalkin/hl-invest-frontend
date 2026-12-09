import type { Metadata, Viewport } from 'next';
import '@/app/globals.css';
import { display, mono, sans } from '@/app/ui/fonts';

export const metadata: Metadata = {
  title: { default: 'HL Invest', template: '%s · HL Invest' },
  description:
    'Finds wonderful companies when they go on sale. Decision support, not financial advice.',
  metadataBase: new URL(process.env.APP_BASE_URL ?? 'http://localhost:3000'),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body className="min-h-screen bg-ground font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
