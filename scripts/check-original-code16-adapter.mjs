import assert from 'node:assert/strict';
import {placeOriginalHandItem} from '../src/lib/ishar/original-hand-runtime.ts';
import {takeOriginalInventoryItem,placeOriginalInventoryItem,originalPortraitItemDestination} from '../src/lib/ishar/original-inventory-runtime.ts';
const base=Uint8Array.from({length:8359},(_,i)=>(i*31+17)&255);
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
view(base).setUint16(0,2);base.fill(0,1036,1186);base.fill(1,1276,1281);
for(let c=0;c<5;c++)view(base).setInt16(996+c*2,1);
const at=(c,s)=>1036+c*30+s*2;
const put=(b,c,s,id)=>view(b).setInt16(at(c,s),id);
const profile={types:Array(27).fill(2)};
let cases=0;
for(let c=0;c<5;c++)for(const hand of [9,10])for(const incoming of [9,16,-25,-29,-89,-114])for(const opposite of [0,9,-125]){
 const b=base.slice(),other=hand===9?10:9;put(b,c,hand,16);put(b,c,other,opposite);b[1336+c]=20;
 view(b).setInt16(10,123);view(b).setInt16(12,456);
 const before=b.slice(),r=placeOriginalHandItem(b,{id:incoming},c,hand,profile);
 assert.deepEqual(b,before,'caller bytes immutable');
 if(incoming===-114&&opposite===9){assert.equal(r,null);continue;}
 assert.ok(r);assert.deepEqual(r.held,{id:16});assert.equal(r.swapped,true);assert.equal(r.accepted,0);
 const expected=b.slice();put(expected,c,hand,incoming);
 if(incoming===-114)put(expected,c,other,-125);else if(opposite===-125)put(expected,c,other,0);
 if(incoming===-29)expected[1336+c]=26;
 assert.deepEqual(r.bytes,expected,'only slot, reservation and narrow swap armour writes');
 assert.equal(view(r.bytes).getInt16(10),123);assert.equal(view(r.bytes).getInt16(12),456);
 cases++;
}
// D2 is a deliberately patched inconsistent state; sentinel release precedes
// both the successful effect and the -50/-49 no-conversion cursor retention.
for(let c=0;c<5;c++)for(const hand of [9,10])for(const [id,quantity,word,value] of [[-59,3,12,3456],[-57,3,12,486],[-55,4,10,4123],[-51,3,10,-1],[-50,3,null,null],[-49,20,null,null]]){
 const b=base.slice(),other=hand===9?10:9;put(b,c,hand,16);put(b,c,other,-125);view(b).setInt16(10,123);view(b).setInt16(12,456);
 const before=b.slice(),r=placeOriginalHandItem(b,{id,quantity},c,hand);
 const expected=b.slice();put(expected,c,other,0);if(word!==null)view(expected).setInt16(word,value);
 assert.deepEqual(r.bytes,expected);assert.deepEqual(b,before);
 assert.deepEqual(r.held,word===null?{id,quantity}:null);assert.equal(r.accepted,word===null?0:quantity);assert.equal(r.swapped,false);cases++;
}
// Code16 is an ordinary nonstack outside the ingredient converter: allow pickup,
// portrait placement and a subsequent hand swap without touching effect words.
for(let c=0;c<5;c++)for(const sourceSlot of [0,8,9,10]){
 const b=base.slice();put(b,c,sourceSlot,16);const taken=takeOriginalInventoryItem(b,c,sourceSlot);assert.ok(taken);assert.equal(taken.id,16);
 const expected=b.slice();put(expected,c,sourceSlot,0);assert.deepEqual(taken.bytes,expected);
 const placed=placeOriginalInventoryItem(taken.bytes,16,c);assert.ok(placed);assert.equal(placed.slot,0);put(expected,c,0,16);assert.deepEqual(placed.bytes,expected);cases++;
}
assert.equal(originalPortraitItemDestination(16,false),'backpack');assert.equal(originalPortraitItemDestination(16,true),'hand-panel');
// Quesh Nachtrag102 U3: a one-handed weapon may replace16 with the opposite
// hand occupied. U11: held16 releases a real two-hand reservation on exchange.
for(let c=0;c<5;c++)for(const hand of [9,10]){
 const other=hand===9?10:9,oneHandProfile={types:Array(27).fill(1)};
 const single=base.slice();put(single,c,hand,16);put(single,c,other,9);
 const singleBefore=single.slice(),singleExpected=single.slice();put(singleExpected,c,hand,-116);
 const one=placeOriginalHandItem(single,{id:-116},c,hand,oneHandProfile);
 assert.deepEqual(one.bytes,singleExpected);assert.deepEqual(one.held,{id:16});assert.deepEqual(single,singleBefore);cases++;
 const reserved=base.slice();put(reserved,c,hand,-114);put(reserved,c,other,-125);
 const reservedBefore=reserved.slice(),reservedExpected=reserved.slice();put(reservedExpected,c,hand,16);put(reservedExpected,c,other,0);
 const freed=placeOriginalHandItem(reserved,{id:16},c,hand,profile);
 assert.deepEqual(freed.bytes,reservedExpected);assert.deepEqual(freed.held,{id:-114});assert.deepEqual(reserved,reservedBefore);cases++;
}
const b=base.slice();put(b,0,9,16);const backing=new Uint8Array(8373);backing.set(b,7);const before=backing.slice();
const wrapped=placeOriginalHandItem(backing.subarray(7,8366),{id:9},0,9);assert.deepEqual(wrapped.bytes,placeOriginalHandItem(b,{id:9},0,9).bytes);assert.deepEqual(backing,before);
for(const held of [{id:9,quantity:1},{id:-57},{id:-57,quantity:0},{id:-57,quantity:11},{id:0}])assert.equal(placeOriginalHandItem(b,held,0,9),null);
console.log(`${cases} code16 swap/effect/reservation/transfer cases preserve complete expected bytes; nonstack D1 and patched-state D2 regressions closed. Native reports remain separately attributed.`);
