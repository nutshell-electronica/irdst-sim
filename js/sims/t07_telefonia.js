/* Tema 7 · Redes de telefonía (RA5, RA6) */
(function(){
const ROWS=[697,770,852,941],COLS=[1209,1336,1477],KEYS=[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]];

/* ================= SIM 10 · LÍNEA ANALÓGICA Y DTMF ================= */
App.reg({id:"linea",tema:7,order:1,icon:"☎️",title:"La línea analógica por dentro",
 ce:["RA5.e","RA6.a","RA6.b","RA8.c"],
 goal:"Qué pasa eléctricamente en una línea telefónica analógica (RTB): la tensión en reposo, al descolgar y cuando suena el timbre; los tonos que da la central y cómo cada tecla genera dos frecuencias (DTMF).",
 how:["Usa el <b>polímetro</b> (arriba a la derecha): elige DC o AC y mira la lectura.","Pulsa <b>Descolgar</b> y escucha el tono (sube el volumen). Marca con el teclado.","Pulsa <b>Llamada entrante</b> para que la central haga sonar el teléfono.","Al pulsar una tecla verás sus dos frecuencias en la tabla y la onda en el osciloscopio."],
 missions:["Mide la tensión de la línea con el teléfono colgado.","Descuelga y comprueba cómo baja la tensión al cerrarse el bucle.","Simula una llamada entrante y mide la tensión de timbre (en AC).","Averigua las dos frecuencias de la tecla 9.","Marca un número de 9 cifras y escucha el tono de llamada."],
 key:`<p>La central alimenta el bucle con <b>−48 V</b> en continua (por eso el teléfono analógico no necesita enchufe). Al descolgar se cierra el bucle: circula corriente (unos 20-40 mA) y la tensión cae a unos 6-12 V. El timbre es una alterna de unos <b>75 V</b> y 25 Hz. Tonos: unos 425 Hz, distintos por su cadencia.</p><code class="f">DTMF: cada tecla = una frecuencia de fila + una de columna</code><p>⚠ Mide en el PTR con cuidado: la tensión de timbre puede dar calambre.</p>`,
 render(el,api){
  el.innerHTML=`<div style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px">
   <svg id="sv" viewBox="0 0 640 300" style="width:100%"></svg>
   <div class="readout" style="text-align:center"><div class="lbl">Polímetro en el PTR</div><div class="note">Pulsa V DC o V AC para medir</div><div class="seg" id="mm" style="margin:6px 0"><button data-m="dc" class="on">V DC</button><button data-m="ac">V AC</button></div>
    <div id="lcd" style="font:700 40px var(--fm);color:#4F8A57;background:#FFFFFF;border-radius:8px;padding:8px">—</div><div id="ma" class="note"></div></div></div>
   <div class="ctrls" style="margin-top:8px"><button class="btn pri" id="hk">📞 Descolgar</button><button class="btn" id="rg">🔔 Llamada entrante</button><label class="field"><span class="lbl">Volumen</span><input type="range" id="vol" min="0" max="100" value="35"></label><span class="readout" id="num">Marcado: —</span></div>
   <div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:start">
    <table class="t" id="kp" style="width:auto"></table>
    <div><canvas id="osc" width="600" height="140" style="width:100%;background:#FFFFFF;border-radius:10px"></canvas>
     <div class="explain" id="ex">El teléfono está colgado. Mide la línea con el polímetro en <b>V DC</b>.</div>
     <div class="explain"><b>Pregunta:</b> ¿qué dos frecuencias emite la tecla <b>9</b>? <select id="f1"><option value="">fila</option>${ROWS.map(f=>`<option>${f}</option>`).join("")}</select> + <select id="f2"><option value="">columna</option>${COLS.map(f=>`<option>${f}</option>`).join("")}</select> Hz <button class="btn" id="fq">Comprobar</button> <span id="fr"></span></div></div></div>`;
  const q=s=>el.querySelector(s),ex=h=>q("#ex").innerHTML=h;
  let touched=false,off=false,ring=false,mode="dc",dialed="",tone=null,dt=[0,0],ringT=null,gain=null,oscT=0;
  const ctx=()=>U.ctx();
  function stopTone(){if(tone){tone.forEach(o=>{try{o.stop()}catch(e){}});tone=null}if(gain){gain.disconnect();gain=null}}
  function play(freqs,pattern){stopTone();const c=ctx();gain=c.createGain();gain.gain.value=0;gain.connect(c.destination);const v=+q("#vol").value/100*0.25;
   tone=freqs.map(f=>{const o=c.createOscillator();o.frequency.value=f;o.connect(gain);o.start();return o});
   const t0=c.currentTime;if(!pattern){gain.gain.setValueAtTime(v,t0)}else{let t=t0;for(let k=0;k<20;k++){gain.gain.setValueAtTime(v,t);t+=pattern[0];gain.gain.setValueAtTime(0,t);t+=pattern[1]}}}
  api.onLeave(()=>{stopTone();clearInterval(ringT)});
  function volts(){if(ring)return mode==="ac"?75:-48;if(off)return mode==="dc"?-9:0;return mode==="dc"?-48:0}
  function meter(){const v=volts();q("#lcd").textContent=(v>0?"":v<0?"−":"")+Math.abs(v).toFixed(1).replace(".",",")+" V";q("#ma").textContent=off?"Bucle cerrado · I ≈ 30 mA":"Bucle abierto · I = 0 mA";
   if(!touched)return;if(!off&&!ring&&mode==="dc")api.done(0);if(off&&mode==="dc"&&!ring)api.done(1);if(ring&&mode==="ac")api.done(2)}
  function draw(){const hs=off?`<g transform="translate(120 70) rotate(-25)">`:`<g transform="translate(70 110)">`;
   q("#sv").innerHTML=`<rect x="40" y="130" width="140" height="80" rx="14" fill="#D6D2CA" stroke="#696C69"/>${hs}<path d="M0 0 h120 a14 14 0 0 1 0 28 h-120 a14 14 0 0 1 0 -28z" fill="#CFCBC1" stroke="#696C69"/></g>
    <text x="110" y="235" text-anchor="middle" fill="#3F4340" font-size="13">teléfono analógico</text>
    <path d="M180 170 H300" stroke="#B8432F" stroke-width="4"/><path d="M180 185 H300" stroke="#3D7BFF" stroke-width="4"/><rect x="300" y="150" width="50" height="55" rx="6" fill="#EFEDE6" stroke="#C08A2B"/><text x="325" y="182" text-anchor="middle" fill="#C08A2B" font-size="12" class="mono">PTR</text>
    <path d="M350 170 H480" stroke="#B8432F" stroke-width="4" class="${off?"flow":""}"/><path d="M350 185 H480" stroke="#3D7BFF" stroke-width="4" class="${off?"flow":""}"/><text x="415" y="160" text-anchor="middle" fill="#696C69" font-size="12">par de cobre (bucle)</text>
    <rect x="480" y="110" width="130" height="140" rx="10" fill="#E2DFD8" stroke="#4C6A8C"/><text x="545" y="140" text-anchor="middle" fill="#1F2421" font-size="14" font-weight="600">Central</text><text x="545" y="165" text-anchor="middle" fill="#4C6A8C" font-size="13" class="mono">−48 V</text>
    <text x="545" y="195" text-anchor="middle" fill="${ring?"#C08A2B":"#696C69"}" font-size="12">${ring?"🔔 75 V AC timbre":off?"tono 425 Hz":"en reposo"}</text>
    ${ring?`<text x="110" y="120" text-anchor="middle" font-size="34" class="blink">🔔</text>`:""}`}
  function kp(){q("#kp").innerHTML=`<tr><th></th>${COLS.map(c=>`<th id="c${c}">${c} Hz</th>`).join("")}</tr>`+KEYS.map((r,i)=>`<tr><th id="r${ROWS[i]}">${ROWS[i]} Hz</th>${r.map(k=>`<td><button class="btn" data-k="${k}" style="width:56px;height:48px;font-size:20px">${k}</button></td>`).join("")}</tr>`).join("");
   q("#kp").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>key(b.dataset.k))}
  function key(k){const i=KEYS.findIndex(r=>r.includes(k)),j=KEYS[i].indexOf(k);dt=[ROWS[i],COLS[j]];el.querySelectorAll("#kp th").forEach(t=>t.style.color="");q("#r"+ROWS[i]).style.color="#4F8A57";q("#c"+COLS[j]).style.color="#4F8A57";
   play(dt);api.later(()=>{stopTone();dt=[0,0]},180);oscT=performance.now();
   if(!off){ex(`Tecla <b>${k}</b> = ${dt[0]} Hz + ${dt[1]} Hz. (Con el teléfono colgado la central no te oye: descuelga para marcar.)`);return}
   dialed+=k;q("#num").textContent="Marcado: "+dialed;ex(`Tecla <b>${k}</b>: suenan a la vez <b>${dt[0]} Hz</b> (fila) y <b>${dt[1]} Hz</b> (columna). La central reconoce la tecla por esa pareja, aunque haya ruido.`);
   if(dialed.length===9){api.later(()=>{play([425],[1.5,3]);ex("🔊 <b>Tono de llamada</b>: 425 Hz, 1,5 s sí y 3 s no. El otro teléfono está sonando. (Ocupado sería 0,2 s sí y 0,2 s no; invitación a marcar, continuo.)");api.done(4)},400)}}
  q("#hk").onclick=()=>{touched=true;if(ring){ring=false;clearInterval(ringT);stopTone();off=true;q("#hk").textContent="📞 Colgar";dialed="";ex("Has contestado la llamada: el timbre para y el bucle se cierra.");draw();meter();return}
   off=!off;dialed="";q("#num").textContent="Marcado: —";q("#hk").textContent=off?"📞 Colgar":"📞 Descolgar";
   if(off){play([425]);ex("Bucle cerrado: la central detecta la corriente y da el <b>tono de invitación a marcar</b> (425 Hz continuo). Mira el polímetro: la tensión ha caído.")}else{stopTone();ex("Teléfono colgado: bucle abierto, sin corriente.")}draw();meter()};
  q("#rg").onclick=()=>{if(off){ex("Cuelga primero para poder recibir una llamada.");return}ring=true;draw();meter();ex("🔔 La central envía la <b>señal de timbre</b>: unos 75 V en alterna a 25 Hz, a golpes (1,5 s sí, 3 s no). Pon el polímetro en <b>V AC</b>. Pulsa Descolgar para contestar.");
   const c=ctx();const beep=()=>play([400,450],[0.1,0.05]);beep();let n=0;ringT=setInterval(()=>{if(!ring){clearInterval(ringT);return}n++;n%2?stopTone():beep();if(n>12){ring=false;clearInterval(ringT);stopTone();draw();meter();ex("Nadie ha contestado.")}},1500)};
  q("#mm").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#mm button").forEach(x=>x.classList.toggle("on",x===b));mode=b.dataset.m;touched=true;meter()};
  q("#vol").oninput=()=>{if(gain)gain.gain.value=+q("#vol").value/100*0.25};
  q("#fq").onclick=()=>{if(q("#f1").value==="852"&&q("#f2").value==="1477"){q("#fr").innerHTML='<b class="ok">✓ 852 + 1477 Hz</b>';api.done(3)}else q("#fr").innerHTML='<b class="bad">✗ Pulsa la tecla 9 y mira qué fila y columna se iluminan.</b>'};
  // osciloscopio
  const og=q("#osc").getContext("2d");api.loop(()=>{og.fillStyle="#FFFFFF";og.fillRect(0,0,600,140);og.strokeStyle="rgba(79,138,87,.15)";for(let x=0;x<600;x+=50){og.beginPath();og.moveTo(x,0);og.lineTo(x,140);og.stroke()}
   og.strokeStyle="#4F8A57";og.lineWidth=2;og.beginPath();const t=performance.now()/1000;for(let x=0;x<600;x++){const tt=x/600*0.012+t*0.0005;let y=0;if(dt[0])y=Math.sin(2*Math.PI*dt[0]*tt)+Math.sin(2*Math.PI*dt[1]*tt);else if(ring)y=1.8*Math.sin(2*Math.PI*25*(x/600*0.08));else if(off&&tone)y=Math.sin(2*Math.PI*425*tt)*.8;og.lineTo(x,70-y*30)}og.stroke();
   og.fillStyle="#696C69";og.font="12px 'Courier New'";og.fillText(dt[0]?`DTMF ${dt[0]} + ${dt[1]} Hz`:ring?"timbre 25 Hz":off&&tone?"tono 425 Hz":"sin señal",8,16)});
  draw();kp();meter();
 }});

/* ================= SIM 11 · CALCULADORA VoIP ================= */
App.reg({id:"voip",tema:7,order:2,icon:"🌐",title:"Voz sobre IP: cuánto ocupa una llamada",
 ce:["RA6.a","RA6.c","RA7.f"],
 goal:"Cómo viaja la voz por Internet: troceada en paquetes, cada uno con cabeceras. Elige códec y número de llamadas y comprueba si caben en tu conexión.",
 how:["Elige el <b>códec</b> y el <b>tiempo de paquete</b>.","Mueve el número de <b>llamadas simultáneas</b> y la <b>subida</b> de tu conexión.","Mira la «tubería»: si te pasas, los paquetes se pierden y la voz se corta.","Resuelve los dos retos con la fórmula."],
 missions:["Reto 1: ¿qué subida necesitan 20 llamadas G.711? (kbit/s)","Reto 2: con 750 kbit/s de subida y G.729, ¿cuántas llamadas caben como máximo?","Cambia el tiempo de paquete a 30 ms y descubre por qué baja el consumo.","Satura la conexión con más llamadas de las que caben y observa qué pasa."],
 key:`<code class="f">voz por paquete (bytes) = velocidad del códec × tiempo de paquete ÷ 8</code><code class="f">BW por llamada = (voz + 40 B de cabeceras IP/UDP/RTP) × 8 × paquetes/s</code><p>Con 20 ms: G.711 = (160 + 40)·8·50 = <b>80 kbit/s</b>; G.729 = (20 + 40)·8·50 = <b>24 kbit/s</b> por sentido. <b>SIP</b> establece la llamada; <b>RTP</b> lleva la voz.</p>`,
 render(el,api){
  const C={"G.711":64,"G.729":8};let cod="G.711",pt=20,n=4,up=1000,over=false;
  el.innerHTML=`<div class="ctrls"><span class="lbl">Códec</span><div class="seg" id="cd"><button class="on" data-c="G.711">G.711 (64 kbit/s)</button><button data-c="G.729">G.729 (8 kbit/s)</button></div>
   <span class="lbl">Tiempo de paquete</span><div class="seg" id="pt"><button data-p="10">10 ms</button><button data-p="20" class="on">20 ms</button><button data-p="30">30 ms</button></div></div>
   <div class="ctrls"><label class="field"><span class="lbl">Llamadas simultáneas: <b id="nv"></b></span><input type="range" id="n" min="1" max="60" value="4"></label><label class="field"><span class="lbl">Subida disponible: <b id="uv"></b> kbit/s</span><input type="range" id="up" min="250" max="5000" step="50" value="1000"></label></div>
   <div class="lbl">Anatomía de un paquete de voz</div><svg id="pk" viewBox="0 0 860 70" style="width:100%"></svg>
   <div class="lbl" style="margin-top:8px">Tu conexión a Internet (subida)</div><svg id="pipe" viewBox="0 0 860 120" style="width:100%"></svg>
   <div class="two"><div class="readout" id="calc"></div><div class="readout"><b>Reto 1:</b> 20 llamadas G.711 (20 ms) → <input type="number" id="r1" style="width:90px"> kbit/s <button class="btn" id="b1">✓</button> <span id="o1"></span><br><br><b>Reto 2:</b> 750 kbit/s con G.729 → <input type="number" id="r2" style="width:70px"> llamadas <button class="btn" id="b2">✓</button> <span id="o2"></span></div></div>
   <div class="explain" id="ex"></div>`;
  const q=s=>el.querySelector(s);let pkts=[];
  function calc(){n=+q("#n").value;up=+q("#up").value;q("#nv").textContent=n;q("#uv").textContent=up;
   const voz=C[cod]*1000*pt/1000/8,pps=1000/pt,bw=(voz+40)*8*pps/1000,tot=bw*n,max=Math.floor(up/bw);over=tot>up;
   const W=v=>v*3;let s="",x=10;[["IP 20 B",20,"#4C6A8C"],["UDP 8 B",8,"#7D5A8C"],["RTP 12 B",12,"#C08A2B"],[`voz ${voz} B`,voz,"#4F8A57"]].forEach(p=>{const w=Math.max(W(p[1]),74);s+=`<rect x="${x}" y="10" width="${w}" height="40" rx="4" fill="${p[2]}" opacity=".85"/><text x="${x+w/2}" y="35" text-anchor="middle" font-size="12" fill="#FFFFFF" font-weight="700">${p[0]}</text>`;x+=w+2});
   s+=`<text x="${x+10}" y="35" font-size="13" fill="#3F4340">= ${voz+40} B cada ${pt} ms (${pps} paquetes/s)</text>`;q("#pk").innerHTML=s;
   q("#calc").innerHTML=`Voz por paquete = ${C[cod]} kbit/s × ${pt} ms ÷ 8 = <b>${voz} B</b><br>BW llamada = (${voz} + 40) × 8 × ${pps} = <b>${U.fmt(bw,1)} kbit/s</b><br>Total = ${n} × ${U.fmt(bw,1)} = <b class="${over?"bad":"ok"}">${U.fmt(tot,0)} kbit/s</b> de ${up}<br>Caben como máximo <b>${max}</b> llamadas`;
   q("#ex").innerHTML=over?`<b class="bad">✗ Saturado:</b> necesitas ${U.fmt(tot,0)} kbit/s y solo hay ${up}. Los paquetes se acumulan y se pierden: la voz se corta y suena «robótica». Soluciones: más subida, códec G.729 o limitar llamadas en la centralita.`:pt===30?`Con <b>30 ms</b> se envían menos paquetes por segundo (${pps}), así que se gastan menos bytes en cabeceras (40 B por paquete). A cambio, aumenta el retardo y una pérdida se nota más.`:`La ${cod==="G.711"?"G.711 suena como una línea fija pero ocupa mucho":"G.729 comprime mucho la voz (ocupa 3 veces menos que G.711) con una calidad algo menor"}.`;
   if(over)api.done(3);if(pt===30)api.done(2)}
  q("#cd").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#cd button").forEach(x=>x.classList.toggle("on",x===b));cod=b.dataset.c;calc()};
  q("#pt").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#pt button").forEach(x=>x.classList.toggle("on",x===b));pt=+b.dataset.p;calc()};
  ["#n","#up"].forEach(s=>q(s).addEventListener("input",calc));
  q("#b1").onclick=()=>{if(+q("#r1").value===1600){q("#o1").innerHTML='<b class="ok">✓ 20 × 80 = 1600</b>';api.done(0)}else q("#o1").innerHTML='<b class="bad">✗ Una G.711 = 80 kbit/s</b>'};
  q("#b2").onclick=()=>{if(+q("#r2").value===31){q("#o2").innerHTML='<b class="ok">✓ 750 ÷ 24 = 31,25 → 31</b>';api.done(1)}else q("#o2").innerHTML='<b class="bad">✗ Una G.729 = 24 kbit/s; redondea hacia abajo</b>'};
  calc();
  // animación tubería
  const pipe=q("#pipe");let acc=0;
  api.loop(dt=>{acc+=dt*Math.min(n,30)*1.2;while(acc>1){acc--;pkts.push({x:0,y:30+Math.random()*60,c:["#4F8A57","#4C6A8C","#C08A2B","#7D5A8C"][pkts.length%4],drop:over&&Math.random()<Math.min(.6,(n*1-up/((C[cod]*pt/8+40)*8*(1000/pt)/1000))/n)})}
   pkts.forEach(p=>p.x+=dt*260);pkts=pkts.filter(p=>p.x<860);
   let s=`<rect x="0" y="20" width="860" height="80" rx="40" fill="#FBFAF7" stroke="${over?"#B8432F":"#CFCBC1"}" stroke-width="3"/>`;
   pkts.forEach(p=>{if(p.drop&&p.x>430){const yy=p.y+(p.x-430)*.4;s+=`<g transform="translate(${p.x} ${yy})" opacity="${Math.max(0,1-(p.x-430)/300)}"><rect width="16" height="11" rx="1.5" fill="#FFFFFF" stroke="#B8432F" stroke-width="1.6"/><path d="M1 1 8 6.5 15 1" fill="none" stroke="#B8432F" stroke-width="1.4" stroke-linejoin="round"/></g>`}else s+=`<g transform="translate(${p.x} ${p.y})"><rect width="16" height="11" rx="1.5" fill="#FFFFFF" stroke="${p.c}" stroke-width="1.6"/><path d="M1 1 8 6.5 15 1" fill="none" stroke="${p.c}" stroke-width="1.4" stroke-linejoin="round"/></g>`});
   s+=`<text x="12" y="15" fill="#696C69" font-size="12">centralita →</text><text x="848" y="15" text-anchor="end" fill="#696C69" font-size="12">→ operador SIP</text>`;if(over)s+=`<text x="430" y="116" text-anchor="middle" fill="#B8432F" font-size="13" font-weight="700">¡paquetes perdidos!</text>`;pipe.innerHTML=s});
 }});
})();
