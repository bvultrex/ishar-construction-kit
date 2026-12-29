import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {isAbsolute,join,relative,resolve} from 'node:path';
import {spawn} from 'node:child_process';

const fixture=resolve(process.argv[2]??'../analysis-output/party-gold-browser-acceptance');
const originalRoot=process.env.ISHAR2_DIR;assert.ok(originalRoot,'ISHAR2_DIR required');
const source=new Uint8Array(readFileSync(join(originalRoot,'S.SAV')));
const shaBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(shaBytes(source),'49c2bb82ca246ceebb2fe3f9c704b41be9350337ec2580d59a6981fdbe747050');
const projectSource=resolve('../analysis-output/tavern-listen-browser-2026-11-15/tavern-listen-project.ishar-ck-project.json');
const project=JSON.parse(readFileSync(projectSource,'utf8'));project.name='Ishar 2 Party Gold Browser Acceptance';
// Controlled synthetic inputs; final expectation is direct saved-word writes,
// never the production transfer helpers whose browser integration is tested.
const input=source.slice(),word=new DataView(input.buffer);
for(let c=0;c<3;c++){assert.notEqual(input[1276+c],255);assert.ok(word.getInt16(996+c*2)>0);}
for(const [c,thousands,remainder] of [[0,1,200],[1,0,800],[2,32767,900],[3,0,40],[4,0,40]]){
 word.setInt16(1006+c*2,thousands);word.setInt16(1026+c*2,remainder);
}
word.setInt16(996+3*2,0);input[1276+4]=255;
word.setInt16(1036,9); // Item lock probe; no item action changes the expectation.
const expected=input.slice(),expectedWord=new DataView(expected.buffer);
for(const [c,thousands,remainder] of [[0,0,0],[1,0,0],[2,-32767,900]]){
 expectedWord.setInt16(1006+c*2,thousands);expectedWord.setInt16(1026+c*2,remainder);
}
assert.equal(word.getInt16(2),17);assert.equal(word.getInt16(4),56);assert.equal(word.getInt16(6),3);assert.equal(word.getInt16(8),3);
mkdirSync(fixture,{recursive:true});
writeFileSync(join(fixture,'party-gold-project.ishar-ck-project.json'),JSON.stringify(project));
writeFileSync(join(fixture,'INPUT.SAV'),input);writeFileSync(join(fixture,'EXPECTED.SAV'),expected);
writeFileSync(join(fixture,'fixture.json'),JSON.stringify({sourceSha256:shaBytes(source),inputSha256:shaBytes(input),expectedSha256:shaBytes(expected),expectedChangedOffsets:[...input.keys()].filter(i=>input[i]!==expected[i]),syntheticGold:[[1,200],[0,800],[32767,900],[0,40],[0,40]],deadTarget:4,absentTarget:5,movement:false},null,2));
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const origin=process.env.PLAYTEST_ORIGIN??'http://127.0.0.1:4192';
assert.ok(existsSync(chrome),`Chrome fehlt: ${chrome}`);
for(const name of ['party-gold-project.ishar-ck-project.json','INPUT.SAV','EXPECTED.SAV'])assert.ok(existsSync(join(fixture,name)),`${name} fehlt`);
const work=mkdtempSync(join(tmpdir(),'ishar-party-gold-')),downloads=join(work,'downloads');
const port=9331;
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
 const projectJson=readFileSync(join(fixture,'party-gold-project.ishar-ck-project.json'),'utf8');
 await evaluate(`localStorage.setItem('ishar-ck-project-v1',${JSON.stringify(projectJson)})`);
 await cdp('Page.reload');await waitFor("document.body.innerText.includes('Ishar 2 Party Gold Browser Acceptance')",'Projektpersistenz');
 await navigate('/playtest');await waitFor("!!document.querySelector('button[aria-label=\"Links drehen\"]')",'Playtest bereit');await delay(500);
 await inputFile('input[accept=".sav"]',join(fixture,'INPUT.SAV'));await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'SAV-Import');
 const buttonExpr=label=>`[...document.querySelectorAll('button')].find(e=>(e.getAttribute('aria-label')??e.textContent.trim())===${JSON.stringify(label)})`;
 const exportBlocked=()=>evaluate(buttonExpr('Geänderten Spielstand exportieren')+'.disabled');
 const ready=label=>waitFor(buttonExpr(label)+'&&!'+buttonExpr(label)+'.disabled',label);
 async function press(label){await ready(label);assert.equal(await clickText(label),true,label);await delay(50);}
 async function gold(c){return evaluate(`(()=>{const a=[...document.querySelectorAll('section[aria-label="Originalinventar aller Charaktere"] article')].find(e=>e.querySelector('h3')?.textContent.startsWith('Charakter ${c}'));return a?.innerText.match(/Gold:\\s*(-?\\d+)/)?.[1]??null})()`);}
 async function expectGold(c,amount){await waitFor(`(()=>{const a=[...document.querySelectorAll('section[aria-label="Originalinventar aller Charaktere"] article')].find(e=>e.querySelector('h3')?.textContent.startsWith('Charakter ${c}'));return a?.innerText.match(/Gold:\\s*(-?\\d+)/)?.[1]===${JSON.stringify(String(amount))}})()`,`Gold Charakter ${c}=${amount}`);assert.equal(await gold(c),String(amount));}
 async function locks(){
  assert.equal(await exportBlocked(),true,'Gold cursor locks export');
  assert.equal(await evaluate("document.querySelector('input[accept=\".sav\"]').disabled"),true,'Gold cursor locks SAV import');
  assert.equal(await evaluate("document.querySelector('button[aria-label=\"Vorwärts\"]').disabled"),true,'Gold cursor locks movement');
  assert.equal(await evaluate(buttonExpr('Charakter 1, Platz 1: Objekt 9 aufnehmen')+'.disabled'),true,'Gold cursor locks item pickup');
  assert.equal(await evaluate("[...document.querySelectorAll('section[aria-label=\"Originalformation\"] button')].every(e=>e.disabled)"),true,'Gold cursor locks formation');
 }
 async function targetGates(){
  assert.equal(await evaluate(buttonExpr('Charakter 4: Gold übernehmen')+'?.disabled'),true,'Dead target blocked');
  assert.equal(await evaluate(buttonExpr('Charakter 5: Gold übernehmen')+'?.disabled'),true,'Absent target blocked');
 }
 async function selectAll(c){await press(`Charakter ${c}: Gold übertragen`);await locks();await press('Alles auswählen');await locks();await press('Gold an Cursor übernehmen');await locks();await targetGates();}
 await expectGold(1,1200);await expectGold(2,800);await expectGold(3,32767900);
 // Cancel after taking a transient amount: no debit was committed.
 await press('Charakter 1: Gold übertragen');await locks();await press('Goldauswahl +1');await press('Gold an Cursor übernehmen');await locks();await targetGates();
 await expectGold(1,1200);await expectGold(2,800);await press('Goldübergabe abbrechen');assert.equal(await exportBlocked(),false);
 // Self-target receives from post-debit bytes and has net-zero gold writes.
 await selectAll(1);await expectGold(1,1200);await expectGold(2,800);await press('Charakter 1: Gold übernehmen');assert.equal(await exportBlocked(),false);await expectGold(1,1200);
 // Two independent +1 selections transfer the known partial amount2.
 await press('Charakter 1: Gold übertragen');await press('Goldauswahl +1');await press('Goldauswahl +1');await locks();
 await press('Gold an Cursor übernehmen');await locks();await targetGates();await expectGold(1,1200);await expectGold(2,800);
 await press('Charakter 2: Gold übernehmen');await expectGold(1,1198);await expectGold(2,802);assert.equal(await exportBlocked(),false);
 // The rest and then the second carrier's entire2000 create a signed overflow.
 await selectAll(1);await expectGold(1,1198);await press('Charakter 2: Gold übernehmen');await expectGold(1,0);await expectGold(2,2000);
 await selectAll(2);await expectGold(2,2000);await expectGold(3,32767900);await press('Charakter 3: Gold übernehmen');await expectGold(2,0);await expectGold(3,-32766100);
 // A zero selection cannot be picked up; cancellation leaves all values alone.
 await press('Charakter 1: Gold übertragen');await locks();await press('Alles auswählen');
 assert.equal(await evaluate(buttonExpr('Gold an Cursor übernehmen')+'.disabled'),true,'Zero amount cannot be held');
 await press('Goldauswahl abbrechen');assert.equal(await exportBlocked(),false);await expectGold(1,0);await expectGold(2,0);await expectGold(3,-32766100);
 events.length=0;await press('Geänderten Spielstand exportieren');
 let downloaded;for(let i=0;i<100;i++){const event=events.find(e=>e.method==='Page.downloadWillBegin');if(event){downloaded=join(downloads,event.params.suggestedFilename);if(existsSync(downloaded))break;}await delay(100);}
 assert.ok(downloaded&&existsSync(downloaded),'Browserexport fehlt');
 const actualBytes=readFileSync(downloaded),expectedBytes=readFileSync(join(fixture,'EXPECTED.SAV'));
 assert.equal(actualBytes.length,8359);assert.equal(actualBytes.length,expectedBytes.length);
 assert.deepEqual([...actualBytes.keys()].filter(i=>actualBytes[i]!==expectedBytes[i]),[],'Gold export differs from independent full-byte expectation');
 for(const [from,to,label] of [[996,1006,'HP'],[1276,1281,'Classes'],[1476,1481,'IDs'],[14,18,'Ground gold pending']])assert.deepEqual(actualBytes.subarray(from,to),Buffer.from(input.subarray(from,to)),label+' unchanged');
 const exportSha256=shaBytes(actualBytes);assert.equal(exportSha256,shaBytes(expectedBytes));
 await inputFile('input[accept=".sav"]',downloaded);await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'Export-Reload');
 assert.equal(await exportBlocked(),false);await expectGold(1,0);await expectGold(2,0);await expectGold(3,-32766100);
 const result={ok:true,selfTransfer:true,partialTransfer:2,allTransfer:true,cancelNoDebit:true,zeroSelection:true,deadAndAbsentTargetsBlocked:true,selectionAndHeldLocks:true,signedOverflow:[-32767,900],fullByteEquality:true,hpClassIdsUnchanged:true,pendingGroundGoldUnchanged:true,exportSha256,reload:true};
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
