import fs from 'node:fs/promises';
async function replace(file,from,to){const input=await fs.readFile(file,'utf8');if(!input.includes(from))throw new Error('Missing patch in '+file);await fs.writeFile(file,input.replace(from,to));}
await replace('convex/schools.ts','startedAt:z.number(),website:','startedAt:z.number(),elapsedMs:z.number().min(0).max(86400000).optional(),website:');
await replace('apps/littlebuds/src/components/sections/admissions.tsx','startedAt,idempotencyKey,attribution','startedAt,elapsedMs:Math.min(86400000,Math.max(0,Date.now()-startedAt)),idempotencyKey,attribution');
await replace('apps/littlebuds/src/lib/seo.ts','robots: { index: true, follow: true, googleBot: { index: true','robots: { index: process.env.INDEXING_ENABLED === "true", follow: true, googleBot: { index: process.env.INDEXING_ENABLED === "true"');
await replace('apps/littlebuds/src/lib/seo.ts','images: [{ url: `${PUBLIC_ORIGIN}/social-image`, width: 1200, height: 630','images: [{ url: `${PUBLIC_ORIGIN}/images/logo.jpeg`, width: 1080, height: 1080');
await replace('apps/littlebuds/src/lib/seo.ts','images: [`${PUBLIC_ORIGIN}/social-image`]','images: [`${PUBLIC_ORIGIN}/images/logo.jpeg`]');
await replace('apps/littlebuds/src/app/robots.ts','rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/dashboard/"] }]','rules: process.env.INDEXING_ENABLED === "true" ? [{ userAgent: "*", allow: "/", disallow: ["/api/"] }] : [{userAgent: "*", disallow: "/"}]');
const pkg=JSON.parse(await fs.readFile('package.json','utf8'));
pkg.scripts.lint='eslint apps/web/src apps/admin/src apps/littlebuds/src packages/platform/src convex --ignore-pattern "convex/_generated/**"';
pkg.devDependencies['convex-test']=pkg.dependencies['convex-test'];delete pkg.dependencies['convex-test'];
await fs.writeFile('package.json',JSON.stringify(pkg,null,2)+'\n');
