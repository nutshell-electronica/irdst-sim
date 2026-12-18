/* Tema 6 · Prevención de riesgos laborales y protección ambiental (RA9) */
(function(){
const EPI={casco:["⛑️","Casco"],gafas:["🥽","Gafas de protección"],gais:["🧤","Guantes aislantes"],gmec:["🧤","Guantes anticorte"],calz:["🥾","Calzado de seguridad"],arnes:["🦺","Arnés anticaídas"],audi:["🎧","Protección auditiva"],masc:["😷","Mascarilla"],esd:["⌚","Pulsera antiestática"],ropa:["👕","Ropa de trabajo"]};
const TASKS=[
 {n:"Tender cable por el falso techo subido a una escalera (2,5 m)",ico:"🪜",need:["casco","calz","ropa","gmec"],no:["arnes"],why:{casco:"golpes con la estructura del techo y caída de objetos",calz:"caída de herramientas sobre los pies",ropa:"engancharse con salientes",gmec:"cortes con los perfiles metálicos"},note:"Por debajo de 3,5 m con escalera bien apoyada no suele exigirse arnés, pero sí las 3 reglas de la escalera: apoyo firme, ángulo de 75° y no subir al último peldaño."},
 {n:"Cortar y conectorizar fibra óptica",ico:"🔦",need:["gafas","ropa"],no:["gais"],why:{gafas:"las astillas de fibra saltan a los ojos y el láser invisible puede dañarlos",ropa:"las astillas se clavan en la ropa"},note:"Los restos de fibra se recogen en un recipiente cerrado. Nunca mires el extremo de una fibra con luz."},
 {n:"Taladrar una pared de ladrillo para fijar la canaleta",ico:"🔩",need:["gafas","audi","masc","gmec","calz"],no:[],why:{gafas:"proyección de polvo y trozos de ladrillo",audi:"el taladro supera los 85 dB",masc:"polvo en suspensión",gmec:"golpes y cortes",calz:"caída de la herramienta"},note:"Antes de taladrar, detecta si hay tubos o cables empotrados."},
 {n:"Cambiar una tarjeta de la centralita con la alimentación conectada al rack",ico:"🔌",need:["esd","ropa"],no:["gais"],why:{esd:"una descarga electrostática destruye la tarjeta",ropa:"ropa de algodón, sin sintéticos que acumulen electricidad"},note:"Lo correcto es apagar el equipo si el fabricante no permite cambio en caliente. Las líneas pueden tener −48 V y 75 V al llamar."}];
const RULES=["Cortar todas las fuentes de tensión (corte visible)","Bloquear los aparatos de corte y señalizarlos","Verificar la ausencia de tensión","Poner a tierra y en cortocircuito","Señalizar y delimitar la zona de trabajo"];
const BINS={pap:["📦","Papel y cartón","#4C6A8C"],env:["🧴","Envases y plásticos","#C08A2B"],raee:["🖥️","RAEE (aparatos eléctricos)","#7D5A8C"],pil:["🔋","Pilas y baterías","#B8432F"],fib:["🫙","Restos de fibra (recipiente cerrado)","#2E8B8B"],cob:["🧲","Cable y metales (gestor autorizado)","#4F8A57"]};
const ITEMS=[["Caja de cartón del switch","pap"],["Bolsas y bridas de plástico","env"],["Switch averiado","raee"],["Batería del SAI agotada","pil"],["Recortes de fibra óptica","fib"],["Recortes de cable UTP","cob"],["Teléfono IP roto","raee"],["Manuales de papel viejos","pap"],["Pilas del tester","pil"],["Tornillos y tuercas enjauladas sobrantes","cob"]];
const HAZ=[{x:140,y:335,r:60,t:"Cable atravesando el paso: riesgo de tropiezo. Hay que llevarlo por canaleta o cubrirlo.",ok:0},{x:418,y:180,r:60,t:"Escalera apoyada en una estantería con ruedas e inclinada: puede deslizarse.",ok:0},{x:660,y:300,r:52,t:"Regleta sobrecargada con regletas en cascada: riesgo de incendio.",ok:0},{x:300,y:250,r:34,t:"Restos de fibra sobre la mesa: se clavan en la piel y los ojos.",ok:0},{x:780,y:150,r:34,t:"Extintor tapado por cajas: debe estar siempre accesible y señalizado.",ok:0},{x:520,y:390,r:40,t:"Herramientas y recortes por el suelo: el orden y la limpieza son el primer factor de prevención.",ok:0}];

App.reg({id:"prl",tema:6,order:1,icon:"⛑️",title:"Trabaja seguro: EPI, reglas de oro y residuos",
 ce:["RA9.a","RA9.b","RA9.c","RA9.d","RA9.f","RA9.g","RA9.h"],
 goal:"Identificar los riesgos de nuestras tareas, elegir los equipos de protección adecuados, aplicar las cinco reglas de oro antes de tocar una instalación eléctrica y separar bien los residuos.",
 how:["Pestaña <b>Equipa al técnico</b>: elige una tarea, marca los EPI que llevarías y pulsa <b>Comprobar</b>.","Pestaña <b>Reglas de oro</b>: pulsa los pasos en el orden correcto.","Pestaña <b>Residuos</b>: pulsa un residuo y luego su contenedor.","Pestaña <b>Caza peligros</b>: pulsa en el dibujo del taller todo lo que sea peligroso."],
 missions:["Equipa correctamente al técnico en las 4 tareas.","Ordena las 5 reglas de oro sin fallos.","Clasifica todos los residuos en su contenedor.","Encuentra los 6 peligros del taller."],
 key:`<p><b>Jerarquía de la prevención</b>: eliminar el riesgo → protección colectiva → EPI (lo último). <b>5 reglas de oro</b>: cortar, bloquear, verificar, tierra y cortocircuito, señalizar. En telefonía: −48 V en reposo y unos 75 V alternos al sonar el timbre. Los aparatos eléctricos rotos son <b>RAEE</b>; las baterías del SAI van a su gestor.</p><code class="f">Riesgo = probabilidad × consecuencias</code>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="e">Equipa al técnico</button><button data-t="r">Reglas de oro</button><button data-t="w">Residuos</button><button data-t="h">Caza peligros</button></div><div id="pe"></div><div id="pr" hidden></div><div id="pw" hidden></div><div id="ph" hidden></div>`;
  const P={e:el.querySelector("#pe"),r:el.querySelector("#pr"),w:el.querySelector("#pw"),h:el.querySelector("#ph")};
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));for(const k in P)P[k].hidden=k!==b.dataset.t};
  /* EPI */
  let ti=0,sel=new Set(),solved=new Set();
  function epi(){const t=TASKS[ti];P.e.innerHTML=`<div class="ctrls">${TASKS.map((x,i)=>`<button class="btn ${i===ti?"on":""}" data-i="${i}">${solved.has(i)?"✓ ":""}${x.ico} Tarea ${i+1}</button>`).join("")}</div>
   <h3>${t.ico} ${t.n}</h3><p class="note">¿Qué EPI necesita? Marca todos los necesarios (y no te pases: un EPI inadecuado también es un error).</p>
   <div class="cards">${Object.entries(EPI).map(([k,v])=>`<div class="chipbtn ${sel.has(k)?"sel":""}" data-k="${k}"><span class="e">${v[0]}</span>${v[1]}</div>`).join("")}</div>
   <div class="ctrls" style="margin-top:12px"><button class="btn pri" id="ck">Comprobar</button></div><div class="explain" id="ex">Marca los EPI y pulsa Comprobar.</div>`;
   P.e.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ti=+b.dataset.i;sel=new Set();epi()});
   P.e.querySelectorAll(".chipbtn").forEach(c=>c.onclick=()=>{const k=c.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);c.classList.toggle("sel")});
   P.e.querySelector("#ck").onclick=()=>{const miss=t.need.filter(k=>!sel.has(k)),bad=[...sel].filter(k=>t.no.includes(k)),extra=[...sel].filter(k=>!t.need.includes(k)&&!t.no.includes(k));
    let h="";if(!miss.length&&!bad.length){h=`<b class="ok">✓ ¡Bien equipado!</b> `+t.need.map(k=>`<b>${EPI[k][1]}</b>: ${t.why[k]}.`).join(" ")+(extra.length?` <span class="warnc">(${extra.map(k=>EPI[k][1]).join(", ")} no hace(n) falta, pero no molestan.)</span>`:"")+` <i>${t.note}</i>`;solved.add(ti);if(solved.size===4)api.done(0)}
    else{if(miss.length)h+=`<b class="bad">✗ Te falta:</b> ${miss.map(k=>`${EPI[k][1]} (${t.why[k]})`).join("; ")}. `;if(bad.length)h+=`<b class="bad">✗ No es adecuado:</b> ${bad.map(k=>EPI[k][1]).join(", ")}${k_note(bad,ti)}. `}
    P.e.querySelector("#ex").innerHTML=h;P.e.querySelectorAll("[data-i]").forEach((b,i)=>b.textContent=(solved.has(i)?"✓ ":"")+TASKS[i].ico+" Tarea "+(i+1))}}
  const k_note=(bad,i)=>bad.includes("gais")?" (los guantes aislantes son para trabajos en tensión eléctrica; aquí quitan tacto y no protegen del riesgo real)":bad.includes("arnes")?" (a esta altura y con escalera no es necesario; lo importante es usar bien la escalera)":"";
  epi();
  /* reglas de oro */
  let seq=[],errs=0;const sh=U.shuffle(RULES.map((r,i)=>i));
  function rules(){P.r.innerHTML=`<p>Vas a trabajar en el cuadro que alimenta el armario. Pulsa los pasos <b>en el orden correcto</b>:</p>
   <div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${sh.map(i=>`<div class="chipbtn ${seq.includes(i)?"sel":""}" data-i="${i}" style="min-height:70px">${seq.includes(i)?`<b style="color:#4F8A57;font-size:22px">${seq.indexOf(i)+1}</b><br>`:""}${RULES[i]}</div>`).join("")}</div>
   <div class="ctrls" style="margin-top:12px"><button class="btn" id="rr">↺ Empezar de nuevo</button></div><div class="explain" id="rex">${seq.length===5?(errs?`<b class="warnc">Completado con ${errs} fallo(s).</b> Repite para hacerlo sin fallos.`:'<b class="ok">✓ ¡Perfecto! Así se trabaja sin tensión de forma segura.</b>'):"Paso "+(seq.length+1)+" de 5…"}</div>`;
   P.r.querySelectorAll(".chipbtn").forEach(c=>c.onclick=()=>{const i=+c.dataset.i;if(seq.includes(i))return;if(i===seq.length){seq.push(i);if(seq.length===5&&!errs)api.done(1);rules()}else{errs++;c.classList.add("wrong");P.r.querySelector("#rex").innerHTML=`<b class="bad">✗ Ese no va ahora.</b> ${["Lo primero siempre es quitar la tensión.","Después de cortar, hay que impedir que alguien vuelva a conectar.","Antes de tocar, comprueba con el detector que de verdad no hay tensión.","Antes de señalizar, se protege contra tensiones inesperadas con tierra y cortocircuito.","Lo último es señalizar la zona."][seq.length]}`;setTimeout(()=>c.classList.remove("wrong"),700)}});
   P.r.querySelector("#rr").onclick=()=>{seq=[];errs=0;rules()}}
  rules();
  /* residuos */
  let left=ITEMS.map((x,i)=>i),pick=null;
  function waste(){P.w.innerHTML=`<p>Al acabar la instalación hay que dejarlo todo limpio. Pulsa un residuo y después su contenedor.</p>
   <div class="cards">${left.map(i=>`<div class="chipbtn ${pick===i?"sel":""}" data-i="${i}">${ITEMS[i][0]}</div>`).join("")||'<b class="ok">✓ ¡Todo clasificado!</b>'}</div>
   <div class="cards" style="margin-top:14px;grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">${Object.entries(BINS).map(([k,b])=>`<div class="chipbtn bin" data-k="${k}" style="border-color:${b[2]};min-height:90px"><span class="e">${b[0]}</span>${b[1]}</div>`).join("")}</div><div class="explain" id="wex">Quedan ${left.length} residuos.</div>`;
   P.w.querySelectorAll("[data-i]").forEach(c=>c.onclick=()=>{pick=+c.dataset.i;waste()});
   P.w.querySelectorAll(".bin").forEach(c=>c.onclick=()=>{if(pick==null)return;const it=ITEMS[pick];if(it[1]===c.dataset.k){left=left.filter(x=>x!==pick);pick=null;waste();if(!left.length)api.done(2)}else{c.classList.add("wrong");P.w.querySelector("#wex").innerHTML=`<b class="bad">✗ «${it[0]}» no va en ${BINS[c.dataset.k][1]}.</b> ${{raee:"Si funciona con electricidad y está roto, es un RAEE.",pil:"Pilas y baterías tienen metales pesados: contenedor propio.",fib:"La fibra rota es vidrio afilado: recipiente cerrado.",cob:"El cable lleva cobre: se recicla por un gestor autorizado.",pap:"El cartón y el papel van juntos.",env:"Plásticos y bolsas al de envases."}[it[1]]}`;setTimeout(()=>c.classList.remove("wrong"),700)}})}
  waste();
  /* caza peligros */
  let found=new Set();
  function hz(){P.h.innerHTML=`<p>Este taller tiene <b>6 peligros</b>. Pulsa sobre cada uno. Encontrados: <b>${found.size}/6</b></p><svg id="sc" viewBox="0 0 860 440" style="width:100%;cursor:crosshair">${scene()}</svg><div class="explain" id="hex">Busca con atención…</div>`;
   P.h.querySelector("#sc").onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)*860/r.width,y=(e.clientY-r.top)*440/r.height;const i=HAZ.findIndex(h=>Math.hypot(h.x-x,h.y-y)<h.r);
    if(i>=0){const nw=!found.has(i);found.add(i);hz();P.h.querySelector("#hex").innerHTML=(nw?"⚠ ":"")+HAZ[i].t;if(found.size===6)api.done(3)}else P.h.querySelector("#hex").innerHTML="Ahí no hay peligro. Sigue buscando."}}
  function scene(){let s=`<rect width="860" height="440" fill="#F1EFEA"/><rect y="360" width="860" height="80" fill="#ECE9E3"/>`;
   s+=`<rect x="230" y="210" width="200" height="16" fill="#6b4f2a"/><rect x="240" y="226" width="10" height="130" fill="#6b4f2a"/><rect x="410" y="226" width="10" height="130" fill="#6b4f2a"/><text x="290" y="205" text-anchor="middle" fill="#3F4340" font-size="12">mesa de trabajo</text>`;
   s+=`<g stroke="#2F4A66" stroke-width="1.5">${[0,1,2,3,4,5].map(i=>`<line x1="${280+i*9}" y1="${245+(i%2)*4}" x2="${290+i*9}" y2="${240+(i%3)*5}"/>`).join("")}</g>`;
   s+=`<rect x="360" y="60" width="110" height="220" fill="#D6D2CA" stroke="#A8A59C"/><circle cx="372" cy="290" r="8" fill="#111"/><circle cx="458" cy="290" r="8" fill="#111"/><text x="415" y="55" text-anchor="middle" fill="#3F4340" font-size="12">estantería con ruedas</text>`;
   s+=`<g transform="rotate(-28 430 250)"><rect x="420" y="40" width="8" height="300" fill="#c9a227"/><rect x="460" y="40" width="8" height="300" fill="#c9a227"/>${[0,1,2,3,4,5,6].map(i=>`<rect x="420" y="${70+i*40}" width="48" height="6" fill="#c9a227"/>`).join("")}</g>`;
   s+=`<path d="M20 340 C120 300 160 370 260 345" stroke="#C08A2B" stroke-width="6" fill="none"/>`;
   s+=`<rect x="600" y="300" width="90" height="18" rx="4" fill="#e8ecf3"/><rect x="660" y="318" width="70" height="16" rx="4" fill="#e8ecf3"/>${[0,1,2,3].map(i=>`<path d="M${610+i*20} 300 C${610+i*20} 270 ${600+i*30} 260 ${590+i*35} 240" stroke="#333" stroke-width="4" fill="none"/>`).join("")}`;
   s+=`<rect x="765" y="110" width="30" height="70" rx="10" fill="#B8432F"/><rect x="740" y="140" width="80" height="60" fill="#8a6a3d" stroke="#5a4320"/><rect x="750" y="190" width="70" height="50" fill="#9c7a48" stroke="#5a4320"/>`;
   s+=`<g fill="#696C69"><rect x="470" y="380" width="40" height="8" transform="rotate(20 490 384)"/><rect x="520" y="395" width="30" height="6"/><circle cx="560" cy="385" r="6"/></g><path d="M480 400 q20 -10 40 0 t40 0" stroke="#3D7BFF" stroke-width="3" fill="none"/>`;
   s+=`<rect x="60" y="80" width="120" height="160" fill="#E2DFD8" stroke="#A8A59C"/><text x="120" y="70" text-anchor="middle" fill="#3F4340" font-size="12">armario rack (bien)</text><rect x="680" y="40" width="60" height="40" fill="#4F8A57"/><text x="710" y="66" text-anchor="middle" fill="#FFFFFF" font-size="20">🚪</text><text x="710" y="96" text-anchor="middle" fill="#4F8A57" font-size="11">salida (bien)</text>`;
   HAZ.forEach((h,i)=>{if(found.has(i))s+=`<circle cx="${h.x}" cy="${h.y}" r="${h.r}" fill="none" stroke="#B8432F" stroke-width="4"/><text x="${h.x+h.r-6}" y="${h.y-h.r+10}" font-size="20">⚠️</text>`});return s}
  hz();
 }});
})();
