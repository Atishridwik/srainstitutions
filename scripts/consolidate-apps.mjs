import fs from 'node:fs/promises';
import path from 'node:path';
const portal='apps/portal';await fs.mkdir(portal+'/src/app',{recursive:true});
await fs.writeFile(portal+'/package.json',JSON.stringify({name:'portal',version:'1.0.0',private:true,scripts:{prebuild:'node ../../scripts/sync-portal-assets.mjs',build:'next build',predev:'node ../../scripts/sync-portal-assets.mjs',dev:'next dev --port 3000',start:'next start --port 3000'},dependencies:{'@sra/platform':'*',next:'^16.4.6',react:'^19.2.3','react-dom':'^19.2.3','lucide-react':'^0.546.0'}},null,2));
const ts=JSON.parse(await fs.readFile('apps/web/tsconfig.json','utf8'));ts.compilerOptions.paths={'@/*':['../littlebuds/src/*']};await fs.writeFile(portal+'/tsconfig.json',JSON.stringify(ts,null,2));
await fs.writeFile(portal+'/next-env.d.ts','/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n');
for(const[app,group,prefix]of[['web','international','sra-international-area'],['littlebuds','littlebuds','sra-littlebuds-area'],['admin','admin','sra-admin-area']]){
 const source=path.resolve('apps',app,'src/app'),root=path.resolve(portal,'src/app',`(${group})`);
 await fs.mkdir(root,{recursive:true});
 const layout=path.relative(root,path.join(source,'layout')).replaceAll('\\','/');await fs.writeFile(path.join(root,'layout.tsx'),`export {default, ${app==='admin'?'generateMetadata':'metadata'}} from "${layout}";\n`);
 for(const entry of await fs.readdir(source,{recursive:true,withFileTypes:true})){
   if(!entry.isFile()||!(/^(page|route|error|not-found|robots|sitemap)\.(tsx?|js)$/.test(entry.name)))continue;
   const file=path.join(entry.parentPath,entry.name),relative=path.relative(source,file),target=path.join(root,prefix,relative);
   const content=await fs.readFile(file,'utf8');await fs.mkdir(path.dirname(target),{recursive:true});
   const link=path.relative(path.dirname(target),file).replaceAll('\\','/').replace(/\.(tsx?|js)$/,'');
   const exports=[...content.matchAll(/export (?:async )?(?:function|const) ([A-Za-z_]+)/g)].map(m=>m[1]).filter(n=>n!=='dynamic');
   if(content.includes('export default'))exports.unshift('default');
   const client=content.trimStart().startsWith('"use client"')?'"use client";\n':'';
   await fs.writeFile(target,client+`export {${exports.join(', ')}} from "${link}";\n`+(content.includes('export const dynamic')?'export const dynamic="force-dynamic";\n':''));
 }
}
let source=await fs.readFile('packages/platform/src/convex.ts','utf8');
const start=source.indexOf('export function schoolId()'),end=source.indexOf('const url=',start)>=0?source.indexOf('const url=',start):source.indexOf('const url =',start);
source=source.slice(0,start)+`export async function schoolId():Promise<"international"|"littlebuds">{if(process.env.UNIFIED_PORTAL==="true"){const school=(await headers()).get("x-sra-school");if(school!=="international"&&school!=="littlebuds")throw new Error("Unrecognized school host.");return school;}return process.env.SCHOOL_ID==="littlebuds"?"littlebuds":"international";}
export async function portalKind(){return process.env.UNIFIED_PORTAL==="true"?((await headers()).get("x-sra-portal")==="superadmin"?"superadmin":"school"):(process.env.PORTAL_KIND==="superadmin"?"superadmin":"school");}
`+source.slice(end);
source=source.replaceAll('school: schoolId()','school: await schoolId()').replace('portalKind() ===','(await portalKind()) ===');await fs.writeFile('packages/platform/src/convex.ts',source);
for(const file of ['packages/platform/src/media.ts','apps/admin/src/app/[[...path]]/page.tsx','apps/admin/src/app/api/access/route.ts']){let text=await fs.readFile(file,'utf8');text=text.replaceAll('schoolId()','(await schoolId())').replaceAll('portalKind()','(await portalKind())');await fs.writeFile(file,text)}
const shared='UNIFIED_PORTAL=true\nALLOW_LOCAL_ROUTING=true\nAPP_MODE=production\nDATA_BACKEND=convex\nCONVEX_URL=https://honorable-ladybug-976.convex.cloud\nCONVEX_SITE_URL=https://honorable-ladybug-976.convex.site\nINDEXING_ENABLED=false\n';
await fs.writeFile(portal+'/.env.local',shared+await fs.readFile('.data/convex-gateway.env','utf8'));
const pkg=JSON.parse(await fs.readFile('package.json','utf8'));pkg.scripts.build='npm run build --workspace portal';pkg.scripts['dev:portal']='npm run dev --workspace portal';pkg.scripts.typecheck+=' && tsc --noEmit -p apps/portal';pkg.scripts.lint=pkg.scripts.lint.replace('apps/web/src','apps/portal/src apps/web/src');await fs.writeFile('package.json',JSON.stringify(pkg,null,2)+'\n');
console.log('Created one host-routed application using the existing school components.');
