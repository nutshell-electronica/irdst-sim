/* IRDST·SIM · núcleo: rutas, vistas, misiones, siglas, paneles */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const D=window.DATA, SIMS=[], KEY="irdstsim.v1";
let prog={}; try{prog=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}};
let cleanups=[];

function h(tag,attrs={},html=""){const e=document.createElement(tag);for(const k in attrs){if(k==="class")e.className=attrs[k];else if(k.startsWith("on"))e.addEventListener(k.slice(2),attrs[k]);else e.setAttribute(k,attrs[k])}if(html!=null)e.innerHTML=html;return e}
function toast(msg,kind="ok"){const t=$("#toast");t.className="on "+kind;t.innerHTML=msg;clearTimeout(t._h);t._h=setTimeout(()=>t.className="",3200)}
function xp(){let n=0;for(const k in prog)n+=prog[k].filter(Boolean).length*10;$("#xp").textContent="⚡ "+n+" XP"}
function simDone(s){const p=prog[s.id]||[];return p.filter(Boolean).length}
function temaSims(n){return SIMS.filter(s=>s.tema===n)}
function ceChips(list){return list.map(c=>{const [ra,l]=c.split(".");const t=D.RA[ra]&&D.RA[ra].ce[l]||"";return `<span class="ce" title="${ra} ${l}) ${t}">${ra}·${l}</span>`}).join("")}

/* ---------- vistas ---------- */
function viewHome(){
 const tot=SIMS.reduce((a,s)=>a+s.missions.length,0),dn=SIMS.reduce((a,s)=>a+simDone(s),0);
 return `<section class="hero">
  <div class="htxt">
   <div class="kick">IRDST · Infraestructuras de Redes de Datos y Sistemas de Telefonía · 1º GM</div>
   <h1>Aprende redes y telefonía<br><span>tocando, probando y equivocándote</span></h1>
   <p class="lead">Diez temas, una simulación (o dos) para cada uno. Mueve, conecta, mide y cumple las <b>misiones</b> de cada simulación: cada misión te enseña una idea clave de los resultados de aprendizaje (RA) del módulo.</p>
   <div class="how3">
    <div><b>1</b>Elige un tema</div><div><b>2</b>Abre una simulación y lee «Cómo se usa»</div><div><b>3</b>Completa las misiones: ⚡ +10 XP cada una</div>
   </div>
   <div class="pbar big"><i style="width:${tot?dn/tot*100:0}%"></i><span>${dn} / ${tot} misiones</span></div>
  </div>
  <div class="hart">${heroSVG()}</div>
 </section>
 <h2 class="sec">Los 10 temas</h2>
 <section class="grid temas">${D.TEMAS.map(t=>{const ss=temaSims(t.n),tt=ss.reduce((a,s)=>a+s.missions.length,0),dd=ss.reduce((a,s)=>a+simDone(s),0);
  return `<a class="tcard" href="#t${t.n}" style="--c:${t.c}"><div class="tn">${String(t.n).padStart(2,"0")}</div><div class="ti">${t.ico}</div>
   <h3>${t.t}</h3><p>${t.d}</p><div class="tra">${t.ra.map(r=>`<span class="ra">${r}</span>`).join("")}<span class="ns">${ss.length} sim.</span></div>
   <div class="pbar"><i style="width:${tt?dd/tt*100:0}%"></i></div></a>`}).join("")}</section>
 <section class="tip"><b>Consejo:</b> las palabras con subrayado de puntos (como <span class="sgx">RSSI</span> o <span class="sgx">PBX</span>) son siglas: pasa el ratón o tócalas para ver qué significan. El botón <b>Siglas</b> de arriba abre el glosario completo con fórmulas, y el botón <b>RA</b> muestra qué se evalúa en cada tema.</section>`;
}
function heroSVG(){return `<svg viewBox="0 0 520 380" class="anim-hero">
 <defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#55A8FF"/><stop offset="1" stop-color="#3BE39C"/></linearGradient></defs>
 <rect x="200" y="40" width="120" height="170" rx="10" fill="#141d36" stroke="#3a4a72"/>
 ${[0,1,2,3,4,5].map(i=>`<rect x="212" y="${54+i*25}" width="96" height="16" rx="3" fill="${["#2a3658","#1f6f52","#2a3658","#3b2e6b","#2a3658","#5a4316"][i]}"/>${i==1?[0,1,2,3,4,5,6,7].map(j=>`<circle cx="${222+j*11}" cy="${62+i*25}" r="2.4" fill="#3BE39C" class="blink" style="animation-delay:${j*.17}s"/>`).join(""):""}`).join("")}
 <g stroke="url(#hg)" stroke-width="3" fill="none" stroke-linecap="round">
  <path d="M212 110 C120 110 120 290 70 300" class="flow"/><path d="M308 110 C420 110 400 290 450 300" class="flow"/><path d="M260 210 L260 300" class="flow"/></g>
 <g><rect x="30" y="290" width="80" height="54" rx="6" fill="#1a2444" stroke="#55A8FF"/><rect x="40" y="298" width="60" height="34" rx="3" fill="#0d1428"/><text x="70" y="320" fill="#55A8FF" font-size="13" text-anchor="middle" font-family="JetBrains Mono">PC</text></g>
 <g><rect x="225" y="300" width="70" height="44" rx="8" fill="#1a2444" stroke="#FFB547"/><text x="260" y="327" fill="#FFB547" font-size="20" text-anchor="middle">☎</text></g>
 <g transform="translate(450 310)"><circle r="12" fill="#1a2444" stroke="#5EEAD4"/><path d="M-22 -16a30 30 0 0 1 44 0M-32 -26a44 44 0 0 1 64 0" stroke="#5EEAD4" stroke-width="2.5" fill="none" class="wave"/></g>
 <circle r="5" fill="#EEF2FA" class="pkt"><animateMotion dur="2.6s" repeatCount="indefinite" path="M212 110 C120 110 120 290 70 300"/></circle>
 <circle r="5" fill="#FFB547"><animateMotion dur="2s" repeatCount="indefinite" path="M260 210 L260 300"/></circle>
 <circle r="5" fill="#5EEAD4"><animateMotion dur="3s" repeatCount="indefinite" path="M308 110 C420 110 400 290 450 300"/></circle>
</svg>`}

function viewTema(n){
 const t=D.TEMAS.find(x=>x.n===n); if(!t)return viewHome();
 const ss=temaSims(n); const used=new Set(); ss.forEach(s=>s.ce.forEach(c=>used.add(c)));
 return `<section class="thead" style="--c:${t.c}"><div class="tn big">${String(n).padStart(2,"0")}</div><div>
  <div class="kick">Tema ${n} · ${t.ra.join(" · ")} · ${t.h} h</div><h1>${t.t}</h1><p class="lead gl-scan">${t.d}</p></div></section>
  <h2 class="sec">Simulaciones de este tema</h2>
  <section class="grid sims">${ss.map(s=>`<a class="scard" href="#s/${s.id}" style="--c:${t.c}"><div class="sico">${s.icon||"▶"}</div><div><h3>${s.title}</h3><p class="gl-scan">${s.goal}</p>
   <div class="tra">${ceChips(s.ce)}</div><div class="pbar"><i style="width:${simDone(s)/s.missions.length*100}%"></i><span>${simDone(s)} / ${s.missions.length} misiones</span></div></div></a>`).join("")||"<p>Próximamente.</p>"}</section>
  <h2 class="sec">¿Qué se evalúa? Resultados de aprendizaje del tema</h2>
  <section class="racards">${t.ra.map(r=>`<div class="racard gl-scan"><div class="rah"><span class="ra">${r}</span> ${D.RA[r].t}</div><ul>${Object.entries(D.RA[r].ce).map(([l,x])=>`<li class="${used.has(r+"."+l)?"on":""}"><b>${l})</b> ${x}${used.has(r+"."+l)?' <em>✓ se practica aquí</em>':''}</li>`).join("")}</ul></div>`).join("")}</section>
  <p class="note">Los criterios marcados con ✓ se trabajan con las simulaciones de este tema. El resto se trabaja en el taller y en las prácticas.</p>
  <div class="pager">${n>1?`<a href="#t${n-1}">◀ Tema ${n-1}</a>`:"<span></span>"}<a href="#inicio">Inicio</a>${n<10?`<a href="#t${n+1}">Tema ${n+1} ▶</a>`:"<span></span>"}</div>`;
}

function viewSim(id){
 const s=SIMS.find(x=>x.id===id); if(!s)return null;
 const t=D.TEMAS.find(x=>x.n===s.tema), i=SIMS.indexOf(s), pv=SIMS[i-1], nx=SIMS[i+1];
 const p=prog[s.id]||[];
 const wrap=h("div",{class:"simview",style:`--c:${t.c}`});
 wrap.innerHTML=`<div class="shead"><div><div class="kick">Tema ${t.n} · ${t.t}</div><h1>${s.icon||""} ${s.title}</h1></div><div class="tra">${ceChips(s.ce)}</div></div>
 <div class="slay"><div class="stage" id="stage"></div>
 <aside class="side">
  <details open class="box goal"><summary>🎯 Qué vas a entender</summary><div class="gl-scan">${s.goal}</div></details>
  <details open class="box"><summary>🖐️ Cómo se usa</summary><ol class="gl-scan">${s.how.map(x=>`<li>${x}</li>`).join("")}</ol></details>
  <details open class="box mis"><summary>🏁 Misiones <span id="mcount">${p.filter(Boolean).length}/${s.missions.length}</span></summary><ul id="mlist" class="gl-scan">${s.missions.map((m,k)=>`<li class="${p[k]?"done":""}"><i></i><span>${m}</span></li>`).join("")}</ul>
   <button class="lnk" id="mreset" title="Borra el progreso de esta simulación">Reiniciar misiones</button></details>
  ${s.key?`<details class="box key"><summary>📌 La clave (para el examen)</summary><div class="gl-scan">${s.key}</div></details>`:""}
 </aside></div>
 <div class="pager">${pv?`<a href="#s/${pv.id}">◀ ${pv.title}</a>`:"<span></span>"}<a href="#t${t.n}">Tema ${t.n}</a>${nx?`<a href="#s/${nx.id}">${nx.title} ▶</a>`:"<span></span>"}</div>`;
 return {wrap,s};
}

function api(s){
 return {
  done(k){prog[s.id]=prog[s.id]||[];if(prog[s.id][k])return;prog[s.id][k]=true;save();xp();
   const li=$$("#mlist li")[k];if(li){li.classList.add("done","flash")}
   $("#mcount").textContent=prog[s.id].filter(Boolean).length+"/"+s.missions.length;
   toast("🏁 ¡Misión cumplida! <b>+10 XP</b><br><small>"+s.missions[k]+"</small>");
   if(prog[s.id].filter(Boolean).length===s.missions.length)setTimeout(()=>toast("🏆 ¡Has completado todas las misiones de «"+s.title+"»!","gold"),3400)},
  isDone:k=>!!(prog[s.id]||[])[k],
  toast, h,
  onLeave(fn){cleanups.push(fn)},
  every(fn,ms){const id=setInterval(fn,ms);cleanups.push(()=>clearInterval(id));return id},
  later(fn,ms){const id=setTimeout(fn,ms);cleanups.push(()=>clearTimeout(id));return id},
  loop(fn){let on=true,last=performance.now();const f=t=>{if(!on)return;fn((t-last)/1000,t);last=t;requestAnimationFrame(f)};requestAnimationFrame(f);cleanups.push(()=>on=false)},
  scan:el=>scanSiglas(el)
 };
}

/* ---------- router ---------- */
function route(){
 cleanups.forEach(f=>{try{f()}catch(e){}});cleanups=[];
 const app=$("#app"),hs=location.hash.slice(1)||"inicio";app.innerHTML="";window.scrollTo(0,0);
 let crumbs=`<a href="#inicio">Inicio</a>`;
 if(hs.startsWith("s/")){const r=viewSim(hs.slice(2));if(r){app.appendChild(r.wrap);const t=r.s.tema;crumbs+=` <i>›</i> <a href="#t${t}">Tema ${t}</a> <i>›</i> <span>${r.s.title}</span>`;
   $("#mreset").onclick=()=>{delete prog[r.s.id];save();xp();route()};
   try{r.s.render($("#stage"),api(r.s))}catch(e){console.error(e);$("#stage").innerHTML='<p class="bad">Error al cargar la simulación: '+e.message+'</p>'}
   document.title=r.s.title+" · IRDST·SIM";}else app.innerHTML=viewHome()}
 else if(/^t\d+$/.test(hs)){const n=+hs.slice(1);app.innerHTML=viewTema(n);crumbs+=` <i>›</i> <span>Tema ${n}</span>`;document.title="Tema "+n+" · IRDST·SIM"}
 else{app.innerHTML=viewHome();document.title="IRDST·SIM · Simulador de Redes de Datos y Telefonía"}
 $("#crumbs").innerHTML=crumbs; $$(".gl-scan",app).forEach(scanSiglas); $$(".sgx").forEach(e=>{e.className="sg";e.dataset.k=e.textContent});
}

/* ---------- siglas ---------- */
const esc=s=>s.replace(/[.*+?^${}()|[\]\\\/-]/g,"\\$&"),byK={};D.GL.forEach(e=>byK[e.k]=e);
const RX=new RegExp("(?<![A-Za-zÀ-ÿ0-9.])("+D.GL.slice().sort((a,b)=>b.k.length-a.k.length).map(e=>"(?:"+(e.re||esc(e.k))+")").join("|")+")(?![A-Za-zÀ-ÿ0-9])","g");
function keyOf(m){if(byK[m])return m;const e=D.GL.find(e=>e.re&&new RegExp("^(?:"+e.re+")$").test(m));return e&&e.k}
function scanSiglas(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>(!n.nodeValue.trim()||n.parentElement.closest("svg,canvas,script,style,.sg,kbd,code,input,select,textarea,button,.nosg"))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
 nodes.forEach(n=>{const s=n.nodeValue;RX.lastIndex=0;if(!RX.test(s))return;RX.lastIndex=0;const fr=document.createDocumentFragment();let last=0,m;
  while((m=RX.exec(s))){const k=keyOf(m[1]);if(m.index>last)fr.appendChild(document.createTextNode(s.slice(last,m.index)));
   if(k){const sp=document.createElement("span");sp.className="sg";sp.dataset.k=k;sp.textContent=m[1];fr.appendChild(sp)}else fr.appendChild(document.createTextNode(m[1]));last=m.index+m[1].length}
  if(last<s.length)fr.appendChild(document.createTextNode(s.slice(last)));n.parentNode.replaceChild(fr,n)});
}
let pinned=false;const pop=$("#sgpop");
function showPop(el){const e=byK[el.dataset.k];if(!e)return;pop.innerHTML="<b>"+e.k+"</b>"+(e.x?"<i>"+e.x+"</i>":"")+"<span>"+e.es+"</span>"+(e.f?"<code>"+e.f+"</code>":"");pop.classList.add("on");
 const r=el.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;let y=r.top-ph-10;if(y<8)y=r.bottom+10;pop.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.left+r.width/2-pw/2))+"px";pop.style.top=y+"px"}
document.addEventListener("mouseover",e=>{const s=e.target.closest&&e.target.closest(".sg");if(s&&!pinned)showPop(s)});
document.addEventListener("mouseout",e=>{if(e.target.closest&&e.target.closest(".sg")&&!pinned)pop.classList.remove("on")});
document.addEventListener("click",e=>{const s=e.target.closest(".sg");if(s){showPop(s);pinned=true;e.preventDefault()}else{pinned=false;pop.classList.remove("on")}});

/* ---------- paneles ---------- */
function openPanel(html){const p=$("#panel");p.innerHTML='<div class="pin"><button class="x" title="Cerrar (Esc)">✕</button>'+html+"</div>";p.hidden=false;$(".x",p).onclick=closePanel;p.onclick=e=>{if(e.target===p)closePanel()};$$(".gl-scan",p).forEach(scanSiglas)}
function closePanel(){$("#panel").hidden=true}
function panelGloss(){openPanel('<h2>Siglas y fórmulas</h2><p class="note">Todas las siglas que aparecen en el simulador. Las que tienen fórmula llevan un recuadro.</p><div class="glgrid">'+D.GL.slice().sort((a,b)=>a.k.localeCompare(b.k,"es",{sensitivity:"base"})).map(e=>'<div class="it"><b>'+e.k+"</b>"+(e.x?"<i>"+e.x+"</i> · ":"")+e.es+(e.f?"<code>"+e.f+"</code>":"")+"</div>").join("")+"</div>")}
function panelRA(){
 const cov={};SIMS.forEach(s=>s.ce.forEach(c=>{(cov[c]=cov[c]||[]).push(s)}));
 openPanel('<h2>Mapa de resultados de aprendizaje</h2><p class="note">Los 9 RA del módulo 0361, su peso en la nota y en qué temas se trabajan. Pulsa una simulación para abrirla.</p><div class="ramap">'+Object.entries(D.RA).map(([r,o])=>{
  const ts=D.TEMAS.filter(t=>t.ra.includes(r));
  return `<div class="racard"><div class="rah"><span class="ra">${r}</span> <b>${o.w} %</b> · ${o.t}<div class="rat">${ts.map(t=>`<a href="#t${t.n}" style="--c:${t.c}">T${t.n} ${t.t}</a>`).join("")}</div></div><ul>${Object.entries(o.ce).map(([l,x])=>{const ss=cov[r+"."+l]||[];return `<li class="${ss.length?"on":""}"><b>${l})</b> ${x} ${ss.map(s=>`<a class="sl" href="#s/${s.id}">${s.icon||""} ${s.title}</a>`).join("")}</li>`}).join("")}</ul></div>`}).join("")+"</div>");
 $$("#panel a").forEach(a=>a.addEventListener("click",closePanel));
}
function panelHelp(){openPanel(`<h2>Ayuda: cómo funciona el simulador</h2><div class="helpg gl-scan">
 <div><h3>Cómo se organiza</h3><p>Hay <b>10 temas</b>, los mismos que en clase. Cada tema tiene una o dos <b>simulaciones</b>. En cada simulación verás a la izquierda el <b>escenario</b> (lo que puedes tocar) y a la derecha:</p><ul><li>🎯 <b>Qué vas a entender</b>: la idea principal.</li><li>🖐️ <b>Cómo se usa</b>: los controles, paso a paso.</li><li>🏁 <b>Misiones</b>: retos que se marcan solos cuando los consigues. Cada una da ⚡ 10 XP.</li><li>📌 <b>La clave</b>: el resumen y las fórmulas que debes saber.</li></ul></div>
 <div><h3>Botones de arriba</h3><ul><li><b>RA</b> (tecla R): qué resultados de aprendizaje y criterios se evalúan y qué simulación sirve para cada uno.</li><li><b>Siglas</b> (tecla G): glosario con todas las siglas y fórmulas.</li><li><b>?</b> (tecla ?): esta ayuda.</li><li><b>Esc</b> cierra cualquier panel.</li></ul>
 <h3>Siglas subrayadas</h3><p>Una palabra con <span class="sg" data-k="PBX">subrayado de puntos</span> es una sigla: pasa el ratón o tócala para ver su significado.</p>
 <h3>Tu progreso</h3><p>Se guarda en este navegador (no hace falta registrarse). Si cambias de ordenador empiezas de cero. Puedes reiniciar las misiones de cada simulación.</p>
 <h3>ESP32 (opcional)</h3><p>En el tema 5 puedes conectar un ESP32 por USB para medir redes Wi-Fi reales (Chrome o Edge). Todo lo demás funciona solo con el navegador, en ordenador, tableta o móvil.</p></div></div>`)}

document.addEventListener("keydown",e=>{if(e.target.closest("input,textarea,select"))return;
 if(e.key==="Escape"){closePanel();pinned=false;pop.classList.remove("on")}
 else if(e.key==="g"||e.key==="G")panelGloss();else if(e.key==="?")panelHelp();else if(e.key==="r"||e.key==="R")panelRA()});

window.App={reg(s){SIMS.push(s)},sims:SIMS,
 start(){SIMS.sort((a,b)=>a.tema-b.tema||(a.order||0)-(b.order||0));$("#bgloss").onclick=panelGloss;$("#bhelp").onclick=panelHelp;$("#bra").onclick=panelRA;window.addEventListener("hashchange",route);xp();route()}};
window.U={ /* utilidades compartidas por las simulaciones */
 $, $$, h,
 svg(tag,attrs={}){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e},
 clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
 fmt:(v,d=1)=>Number(v).toFixed(d).replace(".",","),
 shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},
 audio:null,
 ctx(){if(!U.audio)U.audio=new (window.AudioContext||window.webkitAudioContext)();if(U.audio.state==="suspended")U.audio.resume();return U.audio}
};
})();
