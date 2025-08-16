import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WellChat',
    short_name: 'WellChat',
    description: 'Your mental wellness companion - chat with AI for support and guidance',
    theme_color: '#F5EEE6',
    background_color: '#FAF7F2',
    display: 'standalone',
    start_url: '/',
    scope: '/',
    orientation: 'portrait',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable'
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      }
    ],
    categories: ['health', 'lifestyle', 'productivity'],
    lang: 'en',
    dir: 'ltr'
  }
} 