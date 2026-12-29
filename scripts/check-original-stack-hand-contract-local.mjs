import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readAlisModule} from '../src/lib/ishar/alis-module.ts';
import {deriveIshar2SaveLayout} from '../src/lib/ishar/ishar2-save-layout.ts';
const root=process.env.ISHAR2_DIR;assert.ok(root,'ISHAR2_DIR required');
const raw=new Uint8Array(readFileSync(join(root,'FRISE.IO')));
assert.equal(createHash('sha256').update(raw).digest('hex'),'27117c124caf904a31568f5c58f615946083dd3429c02ade1dc1e17552cc2b64');
const image=readAlisModule(raw).image;
// Nachtrag102: bind persistent fields to independently decoded IO reader/writer;
// neither held code nor held quantities/cursor entity belong to the save.
const layout=await deriveIshar2SaveLayout(new Uint8Array(readFileSync(join(root,'IO.IO'))));
for(const [address,offset,length] of [[0x4c38,10,2],[0x4c3a,12,2],[0x2d8e,1036,150],[0x4bd4,7629,100],[0x2f0e,1336,5]]){
 const field=layout.fields.find(f=>f.space==='main'&&f.memoryAddress===address);
 assert.ok(field,address.toString(16));assert.equal(field.fileOffset,offset);assert.equal(field.memoryBytes,length);assert.equal(field.fileBytes,length);
}
for(const address of [0x2d16,0x4bbc,0x2fc0])assert.equal(layout.fields.some(f=>f.space==='main'&&address>=f.memoryAddress&&address<f.memoryAddress+f.memoryBytes),false);
const prefix=(at,hex)=>assert.equal(Buffer.from(image.slice(at,at+hex.length/2)).toString('hex'),hex,at.toString(16));
const branch=(at,opcode,target)=>{assert.equal(image[at],opcode);let delta=image[at+1]|image[at+2]<<8|image[at+3]<<16;if(delta&0x800000)delta-=0x1000000;assert.equal(at+4+delta,target);};
branch(0x2e2e,7,0x3580);branch(0x2e32,7,0x3b98);
prefix(0x3053,'1f3820162d5000c54020162d4e00cd42363a14f20000'); // effect gate only -59..-51; otherwise normal swap
prefix(0x3bb8,'1e000038125e40000a3a288e'); // clear opposite hand10 sentinel
prefix(0x3bde,'1e000038125e4000093a288e'); // clear opposite hand9 sentinel
branch(0x2f15,20,0x3012);branch(0x316e,10,0x3348);
prefix(0x3161,'1f3806830126bc4b3a'); // any cursor count still positive -> no swap
prefix(0x3212,'1e38125e4008000156003b26'); // old stack quantity to cursor
prefix(0x322c,'1e000038125e400800015600'); // old carrier quantity cleared
prefix(0x326b,'1e000038125e4012123a288e'); // existing incoming stack -> empty selected slot
branch(0x3278,10,0x32d8);
prefix(0x328b,'1e20162d38125e4012123a28');
prefix(0x330c,'1e08000120162d'); // old code becomes held code
prefix(0x3046,'1f380800014a00103a'); // selected slot code16 conversion gate
prefix(0x308c,'203820162d56003b26bc4b5e02e8033a203a4c'); // -59: quantity*1000 -> word4c3a
prefix(0x3138,'1e00ff20384c1e00003820162d'); // -51: word4c38=-1 and cursor count=0
prefix(0x3596,'1f380800014a00103a'); // slot16 skips ordinary stack receive
prefix(0x35fb,'203820162d56003b26bc4b3a');
prefix(0x3615,'1e00003820162d56003b3a26');
prefix(0x363e,'21121a3820162d56003b3a26');
prefix(0x364c,'1e06830138125e4020162d56');
console.log('Original stack-hand control flow and IO save fields bound; cursor code/quantity/entity are transient. Quantity transfer, swap guard, opposite sentinel release and duplicate-slot suppression verified statically. No new native execution.');
