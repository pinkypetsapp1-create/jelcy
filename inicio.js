/* ===== Inicio: Hoy / Historial / Evolución ===== */
const logsOf=d=>S.logs[d]||(S.logs[d]=[]);
const planDay=d=>S.plan.exists?S.plan.days[wIdx(pd(d))]:null;
const mealLogged=(d,m)=>logsOf(d).some(e=>e.meal===m);
function dayStatus(d){
  const L=S.logs[d]||[];if(!L.length)return 'none';
  const meals=new Set(L.map(e=>e.meal));
  return MEALS.every(m=>meals.has(m.k))?'full':'part';
}
const STATUS_TXT={full:['Completo','done','check_circle'],part:['Incompleto','info','timelapse'],none:['Sin consumo registrado','planned','remove']};
const TIPS=['¿No tienes arroz? Prueba quinoa, cuscús o patata. ¡También encajan en tu plan!','Puedes adaptar una sola comida sin cambiar todo el plan desde Mi plan › Adaptar plan.','Si a un alimento le falta un dato en la etiqueta, lo verás como «sin dato», nunca como cero.','Guarda en Mi biblioteca los productos que compras siempre y no tendrás que volver a introducirlos.','La sal y el sodio no son lo mismo: en las fichas verás la sal que indica la etiqueta.'];
/* Logros suaves: hábitos, nunca cifras de peso ni de calorías */
function logros(){
  const out=[];
  let streak=0,d=(S.logs[TODAY_S]||[]).length?TODAY:addDays(TODAY,-1);
  while((S.logs[ds(d)]||[]).length){streak++;d=addDays(d,-1)}
  if(streak>=3)out.push(`Llevas ${streak} días seguidos registrando tus comidas.`);
  const ids=new Set();for(let i=0;i<7;i++)(S.logs[ds(addDays(TODAY,-i))]||[]).forEach(e=>ids.add(e.id));
  if(ids.size>=10)out.push(`Esta semana has comido ${ids.size} alimentos distintos.`);
  const fe=Array.from({length:7},(_,i)=>ds(addDays(TODAY,-i))).filter(x=>S.feelings[x]).length;
  if(fe>=3)out.push(`Has contado cómo te sientes ${fe} días esta semana.`);
  return out;
}
function greeting(){const h=new Date().getHours();return h<14?'Buenos días':h<21?'Buenas tardes':'Buenas noches'}

SCREENS['inicio:hoy']={render(){
  const d=S.hoyDate,isToday=d===TODAY_S,future=pd(d)>TODAY;
  const L=logsOf(d),tot=sumItems(L),refs=S.profile.refs,pday=planDay(d);
  const pending=pday?MEALS.filter(m=>!mealLogged(d,m.k)&&pday[m.k].items.length):[];
  const now=new Date(),hm=pad2(now.getHours())+':'+pad2(now.getMinutes());
  const next=isToday?pending.find(m=>(S.prefs.horarios[m.k]||m.t)>=hm)||pending[0]:null;
  const obs=[];
  if(pending.length&&!future)obs.push(`Tienes ${pending.length} ${pending.length===1?'comida prevista':'comidas previstas'} sin confirmar. Recuerda que lo previsto no suma al consumo hasta que lo confirmas.`);
  if(Object.values(tot.miss).some(Boolean)&&L.length)obs.push('Algún alimento registrado no tiene todos los datos nutricionales. Los totales marcados con * son parciales.');
  if(isToday)for(const n of S.todayNotes)obs.push('Solo para hoy: '+n);
  if(!S.plan.exists)obs.push('Todavía no tienes un plan. Puedes registrar lo que comes igualmente o crear uno desde Mi plan.');
  if(S.plan.exists&&S.plan.state==='borrador')obs.push('Tu plan está en borrador. Confírmalo en Mi plan para que sus comidas aparezcan como previstas.');
  const showPlan=S.plan.exists&&S.plan.state==='activo';
  const lg=isToday?logros()[0]:null;
  return `<div class="pad">
    <div class="hello"><img src="img/jelcy-busto.webp" alt="Jelcy con nutrIA en el hombro"><div class="txt"><p class="tl" style="font-weight:700">¡Hola, soy Jelcy!</p><p class="bm mt8">Junto a mi pequeña compañera, te ayudo a planificar, adaptar y disfrutar de tu alimentación.</p></div></div>
    <div class="row mt12" style="margin-left:-12px"><button class="icon-btn sl" data-a="hoyDay" data-v="-1" aria-label="Día anterior">${ic('chevron_left')}</button><button class="btn text sl" data-a="hoyPick" style="padding:0 8px">${cap(longDate(pd(d)))}${isToday?' · hoy':''}</button><button class="icon-btn sl" data-a="hoyDay" data-v="1" aria-label="Día siguiente">${ic('chevron_right')}</button></div>
    <h2 class="hs">${isToday?'Tu plan de hoy':'Resumen del día'}</h2>
    ${exampleNote()}
    <div class="card elev mt12">
      <div class="row" style="gap:16px;align-items:center">
        ${showE()?`<div style="position:relative;width:120px;height:120px;flex:none">${ring(tot.vals.kcal,refs.kcal,'Energía consumida').replace('class="ring"','class="ring" style="width:120px;height:120px"')}<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><div class="tl num" style="font-weight:700">${fmt(eVal(tot.vals.kcal),0)}</div><div class="ls v">de ${fmt(eVal(refs.kcal),0)} ${eUnit()}</div></div></div></div>`:''}
        <button class="sl" data-a="hoyNut" style="flex:1;text-align:left;border-radius:12px;display:flex;align-items:center;gap:4px" aria-label="Ver todos los nutrientes"><span style="flex:1">${MACROS.map(([k,l,c])=>`<span class="mrow"><i class="dotl" style="background:${c}"></i><span class="bm flex1">${l}</span><span class="ts num">${fmt(tot.vals[k],0)} g${tot.miss[k]?' *':''}</span><span class="bs v num">/ ${fmt(refs[k],0)}</span></span>`).join('')}</span>${ic('chevron_right','v')}</button>
      </div>
      <p class="bs v mt12">Consumo confirmado frente a tu referencia orientativa</p>
    </div>
    <div class="quick mt16">${[['add','Registrar','reg',`data-d="${d}"`],['calculate','Calcular','goCalc',''],['swap_horiz','Sustituir','goAdapt',''],['forum','Consultar','ctxChat','']].map(([i,l,a,x])=>`<button class="sl" data-a="${a}" ${x}>${ic(i)}<span>${l}</span></button>`).join('')}</div>
    ${next&&showPlan?`<div class="card sc mt16"><p class="lm">Próxima comida · ${S.prefs.horarios[next.k]||next.t}</p><p class="tm" style="margin-top:2px">${esc(pday[next.k].name)}</p><p class="bm v mt8">${pday[next.k].items.map(it=>esc(foodLabel(food(it.id)))).join(', ')}</p><div class="btn-row mt12"><button class="btn text sl" data-a="reg" data-d="${d}" data-m="${next.k}" style="color:var(--on-secondary-container)">Comí otra cosa</button><button class="btn filled sl" data-a="confirmMeal" data-m="${next.k}">Confirmar</button></div></div>`:''}
  </div>
  <h2 class="tm section-title" id="hoy-diario">Diario</h2>
  <div style="padding:0 16px" class="stack">${MEALS.map(m=>mealCard(d,m,showPlan?pday:null,future)).join('')}</div>
  <div class="pad">
    <div class="card out">
      <div class="row"><h3 class="tm">Hidratación</h3><span class="sp"></span><span class="chip status planned static">Opcional</span></div>
      <div class="row mt12"><div class="water" aria-label="${S.water[d]||0} vasos">${Array.from({length:Math.max(S.water[d]||0,1)},(_,i)=>ic('water_full',i<(S.water[d]||0)?'f':'')).join('')}</div><span class="sp"></span><button class="icon-btn sl" data-a="water" data-v="-1" aria-label="Quitar vaso" ${(S.water[d]||0)?'':'disabled'}>${ic('remove')}</button><button class="icon-btn tonal sl" data-a="water" data-v="1" aria-label="Añadir vaso">${ic('add')}</button></div>
      <p class="bs v mt8">${S.water[d]||0} ${(S.water[d]||0)===1?'vaso':'vasos'} de 250 ml</p>
    </div>
    ${lg?`<div class="card tc mt16 row" style="gap:12px"><img src="img/n-celebra.webp" alt="" style="height:56px;width:auto;flex:none"><div><p class="ts">¡Bien hecho!</p><p class="bm">${esc(lg)}</p></div></div>`:''}
    ${isToday?`<div class="tip mt16">${charAv('j','lg')}<div><p class="ts row" style="gap:4px">${ic('lightbulb','s18 pri')}Tip de hoy · Jelcy</p><p class="bm mt8">${esc(TIPS[Math.floor(TODAY/864e5)%TIPS.length])}</p></div></div>`:''}
  </div>
  ${minutoJelcy()}
  ${obs.length?`<div class="pad" style="padding-top:0">
    <div class="card fill mt12"><h3 class="tm row" style="gap:12px">${charAv('j','sm')}Observaciones de Jelcy</h3>${obs.map(o=>`<p class="bm v mt8">${esc(o)}</p>`).join('')}</div></div>`:''}
`;
}};
function mealCard(d,m,pday,future){
  const L=logsOf(d).filter(e=>e.meal===m.k),planned=pday?pday[m.k]:null;
  const logged=L.length>0,t=sumItems(L);
  const status=logged?['Consumida','done','check_circle']:planned&&planned.items.length?['Prevista','planned','schedule']:null;
  return `<div class="card ${logged?'fill':'out'}">
    <div class="row"><span class="v">${ic(m.ic)}</span><div style="flex:1"><p class="tm">${m.l}</p><p class="bs v">${S.prefs.horarios[m.k]||m.t}${logged&&showE()?` · ${E(t.vals.kcal)}${t.miss.kcal?' *':''}`:''}</p></div>${status?`<span class="chip status ${status[1]} static">${ic(status[2])}${status[0]}</span>`:''}</div>
    ${logged?`<div class="mt8">${L.map(e=>{const f=food(e.id);return `<button class="li sl" style="min-height:48px;padding:4px 0" data-a="editEntry" data-d="${d}" data-u="${e.u}"><div class="body"><span class="bm">${esc(foodLabel(f))}</span></div><span class="bm v num">${qtyTxt(e.q,f)}</span>${ic('edit','s18 v')}</button>`}).join('')}</div>`:''}
    ${!logged&&planned&&planned.items.length?`<div class="mt8" style="border-left:2px dashed var(--outline-variant);padding-left:12px"><p class="bm">${esc(planned.name)}</p>${planned.items.map(it=>`<div class="row bm v" style="justify-content:space-between"><span>${esc(foodLabel(food(it.id)))}</span><span class="num">${qtyTxt(it.q,food(it.id))}</span></div>`).join('')}</div>`:''}
    ${!logged&&!(planned&&planned.items.length)?'<p class="bm v mt8">Nada registrado.</p>':''}
    <div class="btn-row mt8">${logged?`<button class="btn text sl" data-a="reg" data-d="${d}" data-m="${m.k}">Añadir</button>`:`${planned&&planned.items.length?`<button class="btn text sl" data-a="goAdapt" data-m="${m.k}">Sustituir</button>`:''}<button class="btn text sl" data-a="reg" data-d="${d}" data-m="${m.k}">${planned&&planned.items.length?'Otra cosa':'Registrar'}</button>${planned&&planned.items.length?`<button class="btn tonal sl" data-a="confirmMeal" data-m="${m.k}" ${future?'disabled':''}>Confirmar</button>`:''}`}</div>
  </div>`;
}
A.hoyDay=el=>{S.hoyDate=ds(addDays(pd(S.hoyDate),+el.dataset.v));render()};
A.hoyPick=()=>dialog({title:'Cambiar fecha',body:tf('pick-date','Fecha',S.hoyDate,{type:'date'}),actions:[{label:'Cancelar'},{label:'Hoy',fn:()=>{S.hoyDate=TODAY_S;render()}},{label:'Aceptar',fn:()=>{const v=val('pick-date');if(v){S.hoyDate=v;render()}}}]});
A.water=el=>{const d=S.hoyDate;S.water[d]=Math.max(0,(S.water[d]||0)+ +el.dataset.v);render()};
A.confirmMeal=el=>{
  const d=S.hoyDate,m=el.dataset.m,p=planDay(d)[m];
  if(pd(d)>TODAY){snack('No puedes confirmar una comida de un día futuro.');return}
  const added=p.items.map(it=>({u:uid(),meal:m,id:it.id,q:it.q}));
  logsOf(d).push(...added);render();
  snack(`${MEALS.find(x=>x.k===m).l} confirmada`,'Deshacer',()=>{S.logs[d]=logsOf(d).filter(e=>!added.includes(e));render()});
};
A.hoyNut=()=>{
  const d=S.hoyDate,tot=sumItems(logsOf(d)),refs=S.profile.refs;
  sheet({label:'Detalle de nutrientes',render:()=>`<div class="pad"><h2 class="hs">Nutrientes del día</h2><p class="bm v mt8">${cap(longDate(pd(d)))} · solo consumo confirmado</p>
  <table class="ntable mt16"><thead><tr><th>Nutriente</th><th class="r">Consumido</th><th class="r">Referencia</th></tr></thead><tbody>${NK.filter(n=>n.k!=='kcal'||showE()).map(n=>`<tr class="${n.sub?'sub':''}"><td>${n.l}</td><td class="r">${tot.vals[n.k]===0&&tot.miss[n.k]?'<span class="na">Sin dato</span>':nv(n.k,tot.vals[n.k],n.k==='sal'?2:1)+(tot.miss[n.k]?' *':'')}</td><td class="r v">${refs[n.k]!=null?nv(n.k,refs[n.k],0):'—'}</td></tr>`).join('')}</tbody></table>
  <p class="bs v mt12">* Total parcial: algún alimento no tiene ese dato. Los datos ausentes no se cuentan como cero. Los micronutrientes solo aparecen cuando el alimento los tiene.</p>${exampleNote('Referencias de ejemplo ficticias')}<div class="btn-row mt16"><button class="btn text sl" data-a="closeSheet">Cerrar</button></div></div>`});
};
A.closeSheet=()=>closeSheet();
A.goCalc=()=>go('alimentos','explorar');
A.goDiario=()=>{S.hoyDate=TODAY_S;go('inicio','hoy');requestAnimationFrame(()=>{const h=document.getElementById('hoy-diario'),c=document.getElementById('content');if(h&&c)c.scrollTo({top:c.scrollTop+h.getBoundingClientRect().top-c.getBoundingClientRect().top-8,behavior:'smooth'})})};
A.goAdapt=el=>{if(el?.dataset?.m)S.adapt={meal:el.dataset.m,day:wIdx(pd(S.hoyDate))};go('plan','adaptar')};

/* ----- Registrar y editar consumo (hoja inferior compartida) ----- */
let REG=null;
A.reg=el=>openRegister({date:el.dataset.d||S.hoyDate,meal:el.dataset.m||null,foodId:el.dataset.f||null});
function openRegister(o){
  REG={date:o.date,meal:o.meal||suggestMeal(),foodId:o.foodId,q:null,qs:'',unitSel:'base'};
  if(REG.foodId){const f=food(REG.foodId);REG.q=f.portions[0]?.q||100}
  sheet({label:'Registrar consumo',render:renderRegister});
}
function suggestMeal(){const h=new Date().getHours();return h<11?'desayuno':h<16?'comida':h<19?'merienda':'cena'}
function renderRegister(){
  const r=REG,f=r.foodId?food(r.foodId):null;
  if(!f){
    const q=r.qs.toLowerCase();
    const libIds=S.library.map(l=>l.id);
    const list=S.foods.filter(x=>!q||(x.name+' '+(x.brand||'')).toLowerCase().includes(q)).sort((a,b)=>(libIds.includes(b.id)-libIds.includes(a.id)));
    return `<div class="pad"><h2 class="hs">Registrar consumo</h2><p class="bm v mt8">${cap(longDate(pd(r.date)))}</p>
    <div class="search mt16">${ic('search')}<input id="reg-q" placeholder="Buscar alimento o marca" value="${esc(r.qs)}" data-in="regQ" aria-label="Buscar alimento"></div></div>
    <div class="list" style="padding-top:0">${list.slice(0,14).map(x=>`<button class="li two sl" data-a="regPick" data-f="${x.id}"><span class="avatar ${x.type==='comercial'?'t':x.type==='personalizado'?'s':''}">${ic(x.type==='comercial'?'storefront':x.type==='personalizado'?'edit_note':'eco','s18')}</span><div class="body"><span class="head">${esc(foodLabel(x))}</span><span class="sup">${esc(foodSub(x))}</span></div>${libIds.includes(x.id)?ic('bookmark','s18 f'):''}</button>`).join('')||'<p class="empty bm">No hay resultados. Puedes darlo de alta en Alimentos.</p>'}</div>`;
  }
  return `<div class="pad"><div class="row" style="margin-left:-12px"><button class="icon-btn sl" data-a="regBack" aria-label="Volver">${ic('arrow_back')}</button><h2 class="tl">${esc(foodLabel(f))}</h2></div><p class="bm v">${esc(foodSub(f))}</p>
    <div class="mt16">${sel('reg-meal','Comida',MEALS.map(m=>[m.k,m.l]),r.meal,{attrs:'data-ch="regMeal"'})}</div>
    ${f.portions.length?`<div class="chips mt16">${f.portions.map(p=>chip(p.l,{a:'regPortion',pressed:r.q===p.q,data:`data-q="${p.q}"`})).join('')}</div>`:''}
    <div class="mt16">${tf('reg-qty','Cantidad',r.q,{type:'number',inputmode:'decimal',suffix:f.base,attrs:'data-in="regQty"'})}</div>
    <div class="card fill mt16" id="reg-prev">${regPreview()}</div>
    <div class="btn-row mt16"><button class="btn text sl" data-a="closeSheet">Cancelar</button><button class="btn filled sl" data-a="regSave">Registrar</button></div></div>`;
}
function regPreview(){
  const f=food(REG.foodId),q=REG.q;
  if(!(q>0))return '<p class="bm v">Introduce una cantidad mayor que cero.</p>';
  const keys=['kcal','prot','hc','gra'].filter(k=>k!=='kcal'||showE());
  return `<p class="ll">Aporte de ${qtyTxt(q,f)}</p><div class="grid2 mt8">${keys.map(k=>{const v=nutOf(f,q,k);return `<div><p class="bs v">${NK.find(n=>n.k===k).l}</p><p class="tm num">${v==null?'Sin dato':nv(k,v)}</p></div>`}).join('')}</div>`;
}
INP.regQ=el=>{REG.qs=el.value;const pos=el.selectionStart;refreshOv();const n=document.getElementById('reg-q');n.focus();n.setSelectionRange(pos,pos)};
INP.regQty=el=>{REG.q=Number(el.value.replace(',','.'));document.getElementById('reg-prev').innerHTML=regPreview()};
INP.regMeal=el=>{REG.meal=el.value};
A.regPick=el=>{REG.foodId=el.dataset.f;const f=food(REG.foodId);REG.q=f.portions[0]?.q||100;refreshOv()};
A.regBack=()=>{REG.foodId=null;refreshOv()};
A.regPortion=el=>{REG.q=+el.dataset.q;refreshOv()};
A.regSave=()=>{
  if(!(REG.q>0)){snack('La cantidad debe ser mayor que cero.');return}
  const e={u:uid(),meal:REG.meal,id:REG.foodId,q:REG.q};
  logsOf(REG.date).push(e);
  const d=REG.date;closeSheet();render();refreshOv();
  snack('Consumo registrado','Deshacer',()=>{S.logs[d]=logsOf(d).filter(x=>x!==e);render()});
};
A.editEntry=el=>{
  const d=el.dataset.d,e=logsOf(d).find(x=>x.u===el.dataset.u);if(!e)return;
  const f=food(e.id);
  sheet({label:'Editar registro',render:()=>`<div class="pad"><h2 class="hs">${esc(foodLabel(f))}</h2><p class="bm v mt8">${esc(foodSub(f))} · ${cap(longDate(pd(d)))}</p>
    <div class="mt16">${sel('ed-meal','Comida',MEALS.map(m=>[m.k,m.l]),e.meal)}</div>
    <div class="mt16">${tf('ed-qty','Cantidad',e.q,{type:'number',inputmode:'decimal',suffix:f.base})}</div>
    <div class="btn-row mt24"><button class="btn text danger sl" data-a="delEntry" data-d="${d}" data-u="${e.u}">Eliminar</button><span class="sp"></span><button class="btn text sl" data-a="closeSheet">Cancelar</button><button class="btn filled sl" data-a="saveEntry" data-d="${d}" data-u="${e.u}">Guardar</button></div></div>`});
};
A.saveEntry=el=>{const e=logsOf(el.dataset.d).find(x=>x.u===el.dataset.u);const q=numv('ed-qty');if(!(q>0)){snack('La cantidad debe ser mayor que cero.');return}e.q=q;e.meal=val('ed-meal');closeSheet();render();snack('Registro actualizado')};
A.delEntry=el=>{const d=el.dataset.d,u=el.dataset.u;confirmDlg('¿Eliminar este registro?','Se quitará del diario y se actualizarán los totales.','Eliminar',()=>{const L=logsOf(d),i=L.findIndex(x=>x.u===u),[rm]=L.splice(i,1);closeSheet();render();snack('Registro eliminado','Deshacer',()=>{logsOf(d).splice(i,0,rm);render()})},true)};

/* ----- Historial ----- */
SCREENS['inicio:historial']={render(){
  const [y,m]=S.histMonth,first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),off=wIdx(first);
  const sel=S.histSel,st=dayStatus(sel),L=S.logs[sel]||[],tot=sumItems(L);
  let cells=WDS.map(w=>`<span class="wd" aria-hidden="true">${w}</span>`).join('')+Array.from({length:off},()=>'<span></span>').join('');
  for(let i=1;i<=days;i++){const dd=ds(new Date(y,m,i)),s=pd(dd)>TODAY?null:dayStatus(dd);cells+=`<button class="d sl ${dd===TODAY_S?'today':''} ${dd===sel?'sel':''} ${pd(dd)>TODAY?'future':''}" data-a="histDay" data-v="${dd}" aria-label="${i} de ${MONTHS[m]}${s?', '+STATUS_TXT[s][0]:''}">${i}${s&&s!=='none'?`<i class="mk ${s}"></i>`:''}</button>`}
  const S_=STATUS_TXT[st];
  return `<div class="pad">
    <div class="card out">
      <div class="row"><button class="icon-btn sl" data-a="histMonth" data-v="-1" aria-label="Mes anterior">${ic('chevron_left')}</button><span class="ts sp" style="text-align:center">${cap(MONTHS[m])} de ${y}</span><button class="icon-btn sl" data-a="histMonth" data-v="1" aria-label="Mes siguiente" ${y===TODAY.getFullYear()&&m===TODAY.getMonth()?'disabled':''}>${ic('chevron_right')}</button></div>
      <div class="cal mt8">${cells}</div>
      <div class="legend bs v mt12"><span><i style="background:var(--primary);border-radius:50%;width:8px;height:8px"></i>Completo</span><span><i style="border:1px solid var(--tertiary);border-radius:50%;width:8px;height:8px"></i>Incompleto</span><span><i style="border:1px solid var(--outline-variant);border-radius:50%;width:8px;height:8px"></i>Sin consumo</span></div>
    </div>
    ${exampleNote()}
  </div>
  <div style="padding:0 16px 16px">
    <div class="row"><h2 class="tm">${cap(longDate(pd(sel)))}</h2><span class="sp"></span><span class="chip status ${S_[1]} static">${ic(S_[2])}${S_[0]}</span></div>
    ${L.length?`<div class="card fill mt12"><div class="grid2">${['kcal','prot','hc','gra'].filter(k=>k!=='kcal'||showE()).map(k=>`<div><p class="bs v">${NK.find(n=>n.k===k).l}</p><p class="tm num">${nv(k,tot.vals[k],0)}${tot.miss[k]?' *':''}</p></div>`).join('')}</div></div>
    ${MEALS.map(mm=>{const E_=L.filter(e=>e.meal===mm.k);return `<div class="mt16"><p class="ts v">${mm.l}</p>${E_.length?E_.map(e=>{const f=food(e.id);return `<button class="li sl" style="padding:4px 0;min-height:48px" data-a="editEntry" data-d="${sel}" data-u="${e.u}"><div class="body"><span class="bm">${esc(foodLabel(f))}</span><span class="bs v">Fuente: ${esc(f.src)}</span></div><span class="bm v num">${qtyTxt(e.q,f)}</span>${ic('edit','s18 v')}</button>`}).join(''):'<p class="bm v" style="padding:8px 0">Sin registro.</p>'}</div>`}).join('')}`
    :mascot('n-vacio','Sin registros','No hay consumo registrado este día.')}
    <button class="btn outlined ic sl mt16" data-a="reg" data-d="${sel}">${ic('add','s18')}Añadir registro</button>
  </div>`;
}};
A.histDay=el=>{S.histSel=el.dataset.v;render()};
A.histMonth=el=>{let [y,m]=S.histMonth;m+=+el.dataset.v;if(m<0){m=11;y--}if(m>11){m=0;y++}S.histMonth=[y,m];render()};

/* ----- Evolución ----- */
function rangeDays(){const n=S.evoRange==='semana'?7:30;return Array.from({length:n},(_,i)=>ds(addDays(TODAY,-(n-1)+i)))}
SCREENS['inicio:evolucion']={render(){
  const days=rangeDays(),withData=days.filter(d=>(S.logs[d]||[]).length);
  const avg=k=>withData.length?withData.reduce((s,d)=>s+sumItems(S.logs[d]).vals[k],0)/withData.length:0;
  const refs=S.profile.refs,key=showE()?'kcal':'prot',keyRef=refs[key];
  let bars;
  if(S.evoRange==='semana')bars=days.map(d=>({l:WDS[wIdx(pd(d))],v:(S.logs[d]||[]).length?sumItems(S.logs[d]).vals[key]:null}));
  else{bars=[];for(let i=0;i<days.length;i+=7){const chunk=days.slice(i,i+7).filter(d=>(S.logs[d]||[]).length);bars.push({l:shortDate(days[i]),v:chunk.length?chunk.reduce((s,d)=>s+sumItems(S.logs[d]).vals[key],0)/chunk.length:null})}}
  const max=Math.max(keyRef*1.2,...bars.map(b=>b.v||0));
  const freq={};withData.forEach(d=>S.logs[d].forEach(e=>{freq[e.id]=(freq[e.id]||0)+1}));
  const top=Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const feelK=[['energia','Energía'],['hambre','Hambre'],['saciedad','Saciedad'],['satisfaccion','Satisfacción'],['facilidad','Facilidad de seguir el plan']];
  const fd=days.filter(d=>S.feelings[d]);
  const w=S.weights.slice(-6);
  return `<div class="pad">
    ${seg('evo',[['semana','Semana'],['mes','Mes']],S.evoRange,'evoRange')}
    ${exampleNote()}
    <div class="card elev mt12">
      <h3 class="tm">Promedio diario</h3><p class="bs v">${withData.length} de ${days.length} días con registros · solo se promedian los días registrados</p>
      <div class="grid2 mt12">${['kcal','prot','hc','gra','fib'].filter(k=>k!=='kcal'||showE()).map(k=>`<div><p class="bs v">${NK.find(n=>n.k===k).l}</p><p class="tl num">${nv(k,avg(k),0)}</p></div>`).join('')}</div>
    </div>
    <div class="card elev mt12">
      <h3 class="tm">${key==='kcal'?'Energía':'Proteínas'} ${S.evoRange==='semana'?'por día':'por semana (promedio)'}</h3>
      <div class="chart-wrap mt8"><div class="chart-ref" style="bottom:${keyRef/max*120+22}px"><span>Referencia ${nv(key,keyRef,0)}</span></div>
      <div class="bars" role="img" aria-label="Gráfico de barras">${bars.map(b=>`<div class="b"><i class="${b.v==null?'empty':''}" style="height:${b.v==null?2:b.v/max*120}px" title="${b.v==null?'Sin registro':nv(key,b.v,0)}"></i><span>${b.l}</span></div>`).join('')}</div></div>
      <p class="bs v mt8">Las barras grises son días sin registro. No hay días buenos ni malos: solo tendencias.</p>
    </div>
    <div class="card out mt12"><h3 class="tm mb12">Tendencia de nutrientes</h3>${macroBars({vals:{prot:avg('prot'),hc:avg('hc'),gra:avg('gra')},miss:{}},refs)}<div class="mt12"></div><div class="macro"><span class="ll">Fibra</span><span class="bm v num">${fmt(avg('fib'),0)} / ${refs.fib} g</span><div class="lin t"><i style="width:${Math.min(100,avg('fib')/refs.fib*100)}%"></i></div></div></div>
    ${(()=>{const L=logros();return `<div class="card out mt12"><div class="row" style="gap:12px"><img src="img/n-logro.webp" alt="" style="height:56px;width:auto;flex:none"><div><h3 class="tm">Logros</h3><p class="bs v">nutrIA celebra tus hábitos, nunca cifras</p></div></div>${L.length?L.map(t=>`<p class="bm row mt12" style="align-items:flex-start;gap:8px">${ic('check_circle','s18 f pri')}<span>${esc(t)}</span></p>`).join(''):'<p class="bm v mt12">Sigue registrando y aquí aparecerán tus hábitos.</p>'}</div>`})()}
    <div class="card out mt12"><h3 class="tm">Variedad alimentaria</h3><p class="bm v mt8">${Object.keys(freq).length} alimentos distintos en este periodo.</p>${top.map(([id,n])=>`<div class="kv bm"><span>${esc(foodLabel(food(id)))}</span><span class="v num">${n} ${n===1?'vez':'veces'}</span></div>`).join('')}</div>
    <div class="card out mt12"><div class="row"><h3 class="tm">Actividad</h3><span class="sp"></span><button class="btn text sl" data-a="editActivity">Registrar cambio</button></div><p class="bm v mt8">${esc([S.profile.trabajo&&'Trabajo '+S.profile.trabajo.toLowerCase(),S.profile.movimiento,S.profile.ejercicio,S.profile.frecuencia,S.profile.intensidad&&'intensidad '+S.profile.intensidad.toLowerCase()].filter(Boolean).join(' · ')||'Sin datos de actividad')}</p></div>
    ${S.settings.showWeight?`<div class="card out mt12"><div class="row"><h3 class="tm">Evolución física</h3><span class="sp"></span><span class="chip status planned static">Opcional</span></div>${weightChart(w)}<div class="btn-row mt8"><button class="btn text sl" data-a="addWeight">Registrar peso</button></div><p class="bs v">Las fluctuaciones puntuales no cambian tu plan.</p></div>`:''}
    <div class="card out mt12"><div class="row"><h3 class="tm">Cómo te sientes</h3><span class="sp"></span><button class="btn text sl" data-a="addFeel">Registrar</button></div><p class="bs v">Media de ${fd.length} registros, de 1 (poco) a 5 (mucho)</p>${feelK.map(([k,l])=>{const a=fd.length?fd.reduce((s,d)=>s+S.feelings[d][k],0)/fd.length:0;return `<div class="macro mt12"><span class="ll">${l}</span><span class="bm v num">${fd.length?fmt(a,1):'—'}</span><div class="lin t"><i style="width:${a/5*100}%"></i></div></div>`}).join('')}</div>
    <div class="card tc mt12"><h3 class="tm row">${ic('rate_review')}Revisión del plan</h3><p class="bm mt8">Si tu rutina, tus objetivos o tus sensaciones han cambiado de forma relevante, puedes pedir una revisión. Nunca se reajusta nada automáticamente.</p><div class="btn-row mt12"><button class="btn filled sl" data-a="askReview">Solicitar revisión</button></div></div>
    <div class="card out mt12 mb16"><div class="row"><h3 class="tm">Informe del periodo</h3><span class="sp"></span><span class="chip status info static">Fase 2</span></div><p class="bm v mt8">Resumen de nutrientes, registros, variedad y sensaciones listo para copiar.</p><div class="btn-row mt12"><button class="btn outlined sl" data-a="report">Ver informe</button></div></div>
  </div>`;
}};
function weightChart(w){
  if(w.length<2)return '<p class="bm v mt8">Registra al menos dos pesos para ver la tendencia.</p>';
  const W=340,H=120,P=24,min=Math.min(...w.map(x=>x.kg))-.5,max=Math.max(...w.map(x=>x.kg))+.5;
  const X=i=>P+i*(W-2*P)/(w.length-1),Y=kg=>H-P-(kg-min)/(max-min)*(H-2*P);
  const pts=w.map((x,i)=>`${X(i)},${Y(x.kg)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;margin-top:8px" role="img" aria-label="Evolución del peso"><polyline points="${pts}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round"/>${w.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.kg)}" r="4" fill="var(--primary)"/><text x="${X(i)}" y="${Y(x.kg)-10}" text-anchor="middle" font-size="11" fill="var(--on-surface-variant)" font-family="Nunito">${fmt(x.kg,1)}</text><text x="${X(i)}" y="${H-4}" text-anchor="middle" font-size="11" fill="var(--on-surface-variant)" font-family="Nunito">${shortDate(x.date)}</text>`).join('')}</svg><p class="bs v">Kilogramos</p>`;
}
A.evoRange=el=>{S.evoRange=el.dataset.v;render()};
A.addWeight=()=>dialog({title:'Registrar peso',body:`${tf('w-kg','Peso','',{type:'number',inputmode:'decimal',suffix:'kg',step:'0.1'})}<div class="mt12"></div>${tf('w-date','Fecha',TODAY_S,{type:'date'})}`,actions:[{label:'Cancelar'},{label:'Guardar',fn:()=>{const kg=numv('w-kg'),d=val('w-date');if(!(kg>0)||!d){snack('Introduce un peso y una fecha válidos.');return false}S.weights=S.weights.filter(x=>x.date!==d);S.weights.push({date:d,kg});S.weights.sort((a,b)=>a.date<b.date?-1:1);render();snack('Peso registrado')}}]});
let FEEL=null;
A.addFeel=()=>{FEEL=Object.assign({energia:0,hambre:0,saciedad:0,satisfaccion:0,facilidad:0},S.feelings[TODAY_S]||{});sheet({label:'Cómo te sientes',render:()=>`<div class="pad"><h2 class="hs">¿Cómo te sientes hoy?</h2><p class="bm v mt8">De 1 (poco) a 5 (mucho).</p>${[['energia','Energía'],['hambre','Hambre'],['saciedad','Saciedad'],['satisfaccion','Satisfacción'],['facilidad','Facilidad de seguir el plan']].map(([k,l])=>`<p class="ll mt16 mb8">${l}</p><div class="likert" role="group" aria-label="${l}">${[1,2,3,4,5].map(n=>`<button class="sl" aria-pressed="${FEEL[k]===n}" data-a="feelSet" data-k="${k}" data-v="${n}">${n}</button>`).join('')}</div>`).join('')}<div class="btn-row mt24"><button class="btn text sl" data-a="closeSheet">Cancelar</button><button class="btn filled sl" data-a="feelSave">Guardar</button></div></div>`})};
A.feelSet=el=>{FEEL[el.dataset.k]=+el.dataset.v;refreshOv()};
A.feelSave=()=>{if(Object.values(FEEL).some(v=>!v)){snack('Valora las cinco sensaciones.');return}S.feelings[TODAY_S]={...FEEL};closeSheet();render();snack('Sensaciones registradas')};
A.editActivity=()=>{const p=S.profile;dialog({title:'Cambio de actividad',body:`${sel('ac-trab','Trabajo',['Sedentario','Activo'],p.trabajo)}<div class="mt12"></div>${sel('ac-ej','Ejercicio',['Ninguno','Fuerza','Cardio','Mixto','Deporte de equipo'],p.ejercicio)}<div class="mt12"></div>${sel('ac-frec','Frecuencia',['1 día por semana','2 días por semana','3 días por semana','4 días por semana','5 o más días por semana'],p.frecuencia)}<div class="mt12"></div>${sel('ac-int','Intensidad',['Baja','Moderada','Alta'],p.intensidad)}`,actions:[{label:'Cancelar'},{label:'Guardar',fn:()=>{const nv_={trabajo:val('ac-trab'),ejercicio:val('ac-ej'),frecuencia:val('ac-frec'),intensidad:val('ac-int')};const changed=Object.keys(nv_).some(k=>nv_[k]!==p[k]);Object.assign(p,nv_);render();if(changed)proposeReview('Cambio de actividad');}}]})};
function proposeReview(reason){
  if(!S.plan.exists){snack('Datos guardados');return}
  S.pendingReview={reason,date:TODAY_S};render();
  snack('Se ha creado una propuesta de revisión del plan','Ver',()=>go('plan','planificacion'));
}
A.askReview=()=>{
  if(!S.plan.exists){dialog({title:'Sin plan activo',body:'<p>Para solicitar una revisión primero necesitas crear o incorporar un plan.</p>',actions:[{label:'Cerrar'},{label:'Ir a Mi plan',fn:()=>go('plan','planificacion')}]});return}
  dialog({title:'Solicitar revisión',body:`<p class="mb8">¿Qué ha cambiado?</p>${sel('rv-reason','Motivo',['Cambio de rutina','Cambio de objetivos','Cambio de actividad','Cambio de peso relevante','Me cuesta seguir el plan'],'Cambio de rutina')}`,actions:[{label:'Cancelar'},{label:'Solicitar',fn:()=>proposeReview(val('rv-reason'))}]});
};
A.report=()=>openFs({render:()=>{
  const days=rangeDays(),wd=days.filter(d=>(S.logs[d]||[]).length);
  const avg=k=>wd.length?wd.reduce((s,d)=>s+sumItems(S.logs[d]).vals[k],0)/wd.length:0;
  const fd=days.filter(d=>S.feelings[d]);
  const lines=[`Informe ${S.evoRange==='semana'?'semanal':'mensual'} (${shortDate(days[0])} – ${shortDate(days[days.length-1])})`,`Días con registros: ${wd.length} de ${days.length}`,...NK.filter(n=>!n.micro&&(n.k!=='kcal'||showE())).map(n=>`${n.l}: ${nv(n.k,avg(n.k),n.k==='sal'?2:0)} de media`),`Sensaciones registradas: ${fd.length}`,'Datos de ejemplo ficticios.'];
  REPORT_TXT=lines.join('\n');
  return `${fsHeader('Informe del periodo',{action:{label:'Copiar',a:'copyReport'}})}<div class="scroll-area pad">${exampleNote()}<div class="card elev mt12"><p class="ts v">${esc(lines[0])}</p><p class="tl mt8">${wd.length} de ${days.length} días registrados</p></div><div class="card out mt12"><h3 class="tm mb8">Promedios diarios</h3><table class="ntable"><tbody>${NK.filter(n=>!n.micro&&(n.k!=='kcal'||showE())).map(n=>`<tr class="${n.sub?'sub':''}"><td>${n.l}</td><td class="r">${nv(n.k,avg(n.k),n.k==='sal'?2:0)}</td></tr>`).join('')}</tbody></table></div><p class="bs v mt12">Este informe describe tendencias. No indica un beneficio nutricional ni sustituye la valoración de un profesional.</p></div>`}});
let REPORT_TXT='';
A.copyReport=()=>{navigator.clipboard?.writeText(REPORT_TXT).then(()=>snack('Informe copiado'),()=>snack('No se pudo copiar'))};

/* ----- «Aprende con Jelcy»: carrusel de vídeos con datos curiosos ----- */
function minutoJelcy(){
  return `<section aria-labelledby="mj-h"><div class="section-title"><h2 class="tm" id="mj-h">Aprende con Jelcy</h2><p class="bs v">Datos curiosos sobre nutrición, explicados por Jelcy</p></div>
  <div class="mj-carousel" role="list">${MINUTO_JELCY.map(v=>`<button class="mj-item sl" role="listitem" data-a="mjOpen" data-v="${v.id}" aria-label="${esc(v.t)}. ${v.src?'Ver vídeo':'Vídeo próximamente'}">
    <span class="mj-thumb"><img src="${v.thumb||'img/jelcy-sola.webp'}" alt="" class="${v.thumb?'fr':''}"><span class="mj-play">${ic(v.src?'play_arrow':'schedule')}</span><span class="mj-dur lm">${esc(v.dur)}</span></span>
    <span class="ts mj-t">${esc(v.t)}</span>${v.src?'':'<span class="bs v">Vídeo de ejemplo · próximamente</span>'}</button>`).join('')}</div></section>`;
}
A.mjOpen=el=>{const v=MINUTO_JELCY.find(x=>x.id===el.dataset.v);if(!v)return;openFs({render:()=>`${fsHeader('Aprende con Jelcy')}<div class="scroll-area pad">
  <div class="mj-player${v.src?' v':''}">${v.src?`<video src="${esc(v.src)}" controls autoplay playsinline aria-label="${esc(v.t)}"></video>`:`<img src="img/jelcy-sola.webp" alt="Jelcy"><p class="ts mj-soon">${ic('schedule','s18')}Vídeo próximamente</p>`}</div>
  <h2 class="tl mt16">${esc(v.t)}</h2><p class="bs v mt8">${esc(v.dur)} · Lo que contará Jelcy</p>
  <ul class="mj-points mt12">${v.puntos.map(p=>`<li class="bm">${esc(p)}</li>`).join('')}</ul>
  <p class="bs v mt16">Fuente: <a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.fuente)}</a></p>
  ${exampleNote('Vídeo de ejemplo. Contenido orientativo para adultos, pendiente de validación profesional; no sustituye la consulta con un profesional.')}</div>`})};
