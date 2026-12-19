/* Tema 1 · Redes de datos de área local (RA1) */
(function(){
const S=U.svg;
/* utilidad compartida: mover un grupo SVG por una polilínea; devuelve una promesa */
U.move=function(svg,pts,g,speed=360){
 return new Promise(res=>{if(pts.length<2)return res();
  svg.appendChild(g);const seg=[];let L=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
  const T=L/speed*1000,t0=performance.now();
  (function f(t){let k=Math.min(1,(t-t0)/T),dist=k*L,i=0;while(i<seg.length-1&&dist>seg[i]){dist-=seg[i];i++}
   const u=seg[i]?dist/seg[i]:1,x=pts[i][0]+(pts[i+1][0]-pts[i][0])*u,y=pts[i][1]+(pts[i+1][1]-pts[i][1])*u;g.setAttribute("transform",`translate(${x} ${y})`);
   if(k<1&&g.isConnected)requestAnimationFrame(f);else{g.remove();res()}})(t0)})};
/* dibujo de un sobre centrado en (0,0); s = escala */
U.envSvg=(color="#B85D34",s=1)=>`<g transform="scale(${s})"><rect x="-15" y="-10" width="30" height="20" rx="2.5" fill="#FFFFFF" stroke="${color}" stroke-width="2"/><path d="M-14 -9 0 2 14 -9" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g>`;
/* sobre que viaja, con su texto encima */
U.travelEnv=function(svg,pts,text,color="#B85D34",speed=360,s=1){
 const g=S("g");g.innerHTML=U.envSvg(color,s);
 if(text){const t=S("text",{y:-14*s-4,"text-anchor":"middle","font-size":12,fill:"#1F2421",stroke:"#FFFFFF","stroke-width":4,"paint-order":"stroke","stroke-linejoin":"round",class:"mono"});t.textContent=text;g.appendChild(t)}
 return U.move(svg,pts,g,speed)};
/* paquete/trama que viaja: un sobre del color indicado (r ≈ tamaño) con una etiqueta opcional */
U.travel=(svg,pts,color="#1F2421",speed=360,r=8,label)=>U.travelEnv(svg,pts,label||"",color,speed,r/10);
U.pcIcon=(x,y,label,col="#4C6A8C")=>`<g class="pc" transform="translate(${x} ${y})"><rect x="-26" y="-20" width="52" height="34" rx="5" fill="#EFEDE6" stroke="${col}" stroke-width="2"/><rect x="-20" y="-15" width="40" height="22" rx="2" fill="#F6F4EF"/><rect x="-10" y="14" width="20" height="5" fill="${col}"/><text y="38" text-anchor="middle" font-size="14" fill="#1F2421" class="mono">${label}</text></g>`;

/* ================= SIM 1 · TOPOLOGÍAS ================= */
/* cursores: tijera para cortar y destornillador para reparar (32×32, punta arriba a la izquierda) */
const CUR_SCIS=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"><path d="M2 7 25 20M7 2 20 25"/><circle cx="25" cy="20" r="4"/><circle cx="20" cy="25" r="4"/></g><g stroke-linecap="round" fill="none"><path d="M2 7 14 14M7 2 14 14" stroke="#5E6461" stroke-width="2.4"/><path d="M14 14 22 18.6M14 14 18.6 22" stroke="#B85D34" stroke-width="2.4"/><circle cx="25" cy="20" r="3.6" stroke="#B85D34" stroke-width="2.4" fill="#FFFFFF"/><circle cx="20" cy="25" r="3.6" stroke="#B85D34" stroke-width="2.4" fill="#FFFFFF"/></g><circle cx="14" cy="14" r="1.6" fill="#1F2421"/></svg>`;
const CUR_DRIV=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g stroke="#FFFFFF" stroke-linecap="round" fill="none"><path d="M3 3 16 16" stroke-width="6"/><path d="M18 18 26.5 26.5" stroke-width="10"/></g><g stroke-linecap="round" fill="none"><path d="M3 3 16 16" stroke="#5E6461" stroke-width="2.6"/><path d="M3 3 6 6" stroke="#1F2421" stroke-width="3.6" stroke-linecap="butt"/><path d="M15.5 15.5 18.5 18.5" stroke="#1F2421" stroke-width="5" stroke-linecap="butt"/><path d="M19 19 26 26" stroke="#B85D34" stroke-width="7"/><path d="M21 22.5 22.5 21M23.5 25 25 23.5" stroke="#F3D9CC" stroke-width="1.2"/></g></svg>`;
const curUrl=(svg,x,y,fb)=>`url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}, ${fb}`;
const curImg=svg=>`<img src="data:image/svg+xml,${encodeURIComponent(svg)}" width="18" height="18" alt="" style="vertical-align:-4px;margin-right:4px">`;
const escH=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
App.reg({id:"topologias",tema:1,order:1,icon:"🕸️",title:"Laboratorio de topologías",
 ce:["RA1.a","RA1.b","RA1.c","RA1.d"],
 goal:"Cómo se unen los equipos de una red (topología) y por qué hoy casi todas las redes locales son en estrella: compara cuántos cables necesita cada forma y qué pasa cuando algo se rompe.",
 how:["Elige una topología arriba: <b>bus</b>, <b>estrella</b>, <b>anillo</b> o <b>malla</b>.","Modo <b>Enviar</b>: pulsa un PC de origen y luego otro de destino. Verás viajar el sobre con el mensaje (puedes escribir tu propio texto) y se quedará en la pantalla del PC que lo recibe.","Modo <b>Cortar</b> (el ratón se convierte en tijera): pulsa un cable para cortarlo o el switch para averiarlo.","Modo <b>Reparar</b> (el ratón se convierte en destornillador): pulsa un cable cortado o el switch averiado para arreglarlo.","Lee abajo qué ha pasado y por qué."],
 missions:["Envía un mensaje en la topología en estrella.","En bus, envía un mensaje y fíjate en que la señal llega a TODOS los equipos.","En estrella, corta el cable de un solo PC y comprueba que los demás siguen comunicándose.","En bus, corta el cable troncal y comprueba que la red se parte.","En malla, corta 2 cables y consigue que el mensaje siga llegando por otro camino.","En estrella, avería el switch central: ¿quién se comunica ahora?"],
 key:`<p><b>Bus</b>: un cable común; todos oyen todo; un corte en el troncal tumba la red. <b>Anillo</b>: los datos dan la vuelta; un corte rompe el anillo. <b>Estrella</b>: cada equipo con su cable hasta el switch; un cable roto solo afecta a ese equipo, pero si cae el switch cae todo. <b>Malla</b>: muchos caminos, muy fiable y muy cara.</p><code class="f">Cables en malla completa = n·(n−1)/2</code><code class="f">Cables en estrella = n</code>`,
 render(el,api){
  el.innerHTML=`<div class="ctrls"><span class="lbl">Topología</span><div class="seg" id="tp"><button data-t="bus">Bus</button><button data-t="estrella" class="on">Estrella</button><button data-t="anillo">Anillo</button><button data-t="malla">Malla</button></div>
   <span class="lbl">Modo</span><div class="seg" id="md"><button data-m="send" class="on">✉ Enviar</button><button data-m="cut">${curImg(CUR_SCIS)}Cortar</button><button data-m="fix">${curImg(CUR_DRIV)}Reparar</button></div><button class="btn" id="rst">↺ Reparar todo</button>
   <span style="display:inline-flex;gap:8px;align-items:center"><span class="lbl">Texto</span><input type="text" id="msg" maxlength="24" placeholder="Hola desde PC…" style="width:170px" title="Texto del mensaje (si lo dejas vacío: «Hola desde» y el PC de origen)"></span></div>
   <svg id="sv" viewBox="0 0 900 500" style="width:100%;height:auto;touch-action:manipulation"></svg>
   <div class="two" style="margin-top:8px"><div class="readout" id="stats"></div><div class="readout" id="pros"></div></div>
   <div class="explain" id="ex">Pulsa un PC de origen…</div>`;
  const sv=el.querySelector("#sv");let topo="estrella",mode="send",cut=new Set(),failed=new Set(),src=null,busy=false,recv={};
  const P={};
  function build(){
   const N=[],E=[];// nodos: {id,x,y,pc}
   if(topo==="bus"){for(let i=0;i<6;i++){const x=100+i*140;N.push({id:"T"+i,x,y:230,tap:1});N.push({id:"PC"+(i+1),x,y:i%2?340:110,pc:1});E.push(["T"+i,"PC"+(i+1),"drop"]);if(i)E.push(["T"+(i-1),"T"+i,"trunk"])}}
   if(topo==="estrella"){N.push({id:"SW",x:450,y:235,hub:1});for(let i=0;i<6;i++){const a=i/6*Math.PI*2-Math.PI/2;N.push({id:"PC"+(i+1),x:450+Math.cos(a)*300,y:235+Math.sin(a)*175,pc:1});E.push(["SW","PC"+(i+1)])}}
   if(topo==="anillo"){for(let i=0;i<6;i++){const a=i/6*Math.PI*2-Math.PI/2;N.push({id:"PC"+(i+1),x:450+Math.cos(a)*290,y:235+Math.sin(a)*170,pc:1})}for(let i=0;i<6;i++)E.push(["PC"+(i+1),"PC"+((i+1)%6+1),"ring"])}
   if(topo==="malla"){for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;N.push({id:"PC"+(i+1),x:450+Math.cos(a)*250,y:240+Math.sin(a)*175,pc:1})}for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)E.push(["PC"+(i+1),"PC"+(j+1)])}
   return {N,E};
  }
  let G;
  function draw(){
   G=build();const by={};G.N.forEach(n=>by[n.id]=n);
   let s=`<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="#C08A2B"/></marker></defs>`;
   G.E.forEach((e,i)=>{const a=by[e[0]],b=by[e[1]],k=e[0]+"-"+e[1],c=cut.has(k);const w=e[2]==="trunk"?9:5;
    s+=`<g class="edge" data-k="${k}" style="cursor:${mode==="send"?"default":"inherit"}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="26"/>
    <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c?"#B8432F":e[2]==="trunk"?"#C08A2B":"#4C6A8C"}" stroke-width="${w}" stroke-dasharray="${c?"6 8":""}" stroke-linecap="round" ${e[2]==="ring"&&!c?'marker-mid="url(#ar)"':''}/>
    ${c?`<text x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2+8}" text-anchor="middle" font-size="26" fill="#B8432F">✂</text>`:""}
    ${e[2]==="ring"&&!c?`<path d="M${(a.x+b.x)/2} ${(a.y+b.y)/2}" />`:""}</g>`});
   if(topo==="bus")s+=`<rect x="60" y="222" width="20" height="16" fill="#B8432F" rx="3"/><rect x="820" y="222" width="20" height="16" fill="#B8432F" rx="3"/><text x="70" y="260" font-size="11" fill="#C0392B" text-anchor="middle">terminador</text>`;
   const nc=mode==="send"?"pointer":"inherit";
   G.N.forEach(n=>{if(n.pc){s+=`<g class="node" data-id="${n.id}" style="cursor:${nc}">${U.pcIcon(n.x,n.y,n.id,src===n.id?"#4F8A57":"#4C6A8C")}`;
     const m=recv[n.id];if(m){// último mensaje recibido: sobre en la pantalla y bocadillo con el texto
      const w=Math.round(m.text.length*7.3+18),up=n.y<230,y0=up?n.y-50:n.y+46,ty=up?n.y-22:n.y+42;
      s+=`<g transform="translate(${n.x} ${n.y-4})">${U.envSvg("#B85D34",.5)}</g><g class="msg"><title>Mensaje de ${m.from}</title><path d="M-7 ${up?y0+22:y0}L0 ${ty}L7 ${up?y0+22:y0}Z" transform="translate(${n.x} 0)" fill="#FFFFFF" stroke="#B85D34" stroke-width="1.5"/><rect x="${n.x-w/2}" y="${y0}" width="${w}" height="22" rx="6" fill="#FFFFFF" stroke="#B85D34" stroke-width="1.5"/><path d="M${n.x-6} ${up?y0+21.2:y0+.8}H${n.x+6}" stroke="#FFFFFF" stroke-width="2"/><text x="${n.x}" y="${y0+15}" text-anchor="middle" font-size="12" fill="#1F2421" class="mono">${escH(m.text)}</text></g>`}
     s+=`</g>`}
    else if(n.hub){const f=failed.has(n.id);s+=`<g class="node hubn" data-id="${n.id}" style="cursor:${mode==="send"?"default":"inherit"}" transform="translate(${n.x} ${n.y})"><rect x="-55" y="-22" width="110" height="44" rx="8" fill="${f?"#F6E9E3":"#E9EDE8"}" stroke="${f?"#B8432F":"#4F8A57"}" stroke-width="2"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${-37+i*15}" cy="-6" r="3" fill="${f?"#552":"#4F8A57"}" class="${f?"":"blink"}" style="animation-delay:${i*.2}s"/>`).join("")}<text y="15" text-anchor="middle" font-size="13" fill="#1F2421" class="mono">${f?"AVERIADO":"SWITCH"}</text></g>`}});
   sv.innerHTML=s;stats();
   sv.style.cursor=mode==="cut"?curUrl(CUR_SCIS,2,4,"crosshair"):mode==="fix"?curUrl(CUR_DRIV,2,2,"pointer"):"default";
  }
  function stats(){const nc=G.E.length,np=G.N.filter(n=>n.pc).length;
   el.querySelector("#stats").innerHTML=`Equipos: <b>${np}</b> · Cables: <b>${nc}</b>${topo==="malla"?` = ${np}·(${np}−1)/2`:""} · Cortados: <b class="${cut.size?"bad":""}">${cut.size}</b>`;
   el.querySelector("#pros").innerHTML={bus:"👍 poco cable · 👎 todos comparten el medio (colisiones) y un corte tumba la red",estrella:"👍 fácil de ampliar y de averiar un solo puesto · 👎 depende del switch central",anillo:"👍 orden de turno, sin colisiones · 👎 un corte rompe el anillo",malla:"👍 muchos caminos alternativos · 👎 muchísimo cable y puertos"}[topo];}
  function adj(){const a={};G.E.forEach(e=>{if(cut.has(e[0]+"-"+e[1]))return;if(failed.has(e[0])||failed.has(e[1]))return;(a[e[0]]=a[e[0]]||[]).push(e[1]);if(topo!=="anillo")(a[e[1]]=a[e[1]]||[]).push(e[0])});return a}
  function path(s,d){const a=adj(),prev={[s]:null},q=[s];while(q.length){const u=q.shift();if(u===d)break;(a[u]||[]).forEach(v=>{if(!(v in prev)){prev[v]=u;q.push(v)}})}if(!(d in prev))return null;const p=[];for(let u=d;u!=null;u=prev[u])p.unshift(u);return p}
  function reach(s){const a=adj(),seen=new Set([s]),q=[s];while(q.length){const u=q.shift();(a[u]||[]).forEach(v=>{if(!seen.has(v)){seen.add(v);q.push(v)}})}return seen}
  const xy=id=>{const n=G.N.find(n=>n.id===id);return [n.x,n.y]};
  const ex=h=>el.querySelector("#ex").innerHTML=h;
  const msgIn=el.querySelector("#msg");
  function deliver(s,d,txt){recv[d]={from:s,text:txt};draw();return `<br>📩 En la pantalla de <b>${d}</b> queda: «${escH(txt)}».`}
  async function send(s,d){busy=true;const txt=msgIn.value.trim()||`Hola desde ${s}`;
   if(topo==="anillo"&&cut.size){ex(`<b class="bad">✗ No llega.</b> En un anillo simple el mensaje (o el «testigo» que da permiso para hablar) tiene que dar la vuelta. Con un cable cortado <b>se para toda la red</b>.`);busy=false;return}
   const p=path(s,d);
   if(!p){const r=reach(s);ex(`<b class="bad">✗ El mensaje no llega a ${d}.</b> No hay ningún camino sano entre ${s} y ${d}. ${s} solo puede hablar con: ${[...r].filter(x=>x.startsWith("PC")&&x!==s).join(", ")||"nadie"}.`);
    if(topo==="estrella"&&failed.size)api.done(5);
    if(topo==="bus"&&[...cut].some(k=>k.startsWith("T")&&k.split("-")[1].startsWith("T")))api.done(3);busy=false;return}
   if(topo==="bus"){// la señal se propaga por todo el bus
    const taps=G.N.filter(n=>n.tap),ti=+p[1].slice(1);const r=reach(s);
    const proms=[];for(const t of taps){if(!r.has(t.id))continue;const tp=path(s,t.id);if(tp)proms.push(U.travelEnv(sv,tp.map(xy),"","#C08A2B",420,.7))}
    await Promise.all(proms);const proms2=[];G.N.filter(n=>n.pc&&n.id!==s&&r.has(n.id)).forEach(n=>{proms2.push(U.travelEnv(sv,[xy("T"+(+n.id.slice(2)-1)),xy(n.id)],n.id===d?txt:"",n.id===d?"#4F8A57":"#B8432F",300,.7))});await Promise.all(proms2);
    const dv=deliver(s,d,txt);ex(`<b class="ok">✓ Llega a ${d}</b>, pero fíjate: la señal ha recorrido <b>todo el bus</b> y ha llegado a todos los equipos (en rojo los que la descartan porque no es para ellos). Por eso en bus el medio es compartido y, si dos hablan a la vez, chocan (colisión).${dv}`);api.done(1);
    if(cut.size&&[...cut].some(k=>k.split("-")[1].startsWith("T"))){}
   }else{
    await U.travelEnv(sv,p.map(xy),txt,"#B85D34",380);
    const via=p.slice(1,-1),dv=deliver(s,d,txt);
    ex(`<b class="ok">✓ ${s} → ${d}</b> ${via.length?"pasando por "+via.join(" → "):"directamente"}. ${topo==="estrella"?"El switch envía el mensaje <b>solo</b> por el cable del destino.":""}${topo==="malla"&&cut.size?` Aunque hay ${cut.size} cable(s) cortado(s), la malla ha encontrado <b>otro camino</b>.`:""}${topo==="anillo"?" En el anillo los datos circulan siempre en el mismo sentido (flechas).":""}${dv}`);
    if(topo==="estrella")api.done(0);
    if(topo==="estrella"&&cut.size===1&&!failed.size)api.done(2);
    if(topo==="malla"&&cut.size>=2)api.done(4);
   }
   busy=false}
  sv.addEventListener("click",e=>{if(busy)return;
   const ed=e.target.closest(".edge"),nd=e.target.closest(".node");
   if(mode==="cut"){if(nd&&nd.classList.contains("hubn")){const id=nd.dataset.id;if(failed.has(id))ex("El switch ya está averiado. Para arreglarlo usa <b>Reparar</b>.");else{failed.add(id);ex("⚠ Has averiado el switch. Cambia a <b>Enviar</b> y prueba a mandar un mensaje.");draw()}return}
    if(ed){const k=ed.dataset.k;if(cut.has(k))ex("Ese cable ya está cortado. Para arreglarlo usa <b>Reparar</b>.");else{cut.add(k);ex("✂ Cable cortado. Cambia a <b>Enviar</b> para ver el efecto.");draw()}}return}
   if(mode==="fix"){if(nd&&nd.classList.contains("hubn")){const id=nd.dataset.id;if(!failed.has(id))ex("El switch funciona bien: no hay nada que reparar.");else{failed.delete(id);ex("🔧 Switch reparado.");draw()}return}
    if(ed){const k=ed.dataset.k;if(!cut.has(k))ex("Ese cable está sano. Pulsa uno <b>cortado</b> (rojo y discontinuo).");else{cut.delete(k);ex("🔧 Cable reparado.");draw()}}return}
   if(nd&&nd.dataset.id.startsWith("PC")){const id=nd.dataset.id;if(!src){src=id;draw();ex(`Origen: <b>${id}</b>. Ahora pulsa el PC de destino.`)}else if(src===id){src=null;draw()}else{const s=src;src=null;draw();send(s,id)}}});
  el.querySelector("#tp").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tp button").forEach(x=>x.classList.toggle("on",x===b));topo=b.dataset.t;cut.clear();failed.clear();recv={};src=null;draw();ex({bus:"Topología en <b>bus</b>: todos los equipos cuelgan de un mismo cable (troncal, en ámbar) con terminadores en los extremos.",estrella:"Topología en <b>estrella</b>: cada PC tiene su propio cable hasta un equipo central (switch). Es la de las redes locales actuales.",anillo:"Topología en <b>anillo</b>: cada equipo se une al siguiente y los datos dan la vuelta en un sentido.",malla:"Topología en <b>malla</b>: todos unidos con todos. Se usa entre routers de operadores, donde no puede fallar nada."}[topo])});
  el.querySelector("#md").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#md button").forEach(x=>x.classList.toggle("on",x===b));mode=b.dataset.m;src=null;draw();ex(mode==="cut"?"Modo <b>cortar</b> ✂: pulsa un cable para cortarlo o el switch para averiarlo.":mode==="fix"?"Modo <b>reparar</b> 🔧: pulsa un cable cortado o el switch averiado para arreglarlo.":"Modo <b>enviar</b>: pulsa un PC de origen y otro de destino.")});
  el.querySelector("#rst").onclick=()=>{cut.clear();failed.clear();draw();ex("Todo reparado.")};
  draw();
 }});

/* ================= SIM 2 · HUB, SWITCH Y ROUTER ================= */
App.reg({id:"equipos",tema:1,order:2,icon:"🔌",title:"Hub, switch y router: ¿quién recibe qué?",
 ce:["RA1.b","RA1.d","RA1.f","RA1.g"],
 goal:"La diferencia entre los equipos de distribución: el hub repite todo a todos, el switch aprende quién está en cada puerto (tabla MAC) y el router une redes distintas.",
 how:["Elige el equipo central de la red A: <b>hub</b> o <b>switch</b>.","Pulsa un PC de origen y otro de destino para enviar una trama.","Mira la <b>tabla MAC</b> del switch: se rellena sola cuando los equipos hablan.","Prueba a enviar de la red A a la red B (pasa por el router) y a mandar un <b>broadcast</b> («¿hay alguien?»).","Abajo, responde «¿Qué equipo uso?»."],
 missions:["Con el HUB, envía de A1 a A3 y observa que la trama llega a todos.","Cambia a SWITCH y consigue que su tabla MAC tenga los 4 PCs de la red A.","Con la tabla completa, envía una trama que vaya solo a su destino.","Envía un mensaje de la red A a la red B a través del router.","Envía un broadcast y comprueba que el router no lo deja pasar.","Acierta las 4 preguntas de «¿Qué equipo uso?»."],
 key:`<p><b>Hub</b> (capa 1): repite la señal por todos los puertos. <b>Switch</b> (capa 2): reenvía según la dirección <b>MAC</b> de destino, usando su tabla MAC. <b>Router</b> (capa 3): une redes distintas y decide el camino según la dirección <b>IP</b>; no deja pasar los broadcasts. <b>AP</b>: conecta equipos inalámbricos a la red cableada.</p>`,
 render(el,api){
  el.innerHTML=`<div class="ctrls"><span class="lbl">Equipo central red A</span><div class="seg" id="dv"><button data-d="hub" class="on">HUB</button><button data-d="switch">SWITCH</button></div>
  <button class="btn" id="bc">📢 Broadcast desde A1</button><button class="btn" id="clr">Vaciar tabla MAC</button></div>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:12px"><svg id="sv" viewBox="0 0 860 480" style="width:100%;height:auto"></svg>
  <div><div class="lbl">Tabla MAC del switch</div><table class="t" id="mt"></table><p class="note" id="mtn"></p></div></div>
  <div class="explain" id="ex">Pulsa un PC de origen…</div>
  <h3 style="margin-top:18px">¿Qué equipo uso para…?</h3><div id="quiz"></div>`;
  const sv=el.querySelector("#sv"),ex=h=>el.querySelector("#ex").innerHTML=h;
  let dev="hub",mac={},src=null,busy=false;
  const PCS={A1:[90,90],A2:[90,330],A3:[330,400],A4:[330,40],B1:[780,90],B2:[780,330]},
   MACS={A1:"00:1B:44:11:3A:B7",A2:"00:1B:44:11:3A:C2",A3:"3C:52:82:6E:91:04",A4:"F4:8E:38:2D:7A:5F",B1:"00:E0:4C:68:12:9A",B2:"B8:27:EB:45:D3:10",R:"C8:3A:35:0F:21:01"},
   PORT={A1:1,A2:2,A3:3,A4:4,R:5},C=[330,220],R=[560,220],SB=[700,220];
  function draw(){
   let s="";const ln=(a,b,c="#4C6A8C")=>s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
   ["A1","A2","A3","A4"].forEach(k=>ln(C,PCS[k]));ln(C,R,"#7D5A8C");ln(R,SB,"#7D5A8C");ln(SB,PCS.B1);ln(SB,PCS.B2);
   s+=`<rect x="24" y="8" width="486" height="466" rx="16" fill="none" stroke="#4C6A8C" stroke-dasharray="6 6" opacity=".35"/><text x="36" y="464" fill="#4C6A8C" font-size="13" class="mono">RED A · 192.168.1.0/24</text>`;
   s+=`<rect x="640" y="8" width="215" height="466" rx="16" fill="none" stroke="#4F8A57" stroke-dasharray="6 6" opacity=".35"/><text x="650" y="464" fill="#4F8A57" font-size="13" class="mono">RED B · 192.168.2.0/24</text>`;
   Object.entries(PCS).forEach(([k,p])=>s+=`<g class="node" data-id="${k}" style="cursor:pointer">${U.pcIcon(p[0],p[1],k,src===k?"#4F8A57":k[0]==="A"?"#4C6A8C":"#4F8A57")}<text x="${p[0]}" y="${p[1]+54}" text-anchor="middle" font-size="11.5" fill="#3F4340" stroke="#F9F8F6" stroke-width="4" paint-order="stroke" stroke-linejoin="round" class="mono">${MACS[k]}</text></g>`);
   s+=`<g transform="translate(${C[0]} ${C[1]})"><rect x="-58" y="-24" width="116" height="48" rx="8" fill="${dev==="hub"?"#F6EFD9":"#E9EDE8"}" stroke="${dev==="hub"?"#C08A2B":"#4F8A57"}" stroke-width="2"/><text y="6" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2421">${dev.toUpperCase()}</text>${[1,2,3,4,5].map(i=>`<text x="${-48+i*16-8}" y="20" font-size="9" fill="#696C69" class="mono">${i}</text>`).join("")}</g>`;
   s+=`<g transform="translate(${R[0]} ${R[1]})"><circle r="32" fill="#ECE6F0" stroke="#7D5A8C" stroke-width="2"/><path d="M-16 -6h22l-6-6M16 6h-22l6 6" stroke="#1F2421" stroke-width="3" fill="none"/><text y="52" text-anchor="middle" font-size="13" fill="#7D5A8C" class="mono">ROUTER</text></g>`;
   s+=`<g transform="translate(${SB[0]} ${SB[1]})"><rect x="-34" y="-18" width="68" height="36" rx="6" fill="#E9EDE8" stroke="#4F8A57"/><text y="5" text-anchor="middle" font-size="12" fill="#1F2421" class="mono">switch</text></g>`;
   sv.innerHTML=s;table()}
  function table(){const t=el.querySelector("#mt"),n=el.querySelector("#mtn");
   if(dev==="hub"){t.innerHTML="";n.innerHTML="El <b>hub</b> no tiene tabla: no sabe quién está en cada puerto, así que repite todo por todos los puertos.";return}
   const ks=Object.keys(mac);t.innerHTML="<tr><th>MAC</th><th>Puerto</th></tr>"+(ks.length?ks.map(k=>`<tr><td class="mono">${k}</td><td>${mac[k]}</td></tr>`).join(""):`<tr><td colspan=2 class="note">vacía</td></tr>`);
   n.innerHTML="El switch apunta la MAC de <b>origen</b> de cada trama que recibe y el puerto por el que entró.";}
  const via=k=>k[0]==="A"?[PCS[k],C]:[PCS[k],SB,R,C];
  async function flood(from,to,exceptSrc){// desde C a todos los puertos menos el de entrada
   const outs=["A1","A2","A3","A4","R"].filter(k=>k!==exceptSrc);
   await Promise.all(outs.map(k=>U.travel(sv,[C,k==="R"?R:PCS[k]],k===to||(to==="*")?"#4F8A57":"#B8432F",330,7)));return outs}
  async function send(s,d,bcast){busy=true;
   const inPort=s[0]==="A"?s:"R";
   if(s[0]==="B"&&!bcast){// de B hacia A
    await U.travel(sv,[PCS[s],SB,R],"#4F8A57",380,8);
    if(d[0]==="B"){await U.travel(sv,[R,SB,PCS[d]],"#4F8A57",380,8);ex(`✓ ${s} → ${d} dentro de la red B.`);busy=false;return}}
   if(s[0]==="A"&&d&&d[0]==="B"&&!bcast){ // A -> router -> B
    await U.travel(sv,[PCS[s],C],"#4F8A57",380,8);
    if(dev==="switch")mac[MACS[s]]=PORT[s];
    const toR=dev==="switch"&&mac[MACS.R];
    if(dev==="hub"||!toR)await flood(s,"R",s);else await U.travel(sv,[C,R],"#4F8A57",380,8);
    await U.travel(sv,[R,SB,PCS[d]],"#4F8A57",380,8,"IP");
    ex(`✓ <b>${s} → router → ${d}</b>. ${s} ve que ${d} está en <b>otra red</b> (192.168.2.x), así que manda la trama a su <b>puerta de enlace</b>: el router. El router mira la dirección <b>IP</b> de destino y la reenvía a la red B.`);
    if(dev==="switch")mac[MACS.R]=5;table();api.done(3);busy=false;return}
   if(s[0]==="B")await U.travel(sv,[R,C],"#4F8A57",380,8);else await U.travel(sv,[PCS[s],C],bcast?"#C08A2B":"#4F8A57",380,8);
   if(dev==="switch")mac[MACS[s[0]==="A"?s:"R"]]=PORT[inPort];
   if(bcast){await flood(s,"*",s);ex(`📢 El <b>broadcast</b> (destino FF:FF:FF:FF:FF:FF) llega a todos los equipos de la red A, también al router… pero <b>el router no lo pasa a la red B</b>. Los routers separan dominios de difusión.`);api.done(4);table();busy=false;return}
   const known=dev==="switch"&&mac[MACS[d]];
   if(dev==="hub"){await flood(s,d,inPort);ex(`El <b>hub</b> ha repetido la trama por <b>todos</b> los puertos. Solo ${d} se la queda (verde); los demás (rojo) la tiran porque la MAC de destino no es la suya. Malgasta ancho de banda y provoca colisiones.`);if(s==="A1"&&d==="A3")api.done(0)}
   else if(known){await U.travel(sv,[C,PCS[d]],"#4F8A57",380,8);ex(`✓ El switch ya conocía la MAC de ${d} (${MACS[d]} → puerto ${mac[MACS[d]]}) y ha enviado la trama <b>solo por ese puerto</b>. Los demás equipos ni se enteran.`);api.done(2)}
   else{await flood(s,d,inPort);ex(`El switch <b>no conocía</b> todavía la MAC de ${d}, así que esta vez inunda todos los puertos (como un hub). Pero ya ha aprendido que ${s} está en el puerto ${PORT[inPort]||5}. Cuando ${d} conteste, aprenderá también su puerto.`)}
   if(dev==="switch"&&["A1","A2","A3","A4"].every(k=>mac[MACS[k]]))api.done(1);
   table();busy=false}
  sv.addEventListener("click",e=>{if(busy)return;const nd=e.target.closest(".node");if(!nd)return;const id=nd.dataset.id;
   if(!src){src=id;draw();ex(`Origen <b>${id}</b>. Ahora pulsa el destino.`)}else if(src===id){src=null;draw()}else{const s=src;src=null;draw();send(s,id)}});
  el.querySelector("#dv").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#dv button").forEach(x=>x.classList.toggle("on",x===b));dev=b.dataset.d;mac={};draw();ex(dev==="hub"?"Has puesto un <b>hub</b>: un repetidor multipuerto.":"Has puesto un <b>switch</b>: su tabla MAC empieza vacía. Haz que los PCs hablen para que aprenda.")});
  el.querySelector("#bc").onclick=()=>{if(!busy)send("A1",null,true)};
  el.querySelector("#clr").onclick=()=>{mac={};table()};
  draw();
  // quiz
  const Q=[["Unir los 24 PCs de un aula en la misma red","switch"],["Conectar la red de la empresa a Internet","router"],["Dar Wi-Fi a los portátiles de la sala de reuniones","ap"],["Convertir la fibra del operador en señal para el router","ont"]];
  const opts={switch:"Switch",router:"Router",ap:"Punto de acceso",ont:"ONT"};let ok={};
  const qd=el.querySelector("#quiz");qd.innerHTML=Q.map((q,i)=>`<div class="ctrls" data-i="${i}"><span style="flex:1;min-width:240px">${i+1}. ${q[0]}</span><div class="seg">${Object.entries(opts).map(([k,v])=>`<button data-k="${k}">${v}</button>`).join("")}</div><b class="res" style="width:24px"></b></div>`).join("");
  qd.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const row=b.closest("[data-i]"),i=+row.dataset.i;row.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
   const r=row.querySelector(".res"),good=b.dataset.k===Q[i][1];r.textContent=good?"✓":"✗";r.className="res "+(good?"ok":"bad");ok[i]=good;if(Q.every((q,j)=>ok[j]))api.done(5)});
 }});
/* ================= SIM · MEDIOS DE TRANSMISIÓN ================= */
const MED=[["UTP Cat 6","g","🟦","par trenzado sin pantalla: el cable de red normal. Hasta 100 m y 1-10 Gbit/s.",100],["FTP / STP","g","🟪","par trenzado apantallado: aguanta mejor las interferencias (naves, motores).",100],["Coaxial","g","⚫","conductor central y malla: TV y antiguas redes en bus.",500],["Fibra multimodo","g","🟧","luz por un núcleo ancho: dentro de un edificio, hasta unos 550 m a 10 Gbit/s.",550],["Fibra monomodo","g","🟨","luz por un núcleo finísimo: kilómetros sin perder señal (operadores, FTTH).",40000],["Wi-Fi (radio)","n","📶","ondas de radio de 2,4/5/6 GHz: decenas de metros dentro de un edificio.",50],["Infrarrojos","n","🔴","luz invisible con visión directa: mandos, poca distancia.",5],["Microondas (radioenlace)","n","📡","antenas direccionales con visión directa: varios km entre edificios.",20000],["Satélite (VSAT)","n","🛰️","antena pequeña apuntando a un satélite: zonas sin cable.",36000000]];
App.reg({id:"medios",tema:1,order:3,icon:"🧶",title:"Medios de transmisión: ¿cable, fibra o aire?",
 ce:["RA1.a","RA1.e"],
 goal:"Clasificar los medios de transmisión en guiados (los datos van por un cable o una fibra) y no guiados (van por el aire), y saber cuál elegir según la distancia.",
 how:["Pulsa un medio y luego la caja donde va: <b>guiado</b> o <b>no guiado</b>.","Mueve el deslizador de distancia y mira qué medios llegan.","Resuelve los tres casos de la derecha."],
 missions:["Clasifica los 9 medios en guiados y no guiados.","Mueve la distancia hasta 2 km y descubre qué medios guiados siguen sirviendo.","Acierta los 3 casos: qué medio usarías en cada situación."],
 key:`<p><b>Guiados</b>: par trenzado (UTP, FTP), coaxial y fibra óptica (multimodo y monomodo). <b>No guiados</b>: radio (Wi-Fi, Bluetooth, móvil), microondas, infrarrojos y satélite.</p><code class="f">Par trenzado: máx. 100 m (90 m fijos + latiguillos)</code><p>La fibra no sufre interferencias eléctricas y llega muchísimo más lejos.</p>`,
 render(el,api){let pick=null,placed={},cases={};
  el.innerHTML=`<div class="two"><div><div class="lbl">Medios (pulsa uno)</div><div class="cards" id="pool"></div>
   <div class="two" style="margin-top:12px"><div class="chipbtn" id="bg" data-z="g" style="min-height:120px;border-color:#4C6A8C"><b>🔌 GUIADOS</b><div id="zg" style="font-size:13px;color:#3F4340;margin-top:6px"></div></div><div class="chipbtn" id="bn" data-z="n" style="min-height:120px;border-color:#2E8B8B"><b>🌬️ NO GUIADOS</b><div id="zn" style="font-size:13px;color:#3F4340;margin-top:6px"></div></div></div></div>
   <div><label class="field"><span class="lbl">Distancia a cubrir: <b id="dv"></b></span><input type="range" id="dist" min="0" max="100" value="20" style="width:100%"></label><div id="bars" style="margin-top:8px"></div>
   <div class="lbl" style="margin-top:12px">Casos</div><div id="cs"></div></div></div><div class="explain" id="ex">Pulsa un medio.</div>`;
  const q=s=>el.querySelector(s),ex=h=>q("#ex").innerHTML=h;
  const dist=()=>{const v=+q("#dist").value;return Math.round(Math.pow(10,v/100*5))};
  function draw(){q("#pool").innerHTML=MED.map((m,i)=>placed[i]?"":`<div class="chipbtn ${pick===i?"sel":""}" data-i="${i}"><span class="e">${m[2]}</span>${m[0]}</div>`).join("")||'<b class="ok">✓ ¡Todos clasificados!</b>';
   ["g","n"].forEach(z=>q("#z"+z).innerHTML=MED.map((m,i)=>placed[i]&&m[1]===z?m[0]:"").filter(Boolean).join(" · "));
   q("#pool").querySelectorAll("[data-i]").forEach(c=>c.onclick=e=>{e.stopPropagation();pick=+c.dataset.i;draw();ex(`<b>${MED[pick][0]}</b>: ${MED[pick][3]} ¿Guiado o no guiado?`)})}
  ["#bg","#bn"].forEach(s=>q(s).onclick=()=>{if(pick==null)return;const z=q(s).dataset.z,m=MED[pick];if(m[1]===z){placed[pick]=1;ex(`✓ ${m[0]}: ${z==="g"?"guiado, la señal va confinada en un cable o fibra":"no guiado, la señal viaja por el aire o el espacio"}.`);pick=null;draw();if(Object.keys(placed).length===MED.length)api.done(0)}else{ex(`✗ Piensa: ¿la señal de ${m[0]} va dentro de algo físico o por el aire?`)}});
  function bars(){const d=dist();q("#dv").textContent=d>=1000?U.fmt(d/1000,d>=10000?0:1)+" km":d+" m";
   q("#bars").innerHTML=MED.map(m=>{const ok=m[4]>=d;return `<div style="display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0"><span style="width:170px">${m[2]} ${m[0]}</span><span style="flex:1;height:10px;border-radius:5px;background:${ok?"#4F8A57":"#B8432F"};opacity:${ok?1:.35}"></span><span style="width:20px">${ok?"✓":"✗"}</span></div>`}).join("");
   if(d>=1800&&d<=2500)api.done(1)}
  q("#dist").oninput=bars;
  const C=[["Unir dos edificios de un polígono separados 3 km, sin poder pasar cable propio","Microondas (radioenlace)",["Microondas (radioenlace)","UTP Cat 6","Infrarrojos"]],["Conectar los PCs de un aula a un switch a 25 m","UTP Cat 6",["Fibra monomodo","UTP Cat 6","Satélite (VSAT)"]],["Unir la planta baja y el ático de un hospital (300 m) sin interferencias de los equipos médicos","Fibra multimodo",["Coaxial","Wi-Fi (radio)","Fibra multimodo"]]];
  q("#cs").innerHTML=C.map((c,i)=>`<div class="ctrls" data-i="${i}" style="border-bottom:1px dashed var(--ln);padding-bottom:6px"><span style="flex:1;min-width:200px;font-size:14px">${c[0]}</span><select><option value="">—</option>${c[2].map(o=>`<option>${o}</option>`).join("")}</select><b class="r"></b></div>`).join("");
  q("#cs").querySelectorAll("select").forEach(s=>s.onchange=()=>{const i=+s.closest("[data-i]").dataset.i,ok=s.value===C[i][1];cases[i]=ok;s.parentNode.querySelector(".r").innerHTML=ok?'<span class="ok">✓</span>':'<span class="bad">✗</span>';if(C.every((c,j)=>cases[j]))api.done(2)});
  draw();bars();
 }});
})();
