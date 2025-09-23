import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Note: ppr requires canary version, will enable later
    // ppr: true, // Partial Prerendering for performance
  },
  images: {
    domains: ['supabase.co'], // Wearable data images
  },
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
        { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
      ],
    },
  ],
  // Optimize for AI and real-time features
  serverExternalPackages: ['@ai-sdk/anthropic'],
  bundlePagesRouterDependencies: true,
};

export default nextConfig;
