import assert from 'node:assert/strict';
import {placeOriginalInventorySlotItem,placeOriginalHandItem} from '../src/lib/ishar/original-hand-runtime.ts';

// Synthetic independent expectations compare every persisted byte. Both hands
// contain a valid weapon/reservation, proving backpack clicks never touch them.
const base=Uint8Array.from({length:8359},(_,i)=>(i*31+17)&255);
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
view(base).setUint16(0,2);base.fill(0,1036,1186);base.fill(1,1276,1281);base.fill(0,7629,7729);
const at=(c,s)=>1036+c*30+s*2;
const put=(b,c,s,id)=>view(b).setInt16(at(c,s),id);
for(let c=0;c<5;c++){view(base).setInt16(996+c*2,40);put(base,c,9,-114);put(base,c,10,-125);base[1336+c]=197;}
let cases=0;
function check(input,held,c,s,expected,cursor,accepted,swapped){
 const before=input.slice(),r=placeOriginalInventorySlotItem(input,held,c,s);
 assert.ok(r,`carrier${c} slot${s} held${JSON.stringify(held)}`);
 assert.deepEqual(r.bytes,expected,'complete expected SAV');assert.deepEqual(input,before,'immutable input');
 assert.deepEqual(r.held,cursor,'cursor');assert.equal(r.accepted,accepted);assert.equal(r.swapped,swapped);cases++;
}
for(let c=0;c<5;c++)for(let s=0;s<9;s++){
 // A weapon in a backpack needs no PARAM profile, reserves no hand, and shields
 // in backpacks do not contribute hand armour even on exchange.
 for(const incoming of [9,16,-29,-73,-114])for(const old of [0,9,16,-29,-114]){
  const b=base.slice();put(b,c,s,old);const e=b.slice();put(e,c,s,incoming);
  check(b,{id:incoming},c,s,e,old===0?null:{id:old},0,old!==0);
 }
 for(const [code,cap] of [[-57,10],[-49,20]])for(const count of [1,cap-2,cap])for(const quantity of [1,3,cap]){
  const b=base.slice();put(b,c,s,code);b[7629+c*20+code+59]=count;
  const accepted=Math.min(quantity,cap-count),rest=quantity-accepted,e=b.slice();e[7629+c*20+code+59]=count+accepted;
  check(b,{id:code,quantity},c,s,e,rest?{id:code,quantity:rest}:null,accepted,false);
 }
 // New stack to an empty exact slot.
 {const b=base.slice(),e=b.slice();put(e,c,s,-57);e[7629+c*20+2]=4;check(b,{id:-57,quantity:4},c,s,e,null,4,false);}
 // Nonstack replaces a complete old stack, whose counter follows the cursor.
 {const b=base.slice();put(b,c,s,-49);b[7629+c*20+10]=20;const e=b.slice();put(e,c,s,9);e[7629+c*20+10]=0;check(b,{id:9},c,s,e,{id:-49,quantity:20},0,true);}
 // Different stack replaces a complete old stack.
 {const b=base.slice();put(b,c,s,-49);b[7629+c*20+10]=7;const e=b.slice();put(e,c,s,-57);e[7629+c*20+2]=4;e[7629+c*20+10]=0;check(b,{id:-57,quantity:4},c,s,e,{id:-49,quantity:7},4,true);}
 const other=(s+1)%9;
 // Existing matching stack elsewhere gets the count; clicked old slot empties.
 {const b=base.slice();put(b,c,s,9);put(b,c,other,-57);b[7629+c*20+2]=6;const e=b.slice();put(e,c,s,0);e[7629+c*20+2]=9;check(b,{id:-57,quantity:3},c,s,e,{id:9},3,true);}
 // Merge may change a counter without swapping the selected occupied slot.
 {const b=base.slice();put(b,c,s,9);put(b,c,other,-57);b[7629+c*20+2]=8;const e=b.slice();e[7629+c*20+2]=10;check(b,{id:-57,quantity:6},c,s,e,{id:-57,quantity:4},2,false);}
 // An empty clicked slot must not duplicate a matching stack elsewhere.
 {const b=base.slice();put(b,c,other,-57);b[7629+c*20+2]=3;const e=b.slice();e[7629+c*20+2]=5;check(b,{id:-57,quantity:2},c,s,e,null,2,false);}
 for(let id=-59;id<=-49;id++){
  const b=base.slice();put(b,c,s,16);put(b,c,other,id);b[7629+c*20+id+59]=3;
  view(b).setInt16(10,32000);view(b).setInt16(12,32000);const e=b.slice();
  if(id<=-56)view(e).setInt16(12,32000+2*[1000,100,10,1][id+59]);
  else if(id<=-52)view(e).setInt16(10,32000+2*[1000,100,10,1][id+55]);
  else if(id===-51)view(e).setInt16(10,-1);
  check(b,{id,quantity:2},c,s,e,id>=-50?{id,quantity:2}:null,id>=-50?0:2,false);
 }
}
// Conservative malformed-state/recipient boundaries stay intact.
for(const slot of [-1,11,12,1.5,NaN])assert.equal(placeOriginalInventorySlotItem(base,{id:9},0,slot),null);
for(const held of [{id:0},{id:9,quantity:1},{id:-57},{id:-57,quantity:0},{id:-49,quantity:21}])assert.equal(placeOriginalInventorySlotItem(base,held,0,0),null);
for(const kind of ['empty','dead','sentinel','duplicate','badcount']){
 const b=base.slice();if(kind==='empty')b[1276]=255;if(kind==='dead')view(b).setInt16(996,0);
 if(kind==='sentinel')put(b,0,0,-125);
 if(kind==='duplicate'){put(b,0,0,-57);put(b,0,1,-57);b[7631]=3;}
 if(kind==='badcount'){put(b,0,0,-57);b[7631]=11;}
 const before=b.slice();assert.equal(placeOriginalInventorySlotItem(b,kind==='duplicate'||kind==='badcount'?{id:-57,quantity:1}:{id:9},0,0),null);assert.deepEqual(b,before);
}
const wrapped=new Uint8Array(8373);wrapped.set(base,7);const before=wrapped.slice();
assert.deepEqual(placeOriginalInventorySlotItem(wrapped.subarray(7,8366),{id:9},0,8),placeOriginalInventorySlotItem(base,{id:9},0,8));assert.deepEqual(wrapped,before);
assert.equal(placeOriginalHandItem(base,{id:9},0,0),null,'legacy hand API stays hand-only');
console.log(`${cases} exact backpack-slot cases across all45 targets: nonstacks, weapons without PARAM, full/partial stack transfers, cursor swaps, duplicate suppression and code16 conversion preserve all unrelated bytes, hands and armour.`);
