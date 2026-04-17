/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimisation pour les connexions bas débit (Sénégal)
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },
  // Compression activée
  compress: true,
};

module.exports = nextConfig;
