import {NextResponse,type NextRequest}from'next/server';
import {tenantForHost}from'@sra/platform/tenancy';
import {secureProxy}from'@sra/platform/proxy';
import { schoolIndexing } from '@sra/platform/indexing';
export function proxy(request:NextRequest){
 const tenant=tenantForHost(request.headers.get('host')||'');
 if(!tenant)return new NextResponse('Unknown website',{status:404});
 const pathname=request.nextUrl.pathname;
 const index = tenant.portal === 'public' && schoolIndexing(tenant.school);
 if(pathname==='/robots.txt'){return new NextResponse(index?`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://${request.headers.get('host')}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8',...(!index?{'X-Robots-Tag':'noindex, nofollow'}:{})}});}
 if(/^\/sra-(international|littlebuds|admin)-area(?:\/|$)/.test(pathname))return new NextResponse('Not found',{status:404});
 // Static assets are shared; private APIs always remain inside the host-selected route tree.
 const asset=pathname.startsWith('/_next/')||pathname.startsWith('/fonts/')||(pathname.startsWith('/images/')&&!pathname.startsWith('/images/uploads/'));
 if(asset)return NextResponse.next();
 const destination=request.nextUrl.clone();destination.pathname=tenant.prefix+(pathname==='/'?'':pathname)||'/';
 return secureProxy(request,['admin','superadmin'].includes(tenant.portal),{destination,index,headers:{'x-sra-school':tenant.school,'x-sra-portal':tenant.portal}});
}
export const config={matcher:['/((?!_next/static|_next/image).*)']};
