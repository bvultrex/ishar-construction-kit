import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {isAbsolute,join,relative,resolve} from 'node:path';
import {spawn} from 'node:child_process';

const fixture=resolve(process.argv[2]??'../analysis-output/backpack-browser-acceptance');
const originalRoot=process.env.ISHAR2_DIR;assert.ok(originalRoot,'ISHAR2_DIR required');
const source=new Uint8Array(readFileSync(join(originalRoot,'S.SAV')));
const shaBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(shaBytes(source),'49c2bb82ca246ceebb2fe3f9c704b41be9350337ec2580d59a6981fdbe747050');
const projectSource=resolve('../analysis-output/tavern-listen-browser-2026-11-15/tavern-listen-project.ishar-ck-project.json');
const project=JSON.parse(readFileSync(projectSource,'utf8'));project.name='Ishar 2 Backpack Browser Acceptance';
// Controlled synthetic input; expected output uses direct independent slot
// assignments, never the production transfer helpers under test.
const input=source.slice(),word=new DataView(input.buffer);
for(let c=0;c<3;c++){assert.notEqual(input[1276+c],255);assert.ok(word.getInt16(996+c*2)>0);}
word.setInt16(10,123);word.setInt16(12,456);
const slot=(c,index)=>1036+30*c+2*index;
for(let c=0;c<3;c++)input.fill(0,slot(c,0),slot(c,9));
word.setInt16(slot(0,0),9);word.setInt16(slot(0,1),-50);
word.setInt16(slot(1,2),16);word.setInt16(slot(1,3),-50);
// An untouched two-hand reservation detects accidental hand-side effects.
word.setInt16(slot(2,9),-114);word.setInt16(slot(2,10),-125);
input[7629+9]=3;input[7629+20+9]=9;input[7629+40+9]=0;
const expected=input.slice(),expectedWord=new DataView(expected.buffer);
expectedWord.setInt16(slot(0,0),0);expectedWord.setInt16(slot(1,2),9);
expectedWord.setInt16(slot(2,8),16);expectedWord.setInt16(slot(2,7),-50);
expected[7629+9]=1;expected[7629+20+9]=10;expected[7629+40+9]=1;
// Position is already synchronized: S.SAV and the existing tavern fixture
// identify row17/col56/map3/facing3; this test performs no world movement.
assert.equal(word.getInt16(2),17);assert.equal(word.getInt16(4),56);assert.equal(word.getInt16(6),3);assert.equal(word.getInt16(8),3);
mkdirSync(fixture,{recursive:true});
writeFileSync(join(fixture,'backpack-project.ishar-ck-project.json'),JSON.stringify(project));
writeFileSync(join(fixture,'INPUT.SAV'),input);writeFileSync(join(fixture,'EXPECTED.SAV'),expected);
writeFileSync(join(fixture,'fixture.json'),JSON.stringify({sourceSha256:shaBytes(source),inputSha256:shaBytes(input),expectedSha256:shaBytes(expected),expectedChangedOffsets:[...input.keys()].filter(i=>input[i]!==expected[i]),syntheticEffects:[123,456],movement:false},null,2));
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const origin=process.env.PLAYTEST_ORIGIN??'http://127.0.0.1:4189';
assert.ok(existsSync(chrome),`Chrome fehlt: ${chrome}`);
for(const name of ['backpack-project.ishar-ck-project.json','INPUT.SAV','EXPECTED.SAV'])assert.ok(existsSync(join(fixture,name)),`${name} fehlt`);
const work=mkdtempSync(join(tmpdir(),'ishar-backpack-')),downloads=join(work,'downloads');
const port=9329;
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
 await navigate('/project');
 const projectJson=readFileSync(join(fixture,'backpack-project.ishar-ck-project.json'),'utf8');
 await evaluate(`localStorage.setItem('ishar-ck-project-v1',${JSON.stringify(projectJson)})`);
 await cdp('Page.reload');await waitFor("document.body.innerText.includes('Ishar 2 Backpack Browser Acceptance')",'Projektpersistenz');
 await navigate('/playtest');
 await waitFor("!!document.querySelector('button[aria-label=\"Links drehen\"]')",'Playtest bereit');
 await delay(500); // allow React hydration to attach the file-input handlers
 await inputFile('input[accept=".sav"]',join(fixture,'INPUT.SAV'));
 await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'SAV-Import');
 const exportBlocked=()=>evaluate("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled");
 const ready=label=>waitFor(`[...document.querySelectorAll('button')].some(e=>e.textContent.trim()===${JSON.stringify(label)}&&!e.disabled)`,label);
 async function press(label){await ready(label);assert.equal(await clickText(label),true,label);}
 await press('Charakter 1, Platz 1: Objekt 9 aufnehmen');
 assert.equal(await exportBlocked(),true);
 await press('Charakter 2: Rucksackplatz 2 tauschen');
 await waitFor("document.body.innerText.includes('Objekt 16 bleibt am Cursor.')",'Code16 Cursor nach Rucksacktausch');
 assert.equal(await exportBlocked(),true);
 await press('Charakter 3: Rucksackplatz 8 übernehmen');
 await waitFor("![...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled",'Cursor16 abgelegt');
 // One unit merges into an existing9-stack up to10. A second picked unit
 // cannot enter that full stack and is then put into an exact empty slot.
 await press('Charakter 1, Platz 2: Ein Stück -50 aufnehmen');
 assert.equal(await exportBlocked(),true);
 await press('Charakter 2: Rucksackplatz 3 übergeben');
 await waitFor("![...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled",'Erster Merge Cursor leer');
 await press('Charakter 1, Platz 2: Ein Stück -50 aufnehmen');
 await press('Charakter 2: Rucksackplatz 3 übergeben');
 assert.equal(await exportBlocked(),true,'Voller Zielstapel muss Einheit am Cursor behalten');
 await press('Charakter 3: Rucksackplatz 7 übernehmen');
 await waitFor("![...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled",'Rest gezielt abgelegt');
 events.length=0;assert.equal(await clickText('Geänderten Spielstand exportieren'),true);
 let downloaded;
 for(let i=0;i<100;i++){const event=events.find(e=>e.method==='Page.downloadWillBegin');if(event){downloaded=join(downloads,event.params.suggestedFilename);if(existsSync(downloaded))break;}await delay(100);}
 assert.ok(downloaded&&existsSync(downloaded),'Browserexport fehlt');
 const sha=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
 const actualBytes=readFileSync(downloaded),expectedBytes=readFileSync(join(fixture,'EXPECTED.SAV'));
 assert.equal(actualBytes.length,expectedBytes.length,'Exportlänge');
 assert.deepEqual([...actualBytes.keys()].filter(i=>actualBytes[i]!==expectedBytes[i]),[],'Abweichende Exportoffsets zur unabhängigen Erwartung');
 assert.equal(sha(downloaded),sha(join(fixture,'EXPECTED.SAV')),'Browserexport weicht von unabhängiger Rucksack-Erwartung ab');
 await inputFile('input[accept=".sav"]',downloaded);await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'Export-Reload');
 assert.equal(await evaluate("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled"),false);
 await waitFor("document.body.innerText.includes('Charakter 3, Platz 9: Objekt 16 aufnehmen')",'Code16 Zielslot nach Reload');
 await waitFor("document.body.innerText.includes('Charakter 2, Platz 3: Objekt 9 aufnehmen')",'Code9 Zielslot nach Reload');
 for(const [label,quantity] of [['Charakter 1, Platz 2: Ein Stück -50 aufnehmen',1],['Charakter 2, Platz 4: Ein Stück -50 aufnehmen',10],['Charakter 3, Platz 8: Ein Stück -50 aufnehmen',1]]){
  const shown=await evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(label)})?.closest('li')?.textContent`);
  assert.match(shown,new RegExp(' · '+quantity+' Stück'),label);
 }
 const actualWords=new DataView(actualBytes.buffer,actualBytes.byteOffset,actualBytes.byteLength);
 assert.equal(actualWords.getInt16(10),123);assert.equal(actualWords.getInt16(12),456);
 const result={ok:true,directBackpackSwap:true,stackMerge:true,fullStackRetainsCursor:true,exactEmptySlot:true,fullByteEquality:true,effectWordsPreserved:[123,456],exportSha256:sha(downloaded),reload:true};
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
