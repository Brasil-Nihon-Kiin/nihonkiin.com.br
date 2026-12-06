import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    // Contact now lives at the top of the About page.
    return [
      { source: "/contato", destination: "/sobre", permanent: true },
      // Old user addresses (by id); the page redirects on to the username.
      { source: "/usuarios/:key", destination: "/usuario/:key", permanent: true },
    ]
  },
}

export default nextConfig
