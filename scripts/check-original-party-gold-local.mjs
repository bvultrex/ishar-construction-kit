import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readAlisModule} from '../src/lib/ishar/alis-module.ts';
import {deriveIshar2SaveLayout} from '../src/lib/ishar/ishar2-save-layout.ts';

const root=process.env.ISHAR2_DIR;assert.ok(root,'ISHAR2_DIR required');
const path=join(root,'FRISE.IO'),raw=new Uint8Array(readFileSync(path)),before=raw.slice();
assert.equal(createHash('sha256').update(raw).digest('hex'),'27117c124caf904a31568f5c58f615946083dd3429c02ade1dc1e17552cc2b64');
const image=readAlisModule(raw).image;
const prefix=(at,hex)=>assert.equal(Buffer.from(image.slice(at,at+hex.length/2)).toString('hex'),hex,at.toString(16));
const branch=(at,opcode,target)=>{
 assert.equal(image[at],opcode);let delta=image[at+1]|image[at+2]<<8|image[at+3]<<16;if(delta&0x800000)delta-=0x1000000;assert.equal(at+4+delta,target);
};
// oDIFF(0), not oSUP(0): the party cursor rejects only the all-zero pair.
prefix(0x4329,'1f380806014c0000400808014c000044363a');branch(0x433b,0x14,0x4474);
prefix(0x4382,'1e00f920162d'); // transient party-gold cursor=-7
prefix(0x43a0,'1f381215285c2d540000401215269e2e4c00ff42363a');branch(0x43b6,0x14,0x4446);
// Source remainder/thousands into arithmetic pair; selected amount into B pair.
prefix(0x43ba,'1e38121428802d3a081201');prefix(0x43c5,'1e38121428682d3a081601');
prefix(0x43d0,'1e080601081401');prefix(0x43d7,'1e080801081801');branch(0x43de,7,0x689c);
// Unlike the NPC helper, party transfer does branch on failed debit.
prefix(0x43e2,'1f3812414a00003a');branch(0x43ea,0x14,0x4442);
prefix(0x43ee,'1e0812013812143a28802d');prefix(0x43f9,'1e0816013812143a28682d');
// Destination is read AFTER those source writes. This is decisive for self-drop.
prefix(0x4404,'1e38121528802d3a081201');prefix(0x440f,'1e38121528682d3a081601');
prefix(0x441a,'1e080601081401');prefix(0x4421,'1e080801081801');branch(0x4428,7,0x6865);
prefix(0x442c,'1e0812013812153a28802d');prefix(0x4437,'1e0816013812153a28682d');
const ioPath=join(root,'IO.IO'),io=new Uint8Array(readFileSync(ioPath)),layout=await deriveIshar2SaveLayout(io);
for(const [address,offset,length] of [[0x2d68,1006,10],[0x2d80,1026,10],[0x2d5c,996,10],[0x2e9e,1276,5]]){
 const field=layout.fields.find(f=>f.space==='main'&&f.memoryAddress===address);assert.ok(field);
 assert.equal(field.fileOffset,offset);assert.equal(field.fileBytes,length);assert.equal(field.memoryBytes,length);
}
assert.equal(layout.fields.some(f=>f.space==='main'&&0x2d16>=f.memoryAddress&&0x2d16<f.memoryAddress+f.memoryBytes),false);
assert.deepEqual(raw,before);assert.deepEqual(new Uint8Array(readFileSync(path)),before);assert.deepEqual(new Uint8Array(readFileSync(ioPath)),io);
console.log('Original party-gold nonzero-selection gate, -7 cursor, recipient gate, debit failure branch, source-before-target writes and IO fields bound. Sources unchanged; no new native run.');
