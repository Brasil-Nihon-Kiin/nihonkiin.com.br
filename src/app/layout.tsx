import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { ThemeProvider } from "next-themes"

import { LocaleProvider } from "@i18n/client"
import { INTL_LOCALE } from "@i18n/messages"
import { getLocale, getT } from "@i18n/server"
import { siteUrl } from "@utils"
import { getCurrentAdmin } from "@server/auth/session"
import { WithReactChildren } from "@types"

import { Footer, Header } from "@components"
import { CartProvider } from "@providers"
import { geistSans, geistMono } from "@styles"

export async function generateMetadata(): Promise<Metadata> {
  const { t, intlLocale } = await getT()
  return {
    // Absolute URLs for the preview images come from this base.
    metadataBase: new URL(siteUrl()),
    title: { default: "Brasil Nihon Kiin", template: "%s | Brasil Nihon Kiin" },
    description: t("meta.site"),
    openGraph: {
      siteName: "Brasil Nihon Kiin",
      title: "Brasil Nihon Kiin",
      description: t("meta.site"),
      type: "website",
      locale: intlLocale.replace("-", "_"),
    },
    twitter: { card: "summary_large_image" },
  }
}

export default async function RootLayout({ children }: WithReactChildren) {
  const [locale, admin] = await Promise.all([getLocale(), getCurrentAdmin()])
  return (
    <html
      lang={INTL_LOCALE[locale]}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-neutral-50 text-black">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SessionProvider>
            <LocaleProvider locale={locale}>
            <CartProvider>
              <Header isAdmin={Boolean(admin)} />
              <div className="mx-auto w-full max-w-3xl px-8 pt-8 pb-16 sm:px-6 lg:px-8">
                {children}
              </div>
              <Footer />
            </CartProvider>
            </LocaleProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
