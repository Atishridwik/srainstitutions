import type{Metadata}from'next';
import './styles.css';
export const metadata:Metadata={title:'SRA Institutions',description:'Explore SRA Little Buds Academy and SRA International School.',robots:{index:false,follow:true},metadataBase:new URL('https://www.srainstitutions.in')};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-IN"><body>{children}</body></html>}
