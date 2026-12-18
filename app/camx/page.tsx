import Footer from '@/components/philosophy/Footer';
import Experience from './Experience';
import './camx.css';
const title = 'CAMX — AI-Powered Road Intelligence | Aarvath';
const description =
  'Explore CAMX by Aarvath, an AI-powered road intelligence platform combining dashcam footage, computer vision and connected vehicle technology.';
const url = new URL(
  '/camx/',
  process.env.NEXT_PUBLIC_SITE_URL || 'https://aarvath.com',
);
export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    images: [
      { url: new URL('Studio.webp', url), alt: 'CAMX dual-camera prototype' },
    ],
  },
};
export default function Page() {
  return (
    <>
      <main className="cx">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: title,
              url,
              description,
              about: {
                '@type': 'Product',
                name: 'CAMX',
                brand: { '@type': 'Brand', name: 'Aarvath' },
              },
            }),
          }}
        />
        <Experience />
      </main>
      <Footer />
    </>
  );
}
