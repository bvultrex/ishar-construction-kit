import {isOriginalSave} from './original-commerce.ts';

/** IO.IO saves MAIN49e6 as25 bytes at7111. FRISE0595d indexes col*5+row;
 * row4 is the top display row. Cursor ownership is the caller's transient state.
 */
export const ORIGINAL_FORMATION_OFFSET=7111;
export function readOriginalFormation(bytes:Uint8Array):number[]|null {
 if(!isOriginalSave(bytes))return null;
 const cells=Array.from(bytes.subarray(ORIGINAL_FORMATION_OFFSET,ORIGINAL_FORMATION_OFFSET+25));
 return cells.every(value=>value<=5)?cells:null;
}
const validCell=(col:number,row:number)=>Number.isInteger(col)&&Number.isInteger(row)&&col>=0&&col<5&&row>=0&&row<5;

/** FRISE05a3f..05a84: an occupied cell is cleared immediately on pickup.
 * The click path has no HP/class gate; natural death cleanup is another path.
 */
export function takeOriginalFormationMarker(bytes:Uint8Array,col:number,row:number){
 if(!validCell(col,row))return null;
 const cells=readOriginalFormation(bytes);if(!cells)return null;
 const index=col*5+row,marker=cells[index]!;if(marker===0)return null;
 const copy=Uint8Array.from(bytes);copy[ORIGINAL_FORMATION_OFFSET+index]=0;
 return {bytes:copy,marker};
}

/** FRISE05ab6/05b0b..05b86: place in empty cell or exchange with its marker.
 * No sorting, class/ID reassignment, HP check or inferred marker cleanup.
 */
export function placeOriginalFormationMarker(bytes:Uint8Array,marker:number,col:number,row:number){
 if(!validCell(col,row)||!Number.isInteger(marker)||marker<1||marker>5)return null;
 const cells=readOriginalFormation(bytes);if(!cells)return null;
 const index=col*5+row,old=cells[index]!;
 const copy=Uint8Array.from(bytes);copy[ORIGINAL_FORMATION_OFFSET+index]=marker;
 return {bytes:copy,marker:old===0?null:old};
}
