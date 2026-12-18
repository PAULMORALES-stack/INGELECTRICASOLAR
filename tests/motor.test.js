// Pruebas del motor de cálculo (sin navegador): node tests/motor.test.js
// Toma el bloque entre // CALC-START y // CALC-END de index.html para probar exactamente el código de la app.
const fs=require('fs'), path=require('path'), A=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const bloque=html.slice(html.indexOf('// CALC-START'),html.indexOf('// CALC-END'));
const {calc}=new Function(bloque+'\nreturn {calc};')();
const base={consumo:350,cobertura:100,tarifa:920,pico:3.5,hsp:4.2,pr:0.8,wp:650,voc:50.1,vmp:41.6,isc:16.34,kvoc:-0.25,kvmp:-0.29,noct:45,tmin:5,tmax:30,
  vmppt:500,vmin:120,nmppt:2,imppt:22,etainv:0.93,vac:240,respaldo:40,dias:1,ahbat:100,ckwp:4200000,ckwh:2600000,inc:6,deg:0.5,quim:"lfp",vbanco:48,
  ldc:20,lac:10,lbat:2,pexc:0,trenta:0,subs:130,fin:0,tasa:18,plazo:48,estrato:"4",auto:40,cv:10,area:0,vidabat:12,om:1,repinv:12,tdesc:10,mo:20,tram:1500000,margen:25,tipo:"ongrid"};
let n=0; const t=(nombre,fn)=>{ fn(); n++; console.log('✔',nombre); };
const b=calc(base);
t('strings iguales y dentro de los límites del inversor',()=>{ A(b.strOk); A.equal(b.np,b.nStrings*b.panPorStr); A(b.panPorStr*b.vocCold<=500); A(b.panPorStr*b.vmpHot>=120); });
t('factura por estrato: subsidio solo hasta subsistencia, contribución 20 %',()=>{
  A.equal(Math.round(calc({...base,estrato:"1",tarifa:1000}).facAntes),130*400+220*1000);
  A.equal(Math.round(calc({...base,estrato:"6",tarifa:1000}).facAntes),420000); });
t('orientación norte 30° pierde 14 % y pide más paneles',()=>{ const r=calc({...base,orient:"norte",incl:30}); A(Math.abs(r.fOr-0.86)<1e-9); A(r.kwpReq>b.kwpReq*1.15); });
t('autoconsumo: negocio de día > casa sola de día; baterías lo suben',()=>{ const d=calc({...base,perfilc:"dia"}), no=calc({...base,perfilc:"noche"}), h=calc({...base,tipo:"hibrido",perfilc:"noche"});
  A(d.autoEf>no.autoEf); A(h.autoEf>no.autoEf); A(d.perm1<no.perm1); });
t('banco en serie: 4 × 12 V equivale a 1 × 48 V con la misma energía',()=>{ const a=calc({...base,tipo:"hibrido"}), s=calc({...base,tipo:"hibrido",batSerie:4});
  A.equal(s.bat.nBat,4*a.bat.nPar); A.equal(s.bat.kwhInst,a.bat.kwhInst); });
t('arranque de motores dimensiona el inversor con baterías',()=>A(calc({...base,tipo:"hibrido",surge:12}).invKw>=6-1e-9));
t('off-grid se diseña con el mes de menos sol',()=>{ const p=[1.18,1.17,1.08,.95,.9,.86,.88,.93,.98,.98,1,1.09]; A(calc({...base,tipo:"offgrid",perfil:p}).kwpReq>calc({...base,tipo:"offgrid"}).kwpReq*1.1); });
t('off-grid contra planta diésel',()=>{ const o=calc({...base,tipo:"offgrid",compoff:"diesel",kwhgal:7,acpm:10500}); A(o.diesel); A(Math.abs(o.facAntes-350/7*10500)<1e-6); });
t('IVA 19 % sube la inversión y alarga el retorno',()=>{ const i=calc({...base,iva:"19"}); A(Math.abs(i.inversion-b.inversion*1.19)<1e-6); A(i.payback>b.payback); });
t('crédito: cuota con tasa E.A. convertida a mensual',()=>{ const f=calc({...base,fin:80}), im=Math.pow(1.18,1/12)-1; A(Math.abs(f.cuota-f.prestamo*im/(1-Math.pow(1+im,-48)))<1e-6); });
t('LCOE sin O&M ni reposiciones a 0 % = inversión / energía',()=>{ const l=calc({...base,om:0,repinv:0,tdesc:0}); const kwh=[...Array(25)].reduce((s,_,a)=>s+l.genMes*12*Math.pow(.995,a),0); A(Math.abs(l.lcoe-l.inversion/kwh)<1e-6); });
t('conductores cumplen ampacidad y caída de tensión',()=>b.cables.forEach(c=>A(c.amp>=c.iDis&&c.caida<=c.lim)));
console.log(`\n${n} pruebas del motor pasaron`);
