/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  transpilePackages: ["@craftingstats/shared"],
  experimental: {
    typedRoutes: false,
  },
};

export default nextConfig;
