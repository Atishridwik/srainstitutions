import fs from'node:fs/promises';
for(const file of ['architecture','database-setup','deployment','admin-user-guide','security','testing','known-limitations']){
 const path='docs/'+file+'.md',text=await fs.readFile(path,'utf8');
 await fs.writeFile(path,`> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/sra** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.\n\n`+text);
}
