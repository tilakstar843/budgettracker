/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/budgettracker',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
