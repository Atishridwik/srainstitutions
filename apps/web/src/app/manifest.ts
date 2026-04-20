import type { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SRA Little Buds Academy - Premium Kindergarten in Sulur',
    short_name: 'SRA Little Buds',
    description: 'Premium Montessori play school in Sulur, Tamil Nadu offering audio-visual learning and holistic child development',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#f97316',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '48x48',
        type: 'image/x-icon',
      },
    ],
  }
}
