import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readAlisModule} from '../src/lib/ishar/alis-module.ts';
import {deriveIshar2SaveLayout} from '../src/lib/ishar/ishar2-save-layout.ts';

const root=process.env.ISHAR2_DIR;assert.ok(root,'ISHAR2_DIR required');
const profiles={MAIN:'bfab5e917593',FRISE:'27117c124caf904a31568f5c58f615946083dd3429c02ade1dc1e17552cc2b64'};
const sources=new Map(),images=new Map();
for(const [name,hash] of Object.entries(profiles)){
 const bytes=new Uint8Array(readFileSync(join(root,name+'.IO')));
 const actual=createHash('sha256').update(bytes).digest('hex');assert.ok(hash.length===12?actual.startsWith(hash):actual===hash,`${name} profile`);
 sources.set(name,bytes);images.set(name,readAlisModule(bytes).image);
}
const io=new Uint8Array(readFileSync(join(root,'IO.IO'))),layout=await deriveIshar2SaveLayout(io);
const field=layout.fields.find(f=>f.space==='main'&&f.memoryAddress===0x49e6);
assert.ok(field);assert.equal(field.fileOffset,7111);assert.equal(field.fileBytes,25);assert.equal(field.memoryBytes,25);assert.equal(field.storage,'block');
assert.equal(layout.fields.some(f=>f.space==='main'&&0x2d16>=f.memoryAddress&&0x2d16<f.memoryAddress+f.memoryBytes),false,'cursor code is transient');
const prefix=(name,at,hex)=>assert.equal(Buffer.from(images.get(name).slice(at,at+hex.length/2)).toString('hex'),hex,`${name} ${at.toString(16)}`);
// MAIN byte table has inner stride5, then FRISE indexes column followed by row.
prefix('MAIN',0x1e3,'29e64901010500');
prefix('FRISE',0x5a0a,'1f3812105400044012115400044436401210520000443640121152000044363a');
prefix('FRISE',0x5a3f,'1e38121040121126e6493a1237'); // read selected grid byte into marker
prefix('FRISE',0x5a84,'1e00003812104012113a26e649'); // pickup clears selected grid cell
prefix('FRISE',0x5ab6,'1e3820162d603a3812104012113a26e649'); // placement negates cursor into cell
prefix('FRISE',0x5b75,'1e3820162d603a3812104012113a26e649'); // exchange uses same slot write
prefix('FRISE',0x5b86,'1e381237603a20162d'); // old grid marker negated onto cursor
for(const [name,bytes] of sources)assert.deepEqual(new Uint8Array(readFileSync(join(root,name+'.IO'))),bytes);
assert.deepEqual(new Uint8Array(readFileSync(join(root,'IO.IO'))),io);
console.log('Original formation IO block, stride5, coordinate gate, pickup clear, exact-cell placement/exchange and transient cursor bound to local modules. Read-only static evidence, no new native run.');
