/** @type {import('next').NextConfig} */
const nextTranslate = require('next-translate-plugin')
const nextConfig = nextTranslate({
  reactStrictMode: true,
  images: {
    // Next only serves the qualities listed here: 75 is the default, 90 and 100 are set on <Image> tags.
    qualities: [75, 90, 100],
  },
  async redirects() {
    return [
      // The myJobbox project used to live under its old company name.
      { source: '/projects/wisepeople', destination: '/projects/myjobbox', permanent: true },
    ]
  },
}, { turbopack: true });

module.exports = nextConfig
