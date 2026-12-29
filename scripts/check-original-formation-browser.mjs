import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {isAbsolute,join,relative,resolve} from 'node:path';
import {spawn} from 'node:child_process';

const fixture=resolve(process.argv[2]??'../analysis-output/formation-browser-acceptance');
const originalRoot=process.env.ISHAR2_DIR;assert.ok(originalRoot,'ISHAR2_DIR required');
const source=new Uint8Array(readFileSync(join(originalRoot,'S.SAV')));
const shaBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(shaBytes(source),'49c2bb82ca246ceebb2fe3f9c704b41be9350337ec2580d59a6981fdbe747050');
const projectSource=resolve('../analysis-output/tavern-listen-browser-2026-11-15/tavern-listen-project.ishar-ck-project.json');
const project=JSON.parse(readFileSync(projectSource,'utf8'));project.name='Ishar 2 Formation Browser Acceptance';
// Synthetic formation only. Expected output is built by direct writes, never
// by the production formation helpers whose UI integration is under test.
const input=source.slice(),word=new DataView(input.buffer);
input.fill(0,7111,7136);
const at=(col,row)=>7111+5*col+row;
for(const [col,row,marker] of [[0,0,1],[1,1,2],[2,4,3],[3,2,4],[4,4,5]])input[at(col,row)]=marker;
word.setInt16(996+2*2,0); // Deliberately retained marker for dead party slot3.
assert.notEqual(input[1276],255);assert.ok(word.getInt16(996)>0);
word.setInt16(1036,9); // Item/formation cursor interlock probe, restored in UI.
const expected=input.slice();
expected[at(0,0)]=0;expected[at(0,4)]=1;
expected[at(1,1)]=5;expected[at(4,4)]=2;
expected[at(2,4)]=0;expected[at(2,0)]=3;
assert.equal(word.getInt16(2),17);assert.equal(word.getInt16(4),56);assert.equal(word.getInt16(6),3);assert.equal(word.getInt16(8),3);
mkdirSync(fixture,{recursive:true});
writeFileSync(join(fixture,'formation-project.ishar-ck-project.json'),JSON.stringify(project));
writeFileSync(join(fixture,'INPUT.SAV'),input);writeFileSync(join(fixture,'EXPECTED.SAV'),expected);
writeFileSync(join(fixture,'fixture.json'),JSON.stringify({sourceSha256:shaBytes(source),inputSha256:shaBytes(input),expectedSha256:shaBytes(expected),expectedChangedOffsets:[...input.keys()].filter(i=>input[i]!==expected[i]),deadMarker:3,movement:false},null,2));
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const origin=process.env.PLAYTEST_ORIGIN??'http://127.0.0.1:4191';
assert.ok(existsSync(chrome),`Chrome fehlt: ${chrome}`);
for(const name of ['formation-project.ishar-ck-project.json','INPUT.SAV','EXPECTED.SAV'])assert.ok(existsSync(join(fixture,name)),`${name} fehlt`);
const work=mkdtempSync(join(tmpdir(),'ishar-formation-')),downloads=join(work,'downloads');
const port=9330;
const child=spawn(chrome,[`--remote-debugging-port=${port}`,`--user-data-dir=${join(work,'profile')}`,'--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore'});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function json(url){const response=await fetch(url);assert.equal(response.ok,true);return response.json();}
let socket,sequence=0;const pending=new Map(),events=[];
async function connect(){
 let targets;
 for(let i=0;i<50;i++){try{targets=await json(`http://127.0.0.1:${port}/json/list`);break;}catch{await delay(100);}}
 assert.ok(targets?.[0]?.webSocketDebuggerUrl,'Chrome DevTools target fehlt');
 socket=new WebSocket(targets[0].webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 socket.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.id){const waiter=pending.get(message.id);pending.delete(message.id);message.error?waiter.reject(Error(message.error.message)):waiter.resolve(message.result);}else events.push(message);});
}
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
async function evaluate(expression){const result=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);return result.result.value;}
async function waitFor(expression,label){for(let i=0;i<100;i++){if(await evaluate(expression))return;await delay(100);}throw Error(`Timeout: ${label}\n${await evaluate('document.body.innerText')}`);}
async function navigate(path){await cdp('Page.navigate',{url:origin+path});await waitFor("document.readyState==='complete'",path);}
async function inputFile(selector,path){
 const root=(await cdp('DOM.getDocument')).root.nodeId,nodeId=(await cdp('DOM.querySelector',{nodeId:root,selector})).nodeId;assert.ok(nodeId,selector);
 await cdp('DOM.setFileInputFiles',{nodeId,files:[path]});
 await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
}
const clickText=text=>evaluate(`(()=>{const e=[...document.querySelectorAll('button,a')].find(e=>(e.getAttribute('aria-label')??e.textContent.trim())===${JSON.stringify(text)}&&!e.disabled);if(!e)return false;e.click();return true})()`);
const text=()=>evaluate('document.body.innerText');
try{
 const response=await fetch(origin+'/playtest');assert.equal(response.ok,true,'Playtest-Server nicht erreichbar');
 await connect();await cdp('Page.enable');await cdp('Runtime.enable');await cdp('DOM.enable');await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads,eventsEnabled:true});
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await navigate('/project');
 const projectJson=readFileSync(join(fixture,'formation-project.ishar-ck-project.json'),'utf8');
 await evaluate(`localStorage.setItem('ishar-ck-project-v1',${JSON.stringify(projectJson)})`);
 await cdp('Page.reload');await waitFor("document.body.innerText.includes('Ishar 2 Formation Browser Acceptance')",'Projektpersistenz');
 await navigate('/playtest');
 await waitFor("!!document.querySelector('button[aria-label=\"Links drehen\"]')",'Playtest bereit');
 await delay(500);
 await inputFile('input[accept=".sav"]',join(fixture,'INPUT.SAV'));
 await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'SAV-Import');
 const exportBlocked=()=>evaluate("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled");
 const ready=label=>waitFor(`[...document.querySelectorAll('button')].some(e=>(e.getAttribute('aria-label')??e.textContent.trim())===${JSON.stringify(label)}&&!e.disabled)`,label);
 async function press(label){await ready(label);assert.equal(await clickText(label),true,label);}
 const label=(col,row,marker)=>`Formation Spalte ${col} Reihe ${row}: ${marker?'Charakter '+marker:'leer'}`;
 const boardButtons="[...document.querySelectorAll('section[aria-label=\"Originalformation\"] button')]";
 async function itemInterlock(){
  await press('Charakter 1, Platz 1: Objekt 9 aufnehmen');
  assert.equal(await exportBlocked(),true,'Item cursor export lock');
  assert.equal(await evaluate(boardButtons+'.length'),25,'25 formation cells');
  assert.equal(await evaluate(boardButtons+'.every(e=>e.disabled)'),true,'Item cursor blocks formation');
  await press('Charakter 1: Rucksackplatz 0 übernehmen');
  await waitFor("![...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled",'Item returned');
 }
 async function markerLocks(){
  assert.equal(await exportBlocked(),true,'Marker cursor export lock');
  assert.equal(await evaluate("document.querySelector('input[accept=\".sav\"]').disabled"),true,'Marker cursor load lock');
  assert.equal(await evaluate("document.querySelector('button[aria-label=\"Vorwärts\"]').disabled"),true,'Marker cursor movement lock');
  assert.equal(await evaluate("[...document.querySelectorAll('button')].find(e=>e.textContent==='Charakter 1, Platz 1: Objekt 9 aufnehmen').disabled"),true,'Marker cursor item pickup lock');
  assert.equal(await evaluate("[...document.querySelectorAll('button')].some(e=>/Rucksackplatz|Handplatz|Originalobjekt übernehmen/.test(e.textContent))"),false,'Marker has no item targets');
 }
 await itemInterlock();
 await press(label(4,0,0));assert.equal(await exportBlocked(),false,'Empty click with empty cursor keeps export available');
 // The first rendered row is row4, then3..0; column order stays left-to-right.
 assert.equal(await evaluate(boardButtons+".map(e=>e.getAttribute('aria-label'))[0]"),label(0,4,0));
 await press(label(0,0,1));await markerLocks();
 await press(label(0,4,0));assert.equal(await exportBlocked(),false);
 await press(label(1,1,2));await markerLocks();
 await press(label(4,4,5));await markerLocks();
 await waitFor("document.body.innerText.includes('Formationsmarker Charakter 5 wird gehalten.')",'Swapped marker5');
 await press(label(1,1,0));assert.equal(await exportBlocked(),false);
 await press(label(2,4,3));await markerLocks();
 await press(label(2,0,0));assert.equal(await exportBlocked(),false,'Dead marker can be placed');
 await itemInterlock();
 events.length=0;assert.equal(await clickText('Geänderten Spielstand exportieren'),true);
 let downloaded;
 for(let i=0;i<100;i++){const event=events.find(e=>e.method==='Page.downloadWillBegin');if(event){downloaded=join(downloads,event.params.suggestedFilename);if(existsSync(downloaded))break;}await delay(100);}
 assert.ok(downloaded&&existsSync(downloaded),'Browserexport fehlt');
 const actualBytes=readFileSync(downloaded),expectedBytes=readFileSync(join(fixture,'EXPECTED.SAV'));
 assert.equal(actualBytes.length,8359);assert.equal(actualBytes.length,expectedBytes.length);
 assert.deepEqual([...actualBytes.keys()].filter(i=>actualBytes[i]!==expectedBytes[i]),[],'Exportoffsets differ from independent expected');
 const exportSha256=shaBytes(actualBytes);assert.equal(exportSha256,shaBytes(expectedBytes));
 assert.deepEqual(actualBytes.subarray(996,1006),Buffer.from(input.subarray(996,1006)),'HP unchanged');
 assert.deepEqual(actualBytes.subarray(1276,1281),Buffer.from(input.subarray(1276,1281)),'Classes unchanged');
 assert.deepEqual(actualBytes.subarray(1476,1481),Buffer.from(input.subarray(1476,1481)),'IDs unchanged');
 await inputFile('input[accept=".sav"]',downloaded);await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'Export-Reload');
 assert.equal(await exportBlocked(),false);
 for(const [col,row,marker] of [[0,0,0],[0,4,1],[1,1,5],[4,4,2],[2,4,0],[2,0,3],[3,2,4]])await ready(label(col,row,marker));
 const bounds=await evaluate("(()=>{const e=document.querySelector('section[aria-label=\"Originalformation\"]');e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");
 const screenshot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:bounds});writeFileSync(join(fixture,'formation.png'),Buffer.from(screenshot.data,'base64'));
 const result={ok:true,emptyClick:true,moved:true,swapped:true,deadMarker:true,itemCursorInterlock:true,markerLocks:true,fullByteEquality:true,hpClassIdsUnchanged:true,exportSha256,reload:true,screenshot:'formation.png'};
 writeFileSync(join(fixture,'browser-check.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{
 try{socket?.close();}catch{}
 child.kill();
  await Promise.race([new Promise(resolve=>child.once('exit',resolve)),delay(2000)]);
  if(!process.env.KEEP_BROWSER_FIXTURE){
   const taskRelative=relative(resolve(tmpdir()),resolve(work));
   assert.ok(taskRelative&&!taskRelative.startsWith('..')&&!isAbsolute(taskRelative),'Temporärer Löschpfad außerhalb des vorgesehenen Tempverzeichnisses');
   try{rmSync(work,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{}
  }
}
