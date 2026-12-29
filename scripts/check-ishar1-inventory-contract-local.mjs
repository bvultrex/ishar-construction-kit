import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readAlisModule} from '../src/lib/ishar/alis-module.ts';
import {deriveIshar1SaveLayout} from '../src/lib/ishar/ishar1-save-layout.ts';

// Read-only evidence binding for the local DOS profile, not an inventory writer.
const root=process.env.ISHAR1_DIR;assert.ok(root,'ISHAR1_DIR required');
const profiles={MAIN:'27c5834de005afc99d7819a0b2244e7d176421451c80a3befd6c273b0ef0bd7b',FRISE:'3bd158963fdaf0f88517b03509002100159a7587c8e2486389314b8abc707e15',PARAM:'f42ea12ceffa6b879aeb88f074a81f8e9fed39f92a11f625d7c815b9b7594afd'};
const sources=new Map(),images=new Map();
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const [name,hash] of Object.entries(profiles)){
 const raw=new Uint8Array(readFileSync(join(root,name+'.IO')));assert.equal(sha(raw),hash,`${name} profile`);
 sources.set(name,raw);images.set(name,readAlisModule(raw).image);
}
const prefix=(name,at,hex)=>assert.equal(Buffer.from(images.get(name).slice(at,at+hex.length/2)).toString('hex'),hex,`${name} ${at.toString(16)}`);
const branch=(name,at,opcode,target)=>{
 const image=images.get(name);assert.equal(image[at],opcode);let delta=image[at+1]|image[at+2]<<8|image[at+3]<<16;if(delta&0x800000)delta-=0x1000000;assert.equal(at+4+delta,target);
};
const layout=await deriveIshar1SaveLayout(sources.get('MAIN'));assert.equal(layout.size,5216);
for(const [address,offset,length] of [[0x1542,468,10],[0x1568,498,130],[0x1664,728,5],[0x168c,748,5],[0x16d4,783,5],[0x3e22,4971,50],[0x3e54,10,2],[0x3e56,12,2]]){
 const field=layout.fields.find(f=>f.memoryAddress===address);assert.ok(field,address.toString(16));
 assert.equal(field.fileOffset,offset);assert.equal(field.fileBytes,length);assert.equal(field.memoryBytes,length);
 assert.equal(field.storage,length===2?'be16':'opaque');
 // The complete reader/writer sequences already agree in deriveIshar1SaveLayout.
 assert.ok(field.writePc<0x4a1c&&field.readPc>=0x4a43);
}
for(const [start,length] of [[0x1506,2],[0x1742,2],[0x403a,10],[0x137f,1]]){
 assert.equal(layout.fields.some(f=>f.memoryAddress<start+length&&f.memoryAddress+f.memoryBytes>start),false,'cursor/panel is not persisted');
}
// MAIN dimensions: word inventory [5][13], byte stack counts [5][10].
prefix('MAIN',0x8f,'29681501021a00');prefix('MAIN',0x267,'29223e01010a00');
// PARAM zeroes slots 0..12 for carriers 0..4, including both loop backedges.
prefix('PARAM',0x7ec,'1e0000120e');prefix('PARAM',0x7f1,'1e0000120f');
prefix('PARAM',0x7f6,'1e000038120e40120f3a286815');prefix('PARAM',0x803,'200001120f');
prefix('PARAM',0x808,'1f38120f4e000c3a15e4');prefix('PARAM',0x812,'200001120e');prefix('PARAM',0x817,'1f38120e4e00043a15d0');
// FRISE lower-portrait gate: signed HP word >0 AND class byte !=-1.
prefix('FRISE',0x4bf,'1f3812112842155400004012112664164c00ff42363a');
// Extraction rejects both zero and the -125 reservation marker.
prefix('FRISE',0x3f4f,'1f380802014c0000400802014c008342363a');
// Bind the entire seven-code two-hand expression, not just its first term.
const twoHandCodes=[-42,-44,-46,-47,-49,-52,-53];
const expression=[0x1f,0x38];
for(const [index,code] of twoHandCodes.entries()){
 if(index)expression.push(0x40);expression.push(0x20,0x06,0x15,0x4a,0,code&255);if(index)expression.push(0x44,0x36);
}
expression.push(0x3a);assert.deepEqual([...images.get('FRISE').slice(0x423e,0x427d)],expression);
branch('FRISE',0x427d,0x14,0x4336);
prefix('FRISE',0x42bd,'1e008338128140000a3a286815');prefix('FRISE',0x430b,'1e00833812814000093a286815');
prefix('FRISE',0x4331,'11');
// Other-hand release is distinct for each clicked hand; calls are bound too.
branch('FRISE',0x3f92,7,0x4f70);branch('FRISE',0x435e,7,0x4f70);
prefix('FRISE',0x4f7e,'1f38128140000a2868154a00833a');prefix('FRISE',0x4f90,'1e000038128140000a3a286815');
prefix('FRISE',0x4fa4,'1f3812814000092868154a00833a');prefix('FRISE',0x4fb6,'1e00003812814000093a286815');
// Equipment persists code+5 in both empty-slot and swap paths.
for(const at of [0x3d13,0x3d7e])prefix('FRISE',at,'1e382006155600053a3812124012103a286815');
// Full cap-selection control flow: -57=>5, -58=>20, all other stacks=>10.
prefix('FRISE',0x49e0,'1f382006155000be402006154e00c742363a');branch('FRISE',0x49f2,0x14,0x4abe);
prefix('FRISE',0x4a04,'1f382006154a00c73a');branch('FRISE',0x4a0d,0x14,0x4a1b);
prefix('FRISE',0x4a11,'1e0005065701');branch('FRISE',0x4a17,0x0a,0x4a38);
prefix('FRISE',0x4a1b,'1f382006154a00c63a');branch('FRISE',0x4a24,0x14,0x4a32);
prefix('FRISE',0x4a28,'1e0014065701');branch('FRISE',0x4a2e,0x0a,0x4a38);prefix('FRISE',0x4a32,'1e000a065701');
// Source immutability covers the actual files as well as in-memory inputs.
for(const [name,raw] of sources){assert.equal(sha(raw),profiles[name]);assert.deepEqual(new Uint8Array(readFileSync(join(root,name+'.IO'))),raw);}
console.log('Ishar1 inventory contract: three original profiles, eight reader/writer fields, 13-slot initialization, seven two-hand codes, both reservation/release hands, code+5 equipment and 5/20/10 cap branches verified. Read-only static binding; no SAV write, product integration or native EXE claim.');
