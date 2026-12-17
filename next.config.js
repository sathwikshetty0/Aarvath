/** @type {import('next').NextConfig} */
const nextConfig = {
  // A static export must not replace chunks used by a running preview.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
