import{spawn}from'node:child_process';
import path from'node:path';
import {readFile} from 'node:fs/promises';
import {parse} from 'dotenv';
const targets={international:{app:'web',port:3001,school:'international'},'international-admin':{app:'admin',port:3002,school:'international'},littlebuds:{app:'littlebuds',port:3008,school:'littlebuds'},'littlebuds-admin':{app:'admin',port:3007,school:'littlebuds'},superadmin:{app:'admin',port:3006,school:'international'}};
const name=process.argv[2],target=targets[name];if(!target)throw new Error('Choose '+Object.keys(targets).join(', '));
const developmentGateway=parse(await readFile('.data/convex-gateway.env').catch(()=>''));
const env={...process.env,APP_MODE:'production',UNIFIED_PORTAL:'true',ALLOW_LOCAL_ROUTING:'true',DATA_BACKEND:'convex',SCHOOL_ID:target.school,PORTAL_KIND:name==='superadmin'?'superadmin':'school',CONVEX_URL:'https://honorable-ladybug-976.convex.cloud',CONVEX_SITE_URL:'https://honorable-ladybug-976.convex.site',ENQUIRY_GATEWAY_SECRET:developmentGateway.ENQUIRY_GATEWAY_SECRET||'',PUBLIC_SITE_URL:target.school==='littlebuds'?'http://localhost:3008':'http://localhost:3001',ADMIN_SITE_URL:`http://localhost:${target.app==='admin'?target.port:target.school==='littlebuds'?3007:3002}`,INTERNATIONAL_ADMIN_URL:'http://localhost:3002',LITTLEBUDS_ADMIN_URL:'http://localhost:3007',SUPERADMIN_URL:'http://localhost:3006',INDEXING_ENABLED:'false',INDEXING_INTERNATIONAL:'false',INDEXING_LITTLEBUDS:'false'};
const child=spawn(process.execPath,[path.resolve('node_modules/next/dist/bin/next'),'start','--port',String(target.port)],{cwd:path.resolve('apps','portal'),env,windowsHide:true,stdio:'inherit'});child.on('exit',code=>process.exitCode=code||0);
