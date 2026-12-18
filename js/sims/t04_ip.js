/* Tema 4 · Equipos en la red (RA3 g-i) */
(function(){
const ip2n=s=>{const p=String(s).trim().split(".");if(p.length!==4||p.some(x=>!/^\d{1,3}$/.test(x)||+x>255))return null;return ((+p[0]<<24)>>>0)+(+p[1]<<16)+(+p[2]<<8)+(+p[3])};
const n2ip=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");
const maskN=c=>c?((0xFFFFFFFF<<(32-c))>>>0):0;
const net=(ip,c)=>(ip&maskN(c))>>>0;

App.reg({id:"ip",tema:4,order:1,icon:"🖥️",title:"Direcciones IP, máscara y ping",
 ce:["RA3.g","RA3.h","RA3.i","RA1.b"],
 goal:"Por qué dos equipos se comunican (o no): misma red, IP sin repetir, máscara correcta y puerta de enlace para salir a Internet. Y cómo se diagnostica con <b>ipconfig</b> y <b>ping</b>.",
 how:["Pulsa un PC para ver y cambiar su configuración (IP, máscara, puerta de enlace o DHCP). Pulsa <b>Aplicar</b>.","En el <b>terminal</b>, elige el PC de origen y el destino y pulsa <b>ping</b>. También puedes ver su <b>ipconfig</b>.","PC5 está bien configurado. Otros tres PCs tienen un fallo cada uno: encuéntralo con ping (empieza desde PC5) y arréglalo.","En la pestaña <b>Calculadora binaria</b> verás cómo la máscara separa la parte de red de la de equipo."],
 missions:["Haz un ping con éxito entre dos PCs de la misma red.","Arregla el PC que está en otra red para que responda al ping.","Resuelve el conflicto de IP duplicada y comprueba que el PC responde.","Arregla PC4 para que llegue a Internet (ping 8.8.8.8).","Activa DHCP en un PC y mira qué configuración le da el router.","Con la calculadora, averigua cuántos equipos caben en una red /26."],
 key:`<p>Dos equipos están en la <b>misma red</b> si al aplicar la máscara obtienen la misma dirección de red. La IP no puede repetirse. Para salir de la red (Internet) hace falta la <b>puerta de enlace</b> (el router). El <b>DHCP</b> lo configura todo automáticamente.</p><code class="f">/24 = 255.255.255.0 → 254 equipos</code><code class="f">Nº de equipos = 2^(32 − n) − 2</code><p>Diagnóstico de dentro hacia fuera: <b>ipconfig</b> → ping a ti mismo (127.0.0.1) → ping a la puerta de enlace → ping a Internet.</p>`,
 render(el,api){
  el.innerHTML=`<div class="tabs" id="tb"><button class="on" data-t="r">Red del taller</button><button data-t="c">Calculadora binaria</button></div>
  <div id="pr"><div style="display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:12px"><svg id="sv" viewBox="0 0 760 400" style="width:100%"></svg><div id="cfg" class="readout" style="font-family:var(--fb)"></div></div>
   <div class="ctrls" style="margin-top:8px"><span class="lbl">Terminal</span><select id="po"></select><span>→</span><select id="pd"></select><button class="btn pri" id="png">ping</button><button class="btn" id="ipc">ipconfig</button></div>
   <pre id="term" class="readout" style="min-height:120px;white-space:pre-wrap;margin:0"></pre><div class="explain" id="ex">Pulsa PC1 para ver su configuración, o haz un ping.</div></div>
  <div id="pc" hidden></div>`;
  el.querySelector("#tb").onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("#tb button").forEach(x=>x.classList.toggle("on",x===b));el.querySelector("#pr").hidden=b.dataset.t!=="r";el.querySelector("#pc").hidden=b.dataset.t!=="c"};
  const ex=h=>el.querySelector("#ex").innerHTML=h,term=el.querySelector("#term");
  const PCS={PC1:{ip:"192.168.1.10",c:24,gw:"192.168.1.1",dhcp:false,pos:[90,70]},PC2:{ip:"192.168.2.20",c:24,gw:"192.168.1.1",dhcp:false,pos:[90,240]},PC5:{ip:"192.168.1.50",c:24,gw:"192.168.1.1",dhcp:false,pos:[210,340]},
   PC3:{ip:"192.168.1.10",c:24,gw:"192.168.1.1",dhcp:false,pos:[410,330]},PC4:{ip:"192.168.1.40",c:24,gw:"",dhcp:false,pos:[620,310]}};
  const RT={ip:"192.168.1.1",c:24,pos:[560,90]},SW=[330,190],NET=[700,40];let sel="PC1",lease=100;
  function draw(){let s="";const ln=(a,b,c="#4C6A8C")=>s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="5"/>`;
   Object.values(PCS).forEach(p=>ln(p.pos,SW));ln(SW,RT.pos,"#7D5A8C");ln(RT.pos,NET,"#7D5A8C");
   s+=`<g transform="translate(${SW[0]} ${SW[1]})"><rect x="-44" y="-18" width="88" height="36" rx="6" fill="#E9EDE8" stroke="#4F8A57"/><text y="5" text-anchor="middle" fill="#1F2421" font-size="13" class="mono">switch</text></g>`;
   s+=`<g transform="translate(${RT.pos[0]} ${RT.pos[1]})"><circle r="30" fill="#ECE6F0" stroke="#7D5A8C" stroke-width="2"/><text y="5" text-anchor="middle" fill="#1F2421" font-size="12" class="mono">router</text><text y="48" text-anchor="middle" fill="#7D5A8C" font-size="12" class="mono">192.168.1.1</text><text y="62" text-anchor="middle" fill="#696C69" font-size="11">servidor DHCP</text></g>`;
   s+=`<g transform="translate(${NET[0]} ${NET[1]})"><ellipse rx="44" ry="26" fill="#E3EAF1" stroke="#4C6A8C"/><text y="5" text-anchor="middle" fill="#1F2421" font-size="12">Internet</text><text y="42" text-anchor="middle" fill="#696C69" font-size="11" class="mono">8.8.8.8</text></g>`;
   Object.entries(PCS).forEach(([k,p])=>s+=`<g class="node" data-id="${k}" style="cursor:pointer">${U.pcIcon(p.pos[0],p.pos[1],k,sel===k?"#4F8A57":"#4C6A8C")}<text x="${p.pos[0]}" y="${p.pos[1]+54}" text-anchor="middle" font-size="12" fill="#3F4340" class="mono">${p.ip||"—"}/${p.c}</text></g>`);
   el.querySelector("#sv").innerHTML=s}
  function cfg(){const p=PCS[sel];el.querySelector("#cfg").innerHTML=`<div class="lbl">Configuración de ${sel}</div>
   <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="dh" ${p.dhcp?"checked":""}> Obtener IP automáticamente (DHCP)</label>
   <div class="field"><span class="lbl">Dirección IP</span><input type="text" id="fip" value="${p.ip}" ${p.dhcp?"disabled":""}></div>
   <div class="field" style="margin-top:6px"><span class="lbl">Máscara</span><select id="fm" ${p.dhcp?"disabled":""}>${[8,16,24,25,26].map(c=>`<option value="${c}" ${p.c===c?"selected":""}>${n2ip(maskN(c))} (/${c})</option>`).join("")}</select></div>
   <div class="field" style="margin-top:6px"><span class="lbl">Puerta de enlace</span><input type="text" id="fgw" value="${p.gw}" placeholder="vacía" ${p.dhcp?"disabled":""}></div>
   <button class="btn pri" id="ap" style="margin-top:10px">Aplicar</button>`;
   const q=s=>el.querySelector(s);q("#dh").onchange=()=>{["#fip","#fm","#fgw"].forEach(s=>q(s).disabled=q("#dh").checked)};
   q("#ap").onclick=()=>{if(q("#dh").checked){p.dhcp=true;p.ip="192.168.1."+(lease++);p.c=24;p.gw="192.168.1.1";term.textContent=`${sel}> ipconfig /renew\n\nDHCP: el router ha asignado:\n   IP ............ ${p.ip}\n   Máscara ....... 255.255.255.0\n   Puerta enlace . 192.168.1.1\n   DNS ........... 192.168.1.1`;ex(`✓ Con <b>DHCP</b> el router da al PC una IP libre de su rango (192.168.1.100 en adelante), la máscara, la puerta de enlace y el DNS. Sin errores humanos.`);api.done(4)}
    else{const ipn=ip2n(q("#fip").value),gwv=q("#fgw").value.trim();if(ipn==null){q("#fip").classList.add("badin");ex("✗ La IP no es válida: son 4 números de 0 a 255 separados por puntos.");return}q("#fip").classList.remove("badin");
     const c=+q("#fm").value,hb=(ipn&~maskN(c))>>>0;if(hb===0||hb===(~maskN(c)>>>0)){ex(`✗ ${q("#fip").value} es la dirección de ${hb===0?"<b>red</b>":"<b>difusión (broadcast)</b>"}: no se puede dar a un equipo.`);return}
     if(gwv&&ip2n(gwv)==null){ex("✗ La puerta de enlace no es una IP válida.");return}
     p.dhcp=false;p.ip=n2ip(ipn);p.c=c;p.gw=gwv;ex(`Configuración de ${sel} aplicada. Compruébala con un ping.`)}
    draw();cfg();opts()}}
  function opts(){const po=el.querySelector("#po"),pd=el.querySelector("#pd"),v1=po.value,v2=pd.value;po.innerHTML=Object.keys(PCS).map(k=>`<option>${k}</option>`).join("");
   pd.innerHTML=Object.entries(PCS).map(([k,p])=>`<option value="${k}">${k} (${p.ip})</option>`).join("")+`<option value="RT">router (192.168.1.1)</option><option value="NET">Internet (8.8.8.8)</option><option value="LO">yo mismo (127.0.0.1)</option>`;if(v1)po.value=v1;if(v2)pd.value=v2}
  const dup=k=>Object.entries(PCS).some(([j,p])=>j!==k&&p.ip===PCS[k].ip);
  const same=(a,b)=>{const A=PCS[a],ia=ip2n(A.ip);const ib=b==="RT"?ip2n(RT.ip):ip2n(PCS[b].ip),cb=b==="RT"?24:PCS[b].c;return net(ia,A.c)===net(ib,A.c)&&net(ia,cb)===net(ib,cb)};
  const P=k=>k==="RT"?RT.pos:k==="NET"?NET:PCS[k].pos;
  async function ping(o,d){const A=PCS[o];if(o===d){term.textContent=`${o}> ping ${A.ip}\n(origen y destino iguales: usa 127.0.0.1 para probarte a ti mismo)`;return}
   const tgt=d==="RT"?RT.ip:d==="NET"?"8.8.8.8":d==="LO"?"127.0.0.1":PCS[d].ip;let out=`${o}> ping ${tgt}\n\nHaciendo ping a ${tgt} con 32 bytes de datos:\n`,okk=false,why="";
   if(d==="LO"){out+="Respuesta desde 127.0.0.1: bytes=32 tiempo<1ms TTL=128\n".repeat(4);okk=true;why="✓ El PC se responde a sí mismo: su tarjeta de red y su pila TCP/IP funcionan. Siguiente paso: ping a la puerta de enlace."}
   else if(d==="NET"){const gwOk=A.gw==="192.168.1.1",inNet=net(ip2n(A.ip),A.c)===net(ip2n(RT.ip),A.c);
    if(!A.gw){out+="Error general: no hay ruta al destino.\n";why=`✗ ${o} no tiene <b>puerta de enlace</b>. 8.8.8.8 no está en su red, así que no sabe a quién entregar el paquete. Ponle la IP del router: 192.168.1.1.`}
    else if(!gwOk){out+="Tiempo de espera agotado para esta solicitud.\n".repeat(4);why=`✗ La puerta de enlace (${A.gw}) no es el router. Debe ser 192.168.1.1.`}
    else if(!inNet){out+=`Respuesta desde ${A.ip}: Host de destino inaccesible.\n`.repeat(4);why=`✗ ${o} está en otra red distinta a la de su puerta de enlace: no puede llegar ni al router.`}
    else if(dup(o)){out+="Tiempo de espera agotado para esta solicitud.\nRespuesta desde 8.8.8.8: bytes=32 tiempo=19ms TTL=117\nTiempo de espera agotado para esta solicitud.\nTiempo de espera agotado para esta solicitud.\n";why=`⚠ Respuestas a medias: hay otro equipo con la misma IP (${A.ip}) y las respuestas se pierden. <b>Conflicto de IP</b>.`}
    else{okk=true;out+="Respuesta desde 8.8.8.8: bytes=32 tiempo=18ms TTL=117\n".repeat(4);why=`✓ ${o} sale a Internet: el paquete va al switch, al router (su puerta de enlace) y de ahí a Internet. El router hace <b>NAT</b>: cambia la IP privada por la pública.`;if(o==="PC4")api.done(3)}}
   else{const B=d==="RT"?RT:PCS[d];
    if(d!=="RT"&&(dup(d)||dup(o))){out+=`Respuesta desde ${tgt}: bytes=32 tiempo=1ms TTL=128\nTiempo de espera agotado para esta solicitud.\nTiempo de espera agotado para esta solicitud.\nRespuesta desde ${tgt}: bytes=32 tiempo=1ms TTL=128\n`;why=`⚠ La IP ${dup(d)?tgt:A.ip} la tienen <b>dos equipos</b>: las respuestas llegan unas veces de uno y otras del otro. Windows avisa de «conflicto de direcciones IP». Cambia una de ellas.`}
    else if(!same(o,d)){out+=A.gw?`Respuesta desde ${A.ip}: Host de destino inaccesible.\n`.repeat(4):"Error general: no hay ruta al destino.\n";why=`✗ ${o} (${A.ip}/${A.c}) y ${d} (${tgt}) <b>no están en la misma red</b>: con la máscara, las direcciones de red no coinciden (${n2ip(net(ip2n(A.ip),A.c))} ≠ ${n2ip(net(ip2n(tgt),A.c))}). Cambia la IP para que empiece igual (192.168.1.x).`}
    else{okk=true;out+=`Respuesta desde ${tgt}: bytes=32 tiempo<1ms TTL=128\n`.repeat(4);why=`✓ ${o} y ${d} están en la misma red (${n2ip(net(ip2n(A.ip),A.c))}/${A.c}) y responden. El switch lleva los paquetes sin pasar por el router.`;
     if(d!=="RT")api.done(0);if((o==="PC2"||d==="PC2")&&d!=="RT")api.done(1);if((o==="PC3"||d==="PC3")&&!dup("PC3")&&!dup("PC1"))api.done(2)}}
   out+=`\nEstadísticas: enviados = 4, recibidos = ${okk?4:out.match(/bytes=32/g)?.length||0}`;
   term.textContent="";const path=d==="LO"?[]:d==="NET"?[P(o),SW,RT.pos,NET]:d==="RT"?[P(o),SW,RT.pos]:[P(o),SW,P(d)];
   if(path.length){const back=okk?path.slice().reverse():null;await U.travel(el.querySelector("#sv"),okk?path:path.slice(0,2),"#C08A2B",420,7,"ping");if(back)await U.travel(el.querySelector("#sv"),back,"#4F8A57",420,7,"resp")}
   term.textContent=out;ex(why)}
  el.querySelector("#sv").onclick=e=>{const n=e.target.closest(".node");if(!n)return;sel=n.dataset.id;el.querySelector("#po").value=sel;draw();cfg()};
  el.querySelector("#png").onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await ping(el.querySelector("#po").value,el.querySelector("#pd").value)}finally{b.disabled=false}};
  el.querySelector("#ipc").onclick=()=>{const o=el.querySelector("#po").value,p=PCS[o];term.textContent=`${o}> ipconfig\n\nAdaptador de Ethernet:\n   DHCP habilitado ....... ${p.dhcp?"sí":"no"}\n   Dirección IPv4 ........ ${p.ip}\n   Máscara de subred ..... ${n2ip(maskN(p.c))}\n   Puerta de enlace ...... ${p.gw||"(ninguna)"}`;ex("<b>ipconfig</b> (en Linux <b>ip addr</b>) es lo primero que se mira: ¿tiene IP? ¿la máscara es correcta? ¿hay puerta de enlace?")};
  draw();cfg();opts();
  /* calculadora */
  const pc=el.querySelector("#pc");
  pc.innerHTML=`<div class="ctrls"><label class="field"><span class="lbl">Dirección IP</span><input type="text" id="cip" value="192.168.1.130"></label><label class="field"><span class="lbl">Prefijo: /<b id="cv">24</b></span><input type="range" id="cc" min="8" max="30" value="24"></label></div>
   <div id="bin" class="readout" style="overflow-x:auto"></div>
   <div class="explain"><b>Reto:</b> ¿cuántos equipos caben en una red <b>/26</b>? <input type="number" id="r26" style="width:90px"> <button class="btn" id="b26">Comprobar</button> <span id="o26"></span></div>`;
  function calc(){const ipn=ip2n(pc.querySelector("#cip").value),c=+pc.querySelector("#cc").value;pc.querySelector("#cv").textContent=c;if(ipn==null){pc.querySelector("#bin").innerHTML='<span class="bad">IP no válida</span>';return}
   const m=maskN(c),nw=(ipn&m)>>>0,bc=(nw|~m)>>>0;const bits=n=>{let s="";for(let i=31;i>=0;i--){const b=(n>>>i)&1,isNet=31-i<c;s+=`<span style="color:${isNet?"#4C6A8C":"#4F8A57"};${isNet?"":"font-weight:700"}">${b}</span>`+(i%8===0&&i?'<span style="color:#696C69"> . </span>':"")}return s};
   const row=(l,n)=>`<tr><td style="color:#3F4340;padding-right:14px">${l}</td><td class="mono">${bits(n)}</td><td class="mono" style="padding-left:14px">${n2ip(n)}</td></tr>`;
   pc.querySelector("#bin").innerHTML=`<table>${row("IP",ipn)}${row("Máscara /"+c,m)}${row("Red (IP AND máscara)",nw)}${row("Difusión",bc)}</table>
    <p style="margin:8px 0 0;font-family:var(--fb)"><span style="color:#4C6A8C">■ parte de red (${c} bits)</span> · <span style="color:#4F8A57">■ parte de equipo (${32-c} bits)</span><br>Equipos posibles = 2<sup>${32-c}</sup> − 2 = <b>${Math.pow(2,32-c)-2}</b> (se restan la dirección de red y la de difusión). Primer equipo: ${n2ip(nw+1)} · último: ${n2ip(bc-1)}</p>`}
  ["#cip","#cc"].forEach(s=>pc.querySelector(s).addEventListener("input",calc));calc();
  pc.querySelector("#b26").onclick=()=>{if(+pc.querySelector("#r26").value===62){pc.querySelector("#o26").innerHTML='<b class="ok">✓ 2^6 − 2 = 62</b>';api.done(5)}else pc.querySelector("#o26").innerHTML='<b class="bad">✗ Pon el prefijo en /26 y mira el resultado.</b>'};
 }});
})();
