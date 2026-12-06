import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Aligné sur MAX_UPLOAD_BYTES (src/lib/content-admin/image-upload.ts) :
      // sinon Next.js rejette les uploads d'image au-delà de sa limite par
      // défaut (1 Mo), avant même que notre propre validation s'exécute.
      bodySizeLimit: '5mb',
    },
  },
};

export default nextConfig;
