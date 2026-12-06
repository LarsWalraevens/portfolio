/** @type {import('next-sitemap').IConfig} */
module.exports = {
  // Canonical host: lwrs.be and larswalraevens.be both redirect here.
  siteUrl: 'https://www.lwrs.be',
  generateRobotsTxt: true,
  exclude: ['/404', '/*/404'],
}
