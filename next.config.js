/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@supabase/realtime-js']
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      }
    }
    
    // Handle Supabase realtime warnings
    config.module.rules.push({
      test: /node_modules\/@supabase\/realtime-js/,
      use: 'null-loader',
    })
    
    return config
  },
}

module.exports = nextConfig 