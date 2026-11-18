import fs from 'node:fs/promises';
import{randomBytes}from'node:crypto';
import{spawn}from'node:child_process';
const file='.data/superadmin-account.json';let account;
try{account=JSON.parse(await fs.readFile(file,'utf8'))}catch{account={username:'sra_owner',password:randomBytes(24).toString('base64url')};await fs.writeFile(file,JSON.stringify(account,null,2),{mode:0o600,flag:'wx'});}
const response=await fetch('https://honorable-ladybug-976.convex.site/api/auth/sign-up/email',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://superadmin.srainstitutions.in'},body:JSON.stringify({...account,email:account.username+'@accounts.invalid',name:account.username}),signal:AbortSignal.timeout(20000)});
if(!response.ok){const result=await response.json();throw new Error('Account setup failed: '+(result.message||response.status));}
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['node_modules/convex/bin/main.js','run','--deployment','honorable-ladybug-976','access:bootstrap',JSON.stringify({username:account.username})],{windowsHide:true,stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);child.on('exit',code=>code===0?resolve():reject(new Error(output)));});
console.log('Created the first Super Admin. Credentials are saved only in .data/superadmin-account.json.');
