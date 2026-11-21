import {NextResponse,type NextRequest}from'next/server';
import {tenantForHost}from'@sra/platform/tenancy';
import {secureProxy}from'@sra/platform/proxy';
import { schoolIndexing } from '@sra/platform/indexing';

const schoolFavicons = {
  international: '/images/sra-international-favicon.ico',
  littlebuds: '/images/sra-little-buds-favicon.ico',
};

export function proxy(request:NextRequest){
 const host = (request.headers.get('host') || '').toLowerCase();
 const tenant=tenantForHost(host);
 if(!tenant)return new NextResponse('Unknown website',{status:404});
 const pathname=request.nextUrl.pathname;
 const index = tenant.portal === 'public' && schoolIndexing(tenant.school);
 // Google must be able to revisit the former Little Buds URL and read noindex.
 const publicDirectory = tenant.portal === 'institutions' &&
   (host === 'srainstitutions.in' || host === 'www.srainstitutions.in') &&
   (!process.env.VERCEL || process.env.VERCEL_ENV === 'production');
 if (pathname === '/robots.txt') {
   const allow = index || publicDirectory;
   const rules = allow ? 'User-agent: *\nAllow: /\nDisallow: /api/\n' : 'User-agent: *\nDisallow: /\n';
   const sitemap = index ? `Sitemap: https://${host}/sitemap.xml\n` : '';
   const headers = { 'Content-Type': 'text/plain; charset=utf-8', ...(!allow && { 'X-Robots-Tag': 'noindex, nofollow' }) };
   return new NextResponse(rules + sitemap, { headers });
 }
 if(/^\/sra-(international|littlebuds|admin)-area(?:\/|$)/.test(pathname))return new NextResponse('Not found',{status:404});
 if (pathname === '/favicon.ico' && tenant.portal === 'public') {
   const icon = request.nextUrl.clone();
   icon.pathname = schoolFavicons[tenant.school];
   return NextResponse.rewrite(icon);
 }
 // Static assets are shared; private APIs always remain inside the host-selected route tree.
 const asset=pathname.startsWith('/_next/')||pathname.startsWith('/fonts/')||(pathname.startsWith('/images/')&&!pathname.startsWith('/images/uploads/'));
 if(asset)return NextResponse.next();
 const destination=request.nextUrl.clone();destination.pathname=tenant.prefix+(pathname==='/'?'':pathname)||'/';
 return secureProxy(request,['admin','superadmin'].includes(tenant.portal),{destination,index,follow:publicDirectory,headers:{'x-sra-school':tenant.school,'x-sra-portal':tenant.portal}});
}
export const config={matcher:['/((?!_next/static|_next/image).*)']};
