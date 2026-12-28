// Vistazo AI · motor local. Abre la app en una ventana propia y le da acceso a esta PC (archivos y programas) y a Claude (con el Claude Code de cada persona).
// Solo escucha en 127.0.0.1 y cada pedido lleva una clave que cambia en cada arranque.
import http from 'node:http';import fs from 'node:fs';import fsp from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import crypto from 'node:crypto';
import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';import process from 'node:process';import {Buffer} from 'node:buffer';
const AQUI=path.dirname(fileURLToPath(import.meta.url)),RAIZ=path.dirname(AQUI),WIN=process.platform==='win32',APP='vistazo-ai';
const BASE=path.join(RAIZ,'Videos'),FICHAS=path.join(RAIZ,'Análisis'),TOKEN=crypto.randomBytes(24).toString('hex');
const leer=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}catch{return {}}};
const VER=leer(path.join(AQUI,'version.json')),MARCA=path.join(AQUI,'.reinicio');
const PUERTO=+(process.env.VISTAZO_PUERTO||47615);let puerto=PUERTO;
const EXE=/\.(exe|com|bat|cmd|ps1|psm1|vbs|vbe|js|jse|mjs|wsf|wsh|msi|msp|scr|pif|cpl|hta|jar|reg|lnk|url|dll|application|appref-ms|gadget|inf|sct|chm|msc|scf)$/i;
const log=(...a)=>{try{fs.appendFileSync(path.join(AQUI,'motor.log'),new Date().toISOString()+' '+a.join(' ')+'\n')}catch{}};
try{if(fs.statSync(path.join(AQUI,'motor.log')).size>2e6)fs.rmSync(path.join(AQUI,'motor.log'))}catch{}
const casa=p=>{p=String(p??'');if(p==='~'||/^~[\\/]/.test(p))p=os.homedir()+p.slice(1);return path.isAbsolute(p)?p:path.join(os.homedir(),p)};
const cuerpo=req=>new Promise((ok,mal)=>{const b=[];req.on('data',c=>b.push(c));req.on('end',()=>ok(Buffer.concat(b)));req.on('error',mal)});
const json=(res,o,c=200)=>{res.writeHead(c,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(o))};
const info=s=>({size:s.size,mode:s.mode,mtimeMs:s.mtimeMs,ctimeMs:s.ctimeMs,birthtimeMs:s.birthtimeMs,isFile:s.isFile(),isDirectory:s.isDirectory(),isSymbolicLink:s.isSymbolicLink()});
const FS={
  readdir:async a=>(await fsp.readdir(casa(a.p),{withFileTypes:true})).map(e=>({name:e.name,isFile:e.isFile(),isDirectory:e.isDirectory(),isSymbolicLink:e.isSymbolicLink()})),
  stat:async a=>info(await fsp.stat(casa(a.p))),lstat:async a=>info(await fsp.lstat(casa(a.p))),
  exists:async a=>fsp.access(casa(a.p)).then(()=>true,()=>false),mkdir:async a=>{await fsp.mkdir(casa(a.p),{recursive:!!a.o?.recursive})},
  rm:async a=>{await fsp.rm(casa(a.p),{recursive:!!a.o?.recursive,force:!!a.o?.force})},rmdir:async a=>{await fsp.rmdir(casa(a.p))},
  rename:async a=>{await fsp.rename(casa(a.p),casa(a.q))},copyFile:async a=>{await fsp.copyFile(casa(a.p),casa(a.q))},realpath:async a=>fsp.realpath(casa(a.p))};
const vivos=new Map();
function matar(p){if(!p)return;try{if(WIN)spawn('taskkill.exe',['/PID',String(p.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});else p.kill('SIGKILL')}catch{}}
/* corre un programa y manda lo que escribe, línea por línea de JSON */
function correr(res,{id,cmd,args,cwd}){res.writeHead(200,{'content-type':'application/x-ndjson; charset=utf-8','cache-control':'no-store'});let p;const di=o=>{if(!res.writableEnded)res.write(JSON.stringify(o)+'\n')};let fin=false;const cerrar=o=>{if(fin)return;fin=true;vivos.delete(id);di(o);res.end()};
  try{p=spawn(String(cmd),(args||[]).map(String),{cwd:cwd?casa(cwd):undefined,windowsHide:true,stdio:['ignore','pipe','pipe']})}catch(e){cerrar({x:e.message});return}
  vivos.set(id,p);const so=new TextDecoder(),se=new TextDecoder();p.stdout.on('data',b=>di({o:so.decode(b,{stream:true})}));p.stderr.on('data',b=>di({e:se.decode(b,{stream:true})}));p.on('error',e=>cerrar({x:e.message}));p.on('close',(c,s)=>cerrar({c,s}));res.on('close',()=>{if(!fin){fin=true;vivos.delete(id);matar(p)}})}
const ps=(script,env)=>new Promise(ok=>{const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-Command',script],{env:{...process.env,...env},windowsHide:true,stdio:['ignore','ignore','pipe']});let e='';p.stderr.on('data',b=>e+=b);p.on('error',x=>ok(x.message));p.on('close',c=>ok(c===0?'':e||'código '+c))});
const SHELL={
  openPath:async a=>{const p=casa(a.p);const s=await fsp.stat(p);if(!s.isDirectory()&&EXE.test(p))throw new Error('EPERM: no se abren programas');const e=await ps('Invoke-Item -LiteralPath $env:VZ_P',{VZ_P:p});if(e)throw new Error(e)},
  showItemInFolder:async a=>{const p=casa(a.p);await fsp.access(p);const e=await ps("Start-Process explorer.exe -ArgumentList ('/select,\"'+$env:VZ_P+'\"')",{VZ_P:p});if(e)throw new Error(e)},
  trashItem:async a=>{const p=casa(a.p),d=(await fsp.stat(p)).isDirectory();const e=await ps(`Add-Type -AssemblyName Microsoft.VisualBasic;[Microsoft.VisualBasic.FileIO.FileSystem]::Delete${d?'Directory':'File'}($env:VZ_P,'OnlyErrorDialogs','SendToRecycleBin')`,{VZ_P:p});if(e)throw new Error(e)},
  abrirUrl:async a=>{const u=new URL(String(a.u));if(!/^https?:$/.test(u.protocol))throw new Error('EINVAL');spawn('rundll32.exe',['url.dll,FileProtocolHandler',u.href],{windowsHide:true,stdio:'ignore'})}};
/* ---------- Claude, con el Claude Code de esta PC ---------- */
async function buscarClaude(){if(process.env.VISTAZO_CLAUDE)return process.env.VISTAZO_CLAUDE;const h=os.homedir(),c=[path.join(h,'.local','bin','claude.exe')];
  if(WIN)await new Promise(ok=>{let o='';const p=spawn('where.exe',['claude'],{windowsHide:true,stdio:['ignore','pipe','ignore']});p.stdout.on('data',b=>o+=b);p.on('error',ok);p.on('close',()=>{c.push(...o.split(/\r?\n/).map(x=>x.trim()).filter(x=>/\.(exe|cmd|bat)$/i.test(x)));ok()})});
  c.push(path.join(h,'AppData','Roaming','npm','claude.cmd'));for(const x of c.sort((a,b)=>(/\.exe$/i.test(b)?1:0)-(/\.exe$/i.test(a)?1:0)))if(fs.existsSync(x))return x;return null}
function fallaClaude(t){t=String(t||'');if(/not logged in|\/login|invalid api key|authentication|oauth|401/i.test(t))return {code:'session_expired',message:'Claude Code no tiene la sesión iniciada. Abrí ⚙ y tocá «Iniciar sesión en Claude Code».'};
  if(/usage limit|limit reached|rate.?limit|hit your .*limit|429|overloaded/i.test(t))return {code:'rate_limited',reason:/overloaded/i.test(t)?'':'usage_limit',message:'Llegaste a un límite de uso de Claude. Probá más tarde.'};return {code:'failed',message:t.slice(0,400)||'Claude no respondió.'}}
async function preguntar(req,res){const {id,texto,imagenes=[]}=JSON.parse((await cuerpo(req)).toString('utf8'));const exe=await buscarClaude();if(!exe)return json(res,{x:{code:'session_expired',message:'Falta Claude Code en esta PC. Abrí ⚙ y tocá «Instalar todo».'}});
  res.writeHead(200,{'content-type':'application/x-ndjson; charset=utf-8','cache-control':'no-store'});const di=o=>{if(!res.writableEnded)res.write(JSON.stringify(o)+'\n')};
  const nido=path.join(os.tmpdir(),'vistazo-claude');await fsp.mkdir(nido,{recursive:true}); // carpeta vacía: no lee instrucciones de otros proyectos
  const args=['-p','--input-format','stream-json','--output-format','stream-json','--include-partial-messages','--verbose','--safe-mode','--strict-mcp-config','--no-session-persistence','--tools','','--system-prompt','Sos el motor de analisis de Vistazo AI. Respondes exactamente lo que se te pide, sin preambulos ni preguntas.'];
  const [c,a]=/\.(cmd|bat)$/i.test(exe)?['cmd.exe',['/d','/c',exe,...args]]:[exe,args];let p;try{p=spawn(c,a,{cwd:nido,windowsHide:true,stdio:['pipe','pipe','pipe']})}catch(e){di({x:fallaClaude(e.message)});return res.end()}
  vivos.set(id,p);let buf='',err='',todo='',fin=false;const dec=new TextDecoder(),cerrar=o=>{if(fin)return;fin=true;clearTimeout(reloj);vivos.delete(id);if(o.x)log('claude',o.x.code,o.x.message);di(o);res.end()};
  const reloj=setTimeout(()=>{matar(p);cerrar({x:{code:'failed',message:'Claude tardó más de 15 minutos.'}})},9e5);
  p.stdout.on('data',b=>{buf+=dec.decode(b,{stream:true});const ls=buf.split('\n');buf=ls.pop();for(const l of ls){let j;try{j=JSON.parse(l)}catch{continue}
    const d=j.type==='stream_event'&&j.event?.type==='content_block_delta'&&j.event.delta?.type==='text_delta'?j.event.delta.text:'';if(d){todo+=d;di({t:d})}
    if(j.type==='result')cerrar(j.is_error||j.subtype!=='success'?{x:fallaClaude(j.result||j.errors?.join(' ')||j.subtype)}:{f:j.result||todo})}});
  p.stderr.on('data',b=>err=(err+b).slice(-4000));p.on('error',e=>cerrar({x:fallaClaude(e.message)}));p.on('close',()=>cerrar(todo&&!err?{f:todo}:{x:fallaClaude(err)}));res.on('close',()=>{if(!fin){fin=true;clearTimeout(reloj);vivos.delete(id);matar(p)}});
  p.stdin.on('error',()=>{});p.stdin.end(JSON.stringify({type:'user',message:{role:'user',content:[...imagenes.map(d=>({type:'image',source:{type:'base64',media_type:d.m,data:d.d}})),{type:'text',text:texto}]}})+'\n')}
/* ---------- actualizaciones desde el repositorio ---------- */
const REPO=/^[\w.-]+\/[\w.-]+$/.test(VER.repo||'')?VER.repo:null,mayor=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false};
async function nueva(){if(!REPO)return {hay:false};const r=await fetch(`https://raw.githubusercontent.com/${REPO}/${VER.rama||'main'}/programa/version.json`,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error('GitHub respondió '+r.status);const v=JSON.parse((await r.text()).replace(/^\uFEFF/,''));return {hay:mayor(v.version,VER.version),version:String(v.version||'').slice(0,20),notas:String(v.notas||'').slice(0,600)}}
async function copiar(de,a){await fsp.mkdir(a,{recursive:true});for(const e of await fsp.readdir(de,{withFileTypes:true})){const x=path.join(de,e.name),y=path.join(a,e.name);if(e.isDirectory())await copiar(x,y);else if(e.isFile()){const n=await fsp.readFile(x),v=await fsp.readFile(y).catch(()=>null);if(!v||!n.equals(v))await fsp.writeFile(y,n)}}}
async function actualizar(){const n=await nueva();if(!n.hay)throw new Error('Ya tenés la última versión.');const tmp=await fsp.mkdtemp(path.join(RAIZ,'.actualizacion-'));
  try{const r=await fetch(`https://codeload.github.com/${REPO}/zip/refs/heads/${VER.rama||'main'}`,{signal:AbortSignal.timeout(180000)});if(!r.ok)throw new Error('GitHub respondió '+r.status);const z=path.join(tmp,'v.zip');await fsp.writeFile(z,Buffer.from(await r.arrayBuffer()));
    await new Promise((ok,mal)=>{const p=spawn(WIN?'tar.exe':'bsdtar',['-xf','v.zip'],{cwd:tmp,windowsHide:true,stdio:'ignore'});p.on('error',mal);p.on('close',c=>c===0?ok():mal(new Error('No pude descomprimir la actualización.')))});
    const d=(await fsp.readdir(tmp,{withFileTypes:true})).find(e=>e.isDirectory());const de=d&&path.join(tmp,d.name);const v=de?leer(path.join(de,'programa','version.json')):{};
    for(const f of ['app/index.html','programa/servidor.mjs','programa/puente.js'])if(!de||!fs.existsSync(path.join(de,f)))throw new Error('La actualización está incompleta. No cambié nada.');if(!mayor(v.version,VER.version))throw new Error('La actualización no es más nueva. No cambié nada.');
    await copiar(path.join(de,'app'),path.join(RAIZ,'app'));await copiar(path.join(de,'programa'),AQUI);if(!v.repo)await fsp.writeFile(path.join(AQUI,'version.json'),JSON.stringify({...v,repo:VER.repo},null,2));
    const he=path.join(de,'plantilla','analisis','herramientas');if(fs.existsSync(he))await copiar(he,path.join(FICHAS,'herramientas'));
    const nsk=path.join(de,'skill','watch','SKILL.md');if(fs.existsSync(nsk))for(const n of ['watch','vistazo']){const sk=path.join(os.homedir(),'.claude','skills',n,'SKILL.md');if(fs.existsSync(sk)&&/vistazo-instalable/.test(fs.readFileSync(sk,'utf8')))await fsp.writeFile(sk,fs.readFileSync(nsk,'utf8').replaceAll('{{RAIZ}}',RAIZ).replace('name: watch','name: '+n))}
    await fsp.writeFile(MARCA,'1');return {version:v.version}}
  finally{await fsp.rm(tmp,{recursive:true,force:true}).catch(()=>{})}}
/* ---------- servidor ---------- */
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
let abiertas=0,ultima=Date.now();
const srv=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x'),h=req.headers;
  if(h.host!==`127.0.0.1:${puerto}`){res.writeHead(403);return res.end()}
  if(u.pathname==='/api/ping')return json(res,{app:APP});
  if(h['sec-fetch-site']&&!['same-origin','none'].includes(h['sec-fetch-site'])){res.writeHead(403);return res.end()}
  try{
    if(req.method==='GET'&&u.pathname==='/'){let t=await fsp.readFile(path.join(RAIZ,'app','index.html'),'utf8');const d={token:TOKEN,base:BASE,fichas:FICHAS,version:VER.version||'0',repo:REPO};
      t=t.replace(/<head[^>]*>/i,m=>m+`<link rel="icon" href="/icono.png"><script>window.__VZ=${JSON.stringify(d).replace(/</g,'\\u003c')}</script><script src="/puente.js"></script>`);res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':CSP,'x-content-type-options':'nosniff','referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin'});return res.end(t)}
    if(req.method==='GET'&&(u.pathname==='/puente.js'||u.pathname==='/icono.png')){const j=u.pathname==='/puente.js';res.writeHead(200,{'content-type':j?'text/javascript; charset=utf-8':'image/png','cache-control':'no-store','cross-origin-resource-policy':'same-origin'});return res.end(await fsp.readFile(path.join(AQUI,j?'puente.js':'vistazo.png')))}
    if((h['x-vistazo']||u.searchParams.get('t'))!==TOKEN){res.writeHead(403);return res.end()}
    if(u.pathname==='/api/vivo'){res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store'});res.write(': ok\n\n');abiertas++;const i=setInterval(()=>res.write(': .\n\n'),20000);res.on('close',()=>{clearInterval(i);abiertas--;ultima=Date.now()});return}
    if(req.method!=='POST'){res.writeHead(404);return res.end()}
    const q=u.pathname.slice(5),arch=()=>casa(decodeURIComponent(h['x-ruta']||''));
    if(q==='fs/leer'){const b=await fsp.readFile(arch());res.writeHead(200,{'content-type':'application/octet-stream','cache-control':'no-store'});return res.end(b)}
    if(q==='fs/escribir'||q==='fs/agregar'){const b=await cuerpo(req);await (q==='fs/agregar'?fsp.appendFile:fsp.writeFile)(arch(),b);return json(res,{r:null})}
    if(q==='claude')return await preguntar(req,res);
    const a=JSON.parse((await cuerpo(req)).toString('utf8')||'{}');
    if(q==='correr')return correr(res,a);if(q==='matar'){matar(vivos.get(a.id));return json(res,{r:null})}
    if(q==='so')return json(res,{r:{platform:process.platform,arch:process.arch,release:os.release(),hostname:os.hostname(),homedir:os.homedir(),tmpdir:os.tmpdir(),username:os.userInfo().username,cpus:os.cpus().length,totalmem:os.totalmem(),uptime:os.uptime()}});
    if(q==='nueva')return json(res,{r:await nueva()});if(q==='actualizar'){const r=await actualizar();json(res,{r});setTimeout(()=>process.exit(75),400);return}
    const [g,f]=q.split('/'),T=g==='fs'?FS:g==='shell'?SHELL:null;if(!T||!Object.hasOwn(T,f)){res.writeHead(404);return res.end()}return json(res,{r:(await T[f](a))??null})
  }catch(e){const c=e.code&&!String(e.message).startsWith(e.code)?e.code+': ':'';if(!res.headersSent)json(res,{x:c+(e.message||e)},500);else res.end()}});
srv.requestTimeout=0;srv.headersTimeout=60000;srv.timeout=0;
function ventana(){const u=`http://127.0.0.1:${puerto}/`;if(process.env.VISTAZO_SIN_VENTANA)return;const E=process.env,c=[];for(const b of [E['ProgramFiles(x86)'],E.ProgramFiles,E.LOCALAPPDATA].filter(Boolean))for(const n of ['Microsoft\\Edge\\Application\\msedge.exe','Google\\Chrome\\Application\\chrome.exe','BraveSoftware\\Brave-Browser\\Application\\brave.exe'])c.push(path.join(b,n));
  const x=c.find(f=>fs.existsSync(f));if(!x){SHELL.abrirUrl({u}).catch(e=>log(e.message));return}
  spawn(x,['--app='+u,'--user-data-dir='+path.join(RAIZ,'Programa-ventana'),'--window-size=1320,860','--no-first-run','--no-default-browser-check','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required'],{detached:true,stdio:'ignore'}).unref()}
async function esVistazo(){try{const r=await fetch(`http://127.0.0.1:${puerto}/api/ping`,{signal:AbortSignal.timeout(2500)});return (await r.json()).app===APP}catch{return false}}
srv.on('error',async e=>{if(e.code!=='EADDRINUSE'){log(e.message);process.exit(1)}if(await esVistazo()){ventana();setTimeout(()=>process.exit(0),1500);return}if(++puerto>PUERTO+5)process.exit(1);srv.listen(puerto,'127.0.0.1')});
srv.on('listening',()=>{let re=false;try{fs.rmSync(MARCA);re=true}catch{}log('abierto',puerto,VER.version||'');for(const d of [BASE,FICHAS])fs.mkdirSync(d,{recursive:true});if(!re)ventana();
  setInterval(()=>{if(!abiertas&&Date.now()-ultima>60000){for(const p of vivos.values())matar(p);log('cerrado');process.exit(0)}},5000)});
srv.listen(puerto,'127.0.0.1');
