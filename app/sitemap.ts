export default function sitemap() {
  return ['/', '/aerowave/', '/camx/'].map((path) => ({
    url: new URL(
      path,
      process.env.NEXT_PUBLIC_SITE_URL || 'https://aarvath.com',
    ).href,
  }));
}
