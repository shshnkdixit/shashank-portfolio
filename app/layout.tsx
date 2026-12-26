import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://shashankdixit.dev"),
  title: "Shashank Dixit — AI Engineer & Developer",
  description:
    "Portfolio of Shashank Dixit: AI products, websites and apps built from concept to creation — FoneTrace, LocalBiz AI, Locally AI and GHOSTWIRE AI.",
  generator: "v0.app",
  keywords: [
    "Shashank Dixit",
    "portfolio",
    "AI engineer",
    "developer",
    "FoneTrace",
    "Locally AI",
    "GHOSTWIRE AI",
  ],
  openGraph: {
    title: "Shashank Dixit — AI Engineer & Developer",
    description:
      "Building intelligent solutions through code, creativity, and continuous learning. Start to shelf.",
    type: "website",
    images: ["/media/hero-poster.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shashank Dixit — AI Engineer & Developer",
    description: "Building intelligent solutions through code, creativity, and continuous learning.",
    images: ["/media/hero-poster.jpg"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0b",
  colorScheme: "dark light",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-night">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
