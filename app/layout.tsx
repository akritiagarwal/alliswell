import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { FooterNav } from '@/components/FooterNav'
import { InstallPrompt } from '@/app/(pwa)/install-prompt'
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'WellChat',
  description: 'Your mental wellness companion',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'WellChat'
  }
}

export const viewport: Viewport = {
  themeColor: '#F5EEE6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Alliswell" />
      </head>
      <body className={inter.className}>
        <ServiceWorkerRegistration />
        <main className="min-h-screen pb-20">
          {children}
        </main>
        <FooterNav />
        <InstallPrompt />
      </body>
    </html>
  )
} 