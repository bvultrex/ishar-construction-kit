import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readAlisModule} from '../src/lib/ishar/alis-module.ts';
import {readDosAlisSwitch,selectDosAlisSwitch} from '../src/lib/ishar/original-alis-switch.ts';
const root=process.env.ISHAR2_DIR;assert.ok(root,'ISHAR2_DIR required');
const path=join(root,'FRISE.IO'),raw=new Uint8Array(readFileSync(path)),before=raw.slice();
assert.equal(createHash('sha256').update(raw).digest('hex'),'27117c124caf904a31568f5c58f615946083dd3429c02ade1dc1e17552cc2b64');
const image=readAlisModule(raw).image;
const prefix=(at,hex)=>assert.equal(Buffer.from(image.slice(at,at+hex.length/2)).toString('hex'),hex,at.toString(16));
const branch=(at,opcode,target)=>{assert.equal(image[at],opcode);let delta=image[at+1]|image[at+2]<<8|image[at+3]<<16;if(delta&0x800000)delta-=0x1000000;assert.equal(at+4+delta,target);};
// Hand-only weapon gate: slot9 OR slot10. Other slots skip to ordinary placement.
prefix(0x2e65,'1f3812124a00094012124a000a44363a');branch(0x2e75,0x14,0x2f0c);
// L_03b98 only dispatches slots9/10; all backpack slots take the exit branch.
prefix(0x3b98,'2f1212');const table=readDosAlisSwitch(image,0x3b98,0x3b9b);
assert.deepEqual(table.cases,[{value:9,target:0x3ba6},{value:10,target:0x3bcc}]);assert.equal(table.tableEnd,0x3ba2);
for(let slot=0;slot<9;slot++)assert.equal(selectDosAlisSwitch(table,slot),0x3ba2);
branch(0x3ba2,0x0a,0x3bee);prefix(0x3bee,'11');
// Both swap armour guards require shield range AND (slot9 OR slot10).
const armourGuard='1f3820162d4e00e64020162d5000e342364012124a00094012124a000a443642363a';
prefix(0x32d8,armourGuard);prefix(0x3313,armourGuard);
branch(0x32fa,0x14,0x330c);branch(0x3335,0x14,0x3347);
// Slot16 dispatch and the ordinary exact-slot write are shared across grid slots.
prefix(0x3046,'1f380800014a00103a');prefix(0x328b,'1e20162d38125e4012123a288e');
assert.deepEqual(raw,before);assert.deepEqual(new Uint8Array(readFileSync(path)),before);
console.log('Original FRISE backpack boundary: hand-only weapon/armour gates and complete other-hand switch exclude slots0..8; shared slot16 and exact-slot write bound. Static/read-only evidence, no new native run.');
