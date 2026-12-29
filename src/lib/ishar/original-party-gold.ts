import {isOriginalSave,ORIGINAL_COMMERCE_OFFSETS as offsets} from './original-commerce.ts';
import {addOriginalGold,debitOriginalGold,type OriginalGoldPair} from './original-npc-gold.ts';

const carrierIndex=(carrier:number)=>Number.isInteger(carrier)&&carrier>=0&&carrier<5;
/** FRISE party money is two signed words, unlike the legacy unsigned commerce
 * reader. This reader does not alter shop or other legacy save semantics. */
export function readOriginalPartyGold(bytes:Uint8Array,carrier:number):[number,number]{
 if(!isOriginalSave(bytes)||!carrierIndex(carrier))throw Error('Ungültiger Originalsave oder Charakter.');
 const words=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 return [words.getInt16(offsets.goldThousands+carrier*2,false),words.getInt16(offsets.goldRemainder+carrier*2,false)];
}

/** FRISE043a0..04442: living/present recipient, debit, failure-flag gate,
 * source writes, reread recipient, credit. Selection/cursor are transient.
 * 04329 tests either selected word !=0, not positivity or canonical remainder.
 * The caller resolves the source from the original gold-selection UI.
 */
export function transferOriginalPartyGold(bytes:Uint8Array,source:number,target:number,amount:OriginalGoldPair){
 if(!isOriginalSave(bytes)||!carrierIndex(source)||!carrierIndex(target)||!Array.isArray(amount)||amount.length!==2||
  [amount[0],amount[1]].some(n=>!Number.isInteger(n)||n< -32768||n>32767)||(amount[0]===0&&amount[1]===0))return null;
 const inputWords=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(bytes[offsets.classes+target]===255||inputWords.getInt16(offsets.hitPoints+target*2,false)<=0)return null;
 const debit=debitOriginalGold(readOriginalPartyGold(bytes,source),amount);
 if(debit.insufficient)return null;
 const copy=Uint8Array.from(bytes),words=new DataView(copy.buffer);
 words.setInt16(offsets.goldRemainder+source*2,debit.gold[1],false);
 words.setInt16(offsets.goldThousands+source*2,debit.gold[0],false);
 // Read AFTER the source write: dropping onto the same portrait is debit then
 // credit on one balance, not an overwrite calculated from its old value.
 const credited=addOriginalGold(readOriginalPartyGold(copy,target),amount);
 words.setInt16(offsets.goldRemainder+target*2,credited[1],false);
 words.setInt16(offsets.goldThousands+target*2,credited[0],false);
 return {bytes:copy,amount:[...amount] as [number,number]};
}
