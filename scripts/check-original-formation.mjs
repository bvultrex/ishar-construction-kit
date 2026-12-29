import assert from 'node:assert/strict';
import {ORIGINAL_FORMATION_OFFSET as offset,readOriginalFormation,takeOriginalFormationMarker,placeOriginalFormationMarker} from '../src/lib/ishar/original-formation.ts';

const base=Uint8Array.from({length:8359},(_,i)=>(i*31+17)&255);
new DataView(base.buffer).setUint16(0,2);base.fill(0,offset,offset+25);
let cases=0;
for(let col=0;col<5;col++)for(let row=0;row<5;row++){
 const at=offset+col*5+row;
 for(let marker=1;marker<=5;marker++){
  const b=base.slice();b[at]=marker;const before=b.slice(),expected=b.slice();expected[at]=0;
  const taken=takeOriginalFormationMarker(b,col,row);
  assert.ok(taken);assert.equal(taken.marker,marker);assert.deepEqual(taken.bytes,expected);assert.deepEqual(b,before);cases++;
  // Every source/marker restores exactly when placed back, without changing
  // any class, ID, HP, inventory or other byte in the original save.
  const restored=placeOriginalFormationMarker(taken.bytes,taken.marker,col,row);
  assert.equal(restored.marker,null);assert.deepEqual(restored.bytes,b);cases++;
  for(let old=0;old<=5;old++){
   const input=base.slice();input[at]=old;const before=input.slice(),target=input.slice();target[at]=marker;
   const placed=placeOriginalFormationMarker(input,marker,col,row);
   assert.ok(placed);assert.deepEqual(placed.bytes,target);assert.equal(placed.marker,old===0?null:old);assert.deepEqual(input,before);cases++;
  }
 }
 const emptyBefore=base.slice();assert.equal(takeOriginalFormationMarker(base,col,row),null);assert.deepEqual(base,emptyBefore);cases++;
}
// Reproduce the reported native sequence, including top row4 and bottom row0.
const native=base.slice();for(let c=0;c<5;c++)native[offset+c*5+4]=c+1;
const nativeBefore=native.slice();let r=takeOriginalFormationMarker(native,0,4);r=placeOriginalFormationMarker(r.bytes,r.marker,0,0);
assert.equal(r.marker,null);r=takeOriginalFormationMarker(r.bytes,1,4);r=placeOriginalFormationMarker(r.bytes,r.marker,4,4);
assert.equal(r.marker,5);r=placeOriginalFormationMarker(r.bytes,r.marker,1,4);assert.equal(r.marker,null);
const nativeExpected=native.slice();nativeExpected[offset+4]=0;nativeExpected[offset]=1;nativeExpected[offset+9]=5;nativeExpected[offset+24]=2;
assert.deepEqual(r.bytes,nativeExpected);assert.deepEqual(native,nativeBefore);
// A remaining dead/absent character marker is still clickable: no invented gate.
const dead=base.slice();new DataView(dead.buffer).setInt16(1000,0);dead[1278]=255;dead[offset+14]=3;
const deadBefore=dead.slice(),picked=takeOriginalFormationMarker(dead,2,4),moved=placeOriginalFormationMarker(picked.bytes,picked.marker,2,0),deadExpected=dead.slice();
deadExpected[offset+14]=0;deadExpected[offset+10]=3;assert.deepEqual(moved.bytes,deadExpected);assert.deepEqual(dead,deadBefore);
// Native does not globally validate uniqueness: do not normalize patched grids.
const duplicate=base.slice();duplicate[offset]=1;duplicate[offset+24]=1;
assert.deepEqual(readOriginalFormation(duplicate),Array.from(duplicate.slice(offset,offset+25)));
assert.equal(takeOriginalFormationMarker(duplicate,0,0).marker,1);
const read=readOriginalFormation(native);read[0]=5;assert.deepEqual(native,nativeBefore,'reader returns a copy');
const backing=new Uint8Array(8373);backing.set(native,7);const backingBefore=backing.slice();
assert.deepEqual(readOriginalFormation(backing.subarray(7,8366)),readOriginalFormation(native));
assert.deepEqual(takeOriginalFormationMarker(backing.subarray(7,8366),0,4),takeOriginalFormationMarker(native,0,4));
assert.deepEqual(placeOriginalFormationMarker(backing.subarray(7,8366),2,3,1),placeOriginalFormationMarker(native,2,3,1));assert.deepEqual(backing,backingBefore);
for(const [col,row] of [[-1,0],[0,-1],[5,0],[0,5],[0.5,0],[0,NaN],[Infinity,0]]){
 assert.equal(takeOriginalFormationMarker(native,col,row),null);assert.equal(placeOriginalFormationMarker(native,1,col,row),null);
}
for(const marker of [-1,0,6,1.5,NaN,Infinity])assert.equal(placeOriginalFormationMarker(native,marker,0,0),null);
for(const bad of [base.subarray(0,8358),new Uint8Array(8359),(()=>{const b=base.slice();b[offset+24]=6;return b;})()]){
 const before=bad.slice();assert.equal(readOriginalFormation(bad),null);assert.equal(takeOriginalFormationMarker(bad,0,0),null);assert.equal(placeOriginalFormationMarker(bad,1,0,0),null);assert.deepEqual(bad,before);
}
console.log(`${cases} formation source/target cases plus native-sequence, dead-marker, duplicate, malformed and subarray checks preserve every unrelated byte. Cursor remains transient; no new native EXE claim.`);
