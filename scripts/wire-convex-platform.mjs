import fs from 'node:fs/promises';
const file='packages/platform/src/service.ts';let s=await fs.readFile(file,'utf8');
if(!s.includes('remoteSnapshot')){
  s='import {ConvexError} from "convex/values";\nimport {convexEnabled,remoteAccess,remoteRead,remoteWrite,remoteSnapshot,remoteEnquiry,remoteLeads,remoteExportAudit} from "./convex";\n'+s;
  s=s.replace('export async function limit(key: string, max = 30, window = 60000) {','export async function limit(key: string, max = 30, window = 60000) {\n  if(convexEnabled()) return; // Convex mutations and Better Auth enforce persisted rate limits.');
  s=s.replace('const session = await getAuth().api.getSession({ headers });','if(convexEnabled()) { const current=await remoteAccess(); if(!current.allowed) throw new HttpError(403,"Your account is awaiting approval or has no access to this school."); const role=current.role==="superadmin"?"Super Administrator" as const:"School Administrator" as const; if(!can(role,resource,write)) throw new HttpError(403,"Permission denied."); return {id:current.id,name:current.name,email:"",role,requiresMfa:false}; }\n  const session = await getAuth().api.getSession({ headers });');
  s=s.replace('export function errorResponse(error: unknown) {','export function errorResponse(error: unknown) {\n  if(error instanceof ConvexError && typeof error.data === "object" && error.data && "status" in error.data && "message" in error.data) return Response.json({error:String(error.data.message)},{status:Number(error.data.status)||503});');
  s=s.replace('export async function getSnapshot(): Promise<Snapshot> {\n  try {','export async function getSnapshot(): Promise<Snapshot> {\n  try {\n    if(convexEnabled()) return await remoteSnapshot();');
  const pos=s.indexOf('export async function createEnquiry('), insert=s.indexOf('  const input =',pos); s=s.slice(0,insert)+'  if(convexEnabled()) return remoteEnquiry(raw,Boolean(creator));\n'+s.slice(insert);
  s=s.replace('export async function listLeads(url: URL, user: Actor) {','export async function listLeads(url: URL, user: Actor) {\n  if(convexEnabled()) return remoteLeads(url);');
  const read=s.indexOf('export async function adminRead('),readInsert=s.indexOf('  const db = getDb();',read);s=s.slice(0,readInsert)+'  if(convexEnabled()) return remoteRead(module,id,url);\n'+s.slice(readInsert);
  const write=s.indexOf('export async function adminWrite('),writeInsert=s.indexOf('  const db = getDb(),',write);s=s.slice(0,writeInsert)+'  if(convexEnabled()) return remoteWrite(module,id,raw,method);\n'+s.slice(writeInsert);
  s=s.replace('  await audit(getDb(), user.id, "export", "enquiries");','  if(convexEnabled()) await remoteExportAudit(); else await audit(getDb(), user.id, "export", "enquiries");');
  await fs.writeFile(file,s);
}
