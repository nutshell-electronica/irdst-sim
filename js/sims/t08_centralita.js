/* Tema 8 · Centralitas telefónicas (RA5) */
(function(){
const B={
 ali:{n:"Fuente de alimentación",x:40,y:30,w:170,h:60,c:"#FF5D6C",d:"Convierte los 230 V de la red en las tensiones internas y la de −48 V para las extensiones analógicas. Suele ir con SAI para no quedarse sin teléfono si se va la luz."},
 cpu:{n:"Unidad de control (CPU y memoria)",x:330,y:30,w:200,h:60,c:"#B48CFF",d:"El «cerebro»: guarda la programación (plan de numeración, rutas, horarios) y decide qué hacer con cada llamada."},
 prg:{n:"Puerto de programación",x:650,y:30,w:170,h:60,c:"#9AA7C4",d:"Por aquí se programa la centralita: desde un PC (web, software del fabricante o consola) o desde un teléfono maestro."},
 ext:{n:"Tarjetas de líneas externas (enlaces)",x:40,y:150,w:190,h:150,c:"#FFB547",d:"Conectan con el operador: puertos FXO para líneas analógicas, accesos RDSI, puertos GSM/4G o troncales SIP por Internet."},
 mat:{n:"Unidad de conmutación (matriz)",x:330,y:150,w:200,h:150,c:"#55A8FF",d:"Une el camino entre quien llama y quien recibe: une una extensión con otra o con una línea externa. En una IP-PBX esto lo hace el software."},
 int:{n:"Tarjetas de extensiones",x:630,y:150,w:190,h:150,c:"#3BE39C",d:"Dan servicio a los teléfonos de la empresa: puertos FXS para teléfonos analógicos, extensiones digitales propietarias o extensiones IP (SIP)."},
 srv:{n:"Módulo de servicios",x:330,y:350,w:200,h:70,c:"#5EEAD4",d:"Servicios asociados: música en espera, buzón de voz, operadora automática (IVR), grabación, megafonía, listín…"}};
const CALLS={
 int:{n:"Llamada interna 201 → 202",steps:[["int","El 201 descuelga: la tarjeta de extensiones detecta el bucle cerrado."],["cpu","La CPU da tono y recoge los dígitos «202». Busca en el plan de numeración: es una extensión."],["mat","La matriz conecta el puerto del 201 con el del 202."],["int","La tarjeta de extensiones hace sonar el 202. Al descolgar, hablan."]]},
 sal:{n:"Llamada saliente 201 → 0 + exterior",steps:[["int","El 201 descuelga y marca 0 (prefijo de línea externa)."],["cpu","La CPU consulta la ruta de salida: ¿qué línea está libre? ¿tiene permiso el 201?"],["mat","La matriz une la extensión con una línea externa libre."],["ext","La tarjeta de enlaces toma la línea del operador y envía el número marcado."]]},
 ent:{n:"Llamada entrante con operadora automática",steps:[["ext","Llega una llamada del operador por una línea externa."],["cpu","La CPU mira la programación: horario de oficina → operadora automática."],["srv","El IVR atiende: «Pulse 1 para ventas, 2 para soporte…». El cliente pulsa 2."],["mat","La matriz pasa la llamada al grupo de soporte."],["int","Suenan las extensiones del grupo de soporte."]]},
 ret:{n:"Llamada retenida con música en espera",steps:[["int","Durante una llamada, el 203 pulsa «retener»."],["cpu","La CPU aparca la llamada."],["srv","El módulo de servicios envía la música en espera al cliente."],["mat","La matriz mantiene la línea externa unida a la fuente de música hasta que el 203 la recupera."]]}};
const DEV=[["Teléfono analógico de la recepción","FXS"],["Línea analógica de Movistar","FXO"],["Teléfono IP de un despacho","LAN"],["Troncal SIP del operador por fibra","WAN"],["Fax antiguo","FXS"],["Pasarela GSM con tarjeta SIM","FXO"]];
const IFS={FXS:"Puerto FXS (extensión analógica)",FXO:"Puerto FXO (línea analógica)",LAN:"Switch PoE de la LAN",WAN:"Puerto WAN / Internet"};
const TYPES=[["Usa teléfonos de toda la vida y conmuta las señales eléctricas tal cual. Hoy casi no se instala.","an"],["Digitaliza la voz y la conmuta en una matriz digital (TDM). Usa teléfonos propietarios.","dig"],["Tiene tarjetas para líneas y teléfonos analógicos/digitales Y también extensiones IP.","hib"],["Es un programa (por ejemplo Asterisk) instalado en un PC o máquina virtual.","sw"],["No hay equipo en la empresa: la centralita la da un proveedor por Internet y se paga por extensión.","nube"]];
const TN={an:"Analógica",dig:"Digital",hib:"Híbrida",sw:"Software (IP-PBX)",nube:"Virtual / en la nube"};

App.reg({id:"centralita",tema:8,order:1,icon:"🔀",title:"Por dentro de la centralita",
 ce:["RA5.a","RA5.b","RA5.c","RA5.e","RA5.f"],
 goal:"Las partes (bloques funcionales) de una centralita PBX y qué hace cada una cuando se hace una llamada; cómo se conectan las líneas y los teléfonos (FXS, FXO, IP) y qué tipos de centralitas hay.",
 how:["Pestaña <b>Bloques</b>: pulsa cada bloque para saber qué hace.","Elige una <b>llamada</b> y pulsa ▶: verás qué bloques intervienen, paso a paso.","Pestaña <b>Conexiones</b>: elige a qué interfaz va cada equipo.","Pestaña <b>Tipos</b>: lee la descripción y elige qué tipo de centralita es."],
 missions:["Pulsa los 7 bloques de la centralita para conocer su función.","Simula los 4 tipos de llamada.","Conecta cada equipo a su interfaz correcta (FXS, FXO, LAN o WAN).","Clasifica correctamente las 5 centralitas."],
 key:`<p>Bloques: <b>alimentación</b>, <b>control</b> (CPU), <b>conmutación</b>, <b>tarjetas de enlaces</b> (líneas externas), <b>tarjetas de extensiones</b> y <b>servicios</b>. </p><p><b>FXS</b> da línea (tensión y timbre) a un teléfono analógico. <b>FXO</b> recibe una línea del operador. Truco: el teléfono se enchufa en la «S», la línea en la «O».</p><p>Servicios <b>integrados</b>: voz y datos, CTI, VoIP entre sedes, distribución de llamadas. Servicios <b>asociados</b>: mensajería, música, megafonía, grabación, listín.</p>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="b">Bloques</button><button data-t="c">Conexiones</button><button data-t="t">Tipos</button></div>
   <div id="pb"><div class="ctrls"><select id="cl">${Object.entries(CALLS).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join("")}</select><button class="btn pri" id="go">▶ Simular llamada</button><span class="readout" id="seen"></span></div>
    <svg id="sv" viewBox="0 0 860 440" style="width:100%"></svg><div class="explain" id="ex">Pulsa un bloque o simula una llamada.</div></div>
   <div id="pc" hidden></div><div id="pt" hidden></div>`;
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));["b","c","t"].forEach(k=>el.querySelector("#p"+k).hidden=k!==b.dataset.t)};
  const ex=h=>el.querySelector("#ex").innerHTML=h;let seen=new Set(),calls=new Set(),hl=null,busy=false;
  function draw(){let s=`<rect x="20" y="10" width="820" height="425" rx="16" fill="none" stroke="#3a4a72" stroke-dasharray="6 6"/><text x="30" y="430" fill="#7E8BA8" font-size="12" class="mono">PBX</text>`;
   const L=(a,b)=>{const A=B[a],C=B[b];s+=`<line x1="${A.x+A.w/2}" y1="${A.y+A.h/2}" x2="${C.x+C.w/2}" y2="${C.y+C.h/2}" stroke="#3a4a72" stroke-width="3"/>`};
   L("ext","mat");L("mat","int");L("cpu","mat");L("mat","srv");L("cpu","prg");L("ali","cpu");
   s+=`<line x1="20" y1="225" x2="40" y2="225" stroke="#FFB547" stroke-width="4"/><text transform="translate(12 225) rotate(-90)" text-anchor="middle" fill="#FFB547" font-size="12">operador</text><line x1="820" y1="225" x2="842" y2="225" stroke="#3BE39C" stroke-width="4"/><text transform="translate(852 225) rotate(90)" text-anchor="middle" fill="#3BE39C" font-size="12">teléfonos</text>`;
   Object.entries(B).forEach(([k,b])=>{const on=hl===k;s+=`<g class="bk" data-k="${k}" style="cursor:pointer"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${on?b.c:"#121b33"}" fill-opacity="${on?.9:1}" stroke="${b.c}" stroke-width="${seen.has(k)?3:1.5}"/>
    <foreignObject x="${b.x+6}" y="${b.y+4}" width="${b.w-12}" height="${b.h-8}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:flex;align-items:center;justify-content:center;text-align:center;font:600 14px 'IBM Plex Sans',sans-serif;color:${on?"#04120B":"#EEF2FA"}">${b.n}${seen.has(k)?" ✓":""}</div></foreignObject></g>`});
   if(B.ext&&!hl){}
   el.querySelector("#sv").innerHTML=s;el.querySelector("#seen").textContent=`Bloques vistos: ${seen.size}/7 · llamadas: ${calls.size}/4`}
  el.querySelector("#sv").onclick=e=>{if(busy)return;const g=e.target.closest(".bk");if(!g)return;const k=g.dataset.k;seen.add(k);hl=k;draw();ex(`<b>${B[k].n}</b>: ${B[k].d}`);if(seen.size===7)api.done(0)};
  el.querySelector("#go").onclick=async()=>{if(busy)return;busy=true;const k=el.querySelector("#cl").value,c=CALLS[k];
   for(let i=0;i<c.steps.length;i++){const [b,t]=c.steps[i];hl=b;draw();ex(`<b>Paso ${i+1}/${c.steps.length} · ${B[b].n}</b><br>${t}`);await new Promise(r=>api.later(r,2300))}
   hl=null;draw();ex(`✓ «${c.n}» completada. Prueba otro tipo de llamada.`);calls.add(k);if(calls.size===4)api.done(1);draw();busy=false};
  draw();
  /* conexiones */
  const pc=el.querySelector("#pc");const ans={};
  pc.innerHTML=`<p>Una pequeña empresa tiene estos equipos. Elige a qué interfaz de la centralita híbrida se conecta cada uno.</p>
   <table class="t">${DEV.map((d,i)=>`<tr><td>${d[0]}</td><td><select data-i="${i}"><option value="">— elige —</option>${Object.entries(IFS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></td><td class="r" id="r${i}"></td></tr>`).join("")}</table>
   <svg viewBox="0 0 860 150" style="width:100%;margin-top:12px"><rect x="330" y="30" width="200" height="90" rx="10" fill="#121b33" stroke="#55A8FF"/><text x="430" y="80" text-anchor="middle" fill="#EEF2FA" font-size="15" font-weight="600">Centralita híbrida</text>
   ${[["FXO",340,"#FFB547"],["WAN",390,"#FFB547"],["FXS",440,"#3BE39C"],["LAN",490,"#3BE39C"]].map(p=>`<rect x="${p[1]-16}" y="104" width="32" height="14" fill="${p[2]}"/><text x="${p[1]}" y="140" text-anchor="middle" fill="${p[2]}" font-size="12" class="mono">${p[0]}</text>`).join("")}
   <text x="150" y="70" text-anchor="middle" fill="#FFB547" font-size="13">← lado operador (líneas)</text><text x="700" y="70" text-anchor="middle" fill="#3BE39C" font-size="13">lado usuarios (extensiones) →</text></svg>
   <div class="explain" id="cex">Recuerda: el <b>teléfono</b> va al FXS (la centralita le da tensión) y la <b>línea</b> del operador al FXO.</div>`;
  pc.querySelectorAll("select").forEach(s=>s.onchange=()=>{const i=+s.dataset.i,ok=s.value===DEV[i][1];ans[i]=ok;pc.querySelector("#r"+i).innerHTML=s.value?(ok?'<b class="ok">✓</b>':'<b class="bad">✗</b>'):"";
   if(s.value&&!ok)pc.querySelector("#cex").innerHTML={FXS:"Un puerto FXS da tensión y timbre: sirve para conectar terminales analógicos (teléfono, fax), no líneas.",FXO:"Un puerto FXO espera recibir tensión de una línea: sirve para líneas del operador o pasarelas GSM.",LAN:"La LAN es para equipos IP de la empresa (teléfonos IP alimentados por PoE).",WAN:"La WAN conecta con Internet: por ahí llegan las troncales SIP."}[s.value];
   if(DEV.every((d,j)=>ans[j]))api.done(2)});
  /* tipos */
  const pt=el.querySelector("#pt");const ta={};
  pt.innerHTML=`<p>Lee cada descripción y elige el tipo de centralita.</p>${TYPES.map((t,i)=>`<div class="ctrls" style="border-bottom:1px dashed var(--ln);padding-bottom:8px"><span style="flex:1;min-width:260px">${i+1}. ${t[0]}</span><select data-i="${i}"><option value="">— tipo —</option>${Object.entries(TN).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><b id="t${i}" style="width:20px"></b></div>`).join("")}`;
  pt.querySelectorAll("select").forEach(s=>s.onchange=()=>{const i=+s.dataset.i,ok=s.value===TYPES[i][1];ta[i]=ok;pt.querySelector("#t"+i).innerHTML=ok?'<span class="ok">✓</span>':'<span class="bad">✗</span>';if(TYPES.every((t,j)=>ta[j]))api.done(3)});
 }});
})();
