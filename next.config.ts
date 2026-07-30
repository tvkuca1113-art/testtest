import type { NextConfig } from 'next'

/**
 * Content-Security-Policy.
 *
 * Grundhaltung: Die Website laedt keine Ressourcen von Dritten. Schriften,
 * Bilder, Stylesheets und Skripte kommen ausschliesslich von der eigenen
 * Domain. Es gibt keine iframes (Karte ist eine statische Grafik), keine
 * Social-Embeds und keine Tag-Manager.
 *
 * `style-src 'unsafe-inline'` ist erforderlich, weil Next.js kritisches CSS
 * inline ausliefert. `script-src 'unsafe-inline'` ist erforderlich fuer den
 * Bootstrap-Payload des App Routers. Eine Nonce-basierte CSP wuerde jede Seite
 * dynamisch machen und die statische Auslieferung (und damit LCP) verschlechtern.
 * Da keinerlei Fremdskripte eingebunden sind, ist das Restrisiko bewusst
 * akzeptiert und in docs/14-third-party-inventory.md dokumentiert.
 */
function buildCsp(): string {
  const analyticsUrl = process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL
  const analyticsOrigin = (() => {
    if (!analyticsUrl) return null
    try {
      return new URL(analyticsUrl).origin
    } catch {
      return null
    }
  })()

  const scriptSrc = ["'self'", "'unsafe-inline'", analyticsOrigin].filter(Boolean).join(' ')
  const connectSrc = ["'self'", analyticsOrigin].filter(Boolean).join(' ')

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connectSrc}`,
    "form-action 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "manifest-src 'self'",
    'upgrade-insecure-requests',
  ].join('; ')
}

const securityHeaders = [
  { key: 'Content-Security-Policy', value: buildCsp() },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: [
      'camera=()',
      'microphone=()',
      'geolocation=()',
      'payment=()',
      'usb=()',
      'interest-cohort=()',
    ].join(', '),
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  // Die Normalisierung des abschliessenden Schraegstrichs uebernimmt
  // src/proxy.ts. Grund: Alle Alt-URLs der fruheren WordPress-Seite endeten
  // auf einen Schraegstrich. Wuerde Next.js zuerst normalisieren, entstuende
  // fuer jede Alt-URL eine Weiterleitungskette (308 auf die Variante ohne
  // Schraegstrich, danach 301 auf das Ziel). Der Proxy loest beides in einem
  // Schritt auf.
  skipTrailingSlashRedirect: true,
  productionBrowserSourceMaps: false,

  // Typfehler brechen den Build ab — kein stillschweigendes Durchlassen.
  typescript: { ignoreBuildErrors: false },

  images: {
    formats: ['image/avif', 'image/webp'],
    // Keine externen Bildquellen erlaubt.
    remotePatterns: [],
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [96, 160, 240, 320],
  },

  // Weiterleitungen und 410-Antworten fuer Altbestands-URLs stehen bewusst in
  // src/proxy.ts: nur dort laesst sich ein echter 301 (statt 308) setzen und
  // die Slash-Normalisierung ueberspringen, sodass keine Weiterleitungsketten
  // entstehen. Siehe die Begruendung im Kopf von src/proxy.ts.

  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // Statische Dateien aus /public (Schriftlizenzen, Icons).
        // Von next/font ausgelieferte Schriften erhalten ihre
        // Cache-Header bereits von Next.js selbst.
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default nextConfig
