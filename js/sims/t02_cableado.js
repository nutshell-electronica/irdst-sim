/* Tema 2 · Canalizaciones y cableado (RA2) */
(function(){
const W={wo:{n:"blanco-naranja",c:"#FF8C2A",s:1},o:{n:"naranja",c:"#FF8C2A"},wg:{n:"blanco-verde",c:"#2FBF5B",s:1},b:{n:"azul",c:"#3D7BFF"},wb:{n:"blanco-azul",c:"#3D7BFF",s:1},g:{n:"verde",c:"#2FBF5B"},wbr:{n:"blanco-marrón",c:"#9A5B2E",s:1},br:{n:"marrón",c:"#9A5B2E"}};
const NORM={T568B:["wo","o","wg","b","wb","g","wbr","br"],T568A:["wg","g","wo","b","wb","o","wbr","br"]};
function wireSVG(id,x,y,w=26,h=120){const d=W[id];if(!d)return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#FBFAF7" stroke="#CFCBC1" stroke-dasharray="4 4"/>`;
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${d.s?"#f2f2f2":d.c}"/>${d.s?Array.from({length:Math.floor(h/18)},(_,i)=>`<rect x="${x}" y="${y+6+i*18}" width="${w}" height="8" fill="${d.c}"/>`).join(""):""}`}

/* ================= SIM 3 · CRIMPA Y COMPRUEBA ================= */
App.reg({id:"crimpado",tema:2,order:1,icon:"🔧",title:"Crimpa el RJ-45 y pásalo por el tester",
 ce:["RA2.c","RA2.h","RA2.i","RA3.c"],
 goal:"El orden de colores de las normas T568B y T568A, la diferencia entre cable directo y cruzado, y cómo leer las luces del tester para encontrar el fallo.",
 how:["Elige el extremo que vas a montar (<b>A</b> o <b>B</b>).","Pulsa un hilo de la paleta y luego la posición del conector (1 a 8). Si pulsas dos veces el mismo hilo, va al primer hueco libre.","Pulsa un hilo ya colocado para quitarlo. «Ver norma» te enseña la chuleta.","Con los dos extremos montados, pulsa <b>Probar con el tester</b>.","En la pestaña <b>Averías</b>, el tester te muestra un cable estropeado: adivina qué le pasa."],
 missions:["Monta un extremo correctamente en T568B.","Haz un cable directo (igual en los dos extremos) y que el tester encienda 1-1, 2-2… 8-8.","Haz un cable cruzado (A en un extremo y B en el otro) y míralo en el tester.","Diagnostica correctamente 3 averías seguidas en la pestaña Averías."],
 key:`<code class="f">T568B: bl-nar · nar · bl-ver · azul · bl-azul · verde · bl-mar · marrón</code><code class="f">T568A: intercambia naranja ↔ verde (pares 2 y 3)</code><p>Pin 1 a la izquierda con la pestaña del conector hacia abajo y los contactos mirando hacia ti. <b>Directo</b>: la misma norma en los dos extremos (lo normal hoy). <b>Cruzado</b>: A en un extremo y B en el otro. Tester: luz apagada = hilo <b>abierto</b>; dos luces a la vez = <b>cortocircuito</b>; orden cambiado = <b>cruce</b> o par invertido.</p>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="m">Montar cable</button><button data-t="f">Averías</button></div><div id="pm"></div><div id="pf" hidden></div>`;
  const pm=el.querySelector("#pm"),pf=el.querySelector("#pf");
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));pm.hidden=b.dataset.t!=="m";pf.hidden=b.dataset.t!=="f"};
  /* --- montar --- */
  const ends={A:Array(8).fill(null),B:Array(8).fill(null)};let cur="A",pick=null;
  pm.innerHTML=`<div class="ctrls"><span class="lbl">Extremo</span><div class="seg" id="es"><button data-e="A" class="on">Extremo A</button><button data-e="B">Extremo B</button></div>
   <button class="btn" id="cheat" aria-expanded="false">👁 Ver norma</button><button class="btn" id="clr">Vaciar extremo</button><button class="btn pri" id="test">⚡ Probar con el tester</button></div>
   <div id="chuleta" hidden style="margin-bottom:12px;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;background:#FFFFFF;font-size:14px;line-height:1.5"></div>
   <div class="two"><div><div class="lbl">Paleta de hilos (pulsa uno)</div><svg id="pal" viewBox="0 0 420 170" style="width:100%"></svg></div>
   <div><div class="lbl" id="lblc">Conector del extremo A</div><svg id="con" viewBox="0 0 420 230" style="width:100%"></svg></div></div>
   <svg id="tst" viewBox="0 0 860 200" style="width:100%;margin-top:8px"></svg><div class="explain" id="ex">Empieza por el extremo A. Consejo: la norma más usada es la <b>T568B</b>.</div>`;
  const ex=h=>pm.querySelector("#ex").innerHTML=h;
  function drawPal(){const used=ends[cur];pm.querySelector("#pal").innerHTML=Object.keys(W).map((k,i)=>{const u=used.includes(k);return `<g class="w" data-w="${k}" style="cursor:${u?"default":"pointer"};opacity:${u?.25:1}">${wireSVG(k,10+i*51,10,34,110)}<rect x="${8+i*51}" y="8" width="38" height="114" rx="6" fill="none" stroke="${pick===k?"#4F8A57":"transparent"}" stroke-width="3"/><text x="${27+i*51}" y="142" font-size="10" text-anchor="middle" fill="#3F4340">${W[k].n.replace("blanco-","bl-")}</text></g>`}).join("")}
  function drawCon(){const a=ends[cur];let s=`<path d="M40 20h340v150h-40v40h-260v-40h-40z" fill="rgba(31,36,33,.05)" stroke="#696C69" stroke-width="2"/>`;
   a.forEach((w,i)=>{s+=`<g class="slot" data-i="${i}" style="cursor:pointer">${wireSVG(w,62+i*38,30,28,130)}<rect x="${62+i*38}" y="22" width="28" height="10" fill="#d4af37"/><text x="${76+i*38}" y="185" text-anchor="middle" font-size="16" fill="#1F2421" class="mono">${i+1}</text></g>`});
   s+=`<text x="210" y="222" text-anchor="middle" font-size="12" fill="#696C69">contactos dorados arriba · pestaña hacia abajo · pin 1 a la izquierda</text>`;
   pm.querySelector("#con").innerHTML=s;pm.querySelector("#lblc").textContent="Conector del extremo "+cur+" ("+(normOf(a)||"sin norma")+")"}
  const normOf=a=>Object.keys(NORM).find(n=>NORM[n].every((w,i)=>a[i]===w));
  function place(i){if(!pick)return;const a=ends[cur];if(a[i])return;a[i]=pick;pick=null;after()}
  function after(){drawPal();drawCon();const a=ends[cur];if(a.every(Boolean)){const n=normOf(a);if(n){ex(`✓ Extremo ${cur} montado en <b>${n}</b>. ${ends[cur==="A"?"B":"A"].every(Boolean)?"Ya puedes probar el cable.":"Ahora monta el otro extremo."}`);if(n==="T568B")api.done(0)}else{const bad=a.map((w,i)=>w!==NORM.T568B[i]&&w!==NORM.T568A[i]?i+1:0).filter(Boolean);ex(`⚠ El extremo ${cur} no sigue ninguna norma. Revisa las posiciones ${bad.join(", ")||"(hay pares mezclados de las dos normas)"}. Pulsa «Ver norma» si lo necesitas.`)}}}
  pm.querySelector("#pal").onclick=e=>{const g=e.target.closest(".w");if(!g||ends[cur].includes(g.dataset.w))return;
   if(pick===g.dataset.w){const i=ends[cur].indexOf(null);if(i>=0)place(i);return}
   pick=g.dataset.w;drawPal();ex(`Hilo <b>${W[pick].n}</b> elegido. Pulsa su posición en el conector (o pulsa otra vez el mismo hilo para ponerlo en el primer hueco libre).`)};
  pm.querySelector("#con").onclick=e=>{const g=e.target.closest(".slot");if(!g)return;const i=+g.dataset.i;if(ends[cur][i]&&!pick){ends[cur][i]=null;after();return}if(!pick){const fi=ends[cur].indexOf(null);ex("Primero elige un hilo de la paleta.");return}place(i)};
  pm.querySelector("#es").onclick=e=>{const b=e.target.closest("button");if(!b)return;pm.querySelectorAll("#es button").forEach(x=>x.classList.toggle("on",x===b));cur=b.dataset.e;pick=null;drawPal();drawCon()};
  pm.querySelector("#clr").onclick=()=>{ends[cur]=Array(8).fill(null);after()};
  /* chuleta de las normas: se abre justo debajo del botón (antes iba al texto de abajo y en el móvil no se veía) */
  const swatch=(w,x,y)=>{const d=W[w];return `<rect x="${x}" y="${y}" width="30" height="34" rx="5" fill="${d.s?"#F2F2F2":d.c}" stroke="#CFCBC1"/>${d.s?[4,15,26].map(k=>`<rect x="${x}" y="${y+k}" width="30" height="5" fill="${d.c}"/>`).join(""):""}`};
  const normRow=n=>`<g><text x="0" y="22" font-size="15" font-weight="700" fill="#1F2421">${n}</text>${NORM[n].map((w,i)=>`${swatch(w,80+i*44,0)}<text x="${95+i*44}" y="50" text-anchor="middle" font-size="12" fill="#1F2421" class="mono">${i+1}</text>`).join("")}</g>`;
  pm.querySelector("#chuleta").innerHTML=`<svg viewBox="-4 -4 440 148" style="width:100%;max-width:520px;display:block">${normRow("T568B")}<g transform="translate(0 80)">${normRow("T568A")}</g></svg>
   <div style="margin-top:6px">${Object.keys(NORM).map(n=>`<b>${n}</b>: ${NORM[n].map((w,i)=>(i+1)+" "+W[w].n).join(" · ")}`).join("<br>")}</div>
   <p class="note" style="margin:6px 0 0">Pin 1 a la izquierda, con los contactos dorados arriba y la pestaña hacia abajo. La A cambia naranja ↔ verde respecto a la B.</p>`;
  pm.querySelector("#cheat").onclick=e=>{const c=pm.querySelector("#chuleta"),b=e.currentTarget;c.hidden=!c.hidden;b.setAttribute("aria-expanded",String(!c.hidden));b.textContent=c.hidden?"👁 Ver norma":"🙈 Ocultar norma";if(!c.hidden)c.scrollIntoView({block:"nearest",behavior:"smooth"})};
  function drawTester(svg,map,lit){// map[i] = lista de pines remotos que se encienden al probar el pin i
   let s=`<rect x="20" y="20" width="300" height="160" rx="16" fill="#D6D2CA" stroke="#4C6A8C"/><text x="170" y="48" text-anchor="middle" fill="#1F2421" font-size="15" font-weight="600">TESTER · unidad principal</text>
   <rect x="540" y="20" width="300" height="160" rx="16" fill="#D6D2CA" stroke="#4F8A57"/><text x="690" y="48" text-anchor="middle" fill="#1F2421" font-size="15" font-weight="600">unidad remota</text>
   <path d="M320 100 C430 40 430 160 540 100" stroke="#696C69" stroke-width="8" fill="none"/>`;
   for(let i=0;i<8;i++){const on=lit===i;const rem=lit!=null&&map[lit]&&map[lit].includes(i);
    s+=`<circle cx="${55+i*33}" cy="100" r="12" fill="${on?"#4F8A57":"#EFEDE6"}" stroke="#4F8A57"/><text x="${55+i*33}" y="135" text-anchor="middle" font-size="14" fill="#3F4340" class="mono">${i+1}</text>`;
    s+=`<circle cx="${575+i*33}" cy="100" r="12" fill="${rem?"#4F8A57":"#EFEDE6"}" stroke="#4F8A57"/><text x="${575+i*33}" y="135" text-anchor="middle" font-size="14" fill="#3F4340" class="mono">${i+1}</text>`}
   svg.innerHTML=s}
  function runTester(svg,map,done){let i=0;drawTester(svg,map,null);const id=api.every(()=>{if(i>=8){clearInterval(id);drawTester(svg,map,null);done&&done();return}drawTester(svg,map,i);i++},550)}
  drawTester(pm.querySelector("#tst"),[],null);
  pm.querySelector("#test").onclick=()=>{const A=ends.A,B=ends.B;if(!A.every(Boolean)||!B.every(Boolean)){ex("⚠ Monta los dos extremos completos antes de probar.");return}
   const map=A.map(w=>{const j=B.indexOf(w);return j<0?[]:[j]});const seq=map.map(m=>m[0]+1).join(" ");
   runTester(pm.querySelector("#tst"),map,()=>{const na=normOf(A),nb=normOf(B);
    if(na&&na===nb){ex(`✓ <b>Cable directo</b> ${na}-${nb}: el tester enciende 1-1, 2-2… 8-8. Es el cable que se usa hoy para casi todo (PC-switch, panel-switch).`);api.done(1)}
    else if(na&&nb){ex(`✓ <b>Cable cruzado</b> (${na} en un extremo y ${nb} en el otro): el tester enciende remoto ${seq}. Los pares 2 y 3 (naranja y verde) se cruzan: 1↔3 y 2↔6. Antes se usaba para unir dos PC o dos switches; hoy los equipos lo corrigen solos (Auto-MDIX).`);api.done(2)}
    else ex(`El tester enciende en el remoto: ${seq}. Al no seguir una norma en los dos extremos, el cable puede «funcionar» en continuidad pero los pares no van trenzados como deben: <b>fallará a alta velocidad</b>. Rehazlo con la norma.`)})};
  drawPal();drawCon();
  /* --- averías --- */
  let streak=0,cur2=null;
  pf.innerHTML=`<p>El tester muestra un cable que ha montado un compañero. Míralo con atención (puedes repetirlo) y elige qué le pasa.</p>
   <div class="ctrls"><button class="btn pri" id="nw">🎲 Nuevo cable</button><button class="btn" id="rp">↻ Repetir prueba</button><span class="readout">Racha: <b id="stk">0</b> / 3</span></div>
   <svg id="tst2" viewBox="0 0 860 200" style="width:100%"></svg>
   <div class="ctrls" id="ans"><button class="btn" data-a="ok">✓ Correcto</button><button class="btn" data-a="open">Hilo abierto</button><button class="btn" data-a="cross">Hilos cruzados / par invertido</button><button class="btn" data-a="short">Cortocircuito</button></div>
   <div class="explain" id="ex2">Pulsa «Nuevo cable».</div>`;
  const ex2=h=>pf.querySelector("#ex2").innerHTML=h,t2=pf.querySelector("#tst2");drawTester(t2,[],null);
  function gen(){const t=U.shuffle(["ok","open","cross","short","open","cross"])[0];const m=[0,1,2,3,4,5,6,7].map(i=>[i]);let d="";
   if(t==="open"){const p=Math.random()*8|0;m[p]=[];d=`La luz ${p+1} no se enciende en el remoto: el hilo ${p+1} está <b>abierto</b> (cortado o sin llegar al fondo del conector).`}
   if(t==="cross"){const pairs=[[0,1],[2,5],[3,4],[6,7],[2,5]];const [a,b]=pairs[Math.random()*pairs.length|0];m[a]=[b];m[b]=[a];d=`Las luces ${a+1} y ${b+1} salen intercambiadas: hay un <b>cruce</b>${a===2&&b===5?" (par invertido: T568A en un extremo y T568B en el otro)":""}.`}
   if(t==="short"){const a=Math.random()*7|0;m[a]=[a,a+1];m[a+1]=[a,a+1];d=`Las luces ${a+1} y ${a+2} se encienden a la vez: hay un <b>cortocircuito</b> entre esos dos hilos (se tocan).`}
   if(t==="ok")d="Las ocho luces se encienden en orden 1-1… 8-8: el cable está <b>bien</b>.";return {t,m,d}}
  pf.querySelector("#nw").onclick=()=>{cur2=gen();ex2("Observa el tester…");runTester(t2,cur2.m)};
  pf.querySelector("#rp").onclick=()=>{if(cur2)runTester(t2,cur2.m)};
  pf.querySelector("#ans").onclick=e=>{const b=e.target.closest("button");if(!b||!cur2)return;
   if(b.dataset.a===cur2.t){streak++;ex2("✓ ¡Bien! "+cur2.d+" Pulsa «Nuevo cable».");if(streak>=3)api.done(3)}else{streak=0;ex2("✗ No. "+cur2.d)}
   pf.querySelector("#stk").textContent=Math.min(streak,3);cur2=null};
 }});

/* ================= SIM 4 · CANALETA, TENDIDO Y ETIQUETA ================= */
App.reg({id:"canaleta",tema:2,order:2,icon:"📏",title:"Canaleta, tendido y etiquetado",
 ce:["RA2.a","RA2.b","RA2.d","RA2.e","RA2.f","RA2.g"],
 goal:"Las reglas de un buen tendido: cuántos cables caben en una canaleta, cuánto se puede doblar un cable, la longitud máxima de 90 m y cómo se etiqueta cada enlace (fs-an).",
 how:["Usa las pestañas: <b>Ocupación</b>, <b>Curvatura</b> y <b>Plano y etiquetas</b>.","Mueve los deslizadores y observa el dibujo y los números.","En el plano, pulsa cada toma para medir su cable y escribe su etiqueta."],
 missions:["Deja una canaleta con una ocupación entre el 30 % y el 40 %.","Calcula cuántos cables UTP Cat 6 caben en una canaleta de 40×60 mm al 40 %.","Ajusta la curva justo al radio mínimo permitido de un UTP de 6,2 mm.","Encuentra en el plano la toma que no cumple la longitud máxima.","Escribe correctamente la etiqueta fs-an de la toma marcada."],
 key:`<code class="f">N = (ocupación · S canal) / S cable   ·   S cable = π·d²/4</code><code class="f">Ocupación recomendada ≈ 40 % (máx. 50 %)</code><code class="f">R mín = 4·D (UTP)</code><code class="f">L por toma = distancia + 0,5 m (toma) + 4 m (armario) ≤ 90 m</code><p>Etiqueta <b>fs-an</b>: f planta · s espacio (armario) · a panel · n puerto (2 cifras). Ejemplo: <b>1A-A07</b>.</p>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="o">Ocupación</button><button data-t="c">Curvatura</button><button data-t="p">Plano y etiquetas</button></div><div id="po"></div><div id="pc" hidden></div><div id="pp" hidden></div>`;
  const P={o:el.querySelector("#po"),c:el.querySelector("#pc"),p:el.querySelector("#pp")};
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));for(const k in P)P[k].hidden=k!==b.dataset.t};
  /* ocupación */
  const CAN={"16×16":[16,16],"25×30":[25,30],"40×60":[40,60],"60×100":[60,100]},CAB={"UTP Cat 5e (5,5 mm)":5.5,"UTP Cat 6 (6,2 mm)":6.2,"Coaxial (6,8 mm)":6.8};
  P.o.innerHTML=`<div class="ctrls"><label class="field"><span class="lbl">Canaleta (mm)</span><select id="cn">${Object.keys(CAN).map(k=>`<option ${k==="25×30"?"selected":""}>${k}</option>`).join("")}</select></label>
   <label class="field"><span class="lbl">Cable</span><select id="cb">${Object.keys(CAB).map(k=>`<option ${k.includes("Cat 6")?"selected":""}>${k}</option>`).join("")}</select></label>
   <label class="field"><span class="lbl">Nº de cables: <b id="nv">6</b></span><input type="range" id="nc" min="1" max="80" value="6"></label></div>
   <div class="two"><svg id="cs" viewBox="0 0 420 300" style="width:100%"></svg><div><div class="readout" id="ro"></div>
   <div class="explain" style="margin-top:10px"><b>Reto:</b> ¿cuántos cables <b>UTP Cat 6</b> caben en una canaleta de <b>40×60 mm</b> al <b>40 %</b>? Hazlo con la fórmula y escribe el resultado:<div class="ctrls" style="margin:8px 0 0"><input type="number" id="ans" style="width:90px"><button class="btn" id="chk">Comprobar</button><span id="ar"></span></div></div></div></div>`;
  const q=s=>P.o.querySelector(s);
  function occ(){const [w,hh]=CAN[q("#cn").value],d=CAB[q("#cb").value],n=+q("#nc").value;q("#nv").textContent=n;
   const Sc=w*hh,Sk=Math.PI*d*d/4,pc=n*Sk/Sc*100;const sc=Math.min(360/w,260/hh),W2=w*sc,H2=hh*sc,x0=210-W2/2,y0=150-H2/2;
   let s=`<rect x="${x0-6}" y="${y0-6}" width="${W2+12}" height="${H2+12}" rx="4" fill="#e8ecf3"/><rect x="${x0}" y="${y0}" width="${W2}" height="${H2}" fill="#FBFAF7"/>`;
   const r=d/2*sc;let placed=0;for(let row=0;placed<n;row++){const y=y0+H2-r-row*2*r*.93;if(y<y0+r*.6)break;for(let c=0;placed<n;c++){const x=x0+r+c*2*r+(row%2?r:0);if(x>x0+W2-r*.9)break;s+=`<circle cx="${x}" cy="${y}" r="${r*.96}" fill="${["#3D7BFF","#2FBF5B","#FF8C2A","#7D5A8C"][placed%4]}" stroke="#FFFFFF"/>`;placed++}}
   const over=placed<n;s+=`<text x="210" y="295" text-anchor="middle" font-size="13" fill="#3F4340">sección de la canaleta (${w}×${hh} mm)</text>`;q("#cs").innerHTML=s;
   const cls=pc>50||over?"bad":pc>40?"warnc":"ok";
   q("#ro").innerHTML=`S canal = ${w}·${hh} = <b>${Sc}</b> mm²<br>S cable = π·${U.fmt(d)}²/4 = <b>${U.fmt(Sk,1)}</b> mm²<br>Ocupación = ${n}·${U.fmt(Sk,1)} / ${Sc} = <b class="${cls}">${U.fmt(pc,1)} %</b><br><span class="${cls}">${over?"✗ ¡No caben físicamente!":pc>50?"✗ Demasiado llena: los cables se dañan y no cabrán ampliaciones.":pc>40?"⚠ Por encima del 40 % recomendado.":"✓ Ocupación correcta: queda sitio para ampliar."}</span>`;
   if(pc>=30&&pc<=40&&!over)api.done(0)}
  ["#cn","#cb","#nc"].forEach(s=>q(s).addEventListener("input",occ));occ();
  q("#chk").onclick=()=>{const v=+q("#ans").value,good=Math.floor(0.4*2400/(Math.PI*6.2*6.2/4));if(v===good||v===good+1){q("#ar").innerHTML='<b class="ok">✓ ¡Exacto! '+good+' cables.</b>';api.done(1)}else q("#ar").innerHTML='<b class="bad">✗ Revisa: N = 0,4·(40·60) / (π·6,2²/4)</b>'};
  /* curvatura */
  P.c.innerHTML=`<div class="ctrls"><label class="field"><span class="lbl">Diámetro del cable: <b id="dv">6,2</b> mm</span><input type="range" id="dd" min="4" max="10" step=".1" value="6.2"></label>
   <label class="field"><span class="lbl">Radio de la curva: <b id="rv">40</b> mm</span><input type="range" id="rr" min="5" max="80" value="40"></label></div>
   <svg id="cv" viewBox="0 0 640 330" style="width:100%"></svg><div class="explain" id="cex"></div>`;
  function curv(){const d=+P.c.querySelector("#dd").value,R=+P.c.querySelector("#rr").value,mn=4*d;P.c.querySelector("#dv").textContent=U.fmt(d);P.c.querySelector("#rv").textContent=R;
   const sc=3,cx=200,cy=260,rr=R*sc;const bad=R<mn;
   let s=`<path d="M60 ${cy-rr} H${cx} A${rr} ${rr} 0 0 1 ${cx+rr} ${cy}" transform="translate(0 0)" fill="none" stroke="${bad?"#B8432F":"#3D7BFF"}" stroke-width="${d*sc}" stroke-linecap="round"/>`;
   s+=`<path d="M60 ${cy-rr} H${cx} A${rr} ${rr} 0 0 1 ${cx+rr} ${cy} V320" fill="none" stroke="${bad?"#B8432F":"#3D7BFF"}" stroke-width="${d*sc}"/>`;
   s+=`<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-rr}" stroke="#C08A2B" stroke-dasharray="5 5"/><circle cx="${cx}" cy="${cy}" r="4" fill="#C08A2B"/><text x="${cx+8}" y="${cy-rr/2}" fill="#C08A2B" font-size="16" class="mono">R = ${R} mm</text>`;
   s+=`<circle cx="${cx}" cy="${cy}" r="${mn*sc}" fill="none" stroke="#4F8A57" stroke-dasharray="3 6" opacity=".7"/><text x="${cx-mn*sc}" y="${cy+18}" fill="#4F8A57" font-size="12" class="mono">mínimo 4·D</text>`;
   if(bad)s+=`<text x="430" y="80" fill="#B8432F" font-size="22" font-weight="700">✗ ¡Demasiado doblado!</text><text x="430" y="105" fill="#C0392B" font-size="14">Los pares se deforman y pierden</text><text x="430" y="124" fill="#C0392B" font-size="14">sus características (diafonía).</text>`;
   else s+=`<text x="430" y="80" fill="#4F8A57" font-size="22" font-weight="700">✓ Curva aceptable</text>`;
   P.c.querySelector("#cv").innerHTML=s;
   P.c.querySelector("#cex").innerHTML=`Radio mínimo = 4 · D = 4 · ${U.fmt(d)} = <b>${U.fmt(mn,1)} mm</b>. Tu curva: <b class="${bad?"bad":"ok"}">${R} mm</b>. En la práctica, al pasar por esquinas y cajas, usa curvas amplias y nunca dobles el cable en ángulo recto.`;
   if(Math.abs(d-6.2)<.05&&R>=Math.ceil(mn)&&R<=Math.ceil(mn)+1)api.done(2)}
  ["#dd","#rr"].forEach(s=>P.c.querySelector(s).addEventListener("input",curv));curv();
  /* plano */
  const T=[{id:"A01",x:180,y:90,d:18},{id:"A02",x:420,y:90,d:34},{id:"A03",x:690,y:120,d:52},{id:"A04",x:690,y:330,d:86},{id:"A05",x:300,y:340,d:27}];
  P.p.innerHTML=`<p>Plano de la planta 1. El armario es el <b>1A</b> (planta 1, armario A) y todas las tomas van al <b>panel A</b>. La «distancia» es lo que mide el recorrido de la canaleta. Pulsa cada toma.</p>
   <svg id="pl" viewBox="0 0 860 420" style="width:100%"></svg><div class="two"><div class="readout" id="pr">Pulsa una toma del plano.</div>
   <div class="explain"><b>Etiqueta:</b> escribe la etiqueta fs-an completa de la toma <b>marcada en ámbar</b> (puerto 07 del panel A):<div class="ctrls" style="margin:8px 0 0"><input type="text" id="lab" placeholder="?" style="width:120px"><button class="btn" id="lb">Comprobar</button><span id="lr"></span></div></div></div>`;
  let s=`<rect x="20" y="20" width="820" height="380" rx="8" fill="none" stroke="#696C69" stroke-width="3"/><line x1="560" y1="20" x2="560" y2="240" stroke="#696C69" stroke-width="3"/><line x1="20" y1="240" x2="430" y2="240" stroke="#696C69" stroke-width="3"/>
   <path d="M60 60 H800 V370 H60 Z" fill="none" stroke="#C08A2B" stroke-width="6" opacity=".35"/><text x="70" y="52" fill="#C08A2B" font-size="12" class="mono">canaleta perimetral</text>
   <g transform="translate(60 210)"><rect x="-22" y="-28" width="44" height="56" rx="4" fill="#F6EFD9" stroke="#C08A2B" stroke-width="2"/><text y="6" text-anchor="middle" fill="#1F2421" font-size="13" font-weight="700">1A</text></g>`;
  T.forEach(t=>s+=`<g class="tm" data-id="${t.id}" style="cursor:pointer" transform="translate(${t.x} ${t.y})"><rect x="-18" y="-14" width="36" height="28" rx="4" fill="${t.id==="A07"?"#F6EFD9":"#EFEDE6"}" stroke="#4C6A8C" stroke-width="2"/><text y="5" text-anchor="middle" font-size="11" fill="#1F2421" class="mono">${t.id}</text></g>`);
  s+=`<g transform="translate(520 330)"><rect x="-18" y="-14" width="36" height="28" rx="4" fill="#F6EFD9" stroke="#C08A2B" stroke-width="3"/><text y="5" text-anchor="middle" font-size="11" fill="#C08A2B" class="mono">??</text></g>`;
  P.p.querySelector("#pl").innerHTML=s;
  P.p.querySelector("#pl").onclick=e=>{const g=e.target.closest(".tm");if(!g)return;const t=T.find(x=>x.id===g.dataset.id),L=t.d+0.5+4,bad=L>90;
   P.p.querySelector("#pr").innerHTML=`Toma <b>${t.id}</b> → etiqueta del cable <b>1A-${t.id}</b><br>Distancia medida: ${t.d} m<br>L = ${t.d} + 0,5 + 4 = <b class="${bad?"bad":"ok"}">${U.fmt(L,1)} m</b><br>${bad?'<b class="bad">✗ Supera los 90 m del enlace permanente. Solución: acercar un armario secundario o reubicar la toma.</b>':'<span class="ok">✓ Dentro de los 90 m.</span>'}`;
   g.querySelector("rect").setAttribute("stroke",bad?"#B8432F":"#4F8A57");if(bad)api.done(3)};
  P.p.querySelector("#lb").onclick=()=>{const v=P.p.querySelector("#lab").value.trim().toUpperCase().replace(/\s/g,"");if(v==="1A-A07"){P.p.querySelector("#lr").innerHTML='<b class="ok">✓ 1A-A07: planta 1, armario A, panel A, puerto 07.</b>';api.done(4)}else P.p.querySelector("#lr").innerHTML='<b class="bad">✗ Formato: planta + armario, guion, panel + puerto con 2 cifras.</b>'};
 }});
})();
