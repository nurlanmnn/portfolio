/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/overview", destination: "/", permanent: true }]
  },
}

module.exports = nextConfig
