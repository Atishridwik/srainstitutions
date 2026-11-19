import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import {randomUUID} from 'node:crypto';
const account=JSON.parse(await fs.readFile('.data/superadmin-account.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage();const results={};const base='http://localhost:3002';
async function call(port,path,method='GET',data){const response=await page.request.fetch(`http://localhost:${port}${path}`,{method,headers:{Origin:`http://localhost:${port}`},...(data?{data}:{})});const json=await response.json();expect(response.ok(),json.error||String(response.status())).toBe(true);return json;}
try{
 await page.goto('http://localhost:3006/login');await page.getByLabel('Username',{exact:true}).fill(account.username);await page.getByLabel('Password',{exact:true}).fill(account.password);await page.getByRole('button',{name:'Log in',exact:true}).click();await expect(page.getByRole('heading',{name:'Super Admin',exact:true})).toBeVisible({timeout:30000});
 const original=(await call(3002,'/api/manage/website/home')).snapshot.sections.find(s=>s.id==='home');
 await call(3002,'/api/manage/website/home','PATCH',{action:'draft',content:original});const revisions=(await call(3002,'/api/manage/website/home')).revisions;expect(revisions.length).toBeGreaterThan(0);
 const preview=await page.request.get(base+'/preview/home');expect(preview.ok()).toBe(true);expect(await preview.text()).toContain(original.title.split('\n')[0]);results.draftAndPreview=true;
 await call(3002,'/api/manage/website/home','PATCH',{action:'publish',content:original});const published=await (await page.request.get('http://localhost:3001/api/public/content')).json();expect(published.find(s=>s.id==='home').title).toBe(original.title);results.publish=true;
 await call(3002,'/api/manage/website/home','PATCH',{action:'restore',revisionId:revisions[0].id});results.restore=true;
 const access=await call(3006,'/api/access');const lead=await call(3002,'/api/manage/enquiries','POST',{parentName:'Fictional Workflow QA',mobile:'9'+String(Date.now()).slice(-9),classRequested:3,consent:true,startedAt:Date.now()-10000,elapsedMs:10000,idempotencyKey:randomUUID()});
 await call(3002,'/api/manage/enquiries/'+lead.reference,'PATCH',{status:'Contacted',assignedTo:access.id,note:'Fictional verification note'});const detail=await call(3002,'/api/manage/enquiries/'+lead.reference);expect(detail.notes.length).toBe(1);results.crmEditAndNote=true;
 const taskData={title:'Fictional follow-up',enquiryId:lead.reference,assignedTo:access.id,dueAt:new Date(Date.now()+86400000).toISOString(),priority:'Normal',status:'Scheduled',notes:''};
 const task=await call(3002,'/api/manage/follow-ups','POST',taskData);await call(3002,'/api/manage/follow-ups/'+task.id,'PATCH',{...taskData,status:'Completed'});results.followUp=true;
 const visit=await call(3002,'/api/manage/campus-visits','POST',{...taskData,kind:'Consultation',durationMinutes:30});await call(3002,'/api/manage/campus-visits/'+visit.id,'PATCH',{...taskData,kind:'Consultation',durationMinutes:30,status:'Cancelled'});results.consultation=true;
 for(const [module,id]of[['follow-ups',task.id],['campus-visits',visit.id],['enquiries',lead.reference]])await call(3002,'/api/manage/'+module+'/'+id,'DELETE');
 const bytes=await sharp('apps/littlebuds/public/images/logo.jpeg').resize(200,200).png().toBuffer();const upload=await page.request.post('http://localhost:3007/api/media',{headers:{Origin:'http://localhost:3007','Content-Type':'image/png'},data:bytes});const media=await upload.json();expect(upload.ok(),media.error).toBe(true);expect((await page.request.get('http://localhost:3008'+media.path)).ok()).toBe(true);results.mediaUpload=true;
 const existing=(await call(3007,'/api/manage/media')).rows.find(r=>r.id==='hero-learning');const temporary={id:'hero-learning',alt:'Fictional verification replacement',desktop:{url:media.path,position:{x:50,y:50}}};
 try{await call(3007,'/api/manage/media/hero-learning','PATCH',temporary);const data=await(await page.request.get('http://localhost:3008/api/content')).json();expect(data.media.find(r=>r.id==='hero-learning').desktop.url).toBe(media.path);results.littlebudsImagePublication=true;}finally{const {createdAt,updatedAt,...restore}=existing||{id:'hero-learning',alt:'Teacher and Montessori learning'};void createdAt;void updatedAt;await call(3007,'/api/manage/media/hero-learning','PATCH',restore);}
 const invalid=await page.request.post('http://localhost:3007/api/media',{headers:{Origin:'http://localhost:3007','Content-Type':'image/svg+xml'},data:'<svg onload="alert(1)"></svg>'});expect(invalid.status()).toBe(422);results.maliciousUploadRejected=true;
 const accounts=await call(3006,'/api/access?accounts=1');for(const row of accounts.filter(a=>a.username.startsWith('qa_')&&a.status!=='suspended'))await call(3006,'/api/access','POST',{id:row.id,status:'suspended',role:'admin',school:'international'});
 for(const port of [3002,3007]){const data=await call(port,'/api/manage/enquiries?search=Fictional');for(const row of data.rows)await call(port,'/api/manage/enquiries/'+row.id,'DELETE');}
 const own=accounts.find(a=>a.username===account.username);expect((await page.request.post('http://localhost:3006/api/access',{headers:{Origin:'http://localhost:3006'},data:{id:own.id,status:'suspended',role:'superadmin'}})).status()).toBe(409);results.lastSuperAdminProtected=true;
 console.log(JSON.stringify(results));await fs.writeFile('docs/dual-school/cms-results.json',JSON.stringify(results,null,2));
}finally{await browser.close()}
