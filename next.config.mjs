/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
    cacheComponents: true,
  allowedDevOrigins: ['local-origin.dev', '*.local-origin.dev'],
  crossOrigin: 'anonymous',

};

export default nextConfig;
