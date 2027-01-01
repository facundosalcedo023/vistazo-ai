import asyncio
from playwright.async_api import async_playwright
CSS='''*{box-sizing:border-box;margin:0}body{width:860px;height:560px;overflow:hidden;background:#0c0d0f;color:#f1efeb;font-family:Inter;position:relative;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;background:radial-gradient(60% 80% at 10% 0,#27282d,transparent),linear-gradient(#17181b,#0c0d0f 75%)}
.bg:before{content:"";position:absolute;inset:0;background:radial-gradient(46% 70% at 86% 14%,rgba(176,30,30,.72),rgba(96,18,19,.38) 46%,transparent)}
.bg:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.32) 0,rgba(0,0,0,.05) 17px,rgba(255,255,255,.04) 23px,rgba(255,255,255,.09) 24px);-webkit-mask:linear-gradient(90deg,transparent 40%,#000 72%),linear-gradient(#000 40%,transparent 92%);-webkit-mask-composite:source-in}
/* las letras y el play se paran justo sobre el borde del panel (150px) */h1{position:absolute;left:36px;top:44.600px;font:600 122px/1 Inter;letter-spacing:-.04em;white-space:nowrap;color:transparent;background:linear-gradient(90deg,#f4f2ee 0,#efedea 54%,#a3a09f 80%,#5f5958);-webkit-background-clip:text}
img{position:absolute;right:44px;top:13px;width:146px}
.p{position:absolute;left:28px;right:28px;top:150px;bottom:28px;border-radius:28px;border:1px solid rgba(255,255,255,.13);border-top-color:rgba(255,255,255,.3);background:linear-gradient(rgba(44,45,51,.93),rgba(19,20,24,.985) 55%);box-shadow:0 30px 80px rgba(0,0,0,.5)}
h2{position:absolute;left:36px;top:32px;font:700 32px/1.15 Inter;letter-spacing:-.035em}
.s{position:absolute;left:36px;top:78px;width:660px;font:400 17px/1.5 Inter;color:#c6c6ca}
.l{position:absolute;left:36px;top:150px;font:600 14px Inter;color:#a9a9ae}
.box{position:absolute;left:36px;right:36px;top:176px;height:60px;border-radius:16px;background:#0b0c0e;border:1px solid #303238}
.cam{position:absolute;right:44px;top:184px;width:112px;height:44px;border-radius:12px;background:#2a2c31;border:1px solid #40434a;font:600 15px/42px Inter;text-align:center}
.b{position:absolute;right:36px;bottom:32px;height:58px;border-radius:29px;background:linear-gradient(#fff,#d9dae0);color:#121316;font:700 18px/58px Inter;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.n{position:absolute;left:36px;bottom:38px;width:400px;font:400 14px/1.5 Inter;color:#96979d}
.n b{color:#e9e7e3;font-weight:600}
.ok{position:absolute;left:36px;top:36px;width:64px;height:64px;border-radius:50%;background:#1f6b45;display:grid;place-items:center}.ok.m{background:#8e1a1d}'''
OJO='''<style>.vzo{display:inline-block;width:.735em;height:.558em;vertical-align:-.011em;margin:0 .012em 0 .018em;overflow:visible}</style><svg class="vzo" viewBox="2486 -527 709 538" aria-hidden="true"><path fill="#f2f0ec" fill-rule="evenodd" d="M2537.7 -527.0A354.6 354.6 0 1 0 3143.5 -527.0ZM2833.5 -378.1a131.2 131.2 0 1 0 262.4 0a131.2 131.2 0 1 0 -262.4 0Z"/></svg>'''
def pag(h,cuerpo):return f'<style>{CSS}</style><div class=bg></div><h1>Vistaz{OJO} AI</h1><img src=tri.webp><div class=p>{cuerpo}</div>'
CK='<svg width=34 height=34 viewBox="0 0 24 24" fill=none stroke=#fff stroke-width=2.8 stroke-linecap=round stroke-linejoin=round><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
X='<svg width=32 height=32 viewBox="0 0 24 24" fill=none stroke=#fff stroke-width=2.8 stroke-linecap=round><path d="M12 6v7.5M12 17.6v.1"/></svg>'
P={
'inicio':'<h2>Instala Vistazo AI</h2><div class=s>Descubre por qué funciona un video: mira sus tomas, su ritmo y su estructura.</div><div class=l>Se instala en</div><div class=box></div><div class=cam>Cambiar</div><div class=n><b>Ahí van los programas y tus videos.</b> Necesitas unos 6 GB libres y una inteligencia artificial: Claude, ChatGPT o Gemini.</div><div class=b style="width:210px">Instalar</div>',
'hay':'<h2>Ya tienes Vistazo AI</h2><div class=s>Lo pongo en la última versión. Tus videos, carpetas y ajustes quedan como están.</div><div class=l>Está instalado en</div><div class=box></div><div class=n>Si está abierto, se cierra solo.<br>Espera a que termine cualquier análisis.</div><div class=b style="width:210px">Actualizar</div>',
'instalando':'<h2>Instalando…</h2>','actualizando':'<h2>Actualizando…</h2>',
'listo':f'<div class=ok>{CK}</div><h2 style="top:122px">Vistazo AI quedó instalado</h2><div class=s style="top:172px;width:700px">Lo encuentras en el Escritorio y en el menú Inicio. Al abrirlo, baja solo los programas que necesita (unos 2 GB) y te ayuda a conectar tu inteligencia artificial.</div><div class=b style="width:250px">Abrir Vistazo AI</div>',
'alDia':f'<div class=ok>{CK}</div><h2 style="top:122px">Vistazo AI está al día</h2><div class=s style="top:172px;width:700px">Tus videos, carpetas y ajustes siguen igual que antes.</div><div class=b style="width:250px">Abrir Vistazo AI</div>',
'error':f'<div class="ok m">{X}</div><h2 style="top:122px">No se pudo terminar</h2><div class=n>No se borró nada tuyo.<br>Puedes volver a probar.</div><div class=b style="width:230px">Volver a probar</div>'}
import os
if os.environ.get('PUB'):
  P['inicio']=P['inicio'].replace('<b>Ahí van los programas y tus videos.</b> Necesitas unos 6 GB libres y una inteligencia artificial: Claude, ChatGPT o Gemini.','<b>Necesitas tu propia cuenta:</b> un plan Claude Pro o superior (recomendado), o una clave de API de Claude, OpenAI o Google con saldo. Y unos 5 GB libres.')
  P['hay']=P['hay'].replace('Tus videos, carpetas','Tus análisis, carpetas');P['alDia']=P['alDia'].replace('Tus videos, carpetas','Tus análisis, carpetas')
  P['listo']=P['listo'].replace('y te ayuda a conectar tu inteligencia artificial','y te pide iniciar sesión en la cuenta que uses para analizar')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport=dict(width=860,height=560),device_scale_factor=2)
    for k,v in P.items():
      open('p.html','w').write('<!doctype html><meta charset=utf8>'+pag('',v));await pg.goto('file:///home/claude/inst/p.html');await pg.wait_for_timeout(250);await pg.screenshot(path=f'{k}.png')
    await b.close()
asyncio.run(main())
