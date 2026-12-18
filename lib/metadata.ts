import type { Metadata } from 'next';

export const origin = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || 'https://aarvath.com',
);

export const pages = {
  aarvath: {
    path: '/',
    title: 'Aarvath Mobitech | Intelligent Systems and Smart Devices',
    description:
      'Explore Aarvath Mobitech’s work in intelligent systems, smart devices and automation, including the AeroWave smart helmet and CAMX road intelligence platform.',
    alt: 'Aarvath Mobitech shield and the words Every breakthrough begins with a question.',
  },
  aerowave: {
    path: '/aerowave/',
    title: 'AeroWave — Smart Motorcycle Helmet | Aarvath',
    description:
      'Discover AeroWave, an Aarvath smart helmet prototype that turns road sounds into directional vibrations for deaf and hard-of-hearing riders.',
    alt: 'AeroWave smart motorcycle helmet by Aarvath',
  },
  tronix: {
    path: '/tronix/',
    title: 'TroniX | Embedded electronics lab by Aarvath',
    description: 'Explore the TroniX Rev A shield, trace a sensor signal and try eleven simulated electronics tests.',
    alt: 'TroniX Rev A testing shield by Aarvath',
  },
  camx: {
    path: '/camx/',
    title: 'CAMX — AI-Powered Road Intelligence | Aarvath',
    description:
      'Explore CAMX by Aarvath, an AI-powered road intelligence platform combining dashcam footage, computer vision and connected vehicle technology.',
    alt: 'CAMX dashcam by Aarvath',
  },
};

export function pageMetadata(key: keyof typeof pages): Metadata {
  const { path, title, description, alt } = pages[key];
  const url = new URL(path, origin);
  const images = [
    {
      url: new URL('/share/' + key + '.jpg', origin),
      alt,
      width: 1200,
      height: 630,
      type: 'image/jpeg',
    },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: 'Aarvath Mobitech',
      locale: 'en_IN',
      title,
      description,
      url,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
