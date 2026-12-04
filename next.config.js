/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Lets a project title grow from its index row into the case page.
    viewTransition: true,
  },
  async redirects() {
    return [{ source: "/overview", destination: "/", permanent: true }]
  },
}

module.exports = nextConfig
