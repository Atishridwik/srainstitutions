import type{Metadata}from'next';
import './styles.css';
export const metadata: Metadata = {
  title: 'SRA Institutions',
  description: 'Find the official websites for SRA Little Buds Academy and SRA International School in Sulur, Coimbatore.',
  robots: { index: false, follow: true },
  metadataBase: new URL('https://www.srainstitutions.in'),
  icons: { icon: { url: '/images/sra-institutions-favicon.svg', type: 'image/svg+xml', sizes: 'any' } },
};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body>{children}</body></html>}
