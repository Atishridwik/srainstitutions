export type Tenant={school:"international"|"littlebuds";portal:"public"|"admin"|"superadmin"|"institutions";prefix:string};
const international={school:"international",portal:"public",prefix:"/sra-international-area"}as const;
const littlebuds={school:"littlebuds",portal:"public",prefix:"/sra-littlebuds-area"}as const;
const internationalAdmin={school:"international",portal:"admin",prefix:"/sra-admin-area"}as const;
const littlebudsAdmin={school:"littlebuds",portal:"admin",prefix:"/sra-admin-area"}as const;
const superadmin={school:"international",portal:"superadmin",prefix:"/sra-admin-area"}as const;
const institutions={school:"international",portal:"institutions",prefix:""}as const;
const hosts:Record<string,Tenant>={
 'srainternational.srainstitutions.in':international,
 'sralittlebuds.srainstitutions.in':littlebuds,
 'admin.srainternational.srainstitutions.in':internationalAdmin,
 'admin.sralittlebuds.srainstitutions.in':littlebudsAdmin,
 'superadmin.srainstitutions.in':superadmin,
 'srainstitutions.in':institutions,
 'www.srainstitutions.in':institutions,
 'sra-web.vercel.app':institutions,
};
export function tenantForHost(host:string):Tenant|undefined{
 const normalized=host.toLowerCase();if(hosts[normalized])return hosts[normalized];
 if(process.env.ALLOW_LOCAL_ROUTING==='true'){const local:Record<string,Tenant>={'localhost:3001':international,'localhost:3002':internationalAdmin,'localhost:3008':littlebuds,'localhost:3007':littlebudsAdmin,'localhost:3006':superadmin,'localhost:3000':institutions};if(local[normalized])return local[normalized];}
 if(process.env.VERCEL_URL&&normalized===process.env.VERCEL_URL)return institutions;
 return undefined;
}
