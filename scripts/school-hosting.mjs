import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {parse} from 'dotenv';
const team='team_5nqEtvVXOXntc4IYAGFYOEzV',scope='atishridwiks-projects',project='prj_F28mG1QoRJSdDxzIuFNLrBrGHUns';
const cli=path.join(process.env.APPDATA,'npm/node_modules/vercel/dist/vc.js');
const domains=['sralittlebuds.srainstitutions.in','srainternational.srainstitutions.in','admin.sralittlebuds.srainstitutions.in','admin.srainternational.srainstitutions.in','superadmin.srainstitutions.in'];
async function run(args){return new Promise((resolve,reject)=>{const p=spawn(process.execPath,[cli,...args,'--scope',scope],{windowsHide:true,stdio:['ignore','pipe','pipe']});let out='',error='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>error+=d);p.on('error',reject);p.on('close',code=>code===0?resolve(out):reject(new Error(`Vercel ${args[0]} failed (${code}): ${error.slice(-1800)}`)));});}
async function api(route,method='GET',body){const args=['api',route+(route.includes('?')?'&':'?')+'teamId='+team,'--method',method,'--raw'];let file;if(body){file=path.resolve('.data/hosting-request.json');await fs.writeFile(file,JSON.stringify(body),{mode:0o600});args.push('--input',file)}try{return JSON.parse(await run(args))}finally{if(file)await fs.rm(file,{force:true})}}
await fs.mkdir('.data',{recursive:true});await fs.mkdir('docs/dual-school',{recursive:true});
const action=process.argv[2];
if(action==='connect-production'){
 const existing=await api('/v9/projects/'+project);
 if(existing.name!=='sra-web'||existing.accountId!==team)throw new Error('Project ownership mismatch.');
 const {ENQUIRY_GATEWAY_SECRET}=parse(await fs.readFile('.data/convex-production.env'));
 if(!ENQUIRY_GATEWAY_SECRET||ENQUIRY_GATEWAY_SECRET.length<32)throw new Error('Production gateway secret is missing.');
 const values={CONVEX_URL:'https://admired-mouse-332.convex.cloud',CONVEX_SITE_URL:'https://admired-mouse-332.convex.site',ENQUIRY_GATEWAY_SECRET};
 for(const [key,value]of Object.entries(values)){
   try{await api('/v10/projects/'+project+'/env?upsert=true','POST',{key,value,type:key.endsWith('SECRET')?'sensitive':'plain',target:['production']});}
   catch{throw new Error(`Unable to set the production ${key} variable.`);}
 }
 console.log('Connected the sra-web production environment to admired-mouse-332.');
}else if(action==='prepare'){
 const old=await api('/v9/projects/'+project);if(old.name!=='sra-web'||old.accountId!==team)throw new Error('Project ownership mismatch.');
 await fs.writeFile('.data/previous-sra-web.json',JSON.stringify({rootDirectory:old.rootDirectory,buildCommand:old.buildCommand,installCommand:old.installCommand,production:old.targets?.production?.url,link:old.link},null,2),{mode:0o600});
 await api('/v9/projects/'+project,'PATCH',{framework:'nextjs',rootDirectory:'apps/portal',buildCommand:'npm run build',installCommand:'npm ci --prefix ../..',nodeVersion:'24.x',sourceFilesOutsideRootDirectory:true});
 const gateway=(await fs.readFile('.data/convex-gateway.env','utf8')).trim().split('=').slice(1).join('=');
 const values={APP_MODE:'production',DATA_BACKEND:'convex',UNIFIED_PORTAL:'true',ALLOW_LOCAL_ROUTING:'false',SUPERADMIN_URL:'https://superadmin.srainstitutions.in',INTERNATIONAL_ADMIN_URL:'https://admin.srainternational.srainstitutions.in',LITTLEBUDS_ADMIN_URL:'https://admin.sralittlebuds.srainstitutions.in',INDEXING_ENABLED:'false',HTTPS_VERIFIED:'true'};
 for(const [key,value]of Object.entries(values))await api('/v10/projects/'+project+'/env?upsert=true','POST',{key,value,type:key.endsWith('SECRET')?'sensitive':'plain',target:['production','preview']});
 for(const [key,value]of Object.entries({CONVEX_URL:'https://honorable-ladybug-976.convex.cloud',CONVEX_SITE_URL:'https://honorable-ladybug-976.convex.site',ENQUIRY_GATEWAY_SECRET:gateway}))await api('/v10/projects/'+project+'/env?upsert=true','POST',{key,value,type:key.endsWith('SECRET')?'sensitive':'plain',target:['preview']});
 const assigned=(await api('/v9/projects/'+project+'/domains')).domains;
 for(const name of domains)if(!assigned.some(d=>d.name===name))await api('/v10/projects/'+project+'/domains','POST',{name});
 await fs.writeFile('docs/dual-school/hosting-projects.json',JSON.stringify({name:'sra-web',id:project,rootDirectory:'apps/portal',repository:'https://github.com/Atishridwik/srainstitutions',domains},null,2));console.log('Configured one sra-web project with all five school subdomains.');
}else if(action==='index-schools'){
 for(const key of ['INDEXING_INTERNATIONAL','INDEXING_LITTLEBUDS'])await api('/v10/projects/'+project+'/env?upsert=true','POST',{key,value:'true',type:'plain',target:['production']});
 console.log('Enabled crawling for both production school hosts.');
}else if(action==='cloudinary'){
 const source=(await fs.readFile('.data/cloudinary.env','utf8')).trim();
 const value=source.slice('CLOUDINARY_URL='.length);
 if(!source.startsWith('CLOUDINARY_URL=')||new URL(value).protocol!=='cloudinary:')throw new Error('Invalid Cloudinary configuration.');
 try {
   const {v2:cloudinary}=await import('cloudinary');
   const credentials=new URL(value);
   cloudinary.config({cloud_name:credentials.hostname,api_key:decodeURIComponent(credentials.username),api_secret:decodeURIComponent(credentials.password)});
   await cloudinary.api.ping();
 } catch {
   throw new Error('Cloudinary credential verification failed.');
 }
 try {
   await api('/v10/projects/'+project+'/env?upsert=true','POST',{key:'CLOUDINARY_URL',value,type:'sensitive',target:['production']});
 } catch {
   throw new Error('Unable to save the private Vercel variable.');
 }
 console.log('Cloudinary authenticated and saved as a private production variable on sra-web.');
}else if(action==='dry'){
 const output=await run(['deploy','--project',project,'--dry','--json']);
 const report=JSON.parse(output);
 const files=new Set(report.files.map(file=>file.path.replace(/^\/+/,'')));
 if([...files].some(file=>/(^|\/)(\.env[^/]*|\.data|\.cache|\.git)(\/|$)|^(preview|campus)\/|^logo\.jpeg$|\.pdf$/i.test(file)))throw new Error('Private files in deployment inventory.');
 for(const asset of ['apps/littlebuds/public/images/logo.jpeg','apps/web/public/images/campus/logo.webp','apps/web/public/images/campus/front-1440.webp']){
   if(!files.has(asset))throw new Error(`Required school asset excluded: ${asset}`);
 }
 await fs.writeFile('.data/deployment-dry.json',output);
 console.log(`Verified ${report.fileCount} deployment files, including the official logos and campus imagery.`);
}else if(action==='deploy'){
 const result=await run(['deploy','--project',project,'--prod','--skip-domain','--yes','--no-wait','--json']);await fs.writeFile('docs/dual-school/sra-web-deployment.json',result);const data=JSON.parse(result);console.log(JSON.stringify({id:data.deployment.id,url:data.deployment.url,state:data.deployment.readyState}));
}else if(action==='smoke'||action==='smoke-live'){
 const record=JSON.parse(await fs.readFile('docs/dual-school/sra-web-deployment.json','utf8'));
 const url=action==='smoke-live'?(await api('/v9/projects/'+project)).targets?.production?.url:record.deployment.url;
 if(!url)throw new Error('No production deployment available.');
 const html=await run(['curl',url,'--max-time','30']);if(!html.includes('SRA Institutions')||!html.includes('SRA Little Buds Academy')||!html.includes('SRA International School'))throw new Error('Hosted school selection page did not render.');
 const base=new URL(url.startsWith('https://')?url:`https://${url}`);
 for(const asset of ['/images/logo.jpeg','/images/campus/logo.webp','/images/campus/front-1440.webp','/fonts/inter.woff2']){
   const headers=await run(['curl',new URL(asset,base).href,'--head','--max-time','30']);
   if(!/^HTTP\/\S+ 200\b/im.test(headers)||!/^content-type:\s*(image\/|font\/|application\/(?:font|octet-stream))/im.test(headers))throw new Error(`Missing hosted school asset: ${asset}`);
 }
 console.log('Hosted school selection page, official logos, campus image, and admin font verified.');
}else if(action==='status'){
 const record=JSON.parse(await fs.readFile('docs/dual-school/sra-web-deployment.json','utf8'));const d=await api('/v13/deployments/'+record.deployment.id);const result={project:'sra-web',id:d.id,url:d.url,state:d.readyState,error:d.errorMessage||null};await fs.writeFile('docs/dual-school/deployment-status.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}else if(action==='inspect'){
 const p=await api('/v9/projects/'+project);const assigned=(await api('/v9/projects/'+project+'/domains')).domains;
 const result={name:p.name,id:p.id,rootDirectory:p.rootDirectory,buildCommand:p.buildCommand,installCommand:p.installCommand,git:{type:p.link?.type,owner:p.link?.org,repo:p.link?.repo,productionBranch:p.link?.productionBranch},production:p.targets?.production?{id:p.targets.production.id,url:p.targets.production.url,state:p.targets.production.readyState}:null,domains:assigned.map(d=>({name:d.name,verified:d.verified,redirect:d.redirect||null}))};
 await fs.writeFile('docs/dual-school/project-status.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}else if(action==='domains'){
 const result=[];for(const name of domains){const config=await api('/v6/domains/'+name+'/config');result.push({domain:name,config});console.log(name+': misconfigured='+config.misconfigured)}await fs.writeFile('docs/dual-school/domain-status.json',JSON.stringify(result,null,2));
}else if(action==='promote'){
 const record=JSON.parse(await fs.readFile('docs/dual-school/sra-web-deployment.json','utf8'));const d=await api('/v13/deployments/'+record.deployment.id);if(d.readyState!=='READY'||d.projectId!==project)throw new Error('Deployment is not ready for this project.');console.log(await run(['promote',record.deployment.url,'--yes']));
}else throw new Error('Use connect-production, prepare, dry, deploy, smoke, smoke-live, status, inspect, domains, or promote.');
