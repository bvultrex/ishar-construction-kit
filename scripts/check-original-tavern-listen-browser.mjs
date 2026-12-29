import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawn} from 'node:child_process';

const fixture=resolve(process.argv[2]??'../analysis-output/tavern-listen-browser-2026-11-15');
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const origin=process.env.PLAYTEST_ORIGIN??'http://127.0.0.1:4187';
assert.ok(existsSync(chrome),`Chrome fehlt: ${chrome}`);
for(const name of ['tavern-listen-project.ishar-ck-project.json','INPUT.SAV','EXPECTED.SAV'])assert.ok(existsSync(join(fixture,name)),`${name} fehlt`);
const work=mkdtempSync(join(tmpdir(),'ishar-tavern-listen-')),downloads=join(work,'downloads');
const port=9327;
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
async function evaluate(expression){return (await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value;}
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
 const projectJson=readFileSync(join(fixture,'tavern-listen-project.ishar-ck-project.json'),'utf8');
 await evaluate(`localStorage.setItem('ishar-ck-project-v1',${JSON.stringify(projectJson)})`);
 await cdp('Page.reload');await waitFor("document.body.innerText.includes('Ishar 2 Tavern Listen Browser Acceptance')",'Projektpersistenz');
 await navigate('/playtest');
 await waitFor("!!document.querySelector('button[aria-label=\"Links drehen\"]')",'Playtest bereit');
 await delay(500); // allow React hydration to attach the file-input handlers
 await inputFile('input[accept=".sav"]',join(fixture,'INPUT.SAV'));
 await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'SAV-Import');
 assert.equal(await clickText('Links drehen'),true);await delay(50);assert.equal(await clickText('Links drehen'),true);await delay(50);assert.equal(await clickText('Vorwärts'),true);
 await waitFor("document.body.innerText.includes('Preis für ein Essen: 580 Gold')",'Taverneneintritt t2');
 assert.equal(await clickText('Lauschen'),true);
 await waitFor("document.body.innerText.includes('Unser neues Haus ist sehr angenehm.')",'TEXTIND102');
 let body=await text();assert.match(body,/Gefängnis nebenan/);assert.match(body,/manchmal um 3 Uhr morgens/);
 assert.equal(await evaluate("document.querySelector('button')&&[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled"),true);
 assert.equal(await clickText('Nachricht schließen'),true);await waitFor("document.body.innerText.includes('Lauschen beendet · keine persistenten Werte verändert.')",'Dialogschluss');
 assert.equal(await clickText('Verlassen'),true);await waitFor("![...document.querySelectorAll('section')].some(e=>e.getAttribute('aria-label')?.startsWith('Originaltaverne'))",'Tavernenaustritt');
 events.length=0;assert.equal(await clickText('Geänderten Spielstand exportieren'),true);
 let downloaded;
 for(let i=0;i<100;i++){const event=events.find(e=>e.method==='Page.downloadWillBegin');if(event){downloaded=join(downloads,event.params.suggestedFilename);if(existsSync(downloaded))break;}await delay(100);}
 assert.ok(downloaded&&existsSync(downloaded),'Browserexport fehlt');
 const sha=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
 assert.equal(sha(downloaded),sha(join(fixture,'EXPECTED.SAV')),'Browserexport weicht vom unveränderten erwarteten SAV ab');
 await inputFile('input[accept=".sav"]',downloaded);await waitFor("document.body.innerText.includes('Originalspielstand geladen')",'Export-Reload');
 assert.equal(await evaluate("[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Geänderten Spielstand exportieren')).disabled"),false);
 console.log(JSON.stringify({ok:true,message:102,saveInvariant:true,exportSha256:sha(downloaded),reload:true},null,2));
}finally{
 try{socket?.close();}catch{}
 child.kill();
  await Promise.race([new Promise(resolve=>child.once('exit',resolve)),delay(2000)]);
  if(!process.env.KEEP_BROWSER_FIXTURE)try{rmSync(work,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{}
}
