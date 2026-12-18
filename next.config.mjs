/** @type {import('next').NextConfig} */
const repo = 'medsite';
// NO_BASE=1 construieste site-ul fara /<repo> in adresa (pentru Netlify, tiiny.host etc.)
const base = process.env.NO_BASE ? '' : `/${repo}`;

const nextConfig = {
  output: "export",
  basePath: base,
  assetPrefix: base ? `${base}/` : undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: base,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
