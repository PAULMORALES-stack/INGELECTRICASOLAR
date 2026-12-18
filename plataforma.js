// Plataforma local de la Calculadora IngEléctrica Solar PRO como app independiente.
// Dentro de claude.ai la página recibe estas funciones de Claude (window.claude); aquí se implementan
// en el propio dispositivo para que la app funcione sola y sin internet.
// shortcut: los datos viven en este dispositivo (localStorage); el paso 2 los pasa a un servidor con cuentas.
(function(){
  if(window.claude) return;
  const K="calcsolar-db";
  const leer=()=>{ try{ return JSON.parse(localStorage.getItem(K)||"{}"); }catch(e){ return {}; } };
  const escribir=d=>{ try{ localStorage.setItem(K,JSON.stringify(d)); return true; }catch(e){ return false; } };
  const oyentes={};
  const avisar=ruta=>(oyentes[ruta]||[]).forEach(f=>f());
  const snap=(id,d)=>({id,exists:d!==undefined,data:()=>d});

  function collection(ruta){
    const todos=()=>Object.entries(leer()[ruta]||{}).map(([id,d])=>snap(id,d));
    const consulta=(campo,dir,lim)=>({
      limit:n=>consulta(campo,dir,n),
      async get(){ return {docs:ordenar(todos(),campo,dir,lim)}; },
      onSnapshot(sig){
        const correr=()=>sig({docs:ordenar(todos(),campo,dir,lim)});
        (oyentes[ruta]=oyentes[ruta]||[]).push(correr); setTimeout(correr,0);
        return ()=>{ oyentes[ruta]=oyentes[ruta].filter(f=>f!==correr); };
      }
    });
    return {
      orderBy:(campo,dir)=>consulta(campo,dir),
      doc:id=>({
        async get(){ return snap(id,(leer()[ruta]||{})[id]); },
        async set(data){ const d=leer(); (d[ruta]=d[ruta]||{})[id]=JSON.parse(JSON.stringify(data));
          if(!escribir(d)) throw {code:"quota_exceeded",message:"No hay espacio en este dispositivo"}; avisar(ruta); },
        async update(data){ const d=leer(); if(!d[ruta]||!d[ruta][id]) throw {code:"not_found",message:"No existe"};
          Object.assign(d[ruta][id],data); escribir(d); avisar(ruta); },
        async delete(){ const d=leer(); if(d[ruta]) delete d[ruta][id]; escribir(d); avisar(ruta); }
      })
    };
    function ordenar(docs,campo,dir,lim){
      if(campo) docs.sort((a,b)=>{ const x=a.data()[campo], y=b.data()[campo]; return (x<y?-1:x>y?1:0)*(dir==="desc"?-1:1); });
      return lim?docs.slice(0,lim):docs;
    }
  }

  // En el celular abre el menú de compartir (WhatsApp, correo, Archivos); en el computador descarga el archivo
  const downloads={ async save({filename,data}){
    // algunos navegadores descartan el nombre si trae tildes, eñes o guiones largos
    filename=String(filename).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[–—]/g,"-").replace(/[^A-Za-z0-9 ._()-]/g,"").replace(/\s+/g," ").trim()||"archivo";
    const blob=data instanceof Blob?data:new Blob([data],{type:filename.endsWith(".csv")?"text/csv":"application/octet-stream"});
    const movil=/Android|iPhone|iPad/i.test(navigator.userAgent);
    if(movil && navigator.canShare){
      const f=new File([blob],filename,{type:blob.type||"application/pdf"});
      if(navigator.canShare({files:[f]})){
        try{ await navigator.share({files:[f],title:filename}); return {status:"saved"}; }
        catch(e){ if(e&&e.name==="AbortError") throw {code:"declined",message:"Cancelado"}; }
      }
    }
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename;
    document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500);
    return {status:"saved"};
  }};

  const user={ id:async()=>"local", isOwner:()=>true, canEdit:()=>true };
  window.claude={ use: async n => n==="db"?{collection} : n==="user"?user : n==="downloads"?downloads : null };
})();
