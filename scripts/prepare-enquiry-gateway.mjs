import fs from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {spawn} from 'node:child_process';
const file='.data/convex-gateway.env';
try{await fs.access(file)}catch{await fs.writeFile(file,'ENQUIRY_GATEWAY_SECRET='+randomBytes(48).toString('base64url')+'\n',{mode:0o600,flag:'wx'})}
const secret=(await fs.readFile(file,'utf8')).trim();
for(const app of ['web','littlebuds']){const envFile=`apps/${app}/.env.local`;const old=await fs.readFile(envFile,'utf8');await fs.writeFile(envFile,old.replace(/^ENQUIRY_GATEWAY_SECRET=.*\r?\n?/gm,'').trimEnd()+'\n'+secret+'\n');}
const child=spawn(process.execPath,['node_modules/convex/bin/main.js','env','set','--deployment','honorable-ladybug-976','--from-file',file],{windowsHide:true,stdio:'inherit'});
child.on('exit',code=>process.exitCode=code||0);
