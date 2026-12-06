import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { ThemeProvider } from "next-themes"

import { WithReactChildren } from "@types"

import { Footer, Header } from "@components"
import { CartProvider } from "@providers"
import { geistSans, geistMono } from "@styles"

export const metadata: Metadata = {
  title: "Brasil Nihon Kiin",
  description: "Associação e loja de Go (Baduk) no Brasil",
}

export default function RootLayout({ children }: WithReactChildren) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-neutral-50 text-black">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SessionProvider>
            <CartProvider>
              <Header />
              <div className="mx-auto w-full max-w-3xl px-8 pt-8 pb-16 sm:px-6 lg:px-8">
                {children}
              </div>
              <Footer />
            </CartProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
