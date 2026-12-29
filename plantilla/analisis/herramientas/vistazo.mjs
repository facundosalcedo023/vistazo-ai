/* Puente entre esta carpeta y la app Vistazo AI. El flujo completo está en CLAUDE.md.

  carpetas                         árbol de carpetas de la app, con cantidad de videos
  crear "A/B/C"...                 le pide a la app que cree las carpetas que falten
  info URL... [--limite N]         título, canal, fecha, idiomas del audio y si ya está guardado; un canal o lista se expande
  pedido URL... --carpeta "A/B" [--creador X] [--op clave=valor]
                                   manda los videos a la app y anota el pedido
  esperar QID...                   espera a que la app termine esos pedidos
  resultado ID                     rutas del análisis de un video guardado
  pendientes                       pedidos terminados que todavía no tienen ficha, o sin terminar
*/
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import process from 'node:process';
const AQUI=path.dirname(path.dirname(fileURLToPath(import.meta.url))),BASE=process.env.VISTAZO_DIR||path.join(path.dirname(AQUI),'Videos');
const PEDIDOS=path.join(AQUI,'herramientas','pedidos.json'),FICHAS=path.join(AQUI,'Aprendizajes'),LIB=path.join(BASE,'library.json'),COLA=path.join(BASE,'queue');
const di=o=>console.log(typeof o==='string'?o:JSON.stringify(o)),chau=t=>{console.error(t);process.exit(1)},dormir=ms=>new Promise(r=>setTimeout(r,ms));
const leer=(p,d)=>fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):d;
const escribir=(p,o)=>{const t=p+'.tmp';fs.writeFileSync(t,JSON.stringify(o,null,1));fs.renameSync(t,p)};
const carpetas=()=>leer(LIB,{folders:[]}).folders;
/* La app parte los nombres en cada barra, así que una carpeta que la tiene en el nombre no se puede indicar. */
function partes(ruta){for(const f of carpetas())if(/[\\/]/.test(f.name)&&ruta.toLowerCase().includes(f.name.toLowerCase()))chau(`La carpeta «${f.name}» tiene una barra en el nombre: la app crearía subcarpetas nuevas en vez de usarla. Hay que renombrarla en Vistazo (por ejemplo con un guion) o elegir otra.`);
  return ruta.split(/[\\/]/).map(x=>x.trim().slice(0,80)).filter(Boolean)}
function videos(){const out=[],ver=d=>{let es;try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}if(es.some(e=>e.name==='meta.json')){try{out.push({...JSON.parse(fs.readFileSync(path.join(d,'meta.json'),'utf8')),dir:d})}catch{/* la app lo está escribiendo o moviendo */}return}for(const e of es)if(e.isDirectory())ver(path.join(d,e.name))};ver(path.join(BASE,'videos'));return out}
function rutaDe(id,fs_){const m=new Map(fs_.map(f=>[f.id,f])),out=[];while(m.has(id)&&out.length<50){out.unshift(m.get(id).name);id=m.get(id).parent}return out.join('/')}
/* identifica un video aunque cambien los parámetros del link */
function clave(url){let u;try{u=new URL(url)}catch{return String(url).toLowerCase()}if(!u.protocol.startsWith('http'))return String(url).toLowerCase();const h=u.host.toLowerCase().replace(/^(www|m)\./,'');
  if(h==='youtu.be')return 'yt:'+u.pathname.replace(/^\/+/,'').split('/')[0];if(h.endsWith('youtube.com')){const v=u.searchParams.get('v');if(v)return 'yt:'+v;const m=u.pathname.match(/^\/(shorts|live|embed)\/([\w-]+)/);if(m)return 'yt:'+m[2]}return h+u.pathname.replace(/\/+$/,'')}
const clavesDe=m=>new Set([m.source,m.webpage].filter(Boolean).map(clave));
function ytdlp(url,...extra){const r=spawnSync(path.join(BASE,'tools','yt-dlp.exe'),['--ignore-config','--no-playlist','--flat-playlist','--extractor-args','youtubetab:approximate_date','-J','--js-runtimes','deno:'+path.join(BASE,'tools','deno','deno.exe'),...extra,'--',url],{encoding:'utf8',timeout:300000,maxBuffer:2e8,windowsHide:true});
  if(r.error)throw r.error;if(r.status||!(r.stdout||'').trim())throw new Error((r.stderr||'').trim().split('\n').pop()||'yt-dlp no devolvió datos');return JSON.parse(r.stdout)}
/* en los canales la fecha es aproximada: YouTube solo dice «hace 3 semanas» */
const fecha=e=>/^\d{8}$/.test(e.upload_date||'')?e.upload_date.replace(/(....)(..)(..)/,'$1-$2-$3'):e.timestamp?new Date(e.timestamp*1000).toISOString().slice(0,10):null;
const idiomas=j=>[...new Set((j.formats||[]).filter(f=>f.acodec!=='none'&&f.language).map(f=>f.language))];
function* aplanar(j,seccion=''){for(const e of j.entries||[]){if(e&&e.entries!=null)yield* aplanar(e,(e.title||'').split(' - ').pop());else if(e)yield {url:e.url||e.webpage_url,titulo:e.title,duracion:e.duration,vistas:e.view_count,fecha:fecha(e),seccion}}}
/* cruza cada pedido con el video que la app creó después de recibirlo; si la app lo rechazó, usa su respuesta */
function estado(reg,vs){return reg.map(r=>{const k=clave(r.url),v=vs.filter(x=>(x.createdAt||0)/1000>=r.pedido-5&&clavesDe(x).has(k)).sort((a,b)=>b.createdAt-a.createdAt)[0];let s={};try{s=leer(path.join(COLA,r.qid+'.status.json'),{})}catch{}
  return {qid:r.qid,estado:v?v.status:s.state==='error'?'error':'sin tomar',id:v?.id??null,titulo:v?.title??null,dir:v?.dir??null,error:v?.error??s.error??null}})}
const azar=n=>Array.from({length:n},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*36)]).join('');
const marca=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${1000+Math.floor(Math.random()*9000)}`};
const CMD={
  carpetas(){const f=carpetas(),vs=videos(),ids=new Set(f.map(x=>x.id));for(const [r,id] of f.map(x=>[rutaDe(x.id,f),x.id]).sort((a,b)=>a[0].localeCompare(b[0],'es')))di(`${r}  (${vs.filter(v=>v.folder===id).length} videos)`);di(`Sin carpeta  (${vs.filter(v=>!ids.has(v.folder)).length} videos)`)},
  /* las crea la app, que es la única que escribe library.json: así no se pisan los cambios */
  async crear(a){const rs=a._.map(x=>partes(x).join('/')).filter(Boolean);if(!rs.length)chau('Falta el nombre de la carpeta.');fs.mkdirSync(COLA,{recursive:true});const qid=`carpetas-${marca()}`;escribir(path.join(COLA,qid+'.json'),{carpetas:rs,requestedAt:Math.floor(Date.now()/1000)});
    for(let i=0;i<20;i++){await dormir(1000);let s={};try{s=leer(path.join(COLA,qid+'.status.json'),{})}catch{/* la app lo está escribiendo */}if(s.state==='listo'){di({carpetas:s.carpetas});return}if(s.state==='error')chau(s.error||'La app no pudo crear la carpeta.')}
    di({pedidas:rs,aviso:'Vistazo no contestó: puede estar cerrado. El pedido quedó guardado y las carpetas se crean al abrirlo. No volver a pedirlas.'})},
  info(a){const g=new Map();for(const v of videos())for(const k of clavesDe(v))if(!g.has(k))g.set(k,{id:v.id,status:v.status});const ya=u=>g.get(clave(u||''))||null;
    for(const url of a._){let j;try{j=ytdlp(url,...(a.limite?['--playlist-end',String(+a.limite)]:[]))}catch(e){di({url,aviso:`sin datos previos: ${e.message||e}`.slice(0,400),guardado:ya(url)});continue}const canal=j.channel||j.uploader||null;
      if(j._type==='playlist'){const es=[...aplanar(j)];di({lista:j.title,canal,videos:es.length});for(const e of es)di({...e,guardado:ya(e.url)})}else di({url,titulo:j.title,canal,duracion:j.duration,vistas:j.view_count,fecha:fecha(j),idiomas_audio:idiomas(j),guardado:ya(j.webpage_url||url)||ya(url)})}},
  pedido(a){if(!a._.length)chau('Falta el enlace.');const o=a.carpeta?{folder:partes(a.carpeta).join('/')}:{};if(a.creador)o.creator=a.creador;for(const kv of a.op||[]){const i=kv.indexOf('='),k=i<0?kv:kv.slice(0,i),v=i<0?'':kv.slice(i+1);try{o[k]=JSON.parse(v)}catch{o[k]=v}}
    const ahora=Math.floor(Date.now()/1000),reg=leer(PEDIDOS,[]),m=marca();fs.mkdirSync(COLA,{recursive:true});a._.forEach((url,i)=>{const qid=`chat-${m}-${String(i+1).padStart(3,'0')}`;reg.push({qid,url,carpeta:o.folder||'',pedido:ahora});escribir(path.join(COLA,qid+'.json'),{input:url,options:o,analyze:'app',requestedAt:ahora+i});di({qid,url})});escribir(PEDIDOS,reg)},
  async esperar(a){const reg=leer(PEDIDOS,[]).filter(r=>a._.includes(r.qid));if(!reg.length||reg.length!==new Set(a._).size)chau('Hay pedidos que no están en pedidos.json.');const pac=(+a.paciencia||240)*1000;let quieto=Date.now(),est;
    for(;;){const vs=videos();est=estado(reg,vs);if(est.every(e=>['listo','error'].includes(e.estado)))break;if(vs.some(v=>v.status==='procesando'))quieto=Date.now();if(Date.now()-quieto>pac){di('SIN_ACTIVIDAD: la app está cerrada, o espera una respuesta en su ventana.');break}await dormir(5000)}est.forEach(di)},
  resultado(a){const f=carpetas(),v=videos().find(x=>x.id===a._[0]);if(!v)chau('No encuentro ese video en Vistazo.');console.log(JSON.stringify({id:v.id,titulo:v.title,creador:v.creator||v.uploader,carpeta:rutaDe(v.folder,f),url:v.webpage||v.source,duracion:v.duration,estado:v.status,error:v.error,transcripcion:v.tx,sin_transcripcion:v.txWhy,dir:v.dir,archivos:['analysis.md','transcript.txt','frames.txt'].filter(n=>fs.existsSync(path.join(v.dir,n)))},null,1))},
  pendientes(){let t='';const ver=d=>{for(const e of fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}):[]){const p=path.join(d,e.name);if(e.isDirectory())ver(p);else if(/\.md$/i.test(e.name))t+=fs.readFileSync(p,'utf8')+'\n'}};ver(FICHAS);const f=estado(leer(PEDIDOS,[]),videos()).filter(e=>!(e.id&&t.includes(e.id)));f.forEach(di);if(!f.length)di('Nada pendiente.')}};
const [cmd,...resto]=process.argv.slice(2),a={_:[]};for(let i=0;i<resto.length;i++){const x=resto[i];if(x==='--op')(a.op||=[]).push(resto[++i]??'');else if(/^--(limite|carpeta|creador|paciencia)$/.test(x))a[x.slice(2)]=resto[++i]??'';else a._.push(x)}
if(!Object.hasOwn(CMD,cmd||''))chau('Órdenes: '+Object.keys(CMD).join(', ')+'. El detalle está en CLAUDE.md.');await CMD[cmd](a);
