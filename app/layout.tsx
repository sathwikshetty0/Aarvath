import type { Metadata } from 'next';
import { origin } from '@/lib/metadata';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: origin,
  applicationName: 'Aarvath',
  creator: 'Aarvath Mobitech',
  publisher: 'Aarvath Mobitech',
  manifest: '/site.webmanifest',
  icons: {
    icon: [16, 32, 48].map((size) => ({
      url: '/icons/shield-' + size + '.png',
      sizes: size + 'x' + size,
      type: 'image/png',
    })),
    apple: [
      { url: '/icons/shield-180.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { 'max-image-preview': 'large' },
  },
};

export const viewport = { themeColor: '#08080a', colorScheme: 'dark' };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Fonts: Fraunces (display), Inter (body), JetBrains Mono (mono) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,700&family=Inter:wght@300;400;500;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
