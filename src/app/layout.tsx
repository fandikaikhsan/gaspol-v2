import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { QueryProvider } from "@/lib/providers/query-provider"

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: {
    default: "Gaspol — Persiapan UTBK Adaptif",
    template: "%s | Gaspol",
  },
  description:
    "Persiapan UTBK yang personal untukmu. Adaptive learning yang menyesuaikan dengan kemampuanmu.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Gaspol",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Gaspol",
    title: "Gaspol — Persiapan UTBK Adaptif",
    description:
      "Persiapan UTBK yang personal untukmu. Adaptive learning yang menyesuaikan dengan kemampuanmu.",
  },
  twitter: {
    card: "summary",
    title: "Gaspol — Persiapan UTBK Adaptif",
    description:
      "Persiapan UTBK yang personal untukmu. Adaptive learning yang menyesuaikan dengan kemampuanmu.",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#2563EB",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body
        className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <QueryProvider>
          {children}
          <Toaster position="bottom-center" />
        </QueryProvider>
      </body>
    </html>
  )
}
