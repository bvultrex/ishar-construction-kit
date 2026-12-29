import assert from 'node:assert/strict';
import {readOriginalPartyGold,transferOriginalPartyGold} from '../src/lib/ishar/original-party-gold.ts';

const base=Uint8Array.from({length:8359},(_,i)=>(i*31+17)&255);
const words=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
words(base).setUint16(0,2);base.fill(1,1276,1281);
for(let c=0;c<5;c++)words(base).setInt16(996+c*2,50);
const write=(b,c,[t,e])=>{words(b).setInt16(1006+c*2,t);words(b).setInt16(1026+c*2,e);};
const signed=n=>((n%65536+65536+32768)%65536)-32768;
let cases=0;
// Canonical selections: independent scalar arithmetic, all source/target pairs,
// with signed recipient overflow and the same-portrait net-zero operation.
for(let source=0;source<5;source++)for(let target=0;target<5;target++)
for(const balance of [[2,500],[1,200],[3,0]])for(const amount of [[0,2],[0,700],[1,0]])
for(const recipient of [[0,100],[0,800],[32767,900],[-32768,900]]){
 const b=base.slice();write(b,source,balance);if(source!==target)write(b,target,recipient);
 const before=b.slice(),expected=b.slice(),r=transferOriginalPartyGold(b,source,target,amount);
 assert.ok(r);const total=balance[0]*1000+balance[1]-amount[0]*1000-amount[1];
 write(expected,source,[Math.floor(total/1000),total%1000]);
 if(source===target)write(expected,target,balance);
 else {const units=recipient[1]+amount[1];write(expected,target,[signed(recipient[0]+amount[0]+Math.floor(units/1000)),units%1000]);}
 assert.deepEqual(r.bytes,expected,'complete independent expected bytes');assert.deepEqual(r.amount,amount);
 assert.deepEqual(b,before,'source immutable');cases++;
}
// Explicit native report cases A..G (selected amount2 is known; click count is not).
for(const [balance,recipient,amount,expectedSource,expectedTarget,source,target,hp,klass] of [
 [[2,500],[0,100],[0,2],[2,498],[0,102],0,1,1,1],
 [[1,200],[0,800],[1,200],[0,0],[2,0],0,1,1,1],
 [[0,0],[0,50],[0,0],null,null,0,1,1,1],
 [[1,0],[32767,900],[1,0],[0,0],[-32768,900],0,1,1,1],
 [[3,250],[3,250],[3,250],[3,250],[3,250],0,0,1,1],
 [[2,0],[0,40],[2,0],null,null,0,1,0,1],
 [[2,0],[0,40],[2,0],null,null,0,2,1,255],
]){
 const b=base.slice();write(b,source,balance);write(b,target,recipient);words(b).setInt16(996+target*2,hp);b[1276+target]=klass;
 const before=b.slice(),r=transferOriginalPartyGold(b,source,target,amount);
 if(!expectedSource)assert.equal(r,null);else {const expected=b.slice();write(expected,source,expectedSource);write(expected,target,expectedTarget);assert.deepEqual(r.bytes,expected);}
 assert.deepEqual(b,before);cases++;
}
// Signed word/noncanonical semantics are intentional. The original amount gate
// is !=0 per word; it is not the NPC path's positive-amount condition.
{
 const b=base.slice();write(b,0,[-32768,900]);write(b,1,[0,100]);
 const expected=b.slice();write(expected,0,[0,0]);write(expected,1,[-32767,0]);
 assert.deepEqual(transferOriginalPartyGold(b,0,1,[-32768,900]).bytes,expected);
 assert.deepEqual(readOriginalPartyGold(b,0),[-32768,900]);
}
{
 const b=base.slice();write(b,0,[2,100]);write(b,1,[0,0]);
 const expected=b.slice();write(expected,0,[3,99]);write(expected,1,[-1,1]);
 assert.deepEqual(transferOriginalPartyGold(b,0,1,[-1,1]).bytes,expected);
}
for(const [targetHp,targetClass] of [[0,1],[-1,1],[-32768,1],[1,255]]){
 const b=base.slice();write(b,0,[1,0]);words(b).setInt16(998,targetHp);b[1277]=targetClass;const before=b.slice();
 assert.equal(transferOriginalPartyGold(b,0,1,[0,1]),null);assert.deepEqual(b,before);
}
for(const amount of [[0,0],[4,0],[0,32768],[NaN,1],[1.5,0],[0],[,1],null]){
 const b=base.slice();write(b,0,[2,100]);const before=b.slice();assert.equal(transferOriginalPartyGold(b,0,1,amount),null);assert.deepEqual(b,before);
}
for(const c of [-1,5,0.5,NaN]){assert.equal(transferOriginalPartyGold(base,c,1,[0,1]),null);assert.equal(transferOriginalPartyGold(base,0,c,[0,1]),null);assert.throws(()=>readOriginalPartyGold(base,c));}
for(const b of [base.subarray(0,8358),new Uint8Array(8359)]){assert.equal(transferOriginalPartyGold(b,0,1,[0,1]),null);assert.throws(()=>readOriginalPartyGold(b,0));}
// The core has no invented source-HP gate; only the recipient is checked here.
const fromDead=base.slice();write(fromDead,0,[1,0]);words(fromDead).setInt16(996,0);assert.ok(transferOriginalPartyGold(fromDead,0,1,[0,1]));
const backing=new Uint8Array(8373),input=base.slice();write(input,0,[2,500]);backing.set(input,7);const before=backing.slice();
assert.deepEqual(transferOriginalPartyGold(backing.subarray(7,8366),0,1,[0,2]),transferOriginalPartyGold(input,0,1,[0,2]));assert.deepEqual(backing,before);
console.log(`${cases} party-gold source/target/native cases plus signed/noncanonical, recipient/debit gates, malformed and subarray checks passed; all unrelated bytes, pending ground gold and inputs preserved.`);
