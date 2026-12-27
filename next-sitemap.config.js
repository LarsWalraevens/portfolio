/** @type {import('next-sitemap').IConfig} */
module.exports = {
  // Canonical host: lwrs.be and larswalraevens.be both redirect here.
  siteUrl: 'https://www.lwrs.be',
  generateRobotsTxt: true,
  // No build-time lastmod: it would change on every deploy whether the content did or not.
  autoLastmod: false,
  exclude: ['/404', '/*/404', '/cv', '/*/cv'],
}
