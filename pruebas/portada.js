// Portada con saludo, barra de cinco apartados, menú de la cabecera, Microciclo y nombre en Mi equipo
const {srv,mock,S,chromium}=require('./base.js'),assert=require('assert');
const URL_='http://localhost:'+(process.env.PORT||8123)+'/';
// Cuenta de claude.ai con nombre. «sin» la deja sin nombre, como un visitante
const cuenta=n=>{const u=window.claude.use;window.claude.use=async x=>x==='user'?{id:async()=>'u1',name:async()=>n}:u(x)};
(async()=>{const b=await chromium.launch(),errs=[];
 const abre=async(vp,nombre)=>{const c=await b.newContext({viewport:vp,locale:'es-ES'});await c.addInitScript(mock);await c.addInitScript(cuenta,nombre);const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.goto(URL_);await p.waitForSelector('#view h1');await p.waitForTimeout(500);return p};
 const go=async(p,h)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(150)},h1=p=>p.locator('#view h1').textContent(),menu=async(p,t)=>{await p.click('#menu>summary');await p.locator('#menu section').locator('a,button').filter({has:p.locator(`b:text-is("${t}")`)}).click();await p.waitForTimeout(180)};
 await Promise.all([['p',{width:1280,height:860}],['pm',{width:390,height:844}]].map(async([n,vp])=>{
  const p=await abre(vp,'Marina Prueba Larga');
  // la barra, en su orden
  assert.deepEqual((await p.locator('#nav a').allTextContents()).map(x=>x.trim()),['Inicio','Porteros','Microciclo','Resultados','Mi equipo']);assert.equal(await p.locator('#nav a:visible').count(),5);
  // un portero real para que haya portada
  await go(p,'#porteros');await p.click('.add');await p.fill('#f-name','Portero de Prueba');await p.click('[data-a=save]');await p.waitForTimeout(200);await go(p,'#inicio');
  assert.equal(await h1(p),'Hola, Marina','saludo con el nombre de la cuenta');assert.deepEqual(await p.locator('.apps b').allTextContents(),['Microciclo','Sesión']);assert.equal(await p.locator('.hola [data-a=yo]').count(),0);
  assert(!/Marina/.test(await p.evaluate(()=>localStorage.db)),'el nombre de la cuenta no se guarda');
  // los dos accesos
  await p.click('.apps a >> nth=0');await p.waitForTimeout(150);assert.equal(await h1(p),'Microciclo');assert.equal(await p.locator('#nav a[aria-current=page]').textContent(),'Microciclo');
  await go(p,'#inicio');await p.click('.apps a >> nth=1');await p.waitForTimeout(150);assert.equal(await h1(p),'Sesiones');assert.equal(await p.locator('#nav a[aria-current=true]').textContent(),'Microciclo');
  // semanas: adelante, atrás y vuelta a hoy. La portada sigue en la semana actual
  await go(p,'#microciclo');const sem=()=>p.locator('.head p b').textContent(),hoy=await sem();await p.click('[data-a=wk][data-v="1"]');assert.notEqual(await sem(),hoy);await go(p,'#inicio');await go(p,'#microciclo');await p.click('[data-a=wk][data-v="0"]');assert.equal(await sem(),hoy);
  await p.click('.head [data-a=new-session]');await p.fill('#f-title','Sesión de hoy');await p.fill('#f-time','19:30');await p.click('[data-a=save]');await p.waitForTimeout(200);await go(p,'#microciclo');assert.equal(await p.locator('.micro li').count(),7);assert.match(await p.locator('.micro li.hoy').innerText(),/Sesión de hoy/);await p.click('.micro li.hoy a');await p.waitForTimeout(150);assert.equal(await h1(p),'Sesión de hoy');
  // el menú está arriba a la derecha y lleva a todo
  const r=await p.evaluate(()=>{const q=document.querySelector('#menu>summary').getBoundingClientRect();return [innerWidth-q.right,q.top]});assert(r[0]<48&&r[1]<20,'menú en la esquina: '+r);
  for(const [t,v] of [['Microciclo','Microciclo'],['Sesiones','Sesiones'],['Porteros','Porteros'],['Cargas','Cargas'],['Evaluación','Evaluación'],['Mi equipo','Mi equipo'],['Nueva sesión','Nueva sesión'],['Añadir portero','Nuevo portero'],['Nueva evaluación','Nueva evaluación'],['Añadir equipo','Nuevo equipo']]){await menu(p,t);assert.equal((await h1(p)).trim(),v,t);assert.equal(await p.evaluate(()=>document.getElementById('menu').open),false)}
  for(const [t,v] of [['Resultados','Resultados'],['Próximas jornadas','Próximas jornadas'],['Clasificación','Clasificación']]){await menu(p,t);await p.waitForSelector('[data-a=lg-tab]');assert.equal(await p.locator('[data-a=lg-tab][aria-pressed=true]').textContent(),v)}
  await p.click('#menu>summary');await p.waitForTimeout(80);const f=await p.evaluate(()=>{const d=document.querySelector('#menu>div'),q=d.getBoundingClientRect();return {dentro:q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,ancho:d.scrollWidth-d.clientWidth,n:d.querySelectorAll('a,button').length}});assert(f.dentro&&f.ancho<=0,JSON.stringify(f));await p.screenshot({path:S+n+'-menu.png'});await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.getElementById('menu').open),false);console.log(n,'opciones del menú:',f.n);
  await menu(p,'Descargar copia de seguridad');assert(await p.evaluate(()=>!!window.saved),'copia');
  // salir de un borrador desde el menú no lo pierde
  await go(p,'#sesiones');await p.click('.head [data-a=new-session]');await p.fill('#f-title','Borrador');await menu(p,'Sesiones');assert.match(await p.locator('#toast').innerText(),/sin guardar/);await p.click('#toast button');assert.equal(await p.inputValue('#f-title'),'Borrador');
  await menu(p,'Añadir portero');assert.match(await p.locator('#toast').innerText(),/sin guardar/);await p.click('#toast button');assert.equal(await p.inputValue('#f-title'),'Borrador');await p.click('[data-a=cancel]');
  // nombre propio: manda sobre el de la cuenta, se conserva al recargar y al cambiar de equipo, y se puede quitar
  await menu(p,'Tu nombre');assert.equal(await p.evaluate(()=>document.activeElement.id),'yo');await p.fill('#yo','  <b>Míster</b> ');await p.press('#yo','Enter');await p.waitForTimeout(200);await go(p,'#inicio');assert.equal(await h1(p),'Hola, <b>Míster</b>');await p.reload();await p.waitForTimeout(700);assert.equal(await h1(p),'Hola, <b>Míster</b>');
  await go(p,'#equipos');await p.locator('#view [data-a=new-team]').first().click();await p.waitForTimeout(400);await p.fill('#cq','moratalaz infantil');await p.waitForTimeout(150);await p.locator('.hits button').first().click();await p.click('[data-a=save]');await p.waitForTimeout(250);await p.reload();await p.waitForTimeout(700);assert.equal(await p.inputValue('#yo'),'<b>Míster</b>','el nombre sobrevive al cambio de equipo');assert.equal(await p.locator('#sw:visible').count(),1);
  await p.fill('#yo','');await p.press('#yo','Tab');await p.waitForTimeout(200);await go(p,'#inicio');assert.equal(await h1(p),'Hola, Marina');
  const o=await p.evaluate(()=>{const m=document.getElementById('main');return m.scrollWidth-m.clientWidth});assert(o<=0,'desborda');await p.screenshot({path:S+n+'-portada.png'});await p.context().close();
  // sin nombre en la cuenta: saluda sin nombre y ofrece escribirlo
  const q=await abre(vp,'');await go(q,'#porteros');await q.click('.add');await q.fill('#f-name','Otro');await q.click('[data-a=save]');await q.waitForTimeout(200);await go(q,'#inicio');assert.equal(await h1(q),'Hola');await q.click('.hola [data-a=yo]');await q.waitForTimeout(200);assert.equal(await q.evaluate(()=>document.activeElement.id),'yo');await q.context().close()}));
 console.log('ERR',errs.join('\n')||'ninguno');await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
