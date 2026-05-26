import type { Metadata } from "next"
import { Geist, Geist_Mono, Press_Start_2P } from "next/font/google"

import { Providers } from "@/providers"
import { RetroBackground } from "@/components/visual/retro-background"
import { CursorTrail } from "@/components/visual/cursor-trail"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const pixelFont = Press_Start_2P({
  variable: "--font-pixel",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "BR-INFO ESTOQUE",
  description: "Gestão de estoque, vendas e repasses a parceiros",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${pixelFont.variable} bg-background h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="text-foreground relative flex min-h-full flex-col bg-transparent">
        <Providers>
          <RetroBackground />
          <div className="relative z-10 flex min-h-full flex-1 flex-col">
            {children}
          </div>
          <CursorTrail />
        </Providers>
      </body>
    </html>
  )
}
