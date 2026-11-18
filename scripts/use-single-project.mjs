import fs from'node:fs/promises';
let local=await fs.readFile('scripts/school-local.mjs','utf8');local=local.replace("APP_MODE:'production'","APP_MODE:'production',UNIFIED_PORTAL:'true',ALLOW_LOCAL_ROUTING:'true'").replace("path.resolve('apps',target.app)","path.resolve('apps','portal')");await fs.writeFile('scripts/school-local.mjs',local);
await fs.rename('scripts/school-hosting.mjs','scripts/retired-multi-project-hosting.txt');
