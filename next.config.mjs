import { PHASE_PRODUCTION_BUILD } from 'next/constants.js';

// Hosts adicionales que pueden abrir el servidor de desarrollo (por ejemplo, la IP
// de esta laptop en la red local), separados por coma y sin http:// ni puerto.
function devOrigins() {
  return (process.env.ALLOWED_DEV_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

// NEXT_PUBLIC_API_URL se incrusta en el código al compilar: si falta, el sitio
// publicado intentaría llamar a localhost desde el navegador de cada visitante.
function assertPublicApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error('Falta NEXT_PUBLIC_API_URL: indica la URL pública de la API (con /api) antes de compilar.');
  }
  if (process.env.VERCEL && /localhost|127\.0\.0\.1/.test(apiUrl)) {
    throw new Error('NEXT_PUBLIC_API_URL apunta a localhost en un despliegue: usa la URL pública de la API.');
  }
}

/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  if (phase === PHASE_PRODUCTION_BUILD) assertPublicApiUrl();
  return {
    cacheComponents: true,
    partialPrefetching: true,
    allowedDevOrigins: devOrigins()
  };
}
