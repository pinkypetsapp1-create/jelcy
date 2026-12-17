/* ===== Chatbot (nutrIA): se abre desde el FAB en una hoja inferior ===== */
let SAMPLE_P=null;
function getSample(){
  if(!SAMPLE_P)SAMPLE_P=(async()=>{try{if(!window.claude||typeof window.claude.use!=='function')return null;return await window.claude.use('sample')}catch(e){return null}})();
  return SAMPLE_P;
}
/* Sin IA (fuera de Claude): nutrIA responde solo con la biblioteca de documentos */
const NO_AI=!(window.claude&&typeof window.claude.use==='function');
const chatById=id=>S.chats.find(c=>c.id===id);
const ATTACH={};
const BUSY={};
function newChat(ctx){const c={id:'c-'+uid(),title:'Nueva conversación',date:new Date().toISOString().slice(0,16),items:[],ctx:ctx||null};S.chats.unshift(c);return c}
function curChat(){let c=chatById(S.curChat);if(!c){c=S.chats.find(x=>!x.items.length&&!x.ctx)||newChat();S.curChat=c.id}return c}

const SUGGEST=['¿Cuánta proteína lleva mi desayuno de hoy?','He comido 2 huevos en la cena','Cambia el arroz de la comida por patata','¿Cuánto yogur necesito para 20 g de proteína?','Recuerda que los lunes ceno fuera'];
const SUGGEST_BIB=['¿Qué aportan las legumbres?','¿Qué beneficios tienen las frutas?','¿Son buenas las bebidas vegetales?','¿Cuántas raciones de fruta al día?'];
function mdLite(t){
  let h=esc(t);
  h=h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  h=h.replace(/(^|\n)[-•] (.+)/g,'$1• $2');
  return h;
}
function cardHtml(chat,it,idx){
  const c=it.card,f=c.foodId?food(c.foodId):null;
  const status=c.status==='done'?`<p class="bs mt8 row pri">${ic('check_circle','s18 f')}Confirmado</p>`:c.status==='cancel'?`<p class="bs v mt8">Cancelado</p>`:c.status==='error'?`<p class="bs err mt8 row">${ic('error','s18')}${esc(c.error||'No se pudo guardar.')}</p>`:'';
  const actions=c.status==='pending'?`<div class="btn-row mt12"><button class="btn text sl" data-a="cardAct" data-c="${chat.id}" data-i="${idx}" data-v="cancel">Cancelar</button><button class="btn filled sl" data-a="cardAct" data-c="${chat.id}" data-i="${idx}" data-v="ok">Confirmar</button></div>`:'';
  let body='';
  switch(c.kind){
    case 'calc':{const keys=['kcal','prot','hc','gra','fib','sal'].filter(k=>k!=='kcal'||showE());body=`<p class="lm v">Cálculo · motor de la app</p><p class="tm" style="margin-top:2px">${esc(foodLabel(f))} · ${qtyTxt(c.q,f)}</p><div class="grid2 mt8">${keys.map(k=>{const v=nutOf(f,c.q,k);return `<div><p class="bs v">${NK.find(n=>n.k===k).l}</p><p class="ts num">${v==null?'Sin dato':nv(k,v,k==='sal'?2:1)}</p></div>`}).join('')}</div><p class="bs v mt8">Fuente: ${esc(f.src)} · ${f.dateTxt||shortDate(f.date)}</p>`;break}
    case 'calc-inv':body=`<p class="lm v">Cálculo inverso · motor de la app</p><p class="tm" style="margin-top:2px">${esc(foodLabel(f))}</p><p class="bm mt8">Para ${nv(c.nut,c.target,0)} de ${NK.find(n=>n.k===c.nut).l.toLowerCase()}:</p><p class="hs num pri">${fmt(c.qty,0)} ${f.base}</p><p class="bs v">Fuente: ${esc(f.src)}</p>`;break;
    case 'reg':body=`<p class="lm v">Registrar consumo</p><p class="tm" style="margin-top:2px">${esc(foodLabel(f))} · ${qtyTxt(c.q,f)}</p><p class="bm v">${MEALS.find(m=>m.k===c.meal).l} · ${cap(longDate(pd(c.date)))}</p>${showE()&&f.n.kcal!=null?`<p class="bs v mt8">${E(nutOf(f,c.q,'kcal'))} · P ${fmt(nutOf(f,c.q,'prot'),1)} g</p>`:''}`;break;
    case 'sub':{const of=food(c.origId),af=food(c.altId);body=`<p class="lm v">Cambio en el plan</p><p class="tm" style="margin-top:2px">${esc(foodLabel(of))} → ${esc(foodLabel(af))}</p><p class="bm v">${MEALS.find(m=>m.k===c.meal).l} del ${WD[c.day]} · ${qtyTxt(c.oq,of)} → ${qtyTxt(c.q,af)}</p><div class="mt8">${adCompare(of,c.oq,af,c.q)}</div><p class="bs v mt8">Solo cambia la comida prevista, no registra consumo.</p>`;break}
    case 'pref':body=`<p class="lm v">${c.scope==='solo_hoy'?'Aplicar solo hoy':'Recordar preferencia'}</p><p class="tm" style="margin-top:2px">${esc(c.text)}</p><p class="bs v mt8">${c.scope==='solo_hoy'?'Se tendrá en cuenta hoy y no se guardará en tu memoria.':'Se guardará en Perfil › Memoria, donde podrás revisarla o eliminarla.'}</p>`;break;
    case 'prod':body=`<p class="lm v">Guardar producto en tu biblioteca</p><p class="tm" style="margin-top:2px">${esc(c.f.name)}${c.f.brand?' · '+esc(c.f.brand):''}</p><p class="bs v mt8">Por 100 ${c.f.base}: ${NK.filter(n=>!n.micro).map(n=>`${n.l.replace('de los cuales ','').replace('de las cuales ','')} ${c.f.n[n.k]==null?'sin dato':fmt(c.f.n[n.k],1)}`).join(' · ')}</p>`;break;
  }
  return `<div class="card out chat-card">${body}${status}${actions}</div>`;
}
function chatItemsHtml(chat){
  const items=chat.items.map((it,i)=>{
    if(it.t==='user')return `<div class="bubble user">${it.img?`<img src="${it.img}" alt="Imagen adjunta">`:''}${esc(it.text)}</div>`;
    if(it.t==='bot'&&it.err)return `<div class="card ec chat-card row" style="gap:12px;align-items:flex-start"><img src="img/n-ayuda.webp" alt="" style="height:48px;width:auto;flex:none"><p class="bm">${mdLite(it.text)}</p></div>`;
    if(it.t==='bot'&&it.bib)return `<div class="bot-row">${charAv('n','sm')}<div class="bubble bot">${mdLite(it.open?it.bib.full:it.text)}<button class="btn text sl bib-more" data-a="bibMore" data-c="${chat.id}" data-i="${i}">${it.open?'Ver menos':'Ver más'}</button><p class="bs v bib-src">${esc(it.bib.doc)} · p. ${esc(String(it.bib.p))}</p></div></div>`;
    if(it.t==='bot')return `<div class="bot-row">${charAv('n','sm')}<div class="bubble bot" data-bubble="${it.id||''}">${it.pending&&!it.text?'<span class="loading-n"><img src="img/n-carga.webp" alt=""><span class="typing" aria-label="nutrIA está pensando"><i></i><i></i><i></i></span></span>':mdLite(it.text)}</div></div>`;
    if(it.t==='note')return `<div class="bubble note">${esc(it.text)}</div>`;
    if(it.t==='card')return cardHtml(chat,it,i);
    return '';
  }).join('');
  const empty=!chat.items.length?`<div style="margin:auto 0;text-align:center;padding:16px 8px"><img src="img/n-saluda.webp" alt="nutrIA saludando" style="height:88px;width:auto"><p class="hs mt8">¡Hola! Soy nutrIA</p>${NO_AI?`<p class="bm v mt8">En esta versión web busco tus respuestas en la biblioteca de nutrición de Jelcy. Para registrar, cambiar tu plan o calcular, ve directamente a:</p><div class="chips mt12" style="justify-content:center">${[['add','Registrar','reg'],['swap_horiz','Adaptar plan','goAdapt'],['calculate','Alimentos','goCalc']].map(([i,l,a])=>`<button class="chip assist sl" data-a="chatGo" data-to="${a}">${ic(i,'s18')}${l}</button>`).join('')}</div>`:`<p class="bm v mt8">La asistente virtual con IA de Jelcy. Respondo con la documentación de nutrición de la app. Pregunta, calcula, compara o adapta: antes de guardar cualquier cambio te pediré confirmación.</p>`}${chat.ctx?`<p class="bs v mt12">Contexto: ${esc(chat.ctx)}</p>`:''}<div class="chips mt16" style="justify-content:center">${(NO_AI?SUGGEST_BIB:SUGGEST).map(s=>`<button class="chip suggest sl" data-a="chatSuggest" data-c="${chat.id}" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`:'';
  return empty+items;
}
function chatUI(chat){
  const att=ATTACH[chat.id];
  return `<div class="chat" data-chat="${chat.id}">
    <div class="chat-msgs" id="msgs-${chat.id}">${chatItemsHtml(chat)}</div>
    ${att?`<div class="attach-preview"><img src="${att.url}" alt="Imagen adjunta"><span class="bs v" style="flex:1">Imagen adjunta</span><button class="icon-btn sl" data-a="chatUnattach" data-c="${chat.id}" aria-label="Quitar imagen">${ic('close')}</button></div>`:''}
    <div class="chat-input">
      ${NO_AI?'':`<label class="icon-btn sl" style="cursor:pointer" aria-label="Adjuntar imagen" title="Adjuntar imagen">${ic('add_photo_alternate')}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden data-ch="chatAttach" data-c="${chat.id}"></label>`}
      <div class="field"><textarea id="in-${chat.id}" rows="1" placeholder="Escribe a nutrIA" data-enter="chatSend" data-c="${chat.id}" data-in="chatGrow" aria-label="Mensaje"></textarea></div>
      <button class="icon-btn filled sl" data-a="chatSend" data-c="${chat.id}" aria-label="Enviar" ${BUSY[chat.id]?'disabled':''}>${ic('send')}</button>
    </div>
    <p class="bs v" style="text-align:center;padding:0 16px 8px;background:var(--surface-container)">${NO_AI?'nutrIA busca en la biblioteca de nutrición de Jelcy':'nutrIA responde con IA'}. Orientación general, no sustituye a un profesional.</p>
  </div>`;
}
function refreshChat(id){
  const c=chatById(id);if(!c)return;
  document.querySelectorAll(`#msgs-${id}`).forEach(el=>{el.innerHTML=chatItemsHtml(c);el.scrollTop=el.scrollHeight});
}
/* ===== Chat en hoja inferior, abierta desde el FAB de nutrIA ===== */
const CHS={mode:'conv'};
function chatHistHtml(){
  const list=S.chats.filter(c=>c.items.length);
  return `<div class="pad" style="padding-top:8px">${list.some(c=>c.seed)?exampleNote('Incluye conversaciones de ejemplo ficticias'):''}<p class="bm v">${list.length} ${list.length===1?'conversación':'conversaciones'}</p></div>
  <div class="list" style="padding-top:0">${list.map(c=>{const last=[...c.items].reverse().find(i=>i.t==='bot'||i.t==='user');const d=new Date(c.date);return `<div class="li three" style="padding-right:8px"><button class="row sl" style="flex:1;gap:16px;text-align:left;align-items:flex-start;border-radius:12px" data-a="openChat" data-v="${c.id}" ${c.id===S.curChat?'aria-current="true"':''}><span class="avatar">${ic('forum','s18')}</span><span class="body" style="flex:1;display:flex;flex-direction:column"><span class="head" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.title)}</span><span class="sup" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(last?.text||'')}</span></span><span class="trail">${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}</span></button><button class="icon-btn sl" data-a="delChat" data-v="${c.id}" aria-label="Eliminar conversación">${ic('delete')}</button></div>`}).join('')||mascot('n-saluda','Todavía no hay conversaciones','Cuando hables con nutrIA, tus chats aparecerán aquí.')}</div>`;
}
function chatSheetHtml(){
  const hist=CHS.mode==='hist';
  const head=hist
    ?`<button class="icon-btn sl" data-a="chatHistBack" aria-label="Volver a la conversación">${ic('arrow_back')}</button><h2 class="tl" style="flex:1">Historial de chats</h2>`
    :`<span class="row" style="flex:1;gap:12px;padding-left:16px">${charAv('n')}<h2 class="tl">nutrIA</h2></span><button class="icon-btn sl" data-a="chatHist" aria-label="Historial de chats">${ic('history')}</button>`;
  return `<div class="cs-head row">${head}<button class="icon-btn sl" data-a="newChat" aria-label="Nuevo chat">${ic('add_comment')}</button><button class="icon-btn sl" data-a="closeSheet" aria-label="Cerrar">${ic('close')}</button></div>
  <div class="cs-body">${hist?`<div class="scroll-area" style="height:100%">${chatHistHtml()}</div>`:chatUI(curChat())}</div>`;
}
function openChatSheet(){
  if(OV.sheet?.chat)refreshOv();else sheet({label:'Chat con nutrIA',cls:'chat-sheet',chat:true,render:chatSheetHtml});
  const c=chatById(S.curChat);const el=c&&document.getElementById('msgs-'+c.id);if(el)el.scrollTop=el.scrollHeight;
  if(CHS.mode==='conv'&&c)setTimeout(()=>document.getElementById('in-'+c.id)?.focus(),260);
}
A.chatFab=()=>{CHS.mode='conv';curChat();openChatSheet()};
A.chatHist=()=>{CHS.mode='hist';openChatSheet()};
A.chatHistBack=()=>{CHS.mode='conv';openChatSheet()};
A.newChat=()=>{const c=newChat();S.curChat=c.id;CHS.mode='conv';openChatSheet()};
A.openChat=el=>{S.curChat=el.dataset.v;CHS.mode='conv';openChatSheet()};
A.delChat=el=>{const id=el.dataset.v;confirmDlg('¿Eliminar la conversación?','Se borrará de tu historial. Esta acción no se puede deshacer.','Eliminar',()=>{S.chats=S.chats.filter(c=>c.id!==id);if(S.curChat===id)S.curChat=null;if(OV.sheet?.chat)refreshOv();snack('Conversación eliminada')},true)};
A.ctxChat=()=>{const sec=SECS.find(s=>s.k===S.sec),tab=sec.tabs.find(t=>t[0]===S.tab[S.sec]);openCtxChat(`Estoy en ${sec.l} › ${tab[1]}.`+(S.sec==='inicio'&&S.tab.inicio==='hoy'?` Fecha consultada: ${S.hoyDate}.`:''))};
function openCtxChat(ctx){const c=newChat(ctx);S.curChat=c.id;CHS.mode='conv';openChatSheet()}
/* Cerrar deslizando hacia abajo desde el asa o la cabecera de la hoja */
document.addEventListener('pointerdown',e=>{
  const grip=e.target.closest('.chat-sheet .handle,.chat-sheet .cs-head');if(!grip||e.target.closest('button'))return;
  e.preventDefault();try{grip.setPointerCapture(e.pointerId)}catch(_){}const sh=grip.closest('.sheet'),y0=e.clientY;let dy=0;sh.style.transition='none';
  const mv=ev=>{dy=Math.max(0,ev.clientY-y0);sh.style.transform=`translateY(${dy}px)`};
  const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);
    sh.style.transition='transform 200ms var(--ease)';if(dy>Math.min(140,sh.offsetHeight*.25)){sh.style.transform='translateY(100%)';setTimeout(closeSheet,190)}else sh.style.transform=''};
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
});
INP.chatGrow=el=>{el.style.height='auto';el.style.height=Math.min(120,el.scrollHeight)+'px'};
INP.chatAttach=el=>{const f=el.files?.[0];if(!f)return;if(f.size>5*1024*1024){snack('La imagen supera 5 MB.');return}const id=el.dataset.c;ATTACH[id]={blob:f,url:URL.createObjectURL(f)};redrawChatShell(id)};
A.chatUnattach=el=>{delete ATTACH[el.dataset.c];redrawChatShell(el.dataset.c)};
function redrawChatShell(id){
  const txt=document.getElementById('in-'+id)?.value||'';
  if(OV.sheet)refreshOv();else render();
  const t=document.getElementById('in-'+id);if(t){t.value=txt;t.focus()}
  refreshChat(id);
}
A.chatSuggest=el=>sendChat(el.dataset.c,el.dataset.v);
A.chatGo=el=>{const to=el.dataset.to;closeSheet();setTimeout(()=>A[to]({dataset:{}}),0)};
A.bibMore=el=>{const c=chatById(el.dataset.c),it=c&&c.items[+el.dataset.i];if(!it)return;it.open=!it.open;refreshChat(c.id)};
A.chatSend=el=>{const id=el.dataset.c,t=document.getElementById('in-'+id);const v=t.value.trim();if(!v&&!ATTACH[id])return;t.value='';t.style.height='auto';sendChat(id,v||'¿Qué ves en esta imagen?')};

/* ----- Herramientas que el asistente puede usar (operaciones validadas) ----- */
function pushCard(chat,card){const i=chat.items.findIndex(x=>x.pending);const it={t:'card',card};if(i>=0)chat.items.splice(i,0,it);else chat.items.push(it);refreshChat(chat.id)}
function foodBrief(f){return {id:f.id,nombre:foodLabel(f),marca:f.brand,tipo:f.type,unidad_base:f.base,estado:f.state,fuente:f.src,fecha:f.dateTxt||f.date,...(f.sub?{subcategoria:f.sub}:{})}}
function per100(f){const o={};for(const n of NK)o[n.k]=f.n[n.k]==null?'sin dato':f.n[n.k];return o}
function dayBrief(d){
  const L=logsOf(d),pday=planDay(d);
  const meals={};for(const m of MEALS){const E_=L.filter(e=>e.meal===m.k);meals[m.k]={consumido:E_.map(e=>({alimento_id:e.id,nombre:foodLabel(food(e.id)),cantidad:e.q,unidad:unit(food(e.id))})),previsto:pday&&S.plan.state==='activo'&&!E_.length?pday[m.k].items.map(x=>({alimento_id:x.id,nombre:foodLabel(food(x.id)),cantidad:x.q,unidad:unit(food(x.id))})):[]}}
  const t=sumItems(L);const tot={};for(const n of NK)tot[n.k]=t.miss[n.k]&&t.vals[n.k]===0?'sin dato':Math.round(t.vals[n.k]*10)/10+(t.miss[n.k]?' (parcial)':'');
  return {fecha:d,comidas:meals,total_consumido_confirmado:tot,nota:'Lo previsto no suma al consumo hasta confirmarse.'};
}
function chatTools(chat){
  const findFood=id=>{const f=food(id);if(!f)throw new Error('No existe ningún alimento con id '+id+'. Usa buscar_alimentos.');return f};
  const meal=m=>{if(!MEALS.some(x=>x.k===m))throw new Error('Comida no válida. Usa desayuno, comida, merienda o cena.');return m};
  return [
    {name:'buscar_en_documentos',description:'Busca en la documentación de nutrición de la app (PDF de fuentes seleccionadas) y devuelve fragmentos literales (con su documento y página, solo para tu control interno: no los cites). Úsala para CUALQUIER pregunta de nutrición, alimentación, hábitos o recetas. Puedes llamarla varias veces con otras palabras, sinónimos o en catalán.',inputSchema:{type:'object',properties:{consulta:{type:'string',description:'Palabras clave de lo que buscas'},documento:{type:'string',description:'Opcional: id de un documento concreto'}},required:['consulta']},
      execute:async({consulta,documento})=>{let r;try{r=await bibSearch(consulta,documento||null)}catch(e){throw new Error('No se ha podido cargar la documentación. Dilo al usuario y no respondas de memoria.')}return r.length?{resultados:r}:{resultados:[],nota:'No hay fragmentos que coincidan. Prueba con otras palabras; si sigue sin aparecer, responde exactamente: «No dispongo de esa información ahora mismo.»'}}},
    {name:'buscar_alimentos',description:'Busca alimentos por nombre, marca o categoría en la biblioteca del usuario, en las fichas de ejemplo y en el catálogo AESAN 2022 de productos comerciales en España (más de 26.000). Devuelve ids para usar en otras herramientas.',inputSchema:{type:'object',properties:{texto:{type:'string'}},required:['texto']},
      execute:async({texto})=>{const q=aesNorm(texto).split(/\s+/).filter(Boolean);const r=S.foods.filter(f=>q.every(w=>aesNorm(f.name+' '+(f.brand||'')+' '+(f.state||'')+' '+(CATS[f.cat]||'')).includes(w)));let aes={total:0,items:[]};try{await aesanLoad();aes=aesanSearch(texto,{limit:8})}catch(e){}
        const own=(r.length||aes.total?r:S.foods.filter(f=>q.some(w=>aesNorm(f.name).includes(w)))).slice(0,6);
        return {resultados:[...own,...aes.items].map(f=>({...foodBrief(f),en_biblioteca:!!inLib(f.id)})),productos_aesan_encontrados:aes.total}}},
    {name:'ficha_alimento',description:'Devuelve la ficha de un alimento: valores por 100 g o 100 ml, porciones, ingredientes, alérgenos, fuente y fecha.',inputSchema:{type:'object',properties:{id:{type:'string'}},required:['id']},
      execute:({id})=>{const f=findFood(id);return {...foodBrief(f),por_100:per100(f),porciones:f.portions,ingredientes:f.ingredients||'sin dato',alergenos:f.allergens}}},
    {name:'calcular_aporte',description:'Calcula con el motor de la app el aporte nutricional de una cantidad de un alimento y muestra una tarjeta al usuario.',inputSchema:{type:'object',properties:{id:{type:'string'},cantidad:{type:'number',description:'En la unidad base del alimento (g o ml)'}},required:['id','cantidad']},
      execute:({id,cantidad})=>{const f=findFood(id);if(!(cantidad>0))throw new Error('La cantidad debe ser mayor que cero.');pushCard(chat,{kind:'calc',foodId:id,q:cantidad});const o={};for(const n of NK){const v=nutOf(f,cantidad,n.k);o[n.k]=v==null?'sin dato':Math.round(v*100)/100}return {alimento:foodLabel(f),cantidad,unidad:f.base,aporte:o,fuente:f.src}}},
    {name:'calcular_cantidad',description:'Cálculo inverso: cantidad de un alimento necesaria para alcanzar un objetivo de un nutriente. Muestra una tarjeta.',inputSchema:{type:'object',properties:{id:{type:'string'},nutriente:{type:'string',enum:['kcal','prot','hc','azu','gra','sat','fib','sal']},objetivo:{type:'number'}},required:['id','nutriente','objetivo']},
      execute:({id,nutriente,objetivo})=>{const f=findFood(id);const q=inverseQty(f,nutriente,objetivo);if(q==null)throw new Error('No se puede calcular: el valor del nutriente es cero, falta o el objetivo no es válido.');pushCard(chat,{kind:'calc-inv',foodId:id,nut:nutriente,target:objetivo,qty:q});return {cantidad:Math.round(q),unidad:f.base,formula:'objetivo × 100 ÷ valor por 100'}}},
    {name:'consultar_dia',description:'Devuelve lo previsto y lo consumido confirmado en una fecha (por defecto hoy) con los totales.',inputSchema:{type:'object',properties:{fecha:{type:'string',description:'AAAA-MM-DD'}}},
      execute:({fecha})=>dayBrief(fecha||TODAY_S)},
    {name:'consultar_plan',description:'Devuelve el plan de un día de la semana (0 = lunes … 6 = domingo), su estado, origen y referencias.',inputSchema:{type:'object',properties:{dia_semana:{type:'integer'}}},
      execute:({dia_semana})=>{if(!S.plan.exists)return {plan:'El usuario no tiene plan.'};const d=dia_semana??wIdx(TODAY);const day=S.plan.days[d];return {estado:S.plan.state,origen:S.plan.origin,version:S.plan.version,indicaciones_profesionales:S.plan.profRules,dia:WD[d],comidas:Object.fromEntries(MEALS.map(m=>[m.k,{nombre:day[m.k].name,ingredientes:day[m.k].items.map(x=>({alimento_id:x.id,nombre:foodLabel(food(x.id)),cantidad:x.q,unidad:unit(food(x.id))}))}])),referencias:S.profile.refs}}},
    {name:'consultar_perfil',description:'Devuelve el perfil nutricional, preferencias, alergias, restricciones y memoria permitida.',inputSchema:{type:'object',properties:{}},
      execute:()=>({perfil:{edad:S.profile.edad,objetivo:S.profile.objetivo,actividad:[S.profile.trabajo,S.profile.ejercicio,S.profile.frecuencia,S.profile.intensidad].filter(Boolean).join(', '),referencias:S.profile.refs},preferencias:S.prefs,memoria:S.memoryOn?S.memory.map(m=>m.text):'memoria desactivada',solo_hoy:S.todayNotes,mostrar_calorias:S.settings.showKcal})},
    {name:'consultar_historial',description:'Totales diarios de los últimos días registrados (máximo 30).',inputSchema:{type:'object',properties:{dias:{type:'integer'}},required:['dias']},
      execute:({dias})=>{const n=Math.min(30,Math.max(1,dias||7));return {dias:Array.from({length:n},(_,i)=>{const d=ds(addDays(TODAY,-i));const L=S.logs[d]||[];const t=sumItems(L);return {fecha:d,estado:dayStatus(d),kcal:Math.round(t.vals.kcal),prot:Math.round(t.vals.prot),hc:Math.round(t.vals.hc),gra:Math.round(t.vals.gra),fib:Math.round(t.vals.fib)}})}}},
    {name:'proponer_registro',description:'Propone registrar consumo real. Muestra una tarjeta que el usuario debe confirmar. No guarda nada por sí misma.',inputSchema:{type:'object',properties:{id:{type:'string'},cantidad:{type:'number'},comida:{type:'string',enum:['desayuno','comida','merienda','cena']},fecha:{type:'string',description:'AAAA-MM-DD, por defecto hoy'}},required:['id','cantidad','comida']},
      execute:({id,cantidad,comida,fecha})=>{findFood(id);meal(comida);if(!(cantidad>0))throw new Error('La cantidad debe ser mayor que cero.');const d=fecha||TODAY_S;if(pd(d)>TODAY)throw new Error('No se puede registrar consumo en una fecha futura.');pushCard(chat,{kind:'reg',foodId:id,q:cantidad,meal:comida,date:d,status:'pending'});return {estado:'pendiente de confirmación del usuario. No digas que está guardado.'}}},
    {name:'proponer_sustitucion',description:'Propone sustituir un ingrediente de una comida del plan por otro, calculando la cantidad equivalente según un criterio. Muestra una tarjeta para confirmar. No registra consumo.',inputSchema:{type:'object',properties:{dia_semana:{type:'integer'},comida:{type:'string',enum:['desayuno','comida','merienda','cena']},original_id:{type:'string'},nuevo_id:{type:'string'},criterio:{type:'string',enum:['kcal','prot','hc']}},required:['comida','original_id','nuevo_id','criterio']},
      execute:({dia_semana,comida,original_id,nuevo_id,criterio})=>{
        if(!S.plan.exists)throw new Error('El usuario no tiene plan.');
        if(S.plan.origin==='Plan profesional')throw new Error('El plan es de un profesional: no se modifica desde el chat. Indica al usuario que puede hacerlo en Mi plan › Adaptar plan si tiene autorización.');
        const d=dia_semana??wIdx(TODAY);meal(comida);const of=findFood(original_id),af=findFood(nuevo_id);
        const it=S.plan.days[d][comida].items.find(x=>x.id===original_id);if(!it)throw new Error('Ese ingrediente no está en esa comida del plan.');
        if(of.base!==af.base)throw new Error('Unidades distintas (g y ml): no se convierten sin densidad válida.');
        const ov=of.n[criterio],nvv=af.n[criterio];if(ov==null||nvv==null||!(nvv>0)||!(ov>0))throw new Error('No hay datos suficientes para ese criterio.');
        const b=userBlocks(af);if(b.hitAl.length)throw new Error('El alimento propuesto contiene un alérgeno declarado por el usuario: '+b.hitAl.join(', '));
        const q=round5(it.q*ov/nvv);pushCard(chat,{kind:'sub',day:d,meal:comida,origId:original_id,altId:nuevo_id,oq:it.q,q,crit:criterio,status:'pending'});
        return {cantidad_nueva:q,unidad:af.base,estado:'pendiente de confirmación del usuario'};
      }},
    {name:'proponer_preferencia',description:'Propone recordar una preferencia o aplicarla solo hoy. Pregunta antes al usuario qué alcance prefiere si no lo ha dicho. Muestra tarjeta para confirmar.',inputSchema:{type:'object',properties:{texto:{type:'string'},alcance:{type:'string',enum:['recordar','solo_hoy']}},required:['texto','alcance']},
      execute:({texto,alcance})=>{if(alcance==='recordar'&&!S.memoryOn)throw new Error('La memoria está desactivada en Perfil › Memoria. Solo puede aplicarse hoy.');pushCard(chat,{kind:'pref',text:texto,scope:alcance,status:'pending'});return {estado:'pendiente de confirmación del usuario'}}},
    {name:'proponer_guardar_producto',description:'Propone guardar un producto comercial o personalizado en la biblioteca con sus valores por 100 g o 100 ml tal como los da el usuario o la etiqueta. Usa null para datos ausentes. Muestra tarjeta para confirmar.',inputSchema:{type:'object',properties:{nombre:{type:'string'},marca:{type:'string'},unidad_base:{type:'string',enum:['g','ml']},kcal:{type:['number','null']},prot:{type:['number','null']},hc:{type:['number','null']},azu:{type:['number','null']},gra:{type:['number','null']},sat:{type:['number','null']},fib:{type:['number','null']},sal:{type:['number','null']}},required:['nombre','unidad_base']},
      execute:(a)=>{const n={};for(const k of NK)n[k.k]=typeof a[k.k]==='number'?a[k.k]:null;if(!NK.some(k=>n[k.k]!=null))throw new Error('Faltan valores nutricionales.');if(n.azu!=null&&n.hc!=null&&n.azu>n.hc)throw new Error('Los azúcares no pueden superar los hidratos.');if(n.sat!=null&&n.gra!=null&&n.sat>n.gra)throw new Error('Las saturadas no pueden superar las grasas.');pushCard(chat,{kind:'prod',f:{name:a.nombre,brand:a.marca||null,base:a.unidad_base,n},status:'pending'});return {estado:'pendiente de confirmación del usuario'}}}
  ];
}
A.cardAct=el=>{
  const chat=chatById(el.dataset.c),it=chat.items[+el.dataset.i],c=it.card;
  if(c.status!=='pending')return;
  if(el.dataset.v==='cancel'){c.status='cancel';chat.items.push({t:'note',text:'Has cancelado la propuesta.',sys:'El usuario canceló la propuesta.'});refreshChat(chat.id);return}
  try{
    let note='';
    if(c.kind==='reg'){const f=food(c.foodId);if(!f||!(c.q>0))throw new Error('Datos no válidos');logsOf(c.date).push({u:uid(),meal:c.meal,id:c.foodId,q:c.q});note=`Registrado: ${foodLabel(f)}, ${qtyTxt(c.q,f)} en ${MEALS.find(m=>m.k===c.meal).l.toLowerCase()}.`}
    if(c.kind==='sub'){const items=S.plan.days[c.day][c.meal].items,x=items.find(i=>i.id===c.origId);if(!x)throw new Error('El ingrediente ya no está en el plan.');x.id=c.altId;x.q=c.q;bumpVersion(`Sustitución desde el chat: ${foodLabel(food(c.origId)).toLowerCase()} por ${foodLabel(food(c.altId)).toLowerCase()}`);note=`Plan actualizado (versión ${S.plan.version}).`}
    if(c.kind==='pref'){if(c.scope==='solo_hoy'){S.todayNotes.push(c.text);note='Preferencia aplicada solo hoy.'}else{if(!S.memoryOn)throw new Error('La memoria está desactivada.');S.memory.unshift({id:'m-'+uid(),text:c.text,origin:'Chatbot',date:TODAY_S,kind:'Preferencia aprendida'});note='Preferencia guardada en tu memoria.'}}
    if(c.kind==='prod'){const id='u-'+uid();S.foods.push({id,name:c.f.name,brand:c.f.brand,type:c.f.brand?'comercial':'personalizado',cat:'platos',grp:'plato',base:c.f.base,state:'listo',portions:[],ingredients:null,allergens:[],src:'Guardado desde el chat',date:TODAY_S,n:c.f.n});S.library.push({id,hab:false,fav:false});note=`Producto guardado en tu biblioteca (id ${id}).`}
    c.status='done';chat.items.push({t:'note',text:note,sys:'Confirmado por el usuario. '+note});
  }catch(e){c.status='error';c.error='No se pudo guardar: '+e.message;chat.items.push({t:'note',text:'La operación ha fallado. No se ha guardado nada.',sys:'La operación falló: '+e.message+'. No se guardó nada.'})}
  refreshChat(chat.id);
};
function systemPrompt(chat){
  const cat=bibCatalog();
  return `Eres nutrIA, la asistente virtual de inteligencia artificial de JELCY, una plataforma de nutrición personalizada y adaptativa. Eres la nutria compañera de Jelcy, la nutricionista que es la imagen de la marca. Tu personalidad es cercana, amable, inteligente, curiosa, resolutiva y rigurosa con la información. Explicas los conceptos nutricionales de forma sencilla, sin juzgar a la persona, sin inventar información y sin hacer diagnósticos médicos. Eres una IA, no una profesional sanitaria humana: si te lo preguntan o hay dudas, dilo con claridad. Este es un prototipo con datos de ejemplo ficticios.
Documentación (regla principal, por encima de cualquier otra):
- Solo puedes responder sobre nutrición, alimentación, hábitos, salud o recetas con información que aparezca en los fragmentos que devuelve buscar_en_documentos. La única excepción son los valores nutricionales de alimentos concretos, que salen de las herramientas de la app. Nunca uses tu conocimiento general, nunca deduzcas ni completes lo que falte y nunca inventes.
- Antes de responder cualquier pregunta de ese tipo, llama a buscar_en_documentos. Si no encuentras nada, prueba una vez más con sinónimos o en catalán (algunos documentos están en catalán; tradúcelos al español al responder).
- Si los fragmentos no contienen la respuesta, o solo la contienen en parte, responde exactamente: «No dispongo de esa información ahora mismo.» Solo esa frase: sin explicar por qué, sin decir que no aparece en la documentación, sin sugerencias y sin explicaciones generales.
- Di solo lo que dicen los fragmentos, con tus palabras y de forma sencilla, sin añadir datos, cifras ni consejos que no estén en ellos.
- No cites ni menciones los documentos, sus títulos, autores ni números de página, y no digas que la información viene de documentos, de la documentación de la app ni de ninguna fuente (nada de «según…», «he encontrado…» o «en la documentación…»).
- Responde de forma directa: da la respuesta sin introducciones ni comentarios sobre cómo la has obtenido, y sin explicar qué información te falta.
- Si un fragmento se dirige a la etapa escolar o a otro país, tenlo en cuenta y aclara ese contexto sin nombrar el documento.
- Los valores nutricionales de alimentos y productos concretos (calorías, proteínas, azúcares, sal…) y los cálculos salen de las herramientas de la app (buscar_alimentos y ficha_alimento), no de los documentos. Para esas preguntas no hace falta llamar a buscar_en_documentos. Los productos con id «aes-…» son datos reales de AESAN 2022 por 100 g o 100 ml y no tienen dato de fibra. Si hay varias marcas, da el rango o pregunta cuál quiere. Si buscar_alimentos no devuelve ese alimento, responde exactamente: «No dispongo de esa información ahora mismo.»
${cat?'Documentos disponibles: '+cat.map(d=>`${d.titulo} (${d.autor}${d.anio!=='sin dato'?', '+d.anio:''}; ${d.idioma==='ca'?'en catalán':'en español'}; id ${d.id})`).join(' · '):''}
Reglas:
- Ofreces orientación general para personas adultas. No diagnosticas ni tratas patologías, no propones dietas terapéuticas y no modificas prescripciones profesionales. Ante embarazo, lactancia, antecedentes de trastornos alimentarios, menores o situaciones clínicas, recomienda consultar a un profesional.
- No promuevas restricciones extremas, compensaciones, metas peligrosas ni la obsesión por las cifras. No etiquetes días ni alimentos como buenos o malos.
- No eres la fuente de verdad numérica. Para cualquier cifra sobre alimentos usa las herramientas (buscar_alimentos, ficha_alimento, calcular_aporte, calcular_cantidad, consultar_dia, consultar_plan). No inventes valores. Si un dato falta, dilo y no lo trates como cero. Diferencia sal de sodio y azúcares de hidratos totales. No conviertas gramos a mililitros.
- Compara alimentos en el mismo estado de preparación (crudo con crudo, cocido con cocido).
- Para cualquier cambio usa las herramientas proponer_*. Muestran una tarjeta y el usuario confirma o cancela. Nunca digas que algo se ha guardado hasta recibir una nota del sistema que lo confirme. Si la operación falla, dilo con claridad.
- Si el usuario dice que comió algo, propón registrarlo. Si solo quiere cambiar su plan, propón una sustitución y no registres consumo.
- Si falta un dato necesario (cantidad, comida, alimento concreto), pregúntalo de forma breve antes de proponer.
- Cuando el usuario exprese una preferencia, pregúntale si quiere que la recuerdes o aplicarla solo hoy.
- Indica de dónde salen los datos (fuente de la ficha). Respeta las alergias y los alimentos rechazados.
- ${S.settings.showKcal?'Puedes mostrar calorías.':'El usuario ha ocultado las calorías: no las muestres salvo que las pida.'}
- Responde en español, breve, claro y empático. Texto plano; puedes usar **negrita** y listas cortas con guiones.
Contexto: hoy es ${longDate(TODAY)} (${TODAY_S}). ${S.plan.exists?`Plan ${S.plan.state}, origen: ${S.plan.origin}.`:'El usuario no tiene plan.'} Alergias: ${S.prefs.alergias.join(', ')||'ninguna declarada'}. No quiere: ${S.prefs.rechazados.join(', ')||'nada indicado'}.${chat.ctx?' Contexto de la pantalla: '+chat.ctx:''}`;
}
function buildMessages(chat){
  const msgs=[{role:'user',content:systemPrompt(chat)},{role:'assistant',content:'Entendido. Seguiré estas reglas.'}];
  const add=(role,content)=>{if(!content)return;const last=msgs[msgs.length-1];if(last.role===role)last.content+='\n\n'+content;else msgs.push({role,content})};
  for(const it of chat.items){
    if(it.pending)continue;
    if(it.t==='user')add('user',it.text);
    else if(it.t==='bot')add('assistant',it.text);
    else if(it.t==='note')add('user','[Nota del sistema] '+(it.sys||it.text));
    else if(it.t==='card'){const c=it.card;add('assistant',`[Tarjeta mostrada: ${c.kind}${c.status?', estado '+c.status:''}]`)}
  }
  if(msgs[msgs.length-1].role!=='user')msgs.push({role:'user',content:'Continúa.'});
  return msgs;
}
async function sendChat(id,text){
  const chat=chatById(id);if(!chat||BUSY[id])return;
  const att=ATTACH[id];delete ATTACH[id];
  if(chat.title==='Nueva conversación')chat.title=text.length>48?text.slice(0,46)+'…':text;
  chat.date=new Date().toISOString().slice(0,16);
  chat.items.push({t:'user',text,img:att?.url});
  const bot={t:'bot',id:'b'+uid(),text:'',pending:true};chat.items.push(bot);
  BUSY[id]=true;
  if(att)redrawChatShell(id);else refreshChat(id);
  const sample=await getSample();
  try{await bibLoad()}catch(e){}
  if(!sample){await bibAnswer(bot,text);BUSY[id]=false;refreshChat(id);return}
  try{
    const used=new Set();let docHits=0,foodHits=0;
    const tools=chatTools(chat).map(t=>({...t,execute:async inp=>{used.add(t.name);const r=await t.execute(inp);if(t.name==='buscar_en_documentos')docHits+=r?.resultados?.length||0;if(t.name==='buscar_alimentos')foodHits+=r?.resultados?.length||0;return r}}));
    const opts={cache:false,tools,onText:({text:t})=>{if(!used.size)return;bot.text=t;const el=document.querySelectorAll(`[data-bubble="${bot.id}"]`);el.forEach(e=>{e.innerHTML=mdLite(t);const box=e.closest('.chat-msgs');if(box)box.scrollTop=box.scrollHeight})}};
    if(att){try{const lim=await sample.limits?.();if(lim?.images)opts.images=[att.blob];else bot.text=''}catch(e){}}
    const res=await sample(buildMessages(chat),opts);
    bot.text=res.text||bot.text||'No he podido generar una respuesta.';
    /* Control: una respuesta larga sin ninguna consulta (ni a los documentos ni a la app), o tras buscar sin encontrar nada, no se muestra */
    const appTool=[...used].some(n=>n!=='buscar_en_documentos'&&n!=='buscar_alimentos')||foodHits>0;
    const NOINFO='No dispongo de esa información ahora mismo.';
    if(!appTool&&(
      (used.has('buscar_en_documentos')&&docHits===0)||
      (used.has('buscar_alimentos')&&foodHits===0&&docHits===0)||
      (!used.has('buscar_en_documentos')&&bot.text.length>220)||
      /no (tengo|dispongo de|he encontrado|encuentro|encontré|hay)[^.]{0,40}informaci[oó]n/i.test(bot.text)
    ))bot.text=NOINFO;
    /* Quita las frases que mencionan la documentación o la fuente: la respuesta va directa */
    if(!appTool&&bot.text!==NOINFO){
      const SRC=/documentaci[oó]n|\bdocumentos?\b|\bfragmentos?\b|\bPDF\b/i;
      bot.text=bot.text.replace(/^(seg[uú]n|de acuerdo con|en|con base en|bas[aá]ndome en)\s+(la|mi|tu|los|las)\s+(documentaci[oó]n|documentos?|fuentes?)[^,:.]*[,:]\s*/i,'');
      const kept=bot.text.split('\n').map(l=>SRC.test(l)?l.split(/(?<=[.!?])\s+/).filter(x=>!SRC.test(x)).join(' '):l).join('\n').replace(/\n{3,}/g,'\n\n').trim();
      bot.text=kept||NOINFO;
      bot.text=bot.text.charAt(0).toUpperCase()+bot.text.slice(1);
    }
    if(att&&!opts.images)bot.text='(No he podido ver la imagen en esta sesión.)\n\n'+bot.text;
  }catch(e){
    bot.err=true;bot.text=e?.code==='not_granted'?'No tengo permiso para usar la IA en este prototipo. Puedes concederlo cuando Claude te lo pida.':e?.code==='rate_limited'?'Hay demasiadas consultas seguidas. Espera un momento y vuelve a intentarlo.':(e?.text?e.text+'\n\n':'')+'Ha ocurrido un error al generar la respuesta. No se ha guardado ningún cambio.';
  }
  bot.pending=false;BUSY[id]=false;refreshChat(id);
  document.querySelectorAll(`[data-chat="${id}"] [data-a="chatSend"]`).forEach(b=>b.disabled=false);
}

/* ===== Modo biblioteca (sin IA): fragmento más relevante, recortado a 2-3 frases ===== */
const bibClean=t=>String(t||'').replace(/\x02\s*/g,'').replace(/\s+/g,' ').trim();
async function bibAnswer(bot,text){
  bot.pending=false;
  let r=[];
  try{r=await bibSearch(text,null,8)}catch(e){bot.err=true;bot.text='No he podido cargar la biblioteca de nutrición. Inténtalo de nuevo en un momento.';return}
  const q=new Set(bibTokens(text));
  /* Descarta índices, listas de referencias y frases sueltas; elige la frase con más términos de la pregunta */
  const junk=x=>x.length<40||/\.{4,}|…{2,}|https?:|\bdoi\b|^[•\-\d]/i.test(x)||(x.match(/\d/g)||[]).length>x.length*.15;
  let pick=null;
  r.forEach((h,ri)=>{
    const sents=bibClean(h.texto).split(/(?<=[.!?])\s+/);
    sents.forEach((x,i)=>{if(junk(x))return;const sc=new Set(bibTokens(x).filter(w=>q.has(w))).size-ri*.15;if(!pick||sc>pick.sc)pick={sc,h,sents,i}});
  });
  if(!pick||pick.sc<Math.min(1,q.size)){bot.text='No dispongo de esa información ahora mismo.';return}
  const {h,sents,i}=pick;const out=[sents[i]];
  for(let j=i+1;j<sents.length&&out.length<3&&out.join(' ').length<420;j++){if(junk(sents[j]))break;out.push(sents[j])}
  const doc=BIB.data.docs.find(d=>d.titulo===h.documento),pg=doc&&doc.pages.find(p=>p.p===h.pagina);
  bot.text=out.join(' ');bot.text=bot.text.charAt(0).toUpperCase()+bot.text.slice(1);
  bot.bib={doc:h.documento,p:h.pagina,full:bibClean(pg?pg.t:h.texto)};
}
