import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';

const deployment = 'honorable-ladybug-976';
const config = new URL((await readFile('.data/cloudinary.env', 'utf8')).trim().slice('CLOUDINARY_URL='.length));
cloudinary.config({cloud_name: config.hostname, api_key: decodeURIComponent(config.username), api_secret: decodeURIComponent(config.password)});

function run(name, input) {
  const args = ['node_modules/convex/bin/main.js', 'run', '--deployment', deployment, name, JSON.stringify(input)];
  return execFileSync(process.execPath, args, {encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']}).trim();
}

const records = JSON.parse(run('media:legacy', {}));
const hash = (data) => createHash('sha256').update(data).digest('hex');
let count = 0;
for (const {name, school, url, storageId} of records) {
  if (!url || !/^[a-f0-9-]{36}\.webp$/.test(name)) throw new Error('Legacy image identity could not be verified.');
  const source = await fetch(url, {signal: AbortSignal.timeout(15000)});
  if (!source.ok || !source.headers.get('content-type')?.startsWith('image/webp')) throw new Error('Legacy image could not be read.');
  const bytes = Buffer.from(await source.arrayBuffer());
  const id = `sra/${school}/${name.slice(0, -5)}`;
  try {
    await cloudinary.uploader.upload(`data:image/webp;base64,${bytes.toString('base64')}`, {public_id: id, overwrite: false, resource_type: 'image', timeout: 20000});
  } catch { throw new Error('The Cloudinary migration upload failed.'); }
  const destination = await fetch(`https://res.cloudinary.com/${config.hostname}/image/upload/${id}.webp`, {signal: AbortSignal.timeout(15000)});
  if (!destination.ok || hash(Buffer.from(await destination.arrayBuffer())) !== hash(bytes)) throw new Error('Cloudinary copy differs from its source.');
  run('media:finishMigration', {name, storageId});
  count++;
}
console.log(`Verified and migrated ${count} existing image files to Cloudinary.`);
