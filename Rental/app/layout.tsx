import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProviderWrapper } from "@/lib/theme-provider"
import { AuthProvider } from "@/lib/auth-context"
import "./globals.css"
import Chatbot from "@/components/Chatbot"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Rentify - Find Your Perfect Home",
  description: "AI-powered rental discovery platform. No brokers, no fake listings, just verified homes.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider>
          <ThemeProviderWrapper>
            {children}
            <Chatbot />
          </ThemeProviderWrapper>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
