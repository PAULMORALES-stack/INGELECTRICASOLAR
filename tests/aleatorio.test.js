// 300 combinaciones al azar por todas las pestañas: node tests/aleatorio.test.js [url]
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(process.argv[2]||'http://127.0.0.1:8765/'); await pg.click('[data-m=experto]');
  let seed=11; const R=()=>(seed=(seed*16807)%2147483647)/2147483647; const malos=[];
  for(let it=0;it<300;it++){
    await pg.evaluate(({r})=>{ let i=0; const rnd=()=>r[i++%r.length], set=(id,v)=>{ document.getElementById(id).value=v; };
      const pick=id=>{ const o=[...document.getElementById(id).options].map(o=>o.value); set(id,o[Math.floor(rnd()*o.length)]); };
      document.querySelector(`[data-t="${["ongrid","hibrido","offgrid"][Math.floor(rnd()*3)]}"]`).click();
      ["modo","estrato","quim","vac","perfilc","orient","compoff","iva","usecat"].forEach(pick);
      pick("ciudad"); document.getElementById("ciudad").dispatchEvent(new Event("change")); document.getElementById("quim").dispatchEvent(new Event("change"));
      pick("selPan"); document.getElementById("selPan").dispatchEvent(new Event("change"));
      set("consumo",Math.round(20+rnd()*4000)); set("pesos",Math.round(10000+rnd()*3e6)); set("dias",[0.5,1,2,3][Math.floor(rnd()*4)]);
      set("respaldo",[10,40,80,100][Math.floor(rnd()*4)]); set("fin",[0,50,100][Math.floor(rnd()*3)]); set("cobertura",[50,100,150][Math.floor(rnd()*3)]);
      set("incl",Math.round(rnd()*45)); set("sombra",[0,5,25][Math.floor(rnd()*3)]);
      if(rnd()<.3){ document.getElementById("aparato").value=String(Math.floor(rnd()*40)); document.getElementById("addload").click(); }
      document.getElementById("f").dispatchEvent(new Event("input")); },{r:[...Array(40)].map(R)});
    for(const v of ["resumen","dinero","tecnico","materiales","tramites"]){ const btn=await pg.$(`.vtabs [data-v="${v}"]`); if(await btn.isVisible()) await btn.click(); }
    const txt=await pg.evaluate(()=>document.querySelector('.sheet').textContent+document.querySelector('.bar').textContent+[...document.querySelectorAll('.sheet svg')].map(s=>s.outerHTML).join(""));
    const m=txt.match(/NaN|Infinity|undefined|\[object/); if(m) malos.push(it);
  }
  console.log(`300 combinaciones · errores de JavaScript: ${errs.length} · valores inválidos en pantalla: ${malos.length}`);
  await b.close(); process.exit(errs.length||malos.length?1:0); })();
