// Prueba de punta a punta de la app: node tests/e2e.test.js [url]   (servir la carpeta con: python3 -m http.server 8765)
const {chromium}=require('playwright'); const fs=require('fs'); const assert=require('assert');
const URL_APP=process.argv[2]||'http://127.0.0.1:8765/';
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
  const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  const ok=m=>console.log('✔',m);
  await pg.goto(URL_APP); await pg.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:10000}).catch(()=>{});
  await pg.reload(); await pg.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:10000});
  ok('service worker activo');
  assert.match(await pg.textContent('#b-kwp'),/kWp/); ok('calcula al abrir: '+await pg.textContent('#b-kwp'));

  // Empresa
  await pg.click('#cfg-open');
  await pg.fill('#emp-nombre','IngEléctrica Solar SAS'); await pg.fill('#emp-nit','901.234.567-8'); await pg.fill('#emp-tel','310 000 0000');
  await pg.fill('#emp-validez','10'); await pg.fill('#emp-margen','30'); await pg.fill('#emp-pago','50 % anticipo y 50 % al entregar.');
  // Catálogo: panel nuevo
  await pg.click('.cfg-tabs [data-c=pan]'); await pg.click('#cfg-add');
  const fila=pg.locator('#cfg-tablas tbody tr').first();
  const ins=fila.locator('input'); await ins.nth(0).fill('Panel Prueba 700W'); await ins.nth(1).fill('700'); await ins.nth(2).fill('50'); await ins.nth(3).fill('18'); await ins.nth(4).fill('300000'); await ins.nth(5).check();
  // CSV de inversores: actualiza uno existente y agrega uno nuevo
  await pg.click('.cfg-tabs [data-c=inv]');
  const primero=await pg.inputValue('#cfg-tablas tbody tr:first-child td.nom input');
  fs.writeFileSync('/tmp/inv.csv',`Nombre;Tipo;Potencia (W);V batería;Precio;Verificado\n${primero};On-grid;3000;0;999999;sí\nInversor CSV 8 kW;Híbrido;8000;48;4500000;sí\n;;;;;\n`);
  await pg.setInputFiles('#cfg-csv','/tmp/inv.csv'); await pg.waitForTimeout(150);
  const st=await pg.textContent('#cfg-st'); assert.match(st,/1 actualizados, 1 agregados/); ok('CSV: '+st);
  await pg.click('#cfg-save'); await pg.waitForTimeout(100);
  ok('guardar: '+await pg.textContent('#toast'));
  assert.equal(await pg.inputValue('#margen'),'30'); ok('margen de la empresa aplicado al proyecto');
  const opciones=await pg.$$eval('#selPan option',o=>o.map(x=>x.textContent)); assert(opciones.some(t=>t.includes('Panel Prueba 700W'))); ok('panel nuevo en la lista');
  await pg.click('[data-m=experto]');
  const v=await pg.$$eval('#selPan option',o=>o.find(x=>x.textContent.includes('Panel Prueba')).value); await pg.selectOption('#selPan',v); await pg.dispatchEvent('#selPan','change');
  assert.match(await pg.textContent('#catinfo'),/Panel Prueba 700W/); assert.match(await pg.textContent('#b-np'),/700 W/); ok('cotiza con el panel nuevo: '+await pg.textContent('#b-np'));

  // PDF por descarga y contenido
  const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#pdf')]); const ruta='/tmp/prop-app.pdf'; await dl.saveAs(ruta);
  const txt=require('child_process').execSync('pdftotext '+ruta+' -').toString();
  assert.match(txt,/901\.234\.567-8/); assert.match(txt,/10 días/); assert.match(txt,/50 % anticipo/); assert.match(txt,/310 000 0000/); ok('PDF con NIT, validez 10 días, forma de pago y contacto ('+dl.suggestedFilename()+')');
  // historial en el dispositivo
  await pg.click('.vtabs [data-v=tramites]'); await pg.waitForTimeout(100);
  assert.equal(await pg.$$eval('#hist-body tbody tr',x=>x.length),1); ok('cotización guardada en el historial');
  await pg.fill('#cliente','Cliente que se cambia'); await pg.dispatchEvent('#cliente','input');
  await pg.reload(); await pg.click('.vtabs [data-v=tramites]'); await pg.waitForTimeout(150);
  assert.equal(await pg.$$eval('#hist-body tbody tr',x=>x.length),1); ok('historial y catálogo siguen tras recargar');
  await pg.click('[data-abrir]'); await pg.waitForTimeout(100);
  assert.notEqual(await pg.inputValue('#cliente'),'Cliente que se cambia'); ok('abrir cotización restaura el proyecto');
  // sin internet
  await ctx.setOffline(true); await pg.reload(); await pg.waitForTimeout(300);
  assert.match(await pg.textContent('#b-kwp'),/kWp/); assert(await pg.evaluate(()=>!!window.jspdf)); ok('funciona sin internet (con generador de PDF)');
  await ctx.setOffline(false);
  console.log(errs.length?'✘ errores: '+errs.join(' | '):'✔ sin errores de JavaScript'); await b.close(); process.exit(errs.length?1:0);
})().catch(e=>{console.error('✘',e.message);process.exit(1)});
