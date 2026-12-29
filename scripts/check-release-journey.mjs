import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {isAbsolute,join,relative,resolve} from 'node:path';
import {spawn} from 'node:child_process';
import JSZip from 'jszip';
import {emptyProject,projectJson} from '../src/lib/ishar/project.ts';
import {importCont} from '../src/lib/ishar/cont-grid.ts';
const fixture=resolve(process.argv[2]??'../analysis-output/release-journey');
const originalRoot=process.env.ISHAR2_DIR;assert.ok(originalRoot,'ISHAR2_DIR required');
const source=new Uint8Array(readFileSync(join(originalRoot,'S.SAV')));
const shaBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(shaBytes(source),'49c2bb82ca246ceebb2fe3f9c704b41be9350337ec2580d59a6981fdbe747050');
mkdirSync(fixture,{recursive:true});
const sourceHashes={};
const grids={};
for(const map of [1,3]){const data=new Uint8Array(readFileSync(join(originalRoot,'CONT'+map+'.FIC')));sourceHashes['CONT'+map+'.FIC']=shaBytes(data);const parsed=importCont(data,'CONT'+map+'.FIC',shaBytes(data));assert.ok(parsed.ok);grids[map]=parsed.grid;}
assert.equal(sourceHashes['CONT1.FIC'],'b3f48f1856b79fda6dec61838c6bd00810db0b30f568dab82732230689a39717');
assert.equal(sourceHashes['CONT3.FIC'],'0340856a122e2a28025ab37d5bfc014e25c04d8602db1d668fb9d0b4cd96a276');
const project=emptyProject('Ishar 2 Fixed Release Journey');
project.game={...project.game,startLocationId:'tavern-approach',startFacing:'west',levels:[{id:'cont3',name:'CONT3 Tavern Test',kind:'outdoor',tilesetId:'ishar2-out3',grid:grids[3]},{id:'cont1',name:'CONT1 Merchant Test',kind:'outdoor',tilesetId:'ishar2-out1',grid:grids[1]}],locations:[{id:'tavern-approach',name:'Tavern approach',description:'Controlled camera; not an original zone transition.',x:3,y:17,levelId:'cont3',exits:[],itemIds:[],sceneKind:'outdoor',ending:true},{id:'merchant-approach',name:'Merchant approach',description:'Controlled CONT1 camera anchor.',x:47,y:29,levelId:'cont1',exits:[],itemIds:[],sceneKind:'outdoor',ending:true}],portals:[],items:[],encounters:[],doors:[],quests:[],npcs:[]};
writeFileSync(join(fixture,'journey-project.ishar-ck-project.json'),projectJson(project));
const input=source.slice(),words=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const slot=(bytes,c,s,id)=>words(bytes).setInt16(1036+30*c+2*s,id,false);
const count=(bytes,c,id,n)=>bytes[7629+20*c+id+59]=n;
const gold=(bytes,c,t,e)=>{words(bytes).setInt16(1006+2*c,t,false);words(bytes).setInt16(1026+2*c,e,false);};
input.fill(0,1036,1186);input.fill(0,7629,7729);input.fill(0,1336,1341);input.fill(0,7111,7136);
for(let c=0;c<5;c++){words(input).setInt16(996+2*c,10,false);input[1276+c]=1;gold(input,c,c===0?5:1,0);input[1326+c]=[20,60,61,99,100][c];input[7111+5*c+c]=c+1;}
slot(input,0,0,9);slot(input,0,1,-114);slot(input,0,2,-89);slot(input,0,3,-50);count(input,0,-50,3);slot(input,0,4,-57);count(input,0,-57,3);
slot(input,1,2,16);slot(input,1,3,-50);count(input,1,-50,9);slot(input,1,12,-86);input[1337]=3;slot(input,2,9,-49);count(input,2,-49,20);
words(input).setInt16(10,123,false);words(input).setInt16(12,456,false);words(input).setInt16(14,0,false);words(input).setInt16(16,150,false);
for(const [at,value] of [[2,17],[4,56],[6,3],[8,3],[44,14],[46,2],[48,123]])words(input).setUint16(at,value,false);input[91]=1;
input[345]=0;input[545]=0;input[745]=0;input[8048]=0;
input[346]=29;input[546]=11;input[746]=1;input[8049]=1;
writeFileSync(join(fixture,'INPUT.SAV'),input);
let expected=input.slice();const checkpoints=[];
// A private, deliberately limited original-resource archive exercises the real
// Asset Lab import. It is never included in the distributable package.
const zip=new JSZip();
for(const name of ['OBJET.IO','MAIN.IO','DJCOL.IO','FRISE.IO','FOND1.IO','PLAINE1.IO','FDJ1.IO','CONT1.FIC','CONT3.FIC']){if(!existsSync(join(originalRoot,name)))continue;const data=readFileSync(join(originalRoot,name));sourceHashes[name]=shaBytes(data);zip.file('Ishar2/'+name,data);}
writeFileSync(join(fixture,'Ishar2-private-resources.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));
writeFileSync(join(fixture,'fixture.json'),JSON.stringify({inputSha256:shaBytes(input),sourceHashes,controlledCameraSeam:true,originalZoneTransition:false,syntheticParty:true},null,2));
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const origin=process.env.PLAYTEST_ORIGIN??'http://127.0.0.1:4194';
assert.ok(existsSync(chrome),`Chrome fehlt: ${chrome}`);
for(const name of ['journey-project.ishar-ck-project.json','INPUT.SAV'])assert.ok(existsSync(join(fixture,name)),`${name} fehlt`);
const work=mkdtempSync(join(tmpdir(),'ishar-release-journey-')),downloads=join(work,'downloads');
const port=9334;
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
 socket.addEventListener('close',()=>{for(const waiter of pending.values())waiter.reject(Error('Test browser connection closed'));pending.clear();});
 socket.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.id){const waiter=pending.get(message.id);pending.delete(message.id);message.error?waiter.reject(Error(message.error.message)):waiter.resolve(message.result);}else events.push(message);});
}
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
async function evaluate(expression){const result=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);return result.result.value;}
async function waitFor(expression,label){for(let i=0;i<300;i++){if(await evaluate(expression))return;const body=await evaluate('document.body.innerText');if(body.includes('Projekt nicht spielbar'))throw Error(label+' - '+body);await delay(100);}throw Error(`Timeout: ${label}\n${await evaluate('document.body.innerText')}`);}
async function navigate(path){await cdp('Page.navigate',{url:origin+path});await waitFor("document.readyState==='complete'",path);}
async function inputFile(selector,path){
 const root=(await cdp('DOM.getDocument')).root.nodeId,nodeId=(await cdp('DOM.querySelector',{nodeId:root,selector})).nodeId;assert.ok(nodeId,selector);
 await cdp('DOM.setFileInputFiles',{nodeId,files:[path]});
}
const clickText=text=>evaluate(`(()=>{const e=[...document.querySelectorAll('button,a')].find(e=>(e.getAttribute('aria-label')??e.textContent.trim())===${JSON.stringify(text)}&&!e.disabled);if(!e)return false;e.click();return true})()`);
const text=()=>evaluate('document.body.innerText');
try{
 const wantedBuild=process.env.BUILD_UNDER_TEST;assert.match(wantedBuild??'',/^[a-f0-9]{7,40}$/,'BUILD_UNDER_TEST required');
 const response=await fetch(origin+'/');assert.equal(response.ok,true);assert.ok((await response.text()).replace(/<!--.*?-->/g,'').includes('Build '+wantedBuild.slice(0,7)),'Frozen build stamp');
 await connect();await cdp('Page.enable');await cdp('Runtime.enable');await cdp('DOM.enable');await cdp('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:downloads,eventsEnabled:true});
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 const button=label=>`[...document.querySelectorAll('button,a')].find(e=>(e.getAttribute('aria-label')??e.textContent.trim())===${JSON.stringify(label)})`;
 const ready=label=>waitFor(button(label)+'&&!'+button(label)+'.disabled',label);
 async function press(label){await ready(label);assert.equal(await clickText(label),true,label);await delay(60);}
 async function pressPrefix(prefix){await waitFor(`[...document.querySelectorAll('button')].some(e=>e.textContent.trim().startsWith(${JSON.stringify(prefix)})&&!e.disabled)`,prefix);assert.equal(await evaluate(`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(prefix)})&&!e.disabled);e.click();return true})()`),true);await delay(60);}
 const exportBlocked=()=>evaluate(button('Geänderten Spielstand exportieren')+'.disabled');
 async function locks(){assert.equal(await exportBlocked(),true);assert.equal(await evaluate("document.querySelector('input[accept=\".sav\"]').disabled"),true);assert.equal(await evaluate("document.querySelector('button[aria-label=\"Vorwärts\"]').disabled"),true);}
 async function loadSave(path){await inputFile('input[accept=".sav"]',path);await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'SAV load');await delay(100);}
 async function saveCheck(name,reload=true){
  assert.equal(await exportBlocked(),false,name+' cursor clear');events.length=0;await press('Geänderten Spielstand exportieren');let path;
  for(let i=0;i<100;i++){const event=events.find(e=>e.method==='Browser.downloadWillBegin'||e.method==='Page.downloadWillBegin');if(event){path=join(downloads,event.params.guid);if(existsSync(path)&&events.some(e=>(e.method==='Browser.downloadProgress'||e.method==='Page.downloadProgress')&&e.params.guid===event.params.guid&&e.params.state==='completed'))break;}await delay(100);}
  assert.ok(path&&existsSync(path),'Export '+name);const actual=readFileSync(path);assert.equal(actual.length,8359);writeFileSync(join(fixture,name+'-ACTUAL.SAV'),actual);writeFileSync(join(fixture,name+'-EXPECTED.SAV'),expected);
  assert.deepEqual([...actual.keys()].filter(i=>actual[i]!==expected[i]),[],name+' unexpected SAV offsets');
  writeFileSync(join(fixture,name+'.SAV'),actual);writeFileSync(join(fixture,name+'-EXPECTED.SAV'),expected);
  const entry={name,bytes:actual.length,sha256:shaBytes(actual),fullByteEquality:true,reload};checkpoints.push(entry);console.log(JSON.stringify(entry));
  if(reload)await loadSave(path);return path;
 }
 console.log('Journey: Asset Lab import and persistent cache');
 await navigate('/assets');await waitFor("!!document.querySelector('input[accept=\".zip\"]')",'Asset import');await delay(500);
 await inputFile('input[accept=".zip"]',join(fixture,'Ishar2-private-resources.zip'));
 await waitFor("document.body.innerText.includes('automatisch zugeordnet.')",'Original-resource import');
 await waitFor("document.body.innerText.includes('Assets lokal gespeichert')",'Asset cache');
 await navigate('/project');const data=projectJson(project);await evaluate(`localStorage.setItem('ishar-ck-project-v1',${JSON.stringify(data)})`);
 await cdp('Page.reload');await waitFor("document.body.innerText.includes('Ishar 2 Fixed Release Journey')",'Project restore');
 await navigate('/playtest');await ready('Links drehen');await delay(500);await loadSave(join(fixture,'INPUT.SAV'));
 console.log('Journey: backpack swap, exact placement, stack partial/full limits, code16');
 await press('Charakter 1, Platz 1: Objekt 9 aufnehmen');await locks();
 await press('Charakter 2: Rucksackplatz 2 tauschen');await locks();
 await press('Charakter 4: Rucksackplatz 8 übernehmen');
 slot(expected,0,0,0);slot(expected,1,2,9);slot(expected,3,8,16);
 await press('Charakter 1, Platz 4: Ein Stück -50 aufnehmen');await press('Charakter 2: Rucksackplatz 3 übergeben');
 await press('Charakter 1, Platz 4: Ein Stück -50 aufnehmen');await press('Charakter 2: Rucksackplatz 3 übergeben');await locks();
 await press('Charakter 5: Rucksackplatz 7 übernehmen');count(expected,0,-50,1);count(expected,1,-50,10);slot(expected,4,7,-50);count(expected,4,-50,1);
 await press('Charakter 1, Platz 5: Ein Stück -57 aufnehmen');await press('Charakter 4: Rucksackplatz 8 übergeben');
 count(expected,0,-57,2);words(expected).setInt16(12,466,false);
 console.log('Journey: reverse full hand stack and weapon reservation');
 await press('Charakter 2, Platz 3: Objekt 9 aufnehmen');await press('Charakter 3: Hand-/Ausrüstungspanel öffnen');
 await press('Charakter 3: Handplatz 9 tauschen');await locks();await press('Charakter 5: Rucksackplatz 6 übernehmen');
 slot(expected,1,2,0);slot(expected,2,9,9);count(expected,2,-49,0);slot(expected,4,6,-49);count(expected,4,-49,20);
 await press('Charakter 1, Platz 2: Objekt -114 aufnehmen');await press('Charakter 4: Hand-/Ausrüstungspanel öffnen');
 assert.equal(await evaluate(button('Charakter 4: Handplatz 10 übernehmen')+'.disabled'),true,'PARAM required');
 await inputFile('input[accept=".io"]',join(originalRoot,'PARAM.IO'));await waitFor("document.body.innerText.includes('Waffenprofile geladen.')",'PARAM metadata');
 await press('Charakter 4: Handplatz 10 übernehmen');slot(expected,0,1,0);slot(expected,3,10,-114);slot(expected,3,9,-125);
 await saveCheck('01-weapon-and-inventory');
 await press('Charakter 4: Hand-/Ausrüstungspanel öffnen');await press('Charakter 4, Platz 11: Objekt -114 aufnehmen');await locks();await press('Charakter 1: Rucksackplatz 1 übernehmen');
 slot(expected,3,9,0);slot(expected,3,10,0);slot(expected,0,1,-114);
 console.log('Journey: equipment swap and armour');
 await press('Charakter 1, Platz 3: Objekt -89 aufnehmen');await press('Charakter 2: Hand-/Ausrüstungspanel öffnen');await press('Charakter 2: Ausrüstungsplatz 12 tauschen');
 await press('Charakter 5: Hand-/Ausrüstungspanel öffnen');await press('Charakter 5: Ausrüstungsplatz 12 übernehmen');
 slot(expected,0,2,0);slot(expected,1,12,-88);slot(expected,4,12,-86);expected[1337]=4;expected[1340]=3;
 await saveCheck('02-equipment');
 console.log('Journey: formation and party gold');
 await press('Formation Spalte 0 Reihe 0: Charakter 1');await locks();assert.equal(await evaluate(button('Charakter 1, Platz 2: Objekt -114 aufnehmen')+'.disabled'),true);
 await press('Formation Spalte 0 Reihe 4: leer');await press('Formation Spalte 1 Reihe 1: Charakter 2');await press('Formation Spalte 4 Reihe 4: Charakter 5');await locks();await press('Formation Spalte 1 Reihe 1: leer');
 expected[7111]=0;expected[7115]=1;expected[7117]=5;expected[7135]=2;
 await press('Charakter 1: Gold übertragen');await press('Goldauswahl +1');await press('Goldauswahl +1');await locks();await press('Gold an Cursor übernehmen');await locks();await press('Charakter 2: Gold übernehmen');
 gold(expected,0,4,998);gold(expected,1,1,2);
 await press('Charakter 2: Gold übertragen');await press('Alles auswählen');await press('Gold an Cursor übernehmen');await press('Charakter 2: Gold übernehmen');
 await saveCheck('03-formation-and-gold');
 console.log('Journey: tavern listening and delayed meal payment');
 await press('Links drehen');await press('Links drehen');await press('Vorwärts');await ready('Lauschen');
 await press('Lauschen');await locks();await waitFor("document.body.innerText.includes('Unser neues Haus ist sehr angenehm.')",'Rumour102');await press('Nachricht schließen');
 await press('Essen');await locks();assert.ok((await text()).includes('Gold: 4998'),'Gold not debited before meal message');await press('Nachricht schließen');
 for(const [c,t,e] of [[0,4,882],[1,0,886],[2,0,884],[3,0,884],[4,0,884]])gold(expected,c,t,e);
 for(let c=0;c<5;c++)expected[1326+c]=[60,100,100,100,100][c];words(expected).setUint16(44,16,false);words(expected).setUint16(48,0,false);
 await press('Verlassen');const tavernExport=await saveCheck('04-tavern-listen-and-meal');
 console.log('Journey: explicit camera-only seam to original merchant event');
 // This is a declared test seam, NOT a proved original zone transition. Every
 // previous inventory/party/food/time byte is carried forward from the export.
 const merchantInput=new Uint8Array(readFileSync(tavernExport));for(const [at,value] of [[2,29],[4,12],[6,2],[8,1]])words(merchantInput).setUint16(at,value,false);
 writeFileSync(join(fixture,'MERCHANT-INPUT.SAV'),merchantInput);expected=merchantInput.slice();await loadSave(join(fixture,'MERCHANT-INPUT.SAV'));
 await press('Vorwärts');await waitFor("!!document.querySelector('section[aria-label=\"Originalhändler\"]')",'Merchant selector6');
 await pressPrefix('Objekt -61 · 1 Stück');await press('Charakter 1: Ware übernehmen');slot(expected,0,0,-61);gold(expected,0,3,82);
 await pressPrefix('Objekt -50 · 5 Stück');await press('Charakter 2: Ware übernehmen');await waitFor("document.body.innerText.includes('Stapel voll.')",'Full stack rejection');
 await press('Charakter 3: Ware übernehmen');slot(expected,2,0,-50);count(expected,2,-50,5);gold(expected,2,0,584);
 await pressPrefix('Objekt -50 · 5 Stück');await press('Charakter 3: Ware übernehmen');count(expected,2,-50,10);gold(expected,2,0,284);
 await press('Verlassen');words(expected).setUint16(6,4,false);await saveCheck('05-merchant');
 console.log('Journey: original ground9 drop/pickup and gold10');
 await press('Charakter 3: Hand-/Ausrüstungspanel öffnen');await press('Charakter 3, Platz 10: Objekt 9 aufnehmen');await locks();await press('Gehaltenes Originalobjekt vor der Gruppe ablegen');
 slot(expected,2,9,0);expected[345]=28;expected[545]=12;expected[745]=1;expected[8048]=4;
 await waitFor("!!document.querySelector('[data-testid=\"original-ground-pick-9\"]')",'Original ground9 asset and bounds');
 assert.equal(await evaluate("document.querySelector('[data-testid=\"original-ground-pick-9\"]').getAttribute('data-game-bounds')"),'116,104,141,123');
 assert.equal(await evaluate("(()=>{const e=document.querySelector('[aria-label=\"Originalobjekt 9 aufheben\"]');if(!e)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true})()"),true);await locks();
 await press('Charakter 3: Handplatz 9 übernehmen');slot(expected,2,9,9);expected[345]=0;expected[545]=0;expected[745]=0;
 await press('Rechts drehen');words(expected).setUint16(6,1,false);
 await waitFor("!!document.querySelector('[data-testid=\"original-ground-pick-10\"]')",'Original gold10 asset and bounds');
 assert.equal(await evaluate("document.querySelector('[data-testid=\"original-ground-pick-10\"]').getAttribute('data-game-bounds')"),'122,101,135,119');
 assert.equal(await evaluate("(()=>{const e=document.querySelector('[aria-label=\"Originalobjekt 10 aufheben\"]');if(!e)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true})()"),true);await locks();
 // Gold10 bypasses the open hand panel, as FRISE does.
 await press('Charakter 3: Originalobjekt übernehmen');expected[346]=0;expected[546]=0;expected[746]=0;gold(expected,2,0,434);words(expected).setInt16(14,0,false);words(expected).setInt16(16,0,false);
 await saveCheck('06-ground-and-final');await saveCheck('07-reloaded-final',false);
 assert.equal(shaBytes(readFileSync(join(originalRoot,'S.SAV'))),shaBytes(source),'Original S.SAV unchanged');
 for(const [name,hash] of Object.entries(sourceHashes))assert.equal(shaBytes(readFileSync(join(originalRoot,name))),hash,name+' unchanged');
 const result={ok:true,build:wantedBuild,origin,syntheticParty:true,originalCameraSeam:true,originalZoneTransition:false,assetImport:true,flows:['backpack','stacks','code16','hand-swap','weapon-reservation','equipment12','formation','party-gold','tavern-listen','tavern-meal','merchant','ground9','gold10'],checkpoints,originalSourcesUnchanged:true};
 writeFileSync(join(fixture,'journey-check.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));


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

