/* Le da a la app, en la versión instalada, lo mismo que tiene dentro de Claude: archivos, programas y Claude. */
{const V=window.__VZ,H={'x-vistazo':V.token};let n=0;const nid=()=>'p'+Date.now().toString(36)+(++n);
const pide=async(q,a={})=>{let r;try{r=await fetch('/api/'+q,{method:'POST',headers:{...H,'content-type':'application/json'},body:JSON.stringify(a)})}catch{throw new Error('Vistazo se cerró. Vuelve a abrirlo desde su ícono.')}const j=await r.json().catch(()=>({x:'error '+r.status}));if(j.x)throw new Error(j.x);return j.r};
const ruta=p=>({...H,'x-ruta':encodeURIComponent(p)}),b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const guarda=async(q,p,d,enc)=>{const b=typeof d==='string'?(enc==='base64'?Uint8Array.from(atob(d),c=>c.charCodeAt(0)):new TextEncoder().encode(d)):d;const r=await fetch('/api/fs/'+q,{method:'POST',headers:ruta(p),body:b});const j=await r.json();if(j.x)throw new Error(j.x)};
/* respuestas que llegan de a pedazos (una línea JSON por vez) */
async function lineas(r,f){const rd=r.body.getReader(),d=new TextDecoder();let b='';for(;;){const {done,value}=await rd.read();if(done)break;b+=d.decode(value,{stream:true});const l=b.split('\n');b=l.pop();for(const x of l)if(x)f(JSON.parse(x))}if(b.trim())f(JSON.parse(b))}
function spawn(cmd,args=[],o={}){const id=nid(),on={so:[],se:[],exit:[],close:[],error:[]};let fin=false;const di=(k,...a)=>on[k].forEach(f=>f(...a));
  (async()=>{try{const r=await fetch('/api/correr',{method:'POST',headers:{...H,'content-type':'application/json'},body:JSON.stringify({id,cmd,args,cwd:o.cwd,entrada:o.entrada})});await lineas(r,j=>{if(j.o!=null)di('so',j.o);else if(j.e!=null)di('se',j.e);else if(j.x){fin=true;di('error',new Error(j.x))}else{fin=true;di('exit',j.c,j.s);di('close',j.c,j.s)}});if(!fin)di('error',new Error('Se cortó el programa.'))}catch(e){if(!fin)di('error',e)}})();
  return {pid:Promise.resolve(null),stdout:{on:(_,f)=>on.so.push(f)},stderr:{on:(_,f)=>on.se.push(f)},stdin:{write:async()=>{},end:async()=>{}},on:(k,f)=>on[k]?.push(f),kill:()=>pide('matar',{id})}}
const no=async()=>{throw new Error('ENOTSUP: no hace falta en la versión instalada')};
const D={fs:{readFile:async(p,e)=>{const r=await fetch('/api/fs/leer',{method:'POST',headers:ruta(p)});if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.x||'error '+r.status)}const u=new Uint8Array(await r.arrayBuffer());return e==='utf8'?new TextDecoder().decode(u):e==='base64'?b64(u):u},
    writeFile:(p,d,e)=>guarda('escribir',p,d,e),appendFile:(p,d,e)=>guarda('agregar',p,d,e),readdir:p=>pide('fs/readdir',{p}),stat:p=>pide('fs/stat',{p}),lstat:p=>pide('fs/lstat',{p}),exists:p=>pide('fs/exists',{p}),mkdir:(p,o)=>pide('fs/mkdir',{p,o}),rm:(p,o)=>pide('fs/rm',{p,o}),rmdir:p=>pide('fs/rmdir',{p}),rename:(p,q)=>pide('fs/rename',{p,q}),copyFile:(p,q)=>pide('fs/copyFile',{p,q}),realpath:p=>pide('fs/realpath',{p})},
  childProcess:{spawn,exec:no},shell:{openPath:p=>pide('shell/openPath',{p}),showItemInFolder:p=>pide('shell/showItemInFolder',{p}),trashItem:p=>pide('shell/trashItem',{p})},
  os:Object.assign({info:()=>pide('so')},Object.fromEntries(['platform','arch','release','hostname','homedir','tmpdir','username','cpus','totalmem','uptime'].map(k=>[k,async()=>(await pide('so'))[k]]))),
  permissions:{state:async k=>k==='full-access'?'granted':k?'unavailable':{'full-access':'granted'},request:async()=>({'full-access':'granted'}),manage:async()=>{}},install:{state:async()=>'installed',request:async()=>'installed'},
  window:{setOptions:async()=>({applied:'now',reloading:false}),getOptions:async()=>({options:{},applied:{}}),place:no,show:async()=>{},hide:no,getBounds:async()=>({x:0,y:0,width:innerWidth,height:innerHeight}),setBounds:no,setIgnoreMouseEvents:async()=>{}},
  screen:{getAllDisplays:async()=>[]},app:{dock:{setIcon:async()=>({written:false})}},tray:{set:no,remove:async()=>{}},notification:{show:no},globalShortcut:{register:async()=>false,unregister:async()=>{},unregisterAll:async()=>{}}};
/* Claude: mismas funciones que usa la app (texto, imágenes, JSON) */
const plano=x=>typeof x==='string'?x:x.map((m,i)=>i===0||x.length===1?m.content:`${m.role==='assistant'?'Tu respuesta anterior':'Usuario'}:\n${m.content}`).join('\n\n');
const err=x=>Object.assign(new Error(x.message),{code:x.code,reason:x.reason});
async function sample(p,o={}){const imagenes=[];for(const b of o.images||[]){const u=new Uint8Array(await b.arrayBuffer());imagenes.push({m:/^image\/(jpeg|png|webp|gif)$/.test(b.type)?b.type:'image/jpeg',d:b64(u)})}
  const id=nid();let text='',mal=null;if(o.signal?.aborted)throw err({code:'cancelled',message:'Cancelado.'});let r;
  try{r=await fetch('/api/claude',{method:'POST',headers:H,signal:o.signal,body:JSON.stringify({id,texto:plano(p),imagenes,modelo:o.model||'',esfuerzo:o.effort||''})});await lineas(r,j=>{if(j.t){text+=j.t;o.onText?.({text,delta:j.t})}else if(j.f!=null)text=j.f;else if(j.x)mal=typeof j.x==='string'?{message:j.x}:j.x})}
  catch(e){if(e.name==='AbortError')throw err({code:'cancelled',message:'Cancelado.'});throw e}if(mal)throw err(mal);return {text}}
sample.json=async(p,o)=>{const t=(await sample(plano(p)+'\n\nResponde únicamente con JSON válido.',o)).text,m=t.match(/```(?:json)?\s*([\s\S]*?)```/),x=(m?m[1]:t).trim(),a=x.search(/[\[{]/),z=Math.max(x.lastIndexOf(']'),x.lastIndexOf('}'));try{return JSON.parse(x.slice(a,z+1))}catch{throw err({code:'bad_json',message:'Claude no devolvió el formato esperado.'})}};
sample.limits=async()=>({images:{maxCount:20}});
window.claude=Object.freeze({use:async k=>k==='desktop'?D:k==='sample'?sample:null});V.pide=pide;
const seed=(k,v)=>{try{if(localStorage.getItem('watch.'+k)==null)localStorage.setItem('watch.'+k,JSON.stringify(v))}catch{}};/* los ajustes también se guardan en la carpeta de Vistazo: si se reinstala, se cambia de navegador o se borra su memoria, vuelven solos */
try{for(const [k,v] of Object.entries(V.ajustes||{}))if(/^(watch\.|ytUpdAt$)/.test(k)&&localStorage.getItem(k)==null)localStorage.setItem(k,String(v))}catch{}
{let t=0;const guardaAj=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(watch\.|ytUpdAt$)/.test(k))o[k]=localStorage.getItem(k)}pide('ajustes',o).catch(()=>{})},sI=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){sI.call(this,k,v);if(this===localStorage&&/^(watch\.|ytUpdAt$)/.test(k)){clearTimeout(t);t=setTimeout(guardaAj,600)}};setTimeout(guardaAj,4000)}
seed('base',V.base);seed('fichaDir',V.fichas);
new EventSource('/api/vivo?t='+V.token);
/* cuenta qué está haciendo, para el aviso de «ya está abierto» */
{const p=()=>{if(window.__vzEspera)return;let q='';try{q=window.__vzQue?.()||''}catch{}pide('pulso',{q}).catch(()=>{})};p();setInterval(p,4000)}
/* los enlaces se abren en el navegador de siempre, no en esta ventana */
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&/^https?:/i.test(a.href)&&!a.href.startsWith(location.origin)){e.preventDefault();pide('shell/abrirUrl',{u:a.href}).catch(()=>{})}},true);
}
