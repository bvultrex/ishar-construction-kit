import assert from 'node:assert/strict';
import {readFileSync,readdirSync,lstatSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import JSZip from 'jszip';
const [directoryArg,archiveArg,reportArg]=process.argv.slice(2);assert.ok(directoryArg&&archiveArg,'Usage: node scripts/verify-test-build.mjs DIRECTORY ZIP [REPORT.json]');
const directory=resolve(directoryArg),archive=resolve(archiveArg),raw=readFileSync(archive),zip=await JSZip.loadAsync(raw),hash=b=>createHash('sha256').update(b).digest('hex');
const manifestRaw=readFileSync(join(directory,'BUILD_MANIFEST.json')),manifest=JSON.parse(manifestRaw);assert.match(manifest.commit,/^[a-f0-9]{40}$/);assert.ok(Array.isArray(manifest.files)&&manifest.files.length>20);
assert.deepEqual(await zip.file('BUILD_MANIFEST.json').async('nodebuffer'),manifestRaw,'Manifest zip/directory equality');
const names=new Set(['BUILD_MANIFEST.json']);
for(const entry of manifest.files){
 assert.ok(typeof entry.path==='string'&&!entry.path.startsWith('/')&&!entry.path.includes('\\')&&!entry.path.split('/').includes('..'));assert.ok(!names.has(entry.path),'Duplicate manifest path');names.add(entry.path);
 assert.ok(entry.path.startsWith('dist/')||['package.json','package-lock.json','scripts/serve-build.mjs','README_TEST_BUILD.txt','TEST_BUILD_CHANGES.md','TEST_BUILD_VALIDATION.md'].includes(entry.path),'Outside package allowlist');
 assert.ok(!/\.(?:sav|io|fic|asm|exe|bat|cmd|zip)$/i.test(entry.path),'Original/executable/private file in package');
 const disk=readFileSync(join(directory,entry.path)),zipped=await zip.file(entry.path)?.async('nodebuffer');assert.ok(zipped,entry.path);assert.equal(disk.length,entry.bytes,entry.path);assert.equal(hash(disk),entry.sha256,entry.path);assert.deepEqual(zipped,disk,entry.path);
}
const diskFiles=[];function scan(path,prefix=''){for(const name of readdirSync(path)){const full=join(path,name),s=lstatSync(full);assert.equal(s.isSymbolicLink(),false);if(s.isDirectory())scan(full,prefix+name+'/');else{assert.ok(s.isFile());diskFiles.push(prefix+name);}}}scan(directory);
assert.deepEqual(diskFiles.sort(),[...names].sort(),'Unmanifested/missing disk files');assert.deepEqual(Object.values(zip.files).filter(f=>!f.dir).map(f=>f.name).sort(),[...names].sort(),'Unmanifested/missing ZIP files');
const result={ok:true,commit:manifest.commit,payloadFileCount:manifest.files.length,fileCount:names.size,archiveSha256:hash(raw),manifestSha256:hash(manifestRaw),allManifestFilesByteEqual:true,exactAllowlist:true,noOriginalFiles:true};
if(reportArg){const report=resolve(reportArg);mkdirSync(dirname(report),{recursive:true});writeFileSync(report,JSON.stringify(result,null,2)+'\n');}console.log(JSON.stringify(result,null,2));
