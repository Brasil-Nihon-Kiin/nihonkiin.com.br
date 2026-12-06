type Env = Record<string, string | undefined>

// The public address of the site, used in links we e-mail out. It comes only
// from the environment, never from the request's Host header.
export function siteUrl(env: Env = process.env): string {
  const configured = env.NEXT_PUBLIC_BASE_URL?.trim()
  if (configured) return configured.replace(/\/+$/, "")

  const vercelDomain = env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercelDomain) return `https://${vercelDomain}`

  return "http://localhost:3000"
}
