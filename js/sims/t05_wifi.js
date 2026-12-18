/* Tema 5 · Redes inalámbricas (RA4) */
(function(){
const log10=Math.log10;
/* ================= SIM 7 · COBERTURA WI-FI ================= */
const WALLS=[ // x1,y1,x2,y2,dB,tipo
 [20,20,780,20,12,"hormigón"],[20,430,780,430,12,"hormigón"],[20,20,20,430,12,"hormigón"],[780,20,780,430,12,"hormigón"],
 [300,20,300,190,6,"ladrillo"],[300,260,300,430,6,"ladrillo"],[560,20,560,300,6,"ladrillo"],[560,370,560,430,6,"ladrillo"],
 [560,220,780,220,3,"tabique"],[20,250,170,250,3,"tabique"],[230,250,300,250,3,"tabique"],[400,300,560,300,2,"cristal"]];
const SPOTS=[{x:120,y:110,n:"Recepción"},{x:110,y:360,n:"Sala reuniones"},{x:430,y:120,n:"Oficina"},{x:470,y:380,n:"Aula"},{x:690,y:110,n:"Despacho"},{x:690,y:340,n:"Almacén"}];
function inter(a,b,c,d){const den=(d[1]-c[1])*(b[0]-a[0])-(d[0]-c[0])*(b[1]-a[1]);if(!den)return false;const ua=((d[0]-c[0])*(a[1]-c[1])-(d[1]-c[1])*(a[0]-c[0]))/den,ub=((b[0]-a[0])*(a[1]-c[1])-(b[1]-a[1])*(a[0]-c[0]))/den;return ua>0&&ua<1&&ub>0&&ub<1}
const MPX=0.05;// 1 px = 5 cm → plano de 40 × 22 m
function rssi(ap,x,y){const d=Math.max(1,Math.hypot(x-ap.x,y-ap.y)*MPX),f=ap.band==="5"?5200:2412;let L=(f>3000?46.4:40.1)+38*log10(d);
 let w=0;for(const W of WALLS)if(inter([ap.x,ap.y],[x,y],[W[0],W[1]],[W[2],W[3]]))w+=W[4]*(ap.band==="5"?1.6:1);return ap.p+3-L-w}
const chOverlap=(a,b)=>a.band===b.band&&(a.band==="5"?a.ch===b.ch:Math.abs(a.ch-b.ch)<5);
function col(v){if(v>=-60)return [59,227,156];if(v>=-67)return [140,220,90];if(v>=-75)return [255,200,70];if(v>=-85)return [255,130,60];return [255,70,90]}

App.reg({id:"wifi",tema:5,order:1,icon:"📶",title:"Coloca los puntos de acceso",
 ce:["RA4.a","RA4.d","RA4.f","RA4.g"],
 goal:"Dónde poner los puntos de acceso para cubrir una oficina: cómo atenúan las paredes, qué diferencia hay entre 2,4 y 5 GHz, y por qué los AP vecinos deben usar canales distintos (1, 6 y 11).",
 how:["<b>Arrastra</b> los puntos de acceso (círculos) por el plano. El color es la cobertura: verde muy buena, amarillo justa, rojo mala.","Pulsa un AP para elegirlo y cambia abajo su <b>banda</b>, <b>canal</b> y <b>potencia</b>. Puedes añadir hasta 3 AP.","Activa la vista <b>Interferencias</b> para ver dónde se pisan los AP.","Pulsa en cualquier punto del plano para <b>medir</b> la señal (RSSI) como haría un móvil.","Opcional: pestaña <b>ESP32</b> para medir redes Wi-Fi reales con una placa."],
 missions:["Consigue que todos los puestos marcados tengan buena señal (≥ −67 dBm).","Pon 2 AP en el mismo canal, mira la interferencia y arréglala con canales que no se solapen.","Cambia un AP de 2,4 a 5 GHz y responde: ¿qué banda atraviesa mejor las paredes?","Mide la señal en el Despacho y consigue al menos −67 dBm allí.","(Opcional) Conecta un ESP32 y mide una red Wi-Fi real."],
 key:`<p>La señal baja con la distancia y con cada pared: tabique ≈ 3 dB, ladrillo ≈ 6 dB, hormigón ≈ 12 dB. <b>5 GHz</b>: más velocidad y canales, pero menos alcance y peor a través de paredes. En 2,4 GHz solo <b>1, 6 y 11</b> no se solapan.</p><code class="f">RSSI ≥ −67 dBm: bueno para voz y vídeo · −75: navegar · < −85: sin servicio</code><p>El AP se coloca alto, despejado y en el centro de la zona que debe cubrir, nunca dentro de un armario metálico.</p>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="p">Plano</button><button data-t="e">ESP32 (señal real)</button></div>
  <div id="pp"><div class="ctrls"><div class="seg" id="vw"><button class="on" data-v="c">Cobertura</button><button data-v="i">Interferencias</button></div><button class="btn" id="add">＋ Añadir AP</button><button class="btn" id="del">－ Quitar AP</button><span class="readout" id="meas">Pulsa en el plano para medir</span></div>
   <div style="position:relative"><canvas id="cv" width="800" height="450" style="width:100%;border-radius:12px;display:block;touch-action:none"></canvas></div>
   <div class="ctrls" id="apc" style="margin-top:10px"></div>
   <div class="ctrls"><span class="lbl">Leyenda</span>${[[-55,"≥ −60 excelente"],[-64,"−67 buena"],[-72,"−75 justa"],[-80,"−85 mala"],[-90,"sin señal"]].map(([v,t])=>`<span style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><i style="width:16px;height:16px;border-radius:4px;background:rgb(${col(v)})"></i>${t}</span>`).join("")}</div>
   <div class="explain" id="ex">Arrastra el punto de acceso por el plano y observa cómo cambia la cobertura.</div><div id="qz"></div></div>
  <div id="pe" hidden></div>`;
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));el.querySelector("#pp").hidden=b.dataset.t!=="p";el.querySelector("#pe").hidden=b.dataset.t!=="e"};
  const cv=el.querySelector("#cv"),g=cv.getContext("2d"),ex=h=>el.querySelector("#ex").innerHTML=h;
  let APS=[{x:200,y:170,band:"2.4",ch:1,p:17,name:"AP1"}],sel=0,view="c",drag=null,mpt=null,askedBand=false,img=null;
  function heat(){const S=10,w=800,h=450,id=g.createImageData(w,h);
   for(let y=0;y<h;y+=S)for(let x=0;x<w;x+=S){let best=-120,bi=-1,vals=[];APS.forEach((a,i)=>{const v=rssi(a,x+S/2,y+S/2);vals.push(v);if(v>best){best=v;bi=i}});
    let c=col(best),al=150;if(view==="i"){let clash=false;for(let i=0;i<APS.length;i++)for(let j=i+1;j<APS.length;j++)if(chOverlap(APS[i],APS[j])&&vals[i]>-82&&vals[j]>-82)clash=true;c=clash?[255,60,80]:[60,90,140];al=clash?170:90}
    for(let yy=y;yy<y+S&&yy<h;yy++)for(let xx=x;xx<x+S&&xx<w;xx++){const k=(yy*w+xx)*4;id.data[k]=c[0];id.data[k+1]=c[1];id.data[k+2]=c[2];id.data[k+3]=al}}
   img=id}
  function draw(){g.clearRect(0,0,800,450);g.fillStyle="#0b1224";g.fillRect(0,0,800,450);if(img)g.putImageData(img,0,0);
   WALLS.forEach(W=>{g.strokeStyle={"hormigón":"#EEF2FA","ladrillo":"#d79a6a","tabique":"#9AA7C4","cristal":"#5EEAD4"}[W[5]];g.lineWidth=W[4]>=12?7:W[4]>=6?5:3;g.beginPath();g.moveTo(W[0],W[1]);g.lineTo(W[2],W[3]);g.stroke()});
   g.font="600 13px 'IBM Plex Sans',sans-serif";SPOTS.forEach(s=>{const v=Math.max(...APS.map(a=>rssi(a,s.x,s.y)));g.fillStyle="rgba(9,14,26,.85)";g.fillRect(s.x-46,s.y+14,92,34);g.fillStyle="#EEF2FA";g.textAlign="center";g.fillText(s.n,s.x,s.y+28);g.fillStyle=v>=-67?"#3BE39C":"#FF5D6C";g.fillText(Math.round(v)+" dBm",s.x,s.y+44);g.font="20px sans-serif";g.fillText("💻",s.x,s.y+6);g.font="600 13px 'IBM Plex Sans',sans-serif"});
   APS.forEach((a,i)=>{g.beginPath();g.arc(a.x,a.y,16,0,7);g.fillStyle=i===sel?"#3BE39C":"#EEF2FA";g.fill();g.lineWidth=3;g.strokeStyle="#04120B";g.stroke();g.fillStyle="#04120B";g.font="700 11px 'JetBrains Mono',monospace";g.textAlign="center";g.fillText(a.name,a.x,a.y+4);g.fillStyle="#EEF2FA";g.font="600 12px 'JetBrains Mono',monospace";g.fillText(a.band+"G·ch"+a.ch,a.x,a.y-22)});
   if(mpt){g.beginPath();g.arc(mpt[0],mpt[1],7,0,7);g.strokeStyle="#FFB547";g.lineWidth=3;g.stroke()}
   g.fillStyle="#9AA7C4";g.font="12px 'IBM Plex Sans',sans-serif";g.textAlign="left";g.fillText("Plano 40 × 22 m · paredes: blanco hormigón, marrón ladrillo, gris tabique, turquesa cristal",28,446)}
  function check(){const allOk=SPOTS.every(s=>Math.max(...APS.map(a=>rssi(a,s.x,s.y)))>=-67);if(allOk)api.done(0);
   let clash=false;for(let i=0;i<APS.length;i++)for(let j=i+1;j<APS.length;j++)if(chOverlap(APS[i],APS[j]))clash=true;
   if(APS.length>=2&&clash){window._wclash=true}
   if(APS.length>=2&&!clash&&window._wclash){api.done(1);window._wclash=false}
   const dsp=SPOTS[4];if(mpt&&Math.hypot(mpt[0]-dsp.x,mpt[1]-dsp.y)<60&&Math.max(...APS.map(a=>rssi(a,mpt[0],mpt[1])))>=-67)api.done(3)}
  function full(){heat();draw();ctl();check()}
  function ctl(){const a=APS[sel];if(!a){el.querySelector("#apc").innerHTML="";return}
   el.querySelector("#apc").innerHTML=`<span class="lbl">${a.name}</span><div class="seg" id="bd"><button data-b="2.4" class="${a.band==="2.4"?"on":""}">2,4 GHz</button><button data-b="5" class="${a.band==="5"?"on":""}">5 GHz</button></div>
    <label class="field"><span class="lbl">Canal</span><select id="ch">${(a.band==="5"?[36,40,44,48,100]:[1,2,3,4,5,6,7,8,9,10,11]).map(c=>`<option ${c===a.ch?"selected":""}>${c}</option>`).join("")}</select></label>
    <label class="field"><span class="lbl">Potencia: <b>${a.p} dBm</b> (${Math.round(Math.pow(10,a.p/10))} mW)</span><input type="range" id="pw" min="5" max="20" value="${a.p}"></label>`;
   const q=s=>el.querySelector(s);q("#bd").onclick=e=>{const b=e.target.closest("button");if(!b)return;a.band=b.dataset.b;a.ch=a.band==="5"?36:1;full();if(a.band==="5"&&!askedBand){askedBand=true;quiz()}};
   q("#ch").onchange=()=>{a.ch=+q("#ch").value;full()};q("#pw").oninput=()=>{a.p=+q("#pw").value;heat();draw();check();q("#apc .field:last-child .lbl").innerHTML=`Potencia: <b>${a.p} dBm</b> (${Math.round(Math.pow(10,a.p/10))} mW)`}}
  function quiz(){el.querySelector("#qz").innerHTML=`<div class="explain"><b>Pregunta:</b> mira cómo ha cambiado el mapa. ¿Qué banda atraviesa mejor las paredes y llega más lejos? <button class="btn" data-a="24">2,4 GHz</button> <button class="btn" data-a="5">5 GHz</button> <span id="qr"></span></div>`;
   el.querySelector("#qz").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.a==="24"){el.querySelector("#qr").innerHTML='<b class="ok">✓ Correcto: 2,4 GHz llega más lejos; 5 GHz da más velocidad y hay más canales libres.</b>';api.done(2)}else el.querySelector("#qr").innerHTML='<b class="bad">✗ Fíjate en el color detrás de las paredes con cada banda.</b>'}}
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*450/r.height]};
  cv.addEventListener("pointerdown",e=>{const [x,y]=pos(e);const i=APS.findIndex(a=>Math.hypot(a.x-x,a.y-y)<22);if(i>=0){drag=i;sel=i;cv.setPointerCapture(e.pointerId);ctl();draw()}
   else{mpt=[x,y];let best=-200,bi=0;APS.forEach((a,k)=>{const v=rssi(a,x,y);if(v>best){best=v;bi=k}});const q=best>=-60?"excelente":best>=-67?"buena":best>=-75?"justa":best>=-85?"mala":"sin servicio";
    el.querySelector("#meas").innerHTML=`📱 RSSI: <b class="${best>=-67?"ok":best>=-75?"warnc":"bad"}">${Math.round(best)} dBm</b> (${q}) · del ${APS[bi].name}, canal ${APS[bi].ch}`;draw();check()}});
  cv.addEventListener("pointermove",e=>{if(drag==null)return;const [x,y]=pos(e);APS[drag].x=U.clamp(x,30,770);APS[drag].y=U.clamp(y,30,420);draw()});
  cv.addEventListener("pointerup",()=>{if(drag!=null){drag=null;full();ex("Mira los puestos: el número es la señal que recibiría un portátil allí. Busca que todos estén en verde.")}});
  el.querySelector("#vw").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#vw button").forEach(x=>x.classList.toggle("on",x===b));view=b.dataset.v;full();ex(view==="i"?"En <b>rojo</b>: zonas donde dos AP con canales que se solapan se oyen a la vez. Allí se interfieren y la red va lenta. Usa canales <b>1, 6 y 11</b> (o 5 GHz).":"Vista de cobertura.")};
  el.querySelector("#add").onclick=()=>{if(APS.length>=3){ex("Máximo 3 AP en este plano.");return}APS.push({x:420+APS.length*120,y:220,band:"2.4",ch:1,p:17,name:"AP"+(APS.length+1)});sel=APS.length-1;full();ex("Nuevo AP en el <b>canal 1</b>, igual que el primero. Mira la vista de interferencias…")};
  el.querySelector("#del").onclick=()=>{if(APS.length<=1)return;APS.splice(sel,1);APS.forEach((a,i)=>a.name="AP"+(i+1));sel=0;full()};
  full();if(document.fonts)document.fonts.ready.then(()=>draw());
  /* ---- ESP32 ---- */
  const pe=el.querySelector("#pe");
  pe.innerHTML=`<div class="two"><div><h3>Medir redes Wi-Fi reales con un ESP32</h3><p>Un ESP32 tiene Wi-Fi: puede escanear las redes de alrededor y decir su <b>RSSI</b> y su <b>canal</b>. Así mides la cobertura real del aula o del taller, como haría un técnico con un analizador.</p>
   <ol><li>Carga en el ESP32 el programa <a href="esp32/irdst_wifi_scanner/irdst_wifi_scanner.ino" target="_blank">irdst_wifi_scanner.ino</a> (Arduino IDE, placa «ESP32 Dev Module»).</li><li>Conecta el ESP32 por USB y pulsa <b>Conectar</b> (necesita Chrome o Edge).</li><li>Muévete con el portátil y la placa por el aula y apunta dónde baja la señal.</li></ol>
   <div class="ctrls"><button class="btn pri" id="con">🔌 Conectar ESP32</button><button class="btn" id="demo">▶ Modo demostración (sin placa)</button><span class="readout" id="st">desconectado</span></div>
   <p class="note">Si no tienes placa, el modo demostración simula lo que verías.</p></div>
   <div><div class="lbl">Redes detectadas</div><div id="nets"></div><div class="lbl" style="margin-top:10px">Canales 2,4 GHz (ocupación)</div><svg id="chs" viewBox="0 0 440 150" style="width:100%"></svg></div></div>`;
  let nets={},demoId=null,port=null,reader=null;
  function showNets(){const arr=Object.values(nets).sort((a,b)=>b.r-a.r).slice(0,10);
   pe.querySelector("#nets").innerHTML=arr.length?`<table class="t"><tr><th>Red (SSID)</th><th>Canal</th><th>RSSI</th><th></th></tr>${arr.map(n=>`<tr><td>${n.s.replace(/</g,"&lt;")||"(oculta)"}</td><td>${n.c}</td><td class="mono ${n.r>=-67?"ok":n.r>=-75?"warnc":"bad"}">${n.r} dBm</td><td><span style="display:inline-block;height:10px;width:${U.clamp((n.r+100)*2.2,4,130)}px;background:linear-gradient(90deg,#FF5D6C,#FFB547,#3BE39C);border-radius:5px"></span></td></tr>`).join("")}</table>`:'<p class="note">Aún no hay datos.</p>';
   let s="";for(let c=1;c<=13;c++){const x=20+(c-1)*32;s+=`<text x="${x}" y="145" font-size="11" text-anchor="middle" fill="#7E8BA8" class="mono">${c}</text>`}
   arr.filter(n=>n.c<=14).forEach((n,i)=>{const x=20+(n.c-1)*32,h=U.clamp((n.r+100)*1.8,5,120);s+=`<path d="M${x-64} 130 Q${x} ${130-h*2} ${x+64} 130" fill="${["#55A8FF","#3BE39C","#FFB547","#B48CFF","#FF5D6C","#5EEAD4"][i%6]}" opacity=".35"/>`});
   pe.querySelector("#chs").innerHTML=s;
   if(arr.length&&!demoId)api.done(4)}
  function line(l){l=l.trim();if(!l)return;let m;try{if(l[0]==="{"){const o=JSON.parse(l);nets[o.ssid+o.ch]={s:o.ssid,c:+o.ch,r:+o.rssi};return}}catch(e){}
   if((m=l.split(",")).length>=3&&!isNaN(+m[1])){nets[m[0]+m[2]]={s:m[0],r:+m[1],c:+m[2]}}}
  pe.querySelector("#con").onclick=async()=>{if(!("serial" in navigator)){pe.querySelector("#st").textContent="Este navegador no tiene Web Serial: usa Chrome o Edge en un ordenador.";return}
   try{port=await navigator.serial.requestPort();await port.open({baudRate:115200});pe.querySelector("#st").innerHTML='<b class="ok">conectado</b>';if(demoId){clearInterval(demoId);demoId=null}
    const dec=new TextDecoderStream();port.readable.pipeTo(dec.writable);reader=dec.readable.getReader();let buf="";
    (async()=>{while(true){const {value,done}=await reader.read();if(done)break;buf+=value;let i;while((i=buf.indexOf("\n"))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);if(l.startsWith("SCAN"))nets={};else line(l)}showNets()}})().catch(()=>{});
   }catch(e){pe.querySelector("#st").textContent="No se pudo conectar: "+e.message}};
  api.onLeave(()=>{try{reader&&reader.cancel();port&&port.close()}catch(e){}});
  pe.querySelector("#demo").onclick=()=>{if(demoId)return;pe.querySelector("#st").textContent="modo demostración";const base=[["TALLER-TELECO",-52,1],["IES-ALUMNOS",-63,6],["IES-PROFES",-66,6],["MOVISTAR_5A21",-78,11],["vodafone8C3D",-84,3],["DIRECT-HP-Printer",-71,11]];
   demoId=api.every(()=>{nets={};base.forEach(b=>nets[b[0]]={s:b[0],r:Math.round(b[1]+(Math.random()*8-4)),c:b[2]});showNets()},1500)};
 }});

/* ================= SIM 8 · PRESUPUESTO DE ENLACE ================= */
App.reg({id:"enlace",tema:5,order:2,icon:"📡",title:"Presupuesto de un enlace radio",
 ce:["RA4.a","RA4.b","RA4.c","RA4.d"],
 goal:"Cómo saber, antes de montar nada, si un enlace inalámbrico funcionará: se suman ganancias, se restan pérdidas (en dB) y se compara con la sensibilidad del receptor. Y por qué hay que orientar bien las antenas.",
 how:["Mueve los deslizadores: potencia del emisor, antenas, cables, distancia y frecuencia.","El gráfico en escalera muestra cómo sube y baja el nivel de señal desde el emisor hasta el receptor.","Gira la antena receptora con el deslizador de <b>desalineación</b> para ver qué pasa si está mal orientada.","Abajo tienes un conversor de mW a dBm."],
 missions:["Reproduce el ejemplo de los apuntes: 1 km, 2,4 GHz, 20 dBm, antenas de 12 dBi y 1 dB de cable en cada lado. ¿Margen 32 dB?","Diseña un enlace de 5 km (o más) con un margen de al menos 10 dB.","Desalinea la antena hasta que el enlace se caiga y vuelve a orientarla para recuperarlo.","Convierte 100 mW a dBm con el conversor."],
 key:`<code class="f">PIRE = Ptx + Gtx − pérdidas cable</code><code class="f">FSPL = 32,44 + 20·log d(km) + 20·log f(MHz)</code><code class="f">Prx = PIRE − FSPL + Grx − pérdidas cable</code><code class="f">Margen = Prx − sensibilidad (≥ 10 dB)</code><code class="f">P(dBm) = 10·log P(mW) · 3 dB más = el doble</code>`,
 render(el,api){
  const S={ptx:17,gtx:8,ltx:2,d:3,f:2400,grx:8,lrx:2,sens:-90,mis:0};let lost=false;
  const sl=(k,l,mn,mx,st,u)=>`<label class="field"><span class="lbl">${l}: <b id="v_${k}"></b> ${u}</span><input type="range" id="${k}" min="${mn}" max="${mx}" step="${st}" value="${S[k]}"></label>`;
  el.innerHTML=`<div class="ctrls">${sl("ptx","Potencia emisor",0,30,1,"dBm")}${sl("gtx","Antena emisora",0,24,1,"dBi")}${sl("ltx","Cable emisor",0,6,.5,"dB")}${sl("d","Distancia",.1,20,.1,"km")}</div>
   <div class="ctrls"><div class="seg" id="fq"><button data-f="2400" class="on">2,4 GHz</button><button data-f="5200">5,2 GHz</button></div>${sl("grx","Antena receptora",0,24,1,"dBi")}${sl("lrx","Cable receptor",0,6,.5,"dB")}${sl("sens","Sensibilidad",-100,-70,1,"dBm")}</div>
   <svg id="an" viewBox="0 0 860 150" style="width:100%"></svg>
   <div class="ctrls">${sl("mis","Desalineación de la antena receptora",0,40,1,"°")}</div>
   <svg id="ch" viewBox="0 0 860 300" style="width:100%"></svg>
   <div class="two"><div class="readout" id="calc"></div><div class="readout"><div class="lbl">Conversor mW → dBm</div><input type="number" id="mw" value="1" style="width:110px"> mW = <b id="dbm"></b> dBm<br><span class="note">Cada 3 dB es el doble de potencia; cada 10 dB, diez veces más.</span></div></div>`;
  const q=s=>el.querySelector(s);
  function upd(){for(const k in S){if(k==="f")continue;const i=q("#"+k);if(!i)continue;S[k]=+i.value;q("#v_"+k).textContent=U.fmt(S[k],k==="d"?1:k.startsWith("l")?1:0)}
   const bw=S.grx>=15?20:S.grx>=9?40:90,misL=Math.min(25,12*Math.pow(S.mis/bw,2));
   const pire=S.ptx+S.gtx-S.ltx,fspl=32.44+20*Math.log10(S.d)+20*Math.log10(S.f),prx=pire-fspl+S.grx-misL-S.lrx,mar=prx-S.sens;
   const st=[["Emisor",S.ptx],["+ antena",S.ptx+S.gtx],["− cable",pire],["− espacio libre",pire-fspl],["+ antena",pire-fspl+S.grx-misL],["− cable = Prx",prx]];
   const yv=v=>20+(40-v)*(240/150);let s=`<line x1="40" y1="${yv(S.sens)}" x2="840" y2="${yv(S.sens)}" stroke="#FF5D6C" stroke-dasharray="6 6"/><text x="46" y="${yv(S.sens)+16}" text-anchor="start" fill="#FF5D6C" font-size="12" class="mono">sensibilidad ${S.sens} dBm</text>`;
   [20,0,-20,-40,-60,-80,-100].forEach(v=>s+=`<text x="34" y="${yv(v)+4}" text-anchor="end" fill="#7E8BA8" font-size="11" class="mono">${v}</text><line x1="40" x2="840" y1="${yv(v)}" y2="${yv(v)}" stroke="rgba(255,255,255,.05)"/>`);
   let px=60,py=yv(st[0][1]);st.forEach((p,i)=>{const x=60+i*128,y=yv(p[1]);if(i)s+=`<line x1="${px+90}" y1="${py}" x2="${x}" y2="${y}" stroke="#9AA7C4" stroke-width="2" stroke-dasharray="4 4"/>`;s+=`<rect x="${x}" y="${y-3}" width="90" height="6" rx="3" fill="${i===5?(mar>=10?"#3BE39C":mar>=0?"#FFB547":"#FF5D6C"):"#55A8FF"}"/><text x="${x+45}" y="${y-10}" text-anchor="middle" fill="#EEF2FA" font-size="12" class="mono">${U.fmt(p[1],1)}</text><text x="${x+45}" y="294" text-anchor="middle" fill="#B7C2DA" font-size="12">${p[0]}</text>`;px=x;py=y});
   if(mar>0)s+=`<line x1="${60+5*128+100}" y1="${yv(prx)}" x2="${60+5*128+100}" y2="${yv(S.sens)}" stroke="${mar>=10?"#3BE39C":"#FFB547"}" stroke-width="3"/><text x="${60+5*128+104}" y="${(yv(prx)+yv(S.sens))/2}" fill="${mar>=10?"#3BE39C":"#FFB547"}" font-size="12" class="mono" transform="rotate(90 ${60+5*128+104} ${(yv(prx)+yv(S.sens))/2})">margen</text>`;
   q("#ch").innerHTML=s;
   // antenas
   const ok=mar>=0;q("#an").innerHTML=`<line x1="80" y1="130" x2="80" y2="60" stroke="#9AA7C4" stroke-width="5"/><g transform="translate(80 55)"><path d="M0 -22 L30 0 L0 22Z" fill="#55A8FF"/></g>
    <line x1="780" y1="130" x2="780" y2="60" stroke="#9AA7C4" stroke-width="5"/><g transform="translate(780 55) rotate(${180+S.mis})"><path d="M0 -22 L30 0 L0 22Z" fill="${ok?"#3BE39C":"#FF5D6C"}"/></g>
    <path d="M110 55 Q430 ${55-S.d*2} 750 55" stroke="${ok?"#3BE39C":"#FF5D6C"}" stroke-width="3" fill="none" stroke-dasharray="10 8" class="${ok?"flow":""}"/>
    <text x="430" y="${100}" text-anchor="middle" fill="#B7C2DA" font-size="14">${U.fmt(S.d,1)} km · ${S.f===2400?"2,4":"5,2"} GHz ${S.mis?`· desalineada ${S.mis}° (−${U.fmt(misL,1)} dB)`:""}</text>
    <text x="430" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="${mar>=10?"#3BE39C":mar>=0?"#FFB547":"#FF5D6C"}">${mar>=10?"✓ Enlace viable":mar>=0?"⚠ Funciona pero con poco margen":"✗ El enlace no funciona"}</text>`;
   q("#calc").innerHTML=`PIRE = ${S.ptx} + ${S.gtx} − ${U.fmt(S.ltx)} = <b>${U.fmt(pire,1)} dBm</b><br>FSPL = 32,44 + 20·log(${U.fmt(S.d,1)}) + 20·log(${S.f}) = <b>${U.fmt(fspl,1)} dB</b><br>Prx = ${U.fmt(pire,1)} − ${U.fmt(fspl,1)} + ${S.grx}${misL?` − ${U.fmt(misL,1)} (orientación)`:""} − ${U.fmt(S.lrx)} = <b>${U.fmt(prx,1)} dBm</b><br>Margen = ${U.fmt(prx,1)} − (${S.sens}) = <b class="${mar>=10?"ok":mar>=0?"warnc":"bad"}">${U.fmt(mar,1)} dB</b>`;
   if(S.d===1&&S.f===2400&&S.ptx===20&&S.gtx===12&&S.grx===12&&S.ltx===1&&S.lrx===1&&S.mis===0&&Math.abs(mar-32)<1.5)api.done(0);
   if(S.d>=5&&mar>=10&&S.mis===0)api.done(1);
   if(S.mis>0&&mar<0)lost=true;if(lost&&mar>=10&&S.mis<5){api.done(2);lost=false}}
  el.querySelectorAll("input[type=range]").forEach(i=>i.addEventListener("input",upd));
  q("#fq").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#fq button").forEach(x=>x.classList.toggle("on",x===b));S.f=+b.dataset.f;upd()};
  const conv=()=>{const v=+q("#mw").value;q("#dbm").textContent=v>0?U.fmt(10*Math.log10(v),1):"—";if(v===100)api.done(3)};q("#mw").oninput=conv;conv();upd();
 }});
})();
