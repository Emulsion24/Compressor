/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Ignore TypeScript Errors during build
  typescript: {
    ignoreBuildErrors: true,
  },
  // 2. Ignore ESLint Errors during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  // 3. optimize sharp dependencies
  experimental: {
    serverComponentsExternalPackages: ['sharp', 'pino', 'jimp'],
  },
};

export default nextConfig;