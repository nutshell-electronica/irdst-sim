/* Tema 9 · Proyecto e instalación de PBX (RA6, RA7) */
(function(){
const erlB=(A,N)=>{let b=1;for(let n=1;n<=N;n++)b=A*b/(n+A*b);return b};
const linesFor=(A,g=.01)=>{let n=1;while(erlB(A,n)>g&&n<200)n++;return n};
const PBX=[
 {id:"a",n:"MiniPBX A-48 (analógica)",fxo:4,fxs:8,ip:0,sip:0,p:350},
 {id:"d",n:"Híbrida H-8",fxo:4,fxs:8,ip:8,sip:4,p:820},
 {id:"b",n:"IP-PBX 20",fxo:0,fxs:2,ip:20,sip:8,p:690},
 {id:"c",n:"IP-PBX 50 Pro",fxo:4,fxs:4,ip:50,sip:30,p:1450}];
const ITEMS=[
 {k:"tip",n:"Teléfono IP básico (PoE)",p:60},{k:"tipm",n:"Teléfono IP gama media (PoE, pantalla color)",p:110},{k:"tan",n:"Teléfono analógico",p:25},
 {k:"sw8",n:"Switch PoE 8 puertos",p:120},{k:"sw16",n:"Switch PoE 16 puertos",p:220},{k:"sai",n:"SAI 1000 VA",p:150},{k:"lat",n:"Pack 10 latiguillos Cat 6",p:15},{k:"mo",n:"Mano de obra (hora)",p:35}];
const NEED={ip:10,fxs:2,lines:7,lim:2400};

App.reg({id:"proyecto",tema:9,order:1,icon:"📐",title:"Proyecto: la centralita de una asesoría",
 ce:["RA6.c","RA6.e","RA6.f","RA6.g","RA6.h","RA6.i","RA7.a"],
 goal:"Hacer un pequeño proyecto de telefonía como un técnico: calcular cuántas líneas hacen falta (tráfico en Erlang), elegir la centralita y los equipos con un catálogo, obtener el esquema y hacer el presupuesto.",
 how:["Lee el <b>encargo del cliente</b>.","Paso 1 · <b>Dimensionado</b>: mueve los deslizadores y usa la tabla de Erlang B para saber cuántas líneas hacen falta.","Paso 2 · <b>Equipos</b>: elige centralita y cantidades del catálogo. El sistema comprueba si cubre las necesidades.","Paso 3 · Mira el <b>esquema</b> y el <b>presupuesto</b> que se generan solos."],
 missions:["Calcula el tráfico de la hora cargada en Erlang.","Averigua cuántas líneas (canales) hacen falta para perder como mucho el 1 % de las llamadas.","Elige una centralita que cubra todas las necesidades del cliente.","Cierra un presupuesto completo y válido por debajo de 2 400 € (sin IVA)."],
 key:`<code class="f">A (Erlang) = llamadas en la hora cargada × duración media (min) ÷ 60</code><code class="f">Líneas: tabla de Erlang B con un grado de servicio del 1 %</code><code class="f">Total = subtotal + 21 % IVA</code><p>Líneas de <b>enlace</b> = las que van al operador (FXO, RDSI, troncal SIP). Líneas de <b>extensión</b> = las de los teléfonos internos (FXS, IP). No olvides SAI, switch PoE, latiguillos y mano de obra.</p>`,
 render(el,api){
  el.innerHTML=`<div class="explain" style="margin-top:0;border-color:#FFB547"><b>📋 Encargo:</b> «Asesoría Martín» tiene <b>10 puestos</b> de oficina que quieren <b>teléfono IP</b>, una <b>recepción</b> con teléfono analógico y un <b>fax</b> que quieren seguir usando. Contratarán una <b>troncal SIP</b> por su fibra. En la hora de más trabajo hacen unas <b>30 llamadas</b> con el exterior de unos <b>4 minutos</b> de media. Presupuesto máximo: <b>2 400 € sin IVA</b>.</div>
   <h3>Paso 1 · Dimensionado de las líneas</h3>
   <div class="two"><div><div class="ctrls"><label class="field"><span class="lbl">Llamadas en la hora cargada: <b id="cv"></b></span><input type="range" id="calls" min="5" max="120" value="30"></label><label class="field"><span class="lbl">Duración media: <b id="dv"></b> min</span><input type="range" id="dur" min="1" max="10" step=".5" value="4"></label></div>
    <div class="readout" id="er"></div>
    <div class="explain"><b>Tu cálculo:</b> A = <input type="number" id="ra" step=".1" style="width:70px"> Erlang · líneas al 1 % = <input type="number" id="rl" style="width:60px"> <button class="btn" id="bc">Comprobar</button> <span id="oc"></span><br><span class="note">Calcula con los datos del encargo (30 llamadas, 4 min), aunque muevas los deslizadores.</span></div></div>
    <div><div class="lbl">Probabilidad de que una llamada encuentre todo ocupado (Erlang B)</div><svg id="eb" viewBox="0 0 420 220" style="width:100%"></svg></div></div>
   <h3>Paso 2 · Selección de equipos (catálogo)</h3>
   <div class="two"><div><table class="t" id="pbx"></table><table class="t" id="it" style="margin-top:10px"></table></div><div><div class="readout" id="chk"></div><div class="lbl" style="margin-top:10px">Presupuesto</div><div class="readout" id="bud"></div></div></div>
   <h3>Paso 3 · Esquema de la instalación</h3><svg id="sch" viewBox="0 0 860 260" style="width:100%"></svg>`;
  const q=s=>el.querySelector(s);let pbx=null,qty={tip:0,tipm:0,tan:0,sw8:0,sw16:0,sai:0,lat:0,mo:0};
  function erl(){const c=+q("#calls").value,d=+q("#dur").value,A=c*d/60,N=linesFor(A);q("#cv").textContent=c;q("#dv").textContent=U.fmt(d);
   q("#er").innerHTML=`A = ${c} × ${U.fmt(d)} ÷ 60 = <b>${U.fmt(A,2)} Erlang</b><br>Es como tener <b>${U.fmt(A,1)}</b> líneas ocupadas todo el rato.<br>¿Cuántas líneas hacen falta? Busca en el gráfico la primera barra <b class="ok">verde</b> (≤ 1 %).`;
   let s="";const n0=Math.max(1,Math.floor(A)-1);for(let i=0;i<10;i++){const n=n0+i,b=erlB(A,n),h=Math.min(170,b*170*3);const ok=b<=.01;
    s+=`<rect x="${20+i*40}" y="${185-h}" width="30" height="${h}" fill="${ok?"#3BE39C":"#FF5D6C"}" opacity=".85"/><text x="${35+i*40}" y="200" text-anchor="middle" fill="#B7C2DA" font-size="12" class="mono">${n}</text><text x="${35+i*40}" y="${180-h}" text-anchor="middle" fill="#EEF2FA" font-size="10" class="mono">${(b*100).toFixed(b<.1?1:0)}%</text>`}
   s+=`<line x1="10" x2="420" y1="${185-.01*510}" y2="${185-.01*510}" stroke="#FFB547" stroke-dasharray="5 5"/><text x="415" y="${180-.01*510}" text-anchor="end" fill="#FFB547" font-size="11">1 %</text><text x="210" y="216" text-anchor="middle" fill="#7E8BA8" font-size="11">número de líneas</text>`;q("#eb").innerHTML=s}
  ["#calls","#dur"].forEach(s=>q(s).addEventListener("input",erl));erl();
  q("#bc").onclick=()=>{const a=+q("#ra").value,l=+q("#rl").value;let h="";if(Math.abs(a-2)<.01){api.done(0);h+='<b class="ok">✓ A = 2 E</b> ';}else h+='<b class="bad">✗ A = 30 × 4 ÷ 60</b> ';if(l===7){api.done(1);h+='<b class="ok">✓ 7 líneas</b>'}else h+='<b class="bad">✗ mira las barras para A = 2</b>';q("#oc").innerHTML=h};
  function tables(){q("#pbx").innerHTML=`<tr><th></th><th>Centralita</th><th>FXO</th><th>FXS</th><th>Ext. IP</th><th>Canales SIP</th><th>Precio</th></tr>`+PBX.map(p=>`<tr><td><input type="radio" name="pbx" value="${p.id}" ${pbx===p.id?"checked":""}></td><td>${p.n}</td><td>${p.fxo}</td><td>${p.fxs}</td><td>${p.ip}</td><td>${p.sip}</td><td>${p.p} €</td></tr>`).join("");
   q("#it").innerHTML=`<tr><th>Elemento</th><th>Precio</th><th>Cantidad</th></tr>`+ITEMS.map(i=>`<tr><td>${i.n}</td><td>${i.p} €</td><td><input type="number" min="0" max="40" value="${qty[i.k]}" data-k="${i.k}" style="width:64px"></td></tr>`).join("");
   q("#pbx").querySelectorAll("input").forEach(r=>r.onchange=()=>{pbx=r.value;upd()});q("#it").querySelectorAll("input").forEach(r=>r.oninput=()=>{qty[r.dataset.k]=Math.max(0,+r.value||0);upd()})}
  function upd(){const P=PBX.find(p=>p.id===pbx);const phonesIP=qty.tip+qty.tipm,poe=qty.sw8*8+qty.sw16*16;
   const C=[["Centralita elegida",!!P,"elige una centralita"],["Extensiones IP para 10 puestos",P&&P.ip>=NEED.ip,P?`tiene ${P.ip}`:""],["2 puertos FXS (teléfono de recepción y fax)",P&&P.fxs>=NEED.fxs,P?`tiene ${P.fxs}`:""],["7 canales de troncal SIP",P&&P.sip>=NEED.lines,P?`tiene ${P.sip}`:""],
    ["10 teléfonos IP",phonesIP===10,`has puesto ${phonesIP}`],["1 teléfono analógico para recepción (el fax ya lo tienen)",qty.tan===1,`has puesto ${qty.tan}`],["Puertos PoE suficientes (10 teléfonos + centralita)",poe>=11,`tienes ${poe}`],["SAI para la centralita y el switch",qty.sai>=1,""],["Latiguillos (uno por teléfono, centralita y router)",qty.lat*10>=12,`tienes ${qty.lat*10}`],["Mano de obra (al menos 6 h)",qty.mo>=6,`${qty.mo} h`]];
   const okAll=C.every(c=>c[1]);q("#chk").innerHTML=C.map(c=>`<div class="${c[1]?"ok":"bad"}" style="font-size:13px;margin:3px 0">${c[1]?"✓":"✗"} ${c[0]} ${c[1]||!c[2]?"":`<span class="note">(${c[2]})</span>`}</div>`).join("");
   if(P&&P.ip>=NEED.ip&&P.fxs>=NEED.fxs&&P.sip>=NEED.lines)api.done(2);
   const rows=[];if(P)rows.push([P.n,1,P.p]);ITEMS.forEach(i=>{if(qty[i.k])rows.push([i.n,qty[i.k],i.p])});const sub=rows.reduce((a,r)=>a+r[1]*r[2],0),iva=sub*.21;
   q("#bud").innerHTML=`<table class="t">${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]} × ${r[2]} €</td><td style="text-align:right">${r[1]*r[2]} €</td></tr>`).join("")}<tr><th>Subtotal</th><td></td><td style="text-align:right"><b class="${sub<=NEED.lim?"ok":"bad"}">${U.fmt(sub,2)} €</b></td></tr><tr><td>IVA 21 %</td><td></td><td style="text-align:right">${U.fmt(iva,2)} €</td></tr><tr><th>TOTAL</th><td></td><td style="text-align:right"><b>${U.fmt(sub+iva,2)} €</b></td></tr></table>${sub>NEED.lim?'<p class="bad">Te pasas del presupuesto del cliente: ¿hace falta una centralita tan grande o teléfonos tan caros?</p>':""}`;
   if(okAll&&sub<=NEED.lim)api.done(3);sch(P,phonesIP)}
  function sch(P,nIP){let s=`<defs><marker id="m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="#9AA7C4"/></marker></defs>`;
   const box=(x,y,w,h,t,c,sub="")=>s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#121b33" stroke="${c}" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2+(sub?-2:5)}" text-anchor="middle" fill="#EEF2FA" font-size="13" font-weight="600">${t}</text>${sub?`<text x="${x+w/2}" y="${y+h/2+15}" text-anchor="middle" fill="#7E8BA8" font-size="11">${sub}</text>`:""}`;
   const ar=(x1,y1,x2,y2,c,l)=>s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3"/>${l?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-6}" text-anchor="middle" fill="${c}" font-size="11">${l}</text>`:""}`;
   box(20,100,120,50,"Operador","#FFB547","fibra + troncal SIP");box(190,100,110,50,"Router/ONT","#B48CFF");box(360,90,150,70,P?P.n:"¿centralita?",P?"#55A8FF":"#FF5D6C",P?`${P.sip} canales SIP`:"");
   box(590,30,130,50,"Switch PoE","#3BE39C",qty.sw16?"16 puertos":qty.sw8?"8 puertos":"¿?");box(590,170,130,40,"Tel. recepción","#3BE39C","analógico");box(590,215,130,40,"Fax","#3BE39C","analógico");
   box(760,30,90,50,`${nIP||"?"} tel. IP`,"#3BE39C");box(380,200,110,40,"SAI","#FF5D6C");
   ar(140,125,190,125,"#FFB547","enlace");ar(300,125,360,125,"#FFB547","SIP");ar(510,110,590,55,"#3BE39C","LAN");ar(720,55,760,55,"#3BE39C","PoE");ar(510,140,590,190,"#3BE39C","");ar(510,150,590,235,"#3BE39C","");s+=`<text x="528" y="196" fill="#3BE39C" font-size="11">FXS 1</text><text x="528" y="222" fill="#3BE39C" font-size="11">FXS 2</text>`;ar(435,160,435,200,"#FF5D6C","230 V");
   s+=`<text x="20" y="250" fill="#FFB547" font-size="12">— líneas de enlace (exterior)</text><text x="250" y="250" fill="#3BE39C" font-size="12">— líneas de extensión (internas)</text>`;q("#sch").innerHTML=s}
  tables();upd();
 }});
})();
