import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    // Contact now lives at the top of the About page.
    return [{ source: "/contato", destination: "/sobre", permanent: true }]
  },
}

export default nextConfig
