/* Pone o quita la interfaz de prueba en un Vistazo ya instalado.
   Uso:  deno run --allow-read=RAIZ,ESTA_CARPETA --allow-write=RAIZ aplicar.mjs <aplicar|quitar|estado> "RAIZ"
   Solo escribe RAIZ/app/index.html y RAIZ/respaldo-interfaz. No usa internet ni toca videos, claves o ajustes. */
import fs from 'node:fs';import path from 'node:path';import process from 'node:process';import {fileURLToPath} from 'node:url';

const PROBADA='1.1.5';
const BLOQUE=/<!-- VZ-LIMPIO inicio[\s\S]*?VZ-LIMPIO fin -->\r?\n/g;
const salir=(m,c=1)=>{console.log(m);process.exit(c)};
const [accion,raiz]=process.argv.slice(2);
if(!['aplicar','quitar','estado'].includes(accion)||!raiz)salir('Uso: aplicar.mjs <aplicar|quitar|estado> "carpeta de Vistazo"');

const app=path.join(raiz,'app','index.html'),ver=path.join(raiz,'programa','version.json'),resp=path.join(raiz,'respaldo-interfaz');
if(!fs.existsSync(app)||!fs.existsSync(ver))salir('Esa carpeta no es la de Vistazo: '+raiz);
if(fs.readdirSync(raiz).some(f=>f.startsWith('.actualizacion-')))salir('Vistazo se está actualizando. No cambié nada: probá de nuevo cuando termine.');

const version=JSON.parse(fs.readFileSync(ver,'utf8').replace(/^\uFEFF/,'')).version;
const actual=fs.readFileSync(app,'utf8'),puesta=(actual.match(BLOQUE)||[]).length,original=actual.replace(BLOQUE,'');
if(/VZ-LIMPIO/.test(original))salir('El bloque está incompleto o editado a mano. No cambié nada: volvé a instalar Vistazo para recuperar la original.');

/* se escribe al lado y se renombra, para no dejar nunca un archivo a medias */
const guardar=t=>{const tmp=app+'.nuevo';fs.writeFileSync(tmp,t);fs.renameSync(tmp,app);if(fs.readFileSync(app,'utf8')!==t)salir('No se guardó bien. Revisá '+app)};

if(accion==='estado')salir(`Vistazo ${version}. Interfaz de prueba: ${puesta?'puesta':'no está'}.`,0);
if(accion==='quitar'){if(!puesta)salir('La interfaz de prueba no estaba puesta. No cambié nada.',0);guardar(original);salir('LISTO: volvió la interfaz original. Cerrá Vistazo y abrilo de nuevo.',0)}

const capa=fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'capa-pc.html'),'utf8').replace(/\r\n/g,'\n').trim()+'\n';
if((capa.match(BLOQUE)||[]).length!==1)salir('capa-pc.html está incompleto. No cambié nada.');
if(original.split('</head>').length!==2)salir('Esta versión de Vistazo cambió por dentro y no sé dónde va el bloque. No cambié nada.');
fs.mkdirSync(resp,{recursive:true});
const copia=path.join(resp,`index.original-${version}.html`);if(!fs.existsSync(copia))fs.writeFileSync(copia,original);
guardar(original.replace('</head>',()=>capa+'</head>'));
if(version!==PROBADA)console.log(`Aviso: se probó con la ${PROBADA} y tenés la ${version}. Si algo se ve raro, usá «quitar».`);
salir('LISTO: interfaz de prueba puesta. Cerrá Vistazo y abrilo de nuevo.',0);
