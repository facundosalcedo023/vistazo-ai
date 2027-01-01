// Vistazo AI · motor local. Abre la app en una ventana propia y le da acceso a esta PC (archivos y programas) y a Claude (con el Claude Code de cada persona).
// Solo escucha en 127.0.0.1 y cada pedido lleva una clave que cambia en cada arranque.
import http from 'node:http';import fs from 'node:fs';import fsp from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import crypto from 'node:crypto';
import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';import process from 'node:process';import {Buffer} from 'node:buffer';
import {crear,REGISTRO} from './copia.mjs';
const AQUI=path.dirname(fileURLToPath(import.meta.url)),RAIZ=path.dirname(AQUI),WIN=process.platform==='win32',MAC=process.platform==='darwin',APP='vistazo-ai';
const BASE=path.join(RAIZ,'Videos'),FICHAS=path.join(RAIZ,'Análisis'),TOKEN=crypto.randomBytes(24).toString('hex');
const leer=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}catch{return {}}};
const AJUSTES=path.join(BASE,'config','ajustes.json');
const VER=leer(path.join(AQUI,'version.json')),MARCA=path.join(AQUI,'.reinicio');
const PUERTO=+(process.env.VISTAZO_PUERTO||47615);let puerto=PUERTO;
const EXE=/\.(exe|com|bat|cmd|ps1|psm1|vbs|vbe|js|jse|mjs|wsf|wsh|msi|msp|scr|pif|cpl|hta|jar|reg|lnk|url|dll|application|appref-ms|gadget|inf|sct|chm|msc|scf|sh|bash|zsh|command|tool|app|desktop|appimage|run|py|pkg|dmg|workflow|scpt)$/i;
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
function matar(p){if(!p)return;try{if(WIN)spawn('taskkill.exe',['/PID',String(p.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});else try{process.kill(-p.pid,'SIGKILL')}catch{p.kill('SIGKILL')}}catch{}}
/* en Mac y Linux la app pide lo mismo que en Windows y aquí se traduce a los programas de ese sistema */
const existe=f=>{try{fs.accessSync(f);return true}catch{return false}};
function traducir(cmd,args){if(WIN)return [cmd,args];const U=path.join(AQUI,'unix'),n=String(cmd).split(/[\\/]/).pop().toLowerCase(),va=k=>args[args.indexOf(k)+1];
  if(n==='curl.exe')return ['curl',args];
  if(n==='tar.exe'){const b=path.join(BASE,'tools','comun','bin','bsdtar');return [existe(b)?b:MAC?'/usr/bin/tar':'bsdtar',args]}
  if(n==='where.exe')return ['/bin/sh',['-c','command -v -- "$1"','sh',String(args[0]||'')]];
  if(n==='cmd.exe'&&args.includes('copy')){const [a,b]=String(args[5]).split('+');return ['/bin/sh',['-c','cat -- "$1" >> "$2"','sh',b,a]]}
  if(n==='powershell.exe'){const f=args.includes('-File')?String(va('-File')).split(/[\\/]/).pop():'';
    if(f==='install.ps1')return ['/bin/bash',[path.join(U,'herramientas.sh'),va('-T'),va('-What')]];
    if(f==='rea-run.ps1')return ['/bin/bash',[path.join(U,'rea.sh'),va('-T'),va('-Video'),va('-Out'),args.includes('-Rapido')?'1':'']];
    if(f==='claude-code-abrir.ps1')return ['/bin/bash',[path.join(U,'abrir-sesion.sh'),args.includes('consola')?'consola':'claude']];
    if(f==='codex-abrir.ps1'||f==='agy-abrir.ps1')return ['/bin/bash',[path.join(U,'abrir-sesion.sh'),args.includes('clave')?'codex-clave':f.split('-')[0]]];
    if(/shell:Downloads/.test(args.join(' ')))return ['/bin/sh',['-c','d="$(xdg-user-dir DOWNLOAD 2>/dev/null)"; [ -n "$d" ] && [ "$d" != "$HOME" ] || d=""; for x in "$d" "$HOME/Downloads" "$HOME/Descargas"; do [ -n "$x" ] && [ -d "$x" ] && { d="$x"; break; }; done; printf "%s\\n" "$d"']];
    throw new Error('ENOTSUP: eso solo existe en Windows')}
  return [cmd,args]}
/* corre un programa y manda lo que escribe, línea por línea de JSON */
function correr(res,{id,cmd,args,cwd,entrada}){res.writeHead(200,{'content-type':'application/x-ndjson; charset=utf-8','cache-control':'no-store'});let p;const di=o=>{if(!res.writableEnded)res.write(JSON.stringify(o)+'\n')};let fin=false;const cerrar=o=>{if(fin)return;fin=true;vivos.delete(id);di(o);res.end()};
  try{const [c,a]=traducir(String(cmd),(args||[]).map(String));p=spawn(c,a,{cwd:cwd?casa(cwd):undefined,windowsHide:true,detached:!WIN,stdio:[entrada!=null?'pipe':'ignore','pipe','pipe']});if(entrada!=null){p.stdin.on('error',()=>{});p.stdin.end(String(entrada))}}catch(e){cerrar({x:e.message});return}
  vivos.set(id,p);const so=new TextDecoder(),se=new TextDecoder();p.stdout.on('data',b=>di({o:so.decode(b,{stream:true})}));p.stderr.on('data',b=>di({e:se.decode(b,{stream:true})}));p.on('error',e=>cerrar({x:e.message}));p.on('close',(c,s)=>cerrar({c,s}));res.on('close',()=>{if(!fin){fin=true;vivos.delete(id);matar(p)}})}
const ps=(script,env)=>new Promise(ok=>{const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-Command',script],{env:{...process.env,...env},windowsHide:true,stdio:['ignore','ignore','pipe']});let e='';p.stderr.on('data',b=>e+=b);p.on('error',x=>ok(x.message));p.on('close',c=>ok(c===0?'':e||'código '+c))});
const corre=(c,a)=>new Promise(ok=>{const p=spawn(c,a,{stdio:['ignore','ignore','pipe']});let e='';p.stderr.on('data',b=>e+=b);p.on('error',x=>ok(x.message));p.on('close',c=>ok(c===0?'':e||'código '+c))});
/* papelera de Linux (norma de freedesktop): el archivo se puede restaurar desde el administrador de archivos */
async function papelera(p){if(MAC){if(existe('/usr/bin/trash')&&!await corre('/usr/bin/trash',[p]))return;const e=await corre('/usr/bin/osascript',['-e','on run a','-e','tell application "Finder" to delete (POSIX file (item 1 of a) as alias)','-e','end run',p]);if(e)throw new Error(e);return}
  const t=path.join(process.env.XDG_DATA_HOME||path.join(os.homedir(),'.local','share'),'Trash');await fsp.mkdir(path.join(t,'files'),{recursive:true,mode:0o700});await fsp.mkdir(path.join(t,'info'),{recursive:true,mode:0o700});const x=path.parse(p);let n=x.base,i=1,fi;
  for(;;){fi=path.join(t,'info',n+'.trashinfo');if(!existe(path.join(t,'files',n)))try{const d=new Date(),q=v=>String(v).padStart(2,'0');await fsp.writeFile(fi,`[Trash Info]\nPath=${p.split('/').map(encodeURIComponent).join('/')}\nDeletionDate=${d.getFullYear()}-${q(d.getMonth()+1)}-${q(d.getDate())}T${q(d.getHours())}:${q(d.getMinutes())}:${q(d.getSeconds())}\n`,{flag:'wx'});break}catch(e){if(e.code!=='EEXIST')throw e}n=`${x.name} (${++i})${x.ext}`}
  const a=path.join(t,'files',n);try{await fsp.rename(p,a)}catch(e){if(e.code!=='EXDEV'){await fsp.rm(fi,{force:true});throw e}try{await fsp.cp(p,a,{recursive:true})}catch(e2){await fsp.rm(fi,{force:true});await fsp.rm(a,{recursive:true,force:true});throw e2}await fsp.rm(p,{recursive:true,force:true})}}
const abre=async(...a)=>{const e=await corre(MAC?'/usr/bin/open':'xdg-open',a);if(e)throw new Error(e)};
const SHELL={
  openPath:async a=>{const p=casa(a.p);const s=await fsp.stat(p);if(!s.isDirectory()&&EXE.test(p))throw new Error('EPERM: no se abren programas');if(!WIN)return abre(p);const e=await ps('Invoke-Item -LiteralPath $env:VZ_P',{VZ_P:p});if(e)throw new Error(e)},
  showItemInFolder:async a=>{const p=casa(a.p);await fsp.access(p);if(!WIN)return MAC?abre('-R',p):abre(path.dirname(p));const e=await ps("Start-Process explorer.exe -ArgumentList ('/select,\"'+$env:VZ_P+'\"')",{VZ_P:p});if(e)throw new Error(e)},
  trashItem:async a=>{const p=casa(a.p),d=(await fsp.stat(p)).isDirectory();if(!WIN)return papelera(p);const e=await ps(`Add-Type -AssemblyName Microsoft.VisualBasic;[Microsoft.VisualBasic.FileIO.FileSystem]::Delete${d?'Directory':'File'}($env:VZ_P,'OnlyErrorDialogs','SendToRecycleBin')`,{VZ_P:p});if(e)throw new Error(e)},
  abrirUrl:async a=>{const u=new URL(String(a.u));if(!/^https?:$/.test(u.protocol))throw new Error('EINVAL');if(!WIN)return abre(u.href);spawn('rundll32.exe',['url.dll,FileProtocolHandler',u.href],{windowsHide:true,stdio:'ignore'})}};
/* ---------- Claude, con el Claude Code de esta PC ---------- */
async function buscarClaude(){if(process.env.VISTAZO_CLAUDE)return process.env.VISTAZO_CLAUDE;const h=os.homedir();if(!WIN){for(const d of [path.join(h,'.local','bin'),'/opt/homebrew/bin','/usr/local/bin',...String(process.env.PATH||'').split(':').filter(Boolean)])if(existe(path.join(d,'claude')))return path.join(d,'claude');return null}const c=[path.join(h,'.local','bin','claude.exe')];
  if(WIN)await new Promise(ok=>{let o='';const p=spawn('where.exe',['claude'],{windowsHide:true,stdio:['ignore','pipe','ignore']});p.stdout.on('data',b=>o+=b);p.on('error',ok);p.on('close',()=>{c.push(...o.split(/\r?\n/).map(x=>x.trim()).filter(x=>/\.(exe|cmd|bat)$/i.test(x)));ok()})});
  c.push(path.join(h,'AppData','Roaming','npm','claude.cmd'));for(const x of c.sort((a,b)=>(/\.exe$/i.test(b)?1:0)-(/\.exe$/i.test(a)?1:0)))if(fs.existsSync(x))return x;return null}
function fallaClaude(t){t=String(t||'');if(/issue with the selected model|unknown option|model.{0,40}(not (exist|found|available)|unavailable)/i.test(t))return {code:'failed',message:'Claude Code no pudo usar el modelo elegido. Elige otro en Ajustes o actualiza Claude Code. Detalle: '+t.slice(0,200)};if(/not logged in|\/login|invalid api key|authentication|oauth|401/i.test(t))return {code:'session_expired',message:'Se venció la sesión de Claude Code. Entra de nuevo desde Ajustes.'};
  if(/usage limit|limit reached|rate.?limit|hit your .*limit|429|overloaded/i.test(t))return {code:'rate_limited',reason:/overloaded/i.test(t)?'':'usage_limit',message:'Llegaste a un límite de uso de Claude. Prueba más tarde.'};return {code:'failed',message:t.slice(0,400)||'Claude no respondió.'}}
async function preguntar(req,res){const {id,texto,imagenes=[],modelo='',esfuerzo=''}=JSON.parse((await cuerpo(req)).toString('utf8'));const exe=await buscarClaude();if(!exe)return json(res,{x:{code:'session_expired',message:'Falta Claude Code en esta PC. Abre ⚙ y toca «Instalar todo».'}});
  res.writeHead(200,{'content-type':'application/x-ndjson; charset=utf-8','cache-control':'no-store'});const di=o=>{if(!res.writableEnded)res.write(JSON.stringify(o)+'\n')};
  const nido=path.join(os.tmpdir(),'vistazo-claude');await fsp.mkdir(nido,{recursive:true}); // carpeta vacía: no lee instrucciones de otros proyectos
  const args=['-p','--input-format','stream-json','--output-format','stream-json','--include-partial-messages','--verbose','--safe-mode','--strict-mcp-config','--no-session-persistence','--tools','','--system-prompt','Eres el motor de analisis de Vistazo AI. Respondes exactamente lo que se te pide, sin preambulos ni preguntas.',...(/^(sonnet|opus|haiku|claude-[a-z0-9-]{3,50})$/.test(modelo)?['--model',modelo]:[]),...(/^(low|medium|high|xhigh|max)$/.test(esfuerzo)?['--effort',esfuerzo]:[])];
  const [c,a]=/\.(cmd|bat)$/i.test(exe)?['cmd.exe',['/d','/c',exe,...args]]:[exe,args];let se_fue=false;res.on('close',()=>{se_fue=true});
  /* la sesión la comparten todos los programas que usan Claude Code: si otro la renueva justo ahora, el primer intento falla y el segundo anda */
  const lanza=otra=>{let p;try{p=spawn(c,a,{cwd:nido,windowsHide:true,detached:!WIN,stdio:['pipe','pipe','pipe']})}catch(e){di({x:fallaClaude(e.message)});return res.end()}
  vivos.set(id,p);let buf='',err='',todo='',fin=false;const dec=new TextDecoder(),cerrar=o=>{if(fin)return;fin=true;clearTimeout(reloj);vivos.delete(id);if(o.x?.code==='session_expired'&&!otra&&!todo&&!se_fue){log('claude','reintento por la sesión');matar(p);setTimeout(()=>se_fue?0:lanza(true),5000);return}if(o.x)log('claude',o.x.code,o.x.message);di(o);res.end()};
  const reloj=setTimeout(()=>{matar(p);cerrar({x:{code:'failed',message:'Claude tardó más de 15 minutos.'}})},9e5);
  p.stdout.on('data',b=>{buf+=dec.decode(b,{stream:true});const ls=buf.split('\n');buf=ls.pop();for(const l of ls){let j;try{j=JSON.parse(l)}catch{continue}
    const d=j.type==='stream_event'&&j.event?.type==='content_block_delta'&&j.event.delta?.type==='text_delta'?j.event.delta.text:'';if(d){todo+=d;di({t:d})}
    if(j.type==='result')cerrar(j.is_error||j.subtype!=='success'?{x:fallaClaude(j.result||j.errors?.join(' ')||j.subtype)}:{f:j.result||todo})}});
  p.stderr.on('data',b=>err=(err+b).slice(-4000));p.on('error',e=>cerrar({x:fallaClaude(e.message)}));p.on('close',()=>cerrar(todo&&!err?{f:todo}:{x:fallaClaude(err)}));res.on('close',()=>{if(!fin){fin=true;clearTimeout(reloj);vivos.delete(id);matar(p)}});
  p.stdin.on('error',()=>{});p.stdin.end(JSON.stringify({type:'user',message:{role:'user',content:[...imagenes.map(d=>({type:'image',source:{type:'base64',media_type:d.m,data:d.d}})),{type:'text',text:texto}]}})+'\n')};lanza(false)}
/* ---------- actualizaciones desde el repositorio ---------- */
const REPO=/^[\w.-]+\/[\w.-]+$/.test(VER.repo||'')?VER.repo:null,mayor=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false};
const cambios=v=>(Array.isArray(v?.cambios)?v.cambios:[]).slice(0,8).map(x=>String(x).slice(0,220));
const historia=v=>(Array.isArray(v?.historia)?v.historia:[]).slice(0,14).map(x=>({v:String(x?.v||'').slice(0,20),c:cambios({cambios:x?.c})})).filter(x=>x.v&&x.c.length);
async function nueva(){if(!REPO)return {hay:false};const r=await fetch(`https://raw.githubusercontent.com/${REPO}/${VER.rama||'main'}/programa/version.json`,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error('GitHub respondió '+r.status);const v=JSON.parse((await r.text()).replace(/^\uFEFF/,''));return {hay:mayor(v.version,VER.version),version:String(v.version||'').slice(0,20),notas:String(v.notas||'').slice(0,600),cambios:cambios(v),historia:historia(v)}}
/* por dónde va la actualización: la ventana lo consulta mientras espera */
let avance={e:'',p:0};
async function copiar(de,a){await fsp.mkdir(a,{recursive:true});for(const e of await fsp.readdir(de,{withFileTypes:true})){const x=path.join(de,e.name),y=path.join(a,e.name);if(e.isDirectory())await copiar(x,y);else if(e.isFile()){const n=await fsp.readFile(x),v=await fsp.readFile(y).catch(()=>null);if(!v||!n.equals(v))try{await fsp.writeFile(y,n)}catch(x){/* Windows no deja pisar un programa abierto, pero sí cambiarle el nombre */if(!WIN||!/^(EBUSY|EPERM|EACCES|ETXTBSY|UNKNOWN)$/.test(x.code||''))throw x;await fsp.rename(y,y+'.viejo-'+Date.now());await fsp.writeFile(y,n)}}}}
/* saca del programa los archivos que ya no existen en la versión nueva. Solo mira app y programa: los videos, carpetas, claves y ajustes están en otra parte */
async function limpiar(de,a){for(const e of await fsp.readdir(a,{withFileTypes:true})){const x=path.join(de,e.name),y=path.join(a,e.name);if(/^(motor\.log|\.reinicio|\.desinstalar)$/.test(e.name))continue;if(!existe(x))await fsp.rm(y,{recursive:true,force:true}).catch(()=>{});else if(e.isDirectory())await limpiar(x,y)}}
/* copia de los videos y desinstalación */
let cerrando=false;const COPIA=crear({RAIZ,BASE,FICHAS,VER,WIN,MAC,di:(e,p)=>{avance={e,p}}}),PIDE_QUITAR=path.join(AQUI,'.desinstalar');
const una=(()=>{let v=null;return g=>{if(v)throw new Error('Espera a que termine lo que está en curso.');v=g();return v.finally(()=>{v=null})}})();
/* figura en «Aplicaciones instaladas» de Windows, con su botón Desinstalar */
async function registrar(){if(!WIN||process.env.VISTAZO_SIN_VENTANA||!existe(path.join(AQUI,'desinstalar.vbs')))return;const e=await ps(REGISTRO,{VZ_N:COPIA.NOMBRE,VZ_V:String(VER.version||''),VZ_R:RAIZ});if(e)log('registro',e)}
let actualizando=null;const actualizar=()=>actualizando||=hacerActualizacion().finally(()=>{actualizando=null});
async function hacerActualizacion(){avance={e:'bajar',p:2};const n=await nueva();if(!n.hay)throw new Error('Ya tienes la última versión.');const tmp=await fsp.mkdtemp(path.join(RAIZ,'.actualizacion-'));
  try{const r=await fetch(`https://codeload.github.com/${REPO}/${WIN?'zip':'tar.gz'}/refs/heads/${VER.rama||'main'}`,{signal:AbortSignal.timeout(180000)});if(!r.ok)throw new Error('GitHub respondió '+r.status);const z=path.join(tmp,'v.zip');const tot=+r.headers.get('content-length')||3e6,ps=[];let hay=0;for await(const b of r.body){ps.push(Buffer.from(b));hay+=b.length;avance={e:'bajar',p:Math.round(2+58*Math.min(1,hay/tot))}}await fsp.writeFile(z,Buffer.concat(ps));avance={e:'revisar',p:64};
    await new Promise((ok,mal)=>{const p=spawn(WIN?'tar.exe':'tar',['-xf','v.zip'],{cwd:tmp,windowsHide:true,stdio:'ignore'});p.on('error',mal);p.on('close',c=>c===0?ok():mal(new Error('No pude descomprimir la actualización.')))});
    const d=(await fsp.readdir(tmp,{withFileTypes:true})).find(e=>e.isDirectory());const de=d&&path.join(tmp,d.name);const v=de?leer(path.join(de,'programa','version.json')):{};
    for(const f of ['app/index.html','programa/servidor.mjs','programa/puente.js'])if(!de||!fs.existsSync(path.join(de,f)))throw new Error('La actualización está incompleta. No cambié nada.');if(!mayor(v.version,VER.version))throw new Error('La actualización no es más nueva. No cambié nada.');
    avance={e:'instalar',p:78};await copiar(path.join(de,'app'),path.join(RAIZ,'app'));await copiar(path.join(de,'programa'),AQUI);await limpiar(path.join(de,'app'),path.join(RAIZ,'app'));await limpiar(path.join(de,'programa'),AQUI);if(!v.repo)await fsp.writeFile(path.join(AQUI,'version.json'),JSON.stringify({...v,repo:VER.repo},null,2));
    const he=path.join(de,'plantilla','analisis','herramientas');if(fs.existsSync(he))await copiar(he,path.join(FICHAS,'herramientas'));
    const nsk=path.join(de,'skill','watch','SKILL.md');if(fs.existsSync(nsk))for(const n of ['watch','vistazo']){const sk=path.join(os.homedir(),'.claude','skills',n,'SKILL.md');if(fs.existsSync(sk)&&/vistazo-instalable/.test(fs.readFileSync(sk,'utf8')))await fsp.writeFile(sk,fs.readFileSync(nsk,'utf8').replace(/\\/g,WIN?'\\':'/').replaceAll('{{RAIZ}}',()=>RAIZ).replace('name: watch','name: '+n))}
    await fsp.writeFile(MARCA,'1');avance={e:'reiniciar',p:94};return {version:v.version}}
  finally{await fsp.rm(tmp,{recursive:true,force:true}).catch(()=>{})}}
/* ---------- servidor ---------- */
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
/* vista: la ventana que se lanzó ya apareció. Si después se cerró, no hay nada que esperar */let vista=false,abiertas=0,ultima=Date.now(),pulso={q:'',t:0},lanzada=0;
const QUE={analizando:'analizando un video',instalando:'instalando sus programas',trabajando:'trabajando'};
/* un fallo suelto (un programa que se corta, una conexión que se pierde) no tiene que cerrar Vistazo en medio de un análisis */
for(const k of ['uncaughtException','unhandledRejection'])process.on(k,e=>log(k,e?.stack||e));
/* le avisa al cartel «Abriendo Vistazo» que la ventana ya está */
const LISTA=path.join(os.tmpdir(),`vistazo-lista-${PUERTO}.txt`);
const srv=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x'),h=req.headers;
  if(h.host!==`127.0.0.1:${puerto}`){res.writeHead(403);return res.end()}
  if(u.pathname==='/api/ping')return json(res,{app:APP,ventanas:abiertas,haciendo:pulso.q,abriendo:!abiertas&&!vista&&!!lanzada&&Date.now()-lanzada<25000,hace:pulso.t?Date.now()-pulso.t:0,recien:Date.now()-lanzada<40000&&(abiertas>0||!vista)});
  if(h['sec-fetch-site']&&!['same-origin','none'].includes(h['sec-fetch-site'])){res.writeHead(403);return res.end()}
  try{
    if(req.method==='GET'&&u.pathname==='/'){if(existe(path.join(AQUI,'.diagnostico')))log('pide la página');fsp.writeFile(LISTA,String(Date.now())).catch(()=>{});let t=await fsp.readFile(path.join(RAIZ,'app','index.html'),'utf8');const d={sep:path.sep,raiz:RAIZ,mac:MAC,token:TOKEN,base:BASE,fichas:FICHAS,version:VER.version||'0',cambios:cambios(VER),historia:historia(VER),repo:REPO,ajustes:leer(AJUSTES),desinstalar:existe(PIDE_QUITAR)||undefined};if(d.desinstalar)fs.rmSync(PIDE_QUITAR,{force:true});
      t=t.replace(/<head[^>]*>/i,m=>m+`<link rel="icon" href="/icono.png"><script>window.__VZ=${JSON.stringify(d).replace(/</g,'\\u003c')}</script><script src="/puente.js"></script>`);res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':CSP,'x-content-type-options':'nosniff','referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin'});return res.end(t)}
    /* la ventana vieja termina aquí cuando Vistazo sigue en una nueva */
    if(req.method==='GET'&&u.pathname==='/cerrada'){res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':CSP});return res.end('<!doctype html><html lang="es"><title>Vistazo sigue en otra ventana</title><body style="margin:0;height:100vh;display:grid;place-content:center;text-align:center;background:#111214;color:#f3f3f4;font:18px/1.5 Segoe UI,system-ui,sans-serif"><b style="font-size:28px">Vistazo sigue en la otra ventana</b><p>Esta ya la puedes cerrar.</p></body></html>')}
    if(req.method==='GET'&&(u.pathname==='/puente.js'||u.pathname==='/icono.png')){const j=u.pathname==='/puente.js';res.writeHead(200,{'content-type':j?'text/javascript; charset=utf-8':'image/png','cache-control':'no-store','cross-origin-resource-policy':'same-origin'});return res.end(await fsp.readFile(path.join(AQUI,j?'puente.js':'vistazo.png')))}
    if((h['x-vistazo']||u.searchParams.get('t'))!==TOKEN){res.writeHead(403);return res.end()}
    if(u.pathname==='/api/vivo'){res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store'});res.write(': ok\n\n');abiertas++;vista=true;const i=setInterval(()=>res.write(': .\n\n'),20000);res.on('close',()=>{clearInterval(i);abiertas--;ultima=Date.now();if(!abiertas)pulso={q:'',t:0}});return}
    if(req.method!=='POST'){res.writeHead(404);return res.end()}
    const q=u.pathname.slice(5),arch=()=>casa(decodeURIComponent(h['x-ruta']||''));
    if(cerrando&&/^(fs\/(escribir|agregar|mkdir|rename|copyFile|rm)|ajustes|correr|claude)$/.test(q))throw new Error('Vistazo se está desinstalando.');
    if(q==='fs/leer'){const b=await fsp.readFile(arch());res.writeHead(200,{'content-type':'application/octet-stream','cache-control':'no-store'});return res.end(b)}
    if(q==='fs/escribir'||q==='fs/agregar'){const b=await cuerpo(req);await (q==='fs/agregar'?fsp.appendFile:fsp.writeFile)(arch(),b);return json(res,{r:null})}
    if(q==='ajustes'){const o=JSON.parse((await cuerpo(req)).toString('utf8'));await fsp.mkdir(path.dirname(AJUSTES),{recursive:true});await fsp.writeFile(AJUSTES+'.tmp',JSON.stringify(o));await fsp.rename(AJUSTES+'.tmp',AJUSTES);return json(res,{r:null})}
    if(q==='claude')return await preguntar(req,res);
    const a=JSON.parse((await cuerpo(req)).toString('utf8')||'{}');
    if(q==='correr')return correr(res,a);if(q==='matar'){matar(vivos.get(a.id));return json(res,{r:null})}
    if(q==='so')return json(res,{r:{platform:process.platform,arch:process.arch,release:os.release(),hostname:os.hostname(),homedir:os.homedir(),tmpdir:os.tmpdir(),username:os.userInfo().username,cpus:os.cpus().length,totalmem:os.totalmem(),uptime:os.uptime()}});
    if(q==='copia/info')return json(res,{r:await COPIA.info(a)});if(q==='copia/lista')return json(res,{r:await COPIA.copias()});if(q==='copia/guardar')return json(res,{r:await una(()=>COPIA.guardar({ruta:a.ruta}))});if(q==='copia/recuperar')return json(res,{r:await una(()=>COPIA.recuperar(a))});
    if(q==='desinstalar'){cerrando=true;for(const p of vivos.values())matar(p);try{const r=await una(()=>COPIA.desinstalar(a));json(res,{r});setTimeout(()=>process.exit(0),1200)}catch(e){cerrando=false;throw e}return}
    if(q==='pulso'){pulso={q:Object.hasOwn(QUE,a.q)?a.q:'',t:Date.now()};return json(res,{r:null})}
    if(q==='avance')return json(res,{r:avance});if(q==='nueva')return json(res,{r:await nueva()});if(q==='actualizar'){const r=await actualizar();json(res,{r});setTimeout(()=>process.exit(75),400);return}
    const [g,f]=q.split('/'),T=g==='fs'?FS:g==='shell'?SHELL:null;if(!T||!Object.hasOwn(T,f)){res.writeHead(404);return res.end()}return json(res,{r:(await T[f](a))??null})
  }catch(e){const c=e.code&&!String(e.message).startsWith(e.code)?e.code+': ':'';if(!res.headersSent)json(res,{x:c+(e.message||e)},500);else res.end()}});
srv.requestTimeout=0;srv.headersTimeout=60000;srv.timeout=0;
/* La ventana usa un perfil propio y vacío. Sin esto, Edge inicia sesión solo con la cuenta de Windows y le baja sus extensiones (por eso se abría AdBlock), favoritos y claves.
   Si quedó un perfil de antes con eso, se cambia por uno limpio y se conserva solo lo que guardó Vistazo */
function perfil(){const d=path.join(RAIZ,'Programa-ventana'),ok=path.join(d,'.limpio');if(fs.existsSync(ok))return d;
  const v=path.join(RAIZ,'.actualizacion-ventana-'+Date.now());let hay=false;
  try{if(fs.existsSync(d)){fs.renameSync(d,v);hay=true}}catch(e){log('perfil en uso',e.code||e.message);return d}
  try{fs.mkdirSync(path.join(d,'Default'),{recursive:true});const ls=path.join(v,'Default','Local Storage');if(hay&&fs.existsSync(ls))fs.cpSync(ls,path.join(d,'Default','Local Storage'),{recursive:true})}catch(e){log('perfil',e.message)}
  try{fs.mkdirSync(path.join(d,'Default'),{recursive:true});fs.writeFileSync(path.join(d,'Default','Preferences'),JSON.stringify({signin:{allowed:false,allowed_on_next_startup:false},credentials_enable_service:false,credentials_enable_autosignin:false}));fs.writeFileSync(ok,'1')}catch(e){log('perfil',e.message)}
  return d}
/* borra los perfiles viejos que quedaron apartados */
function sacarPerfiles(){for(const n of fs.readdirSync(AQUI))if(/\.viejo-\d+$/.test(n))fsp.rm(path.join(AQUI,n),{force:true}).catch(()=>{});for(const n of fs.readdirSync(RAIZ))if(/^\.actualizacion-ventana-\d+$/.test(n))fsp.rm(path.join(RAIZ,n),{recursive:true,force:true,maxRetries:3,retryDelay:500}).catch(e=>log('perfil viejo',e.code||e.message))}
/* deja el acceso directo con el nombre y el ícono de la app, una vez por versión */
async function accesos(){const m=path.join(AQUI,'.accesos'),v=String(VER.version||'');if(!WIN||process.env.VISTAZO_SIN_VENTANA||fs.existsSync(m)&&fs.readFileSync(m,'utf8')===v)return;
  const e=await ps("& (Join-Path $env:VZ_P 'accesos.ps1') -Prog $env:VZ_P",{VZ_P:AQUI});if(e)log('accesos',e);else await fsp.writeFile(m,v)}
function ventana(){vista=false;const u=`http://127.0.0.1:${puerto}/`;lanzada=Date.now();if(process.env.VISTAZO_PROPIA){lanzada=0;return}/* la ventana ya la puso Vistazo AI.exe */if(process.env.VISTAZO_SIN_VENTANA)return;const E=process.env,c=[];for(const b of [E['ProgramFiles(x86)'],E.ProgramFiles,E.LOCALAPPDATA].filter(Boolean))for(const n of ['Microsoft\\Edge\\Application\\msedge.exe','Google\\Chrome\\Application\\chrome.exe','BraveSoftware\\Brave-Browser\\Application\\brave.exe'])c.push(path.join(b,n));
  if(MAC)for(const b of ['/Applications',path.join(os.homedir(),'Applications')])for(const n of ['Google Chrome','Microsoft Edge','Brave Browser','Chromium','Vivaldi'])c.push(path.join(b,n+'.app','Contents','MacOS',n));
  else if(!WIN)for(const n of ['google-chrome-stable','google-chrome','chromium','chromium-browser','microsoft-edge-stable','microsoft-edge','brave-browser','vivaldi'])for(const b of [...String(E.PATH||'').split(':').filter(Boolean),'/usr/bin','/snap/bin'])c.push(path.join(b,n));
  const x=c.find(f=>fs.existsSync(f));if(!x){SHELL.abrirUrl({u}).catch(e=>log(e.message));return}
  const ar=['--app='+u,'--user-data-dir='+perfil(),'--window-size=1320,860','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-component-extensions-with-background-pages','--disable-default-apps','--disable-sync','--allow-browser-signin=false','--disable-background-mode','--disable-features=msImplicitSignin','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required'];
  if(WIN){const c=v=>'"'+String(v).replace(/"/g,'')+'"';const p=spawn(E.ComSpec||'cmd.exe',['/d','/s','/c','"start "" '+[x,...ar].map(c).join(' ')+'"'],{windowsVerbatimArguments:true,windowsHide:true,stdio:'ignore'});p.on('error',e=>log('ventana',e.message));p.unref();return}
  spawn(x,ar,{detached:true,stdio:'ignore'}).unref()}
async function esVistazo(){try{const r=await fetch(`http://127.0.0.1:${puerto}/api/ping`,{signal:AbortSignal.timeout(2500)}),j=await r.json();return j.app===APP?j:null}catch{return null}}
/* ya hay una ventana: avisa y lleva a esa. Devuelve true si hay que abrir una nueva (no hay otra, no responde o no se pudo avisar) */
async function yaAbierto(j){if(!j.ventanas)return !(j.abriendo||j.recien);/* la primera tarda en aparecer y se tocó el ícono de nuevo: ya viene */if(!WIN)return !j.recien;
  return await new Promise(ok=>{try{const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Sta','-ExecutionPolicy','Bypass','-File',path.join(AQUI,'ya-abierto.ps1'),'-Icono',path.join(AQUI,'vistazo.ico'),'-Imagen',path.join(AQUI,'vistazo.png'),...(QUE[j.haciendo]?['-Haciendo',QUE[j.haciendo]]:[]),...(j.hace>90000?['-Colgada']:[]),...(j.hace>90000?[]:['-Directo'])],{windowsHide:true,stdio:['ignore','ignore','pipe']});
    let e='';p.stderr.on('data',b=>e+=b);p.on('error',x=>{log('ya-abierto',x.message);ok(true)});p.on('close',c=>{if(e)log('ya-abierto',e.slice(0,300));ok(c!==0)})}catch(x){log('ya-abierto',x.message);ok(true)}})}
srv.on('error',async e=>{if(e.code!=='EADDRINUSE'){log(e.message);process.exit(1)}const j=await esVistazo();if(j&&process.env.VISTAZO_PROPIA)process.exit(0);if(j){if(await yaAbierto(j)){ventana();setTimeout(()=>process.exit(0),1500)}else process.exit(0);return}if(++puerto>PUERTO+5)process.exit(1);srv.listen(puerto,'127.0.0.1')});
srv.on('listening',()=>{let re=false;try{fs.rmSync(MARCA);re=true}catch{}log('abierto',puerto,VER.version||'');for(const d of [BASE,FICHAS])fs.mkdirSync(d,{recursive:true});lanzada=Date.now();if(!re)ventana();/* lo que no apura, cuando la ventana ya abrió: así no compite con el arranque */
  setTimeout(()=>{accesos().catch(e=>log('accesos',e.message)).finally(()=>registrar().catch(()=>{}))},20000);setTimeout(()=>{try{sacarPerfiles()}catch{}},45000);
  setInterval(()=>{if(!abiertas&&Date.now()-ultima>60000){for(const p of vivos.values())matar(p);log('cerrado');process.exit(0)}},5000)});
srv.listen(puerto,'127.0.0.1');
