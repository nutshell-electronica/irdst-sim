/* Tema 3 · Infraestructuras de red: el armario (RA3) */
(function(){
const EL={
 fan:{n:"Bandeja de ventilación",u:1,c:"#5EEAD4",heat:0,ico:"❄"},
 fib:{n:"Bandeja de fibra óptica",u:1,c:"#FF8C2A",heat:0,ico:"◎"},
 pp:{n:"Patch panel 24 puertos",u:1,c:"#9AA7C4",heat:0,ico:"▦"},
 gd:{n:"Guía pasacables",u:1,c:"#596685",heat:0,ico:"≡"},
 sw:{n:"Switch 24 puertos",u:1,c:"#3BE39C",heat:6,ico:"⇄"},
 rt:{n:"Router",u:1,c:"#B48CFF",heat:4,ico:"⤧"},
 pdu:{n:"Regleta PDU",u:1,c:"#FFB547",heat:0,ico:"⏻"},
 sai:{n:"SAI (2 U)",u:2,c:"#FF5D6C",heat:5,ico:"🔋"}
};
const NU=12,UH=34,X0=70,Y0=30,RW=330;
App.reg({id:"armario",tema:3,order:1,icon:"🗄️",title:"Monta el armario de comunicaciones",
 ce:["RA3.a","RA3.d","RA3.e","RA3.f"],
 goal:"Cómo se distribuye un rack para aprovechar el espacio, ventilar bien y parchear con orden: cada elemento tiene su sitio y su porqué.",
 how:["Pestaña <b>Distribuir</b>: pulsa un elemento de la lista y luego la altura (U) donde quieres ponerlo. Pulsa un elemento ya colocado para quitarlo.","A la derecha se comprueban las reglas en directo: intenta ponerlas todas en verde.","Pestaña <b>Parchear</b>: pulsa un puerto del patch panel y luego un puerto del switch para poner un latiguillo, según la hoja de trabajo."],
 missions:["Coloca en el armario todos los elementos de la lista.","Cumple todas las reglas de distribución (todo en verde).","Consigue que la temperatura estimada del armario baje de 30 °C.","Parchea las tres tomas de la hoja de trabajo en los puertos correctos del switch.","Haz el parcheo completo sin ningún error, a la primera (si fallas, pulsa «Quitar latiguillos» y repite)."],
 key:`<code class="f">1 U = 44,45 mm (1,75″) · ancho estándar 19″</code><p>De arriba abajo, una distribución típica: <b>ventilación</b> arriba (el aire caliente sube), <b>bandeja de fibra</b> cerca de la entrada de cables, <b>patch panel</b>, <b>guía</b> y <b>switch</b> juntos (latiguillos cortos), <b>router</b>, y abajo la <b>PDU</b> y el <b>SAI</b> (lo más pesado, abajo). Deja huecos para ampliar.</p>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="d">Distribuir</button><button data-t="p">Parchear</button></div>
  <div id="pd"><div style="display:grid;grid-template-columns:200px minmax(0,1fr) 260px;gap:12px;align-items:start">
   <div id="lst"></div><svg id="rk" viewBox="0 0 470 ${Y0*2+NU*UH+20}" style="width:100%;max-height:560px"></svg><div><div class="readout" id="rules"></div><div class="readout" id="info" style="margin-top:10px"></div></div></div>
   <div class="explain" id="ex">Pulsa un elemento de la lista de la izquierda.</div></div>
  <div id="pp" hidden></div>`;
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));el.querySelector("#pd").hidden=b.dataset.t!=="d";el.querySelector("#pp").hidden=b.dataset.t!=="p"};
  const ex=h=>el.querySelector("#ex").innerHTML=h;
  let slots=Array(NU).fill(null),pick=null;// slots[0] = U12 (arriba)
  const posOf=k=>slots.indexOf(k);
  function list(){el.querySelector("#lst").innerHTML=Object.entries(EL).map(([k,e])=>{const placed=posOf(k)>=0;return `<div class="chipbtn ${pick===k?"sel":""}" data-k="${k}" style="margin-bottom:6px;text-align:left;opacity:${placed?.35:1};border-left:6px solid ${e.c}"><b>${e.ico}</b> ${e.n}</div>`}).join("")}
  function draw(){let s=`<rect x="${X0-22}" y="${Y0-14}" width="${RW+44}" height="${NU*UH+28}" rx="8" fill="#1a2238" stroke="#3a4a72" stroke-width="3"/>`;
   for(let i=0;i<NU;i++){const y=Y0+i*UH;s+=`<g class="u" data-i="${i}" style="cursor:pointer"><rect x="${X0}" y="${y}" width="${RW}" height="${UH-2}" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.08)"/><text x="${X0-10}" y="${y+21}" text-anchor="end" font-size="12" fill="#7E8BA8" class="mono">${NU-i}U</text><circle cx="${X0+8}" cy="${y+UH/2}" r="3" fill="#4a5578"/><circle cx="${X0+RW-8}" cy="${y+UH/2}" r="3" fill="#4a5578"/></g>`}
   const done=new Set();slots.forEach((k,i)=>{if(!k||done.has(k))return;done.add(k);const e=EL[k],y=Y0+i*UH,h=e.u*UH-2;
    s+=`<g class="it" data-k="${k}" style="cursor:pointer"><rect x="${X0+14}" y="${y}" width="${RW-28}" height="${h}" rx="4" fill="#0f1730" stroke="${e.c}" stroke-width="2"/>`;
    if(k==="pp"||k==="sw")for(let j=0;j<12;j++)s+=`<rect x="${X0+110+j*16}" y="${y+9}" width="11" height="${h-18}" rx="2" fill="${k==="sw"?"#123a2a":"#2a3352"}" stroke="${e.c}" stroke-width=".6"/>`;
    if(k==="fan")for(let j=0;j<4;j++)s+=`<circle cx="${X0+200+j*30}" cy="${y+h/2}" r="11" fill="none" stroke="${e.c}"/><path d="M${X0+200+j*30-7} ${y+h/2}h14M${X0+200+j*30} ${y+h/2-7}v14" stroke="${e.c}" class="blink"/>`;
    s+=`<text x="${X0+24}" y="${y+h/2+5}" font-size="13" fill="${e.c}" font-weight="600">${e.ico} ${k==="pp"||k==="sw"?e.n.split(" ")[0]:e.n}</text></g>`});
   // aire caliente
   const T=temp();s+=`<text x="${X0+RW+30}" y="${Y0+10}" font-size="12" fill="#FF8A95">aire</text><text x="${X0+RW+30}" y="${Y0+24}" font-size="12" fill="#FF8A95">caliente ↑</text>`;
   s+=`<rect x="${X0+RW+30}" y="${Y0+40}" width="16" height="${NU*UH-60}" rx="8" fill="url(#tg)"/><defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T>32?"#FF5D6C":"#FFB547"}"/><stop offset="1" stop-color="#55A8FF"/></linearGradient></defs>`;
   el.querySelector("#rk").innerHTML=s;rules()}
  function temp(){let h=0;Object.keys(EL).forEach(k=>{if(posOf(k)>=0)h+=EL[k].heat});const f=posOf("fan");let t=24+h*1.0;if(f===0)t-=12;else if(f>0)t-=4;return t}
  function rules(){const p=posOf,allIn=Object.keys(EL).every(k=>p(k)>=0);
   const R=[
    ["Ventilación en lo más alto (el calor sube)",p("fan")===0],
    ["Bandeja de fibra en la parte superior, cerca de la entrada",p("fib")>=0&&p("fib")<=3],
    ["Guía pasacables entre patch panel y switch",p("gd")>=0&&p("pp")>=0&&p("sw")>=0&&Math.abs(p("gd")-p("pp"))===1&&Math.abs(p("gd")-p("sw"))===1],
    ["SAI abajo del todo (es lo que más pesa)",p("sai")===NU-2],
    ["PDU en la parte baja, cerca del SAI",p("pdu")>=7&&p("pdu")<NU-2],
    ["Router cerca del switch (a 2 U o menos)",p("rt")>=0&&p("sw")>=0&&Math.abs(p("rt")-p("sw"))<=2],
    ["Queda al menos 1 U libre para ampliar",slots.filter(x=>!x).length>=1]];
   const ok=R.filter(r=>r[1]).length,T=temp(),used=slots.filter(Boolean).length;
   el.querySelector("#rules").innerHTML=`<div class="lbl" style="margin-bottom:6px">Reglas · ${ok}/${R.length}</div>`+R.map(r=>`<div class="${r[1]?"ok":"bad"}" style="font-size:13px;margin:4px 0">${r[1]?"✓":"✗"} ${r[0]}</div>`).join("");
   el.querySelector("#info").innerHTML=`Altura: ${NU} U = ${NU} · 44,45 = <b>${U.fmt(NU*44.45,1)} mm</b><br>Ocupadas: <b>${used} U</b> · libres: <b>${NU-used} U</b><br>Temperatura estimada: <b class="${T>32?"bad":T>=30?"warnc":"ok"}">${U.fmt(T,0)} °C</b>`;
   if(allIn)api.done(0);if(allIn&&ok===R.length)api.done(1);if(allIn&&T<30)api.done(2)}
  el.querySelector("#lst").onclick=e=>{const c=e.target.closest(".chipbtn");if(!c)return;const k=c.dataset.k;if(posOf(k)>=0){ex("Ese elemento ya está colocado. Púlsalo en el armario para quitarlo.");return}pick=k;list();ex(`<b>${EL[k].n}</b> (${EL[k].u} U). Pulsa la altura del armario donde quieres ponerlo.`)};
  el.querySelector("#rk").onclick=e=>{const it=e.target.closest(".it");if(it&&!pick){const k=it.dataset.k;slots=slots.map(x=>x===k?null:x);list();draw();ex(`Has quitado: ${EL[k].n}.`);return}
   const u=e.target.closest(".u")||e.target.closest(".it");if(!pick)return;let i;if(u&&u.dataset.i!=null)i=+u.dataset.i;else{const pt=e.target.ownerSVGElement||e.target;const r=el.querySelector("#rk").getBoundingClientRect();i=Math.floor(((e.clientY-r.top)/r.height*(Y0*2+NU*UH+20)-Y0)/UH)}
   const e2=EL[pick];if(i<0||i+e2.u>NU){ex("No cabe ahí.");return}for(let j=0;j<e2.u;j++)if(slots[i+j]){ex("⚠ Ese hueco ya está ocupado. Quita primero lo que hay.");return}
   for(let j=0;j<e2.u;j++)slots[i+j]=pick;const why={fan:"La ventilación extrae el aire caliente, que se acumula arriba.",fib:"La fibra del operador suele entrar por arriba; la bandeja protege los empalmes.",pp:"Al patch panel llegan los cables de las tomas (cableado horizontal).",gd:"La guía ordena los latiguillos entre el panel y el switch.",sw:"El switch reparte la red; va junto al panel para usar latiguillos cortos.",rt:"El router une la red local con Internet.",pdu:"La PDU reparte la corriente a los equipos del armario.",sai:"El SAI mantiene los equipos encendidos si se va la luz. Es muy pesado."}[pick];
   ex(`Colocado: <b>${e2.n}</b> en ${NU-i}U. ${why}`);pick=null;list();draw()};
  list();draw();
  /* --- parcheo --- */
  const pp=el.querySelector("#pp");
  const ORDER=[["A02","Aula 2 · PC profesor",1],["A05","Despacho",4],["A08","Impresora",6]];let errs=0;
  pp.innerHTML=`<div class="ctrls"><div class="readout"><b>Hoja de trabajo</b> · ${ORDER.map(o=>`toma <b>${o[0]}</b> (${o[1]}) → switch puerto <b>${o[2]}</b>`).join(" · ")}</div><button class="btn" id="pc">Quitar latiguillos</button></div>
   <svg id="ps" viewBox="0 0 860 330" style="width:100%"></svg><div class="explain" id="pex">Pulsa un puerto del patch panel (arriba) y después un puerto del switch (abajo).</div>`;
  let cords=[],sel=null;const PX=i=>150+i*70;
  function pdraw(){let s=`<rect x="100" y="30" width="660" height="70" rx="6" fill="#1a2238" stroke="#9AA7C4"/><text x="110" y="24" fill="#9AA7C4" font-size="13" class="mono">PATCH PANEL · panel A</text>
   <rect x="100" y="135" width="660" height="40" rx="4" fill="#141b30" stroke="#596685"/><text x="430" y="160" text-anchor="middle" fill="#7E8BA8" font-size="13">guía pasacables</text>
   <rect x="100" y="210" width="660" height="70" rx="6" fill="#102a22" stroke="#3BE39C"/><text x="110" y="300" fill="#3BE39C" font-size="13" class="mono">SWITCH</text>`;
   for(let i=0;i<9;i++){const x=PX(i),lab="A0"+(i+1);s+=`<g class="pp" data-i="${i}" style="cursor:pointer"><rect x="${x-18}" y="45" width="36" height="30" rx="3" fill="${sel===i?"#3BE39C":"#0b1224"}" stroke="#9AA7C4"/><text x="${x}" y="92" text-anchor="middle" font-size="12" fill="#EEF2FA" class="mono">${lab}</text></g>`;
    s+=`<g class="swp" data-i="${i}" style="cursor:pointer"><rect x="${x-18}" y="225" width="36" height="30" rx="3" fill="#0b1224" stroke="#3BE39C"/><text x="${x}" y="272" text-anchor="middle" font-size="12" fill="#EEF2FA" class="mono">${i+1}</text></g>`}
   cords.forEach(([a,b],k)=>{const x1=PX(a),x2=PX(b);s+=`<path d="M${x1} 75 C${x1} 155 ${x2} 155 ${x2} 225" stroke="${["#FFB547","#55A8FF","#FF5D6C","#B48CFF","#5EEAD4"][k%5]}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>`});
   pp.querySelector("#ps").innerHTML=s}
  function pcheck(){const ok=ORDER.every(o=>cords.some(([a,b])=>"A0"+(a+1)===o[0]&&b+1===o[2]));const extra=cords.length>ORDER.length;
   if(ok&&!extra){api.done(3);if(!errs)api.done(4);pp.querySelector("#pex").innerHTML="✓ Hoja de trabajo completada"+(errs?" (con "+errs+" error(es) por el camino: repite para hacerlo a la primera).":" a la primera.")+" Fíjate en que los latiguillos van cortos y sin cruzarse: así se localiza cualquier puerto de un vistazo. Después se etiqueta cada latiguillo con su toma."}
   else if(extra)pp.querySelector("#pex").innerHTML="⚠ Has puesto más latiguillos de los que pide la hoja."}
  pp.querySelector("#ps").onclick=e=>{const a=e.target.closest(".pp"),b=e.target.closest(".swp");
   if(a){sel=+a.dataset.i;pdraw();pp.querySelector("#pex").innerHTML=`Toma A0${sel+1} elegida. Ahora pulsa el puerto del switch.`;return}
   if(b&&sel!=null){const j=+b.dataset.i;cords=cords.filter(c=>c[0]!==sel&&c[1]!==j);cords.push([sel,j]);const o=ORDER.find(o=>o[0]==="A0"+(sel+1));
    pp.querySelector("#pex").innerHTML=o?(o[2]===j+1?`✓ A0${sel+1} → puerto ${j+1}, como pide la hoja.`:(errs++,`✗ La hoja dice que A0${sel+1} va al puerto ${o[2]}, no al ${j+1}.`)):(errs++,`⚠ La toma A0${sel+1} no está en la hoja de trabajo.`);sel=null;pdraw();pcheck()}};
  pp.querySelector("#pc").onclick=()=>{cords=[];errs=0;pdraw()};
  pdraw();
 }});
})();
