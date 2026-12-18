import { origin, pages } from '@/lib/metadata';

export default function PageSchema({ page }: { page: keyof typeof pages }) {
  const { path, title, description } = pages[page];
  const brand = {
    '@type': 'Organization',
    name: 'Aarvath Mobitech',
    url: origin.href,
    logo: new URL('/icons/shield-512.png', origin).href,
  };
  const data = {
    '@context': 'https://schema.org',
    '@type': page === 'aarvath' ? 'WebSite' : 'WebPage',
    name: page === 'aarvath' ? brand.name : title,
    url: new URL(path, origin).href,
    description,
    image: new URL('/share/' + page + '.jpg', origin).href,
    publisher: brand,
    ...(page !== 'aarvath' && {
      about: {
        '@type': 'Product',
        name: page === 'tronix' ? 'TroniX' : page === 'camx' ? 'CAMX' : 'AeroWave',
        brand: { '@type': 'Brand', name: 'Aarvath' },
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
