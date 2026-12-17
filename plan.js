/* ===== Mi plan: Planificación / Adaptar plan / Recetas y compras ===== */
function bumpVersion(note){S.plan.version++;S.plan.versions.push({v:S.plan.version,date:TODAY_S,note})}
const isProf=()=>S.plan.exists&&S.plan.origin==='Plan profesional';
const profAuthHtml=id=>isProf()?`<label class="row mt12" style="cursor:pointer;align-items:flex-start"><input type="checkbox" class="cb" id="${id}" style="margin:2px 8px 0 0"><span class="bm">Cuento con la autorización de mi profesional para este cambio</span></label>`:'';
function startOb(route){S.ob=newOb();S.ob.route=route;S.ob.step=1;S.view='onboarding';render()}

SCREENS['plan:planificacion']={render(){
  const P=S.plan;
  if(!P.exists)return `<div class="mascot" style="padding-top:40px"><img src="img/n-guia.webp" alt=""><p class="tl t">Todavía no tienes un plan</p><p class="bm mt8">Crea uno a partir de tus datos o incorpora el de tu profesional. No es necesario para explorar la app.</p><div class="stack mt24" style="max-width:280px;margin-left:auto;margin-right:auto"><button class="btn filled block sl" data-a="planCreate">Crear mi plan</button><button class="btn outlined block sl" data-a="planImport">Incorporar un plan</button></div></div>`;
  const refs=S.profile.refs,day=P.days[S.planDay];
  const dayTot=sumItems(MEALS.flatMap(m=>day[m.k].items));
  return `<div class="pad">
    ${S.pendingReview?`<div class="card tc mb12"><h3 class="tm row">${ic('rate_review')}Propuesta de revisión</h3><p class="bm mt8">Motivo: ${esc(S.pendingReview.reason)}. Revisa la propuesta antes de crear una nueva versión del plan.</p><div class="btn-row mt12"><button class="btn text sl" data-a="reviewDiscard" style="color:var(--on-tertiary-container)">Descartar</button><button class="btn filled sl" data-a="reviewOpen">Revisar</button></div></div>`:''}
    <div class="card elev">
      <div class="row"><div style="flex:1"><p class="tl">${esc(P.name)}</p><p class="bm v">${esc(P.origin)} · versión ${P.version}</p></div><span class="chip status ${P.state==='activo'?'done':'planned'} static">${ic(P.state==='activo'?'check_circle':'edit_note')}${P.state==='activo'?'Activo':'Borrador'}</span></div>
      <div class="mt12">
        <div class="kv bm"><span class="v">Objetivo</span><span>${esc(S.profile.objetivo)}</span></div>
        <div class="kv bm"><span class="v">Referencias</span><span class="num">${showE()?E(refs.kcal)+' · ':''}P ${refs.prot} g · H ${refs.hc} g · G ${refs.gra} g</span></div>
        <div class="kv bm"><span class="v">Próxima revisión</span><span>${shortDate(P.review)} ${pd(P.review).getFullYear()}</span></div>
      </div>
      <div class="btn-row mt12"><button class="btn text sl" data-a="planVersions">Versiones</button><button class="btn text sl" data-a="planNew">Nuevo plan</button>${P.state==='borrador'?`<button class="btn filled sl" data-a="planConfirm">Confirmar plan</button>`:''}</div>
    </div>
    ${P.profRules.length?`<div class="card tc mt12"><h3 class="tm row">${ic('verified_user')}Indicaciones profesionales</h3>${P.profRules.map(r=>`<p class="bm mt8">${esc(r)}</p>`).join('')}${P.professional?`<p class="bs mt8">${esc(P.professional)}</p>`:''}<p class="bs mt8">No se modifican sin la autorización adecuada.</p></div>`:''}
    ${exampleNote()}
    <button class="btn outlined sl mt12" data-a="goDiario">${ic('restaurant')}Ver mi consumo de hoy</button>
    <div class="mt16">${seg('pv',[['dia','Día'],['semana','Semana']],S.planView,'planView')}</div>
  </div>
  ${S.planView==='dia'?`
  <div class="chips scroll-x">${WD.map((w,i)=>chip(cap(w.slice(0,3)),{a:'planDay',pressed:i===S.planDay,data:`data-v="${i}"`})).join('')}</div>
  <div class="pad stack">
    <div class="card fill"><div class="row"><span class="ts">Total del ${WD[S.planDay]}</span><span class="sp"></span><button class="btn text sl" data-a="planNut" data-scope="day">Nutrientes</button></div><p class="bm v num">${showE()?E(dayTot.vals.kcal)+' · ':''}P ${fmt(dayTot.vals.prot,0)} g · H ${fmt(dayTot.vals.hc,0)} g · G ${fmt(dayTot.vals.gra,0)} g</p></div>
    ${MEALS.map(m=>{const it=day[m.k],t=sumItems(it.items);return `<div class="card out">
      <p class="lm v">${m.l} · ${S.prefs.horarios[m.k]||m.t}</p><p class="tm" style="margin-top:2px">${esc(it.name)}</p>
      <div class="mt8">${it.items.length?it.items.map(x=>`<div class="row bm" style="justify-content:space-between;padding:2px 0"><span>${esc(foodLabel(food(x.id)))}</span><span class="num v">${qtyTxt(x.q,food(x.id))}</span></div>`).join(''):'<p class="bm v">Sin alimentos.</p>'}</div>
      ${it.prep?`<p class="bs v mt8">${ic('skillet','s18')} ${esc(it.prep)}</p>`:''}
      <p class="bs v mt8 num">${showE()?E(t.vals.kcal)+' · ':''}P ${fmt(t.vals.prot,0)} g · H ${fmt(t.vals.hc,0)} g · G ${fmt(t.vals.gra,0)} g${Object.values(t.miss).some(Boolean)?' · datos parciales':''}</p>
      <div class="btn-row mt8"><button class="btn text sl" data-a="planNut" data-scope="${m.k}">Nutrientes</button><button class="btn text sl" data-a="goAdaptMeal" data-m="${m.k}">Adaptar</button><button class="btn tonal sl" data-a="editMeal" data-m="${m.k}">Editar</button></div></div>`}).join('')}
  </div>`:`
  <div class="pad stack">${WD.map((w,i)=>{const dd=P.days[i],t=sumItems(MEALS.flatMap(m=>dd[m.k].items));return `<button class="card out sl" data-a="planOpenDay" data-v="${i}" ${i===wIdx(TODAY)?'style="border-color:var(--primary)"':''}><div class="row"><span class="tm">${cap(w)}</span>${i===wIdx(TODAY)?'<span class="chip status done static">Hoy</span>':''}<span class="sp"></span><span class="bs v num">${showE()?E(t.vals.kcal):`P ${fmt(t.vals.prot,0)} g`}</span></div>${MEALS.map(m=>`<p class="bm v" style="margin-top:4px"><span class="ll" style="color:var(--on-surface)">${m.l}:</span> ${esc(dd[m.k].name)}</p>`).join('')}</button>`}).join('')}</div>`}`;
}};
A.planCreate=()=>startOb('crear');
A.goPlanning=()=>go('plan','planificacion');
A.planImport=()=>startOb('tengo');
A.planNew=()=>dialog({title:'Nuevo plan',body:'<p>¿Quieres crear un plan nuevo o incorporar el de tu profesional? El plan actual se sustituirá cuando confirmes el nuevo.</p>',actions:[{label:'Cancelar'},{label:'Incorporar',fn:()=>startOb('tengo')},{label:'Crear',fn:()=>startOb('crear')}]});
A.planConfirm=()=>confirmDlg('¿Confirmar el plan?','Sus comidas aparecerán como previstas en Inicio.','Confirmar',()=>{S.plan.state='activo';bumpVersion('Plan confirmado');render();snack('Plan confirmado')});
A.planView=el=>{S.planView=el.dataset.v;render()};
A.planDay=el=>{S.planDay=+el.dataset.v;render()};
A.planOpenDay=el=>{S.planDay=+el.dataset.v;S.planView='dia';render()};
A.goAdaptMeal=el=>{S.adapt={meal:el.dataset.m,day:S.planDay};go('plan','adaptar')};
A.planVersions=()=>sheet({label:'Versiones',render:()=>`<div class="pad"><h2 class="hs">Historial de versiones</h2></div><div class="list" style="padding-top:0">${S.plan.versions.slice().reverse().map(v=>`<div class="li two"><span class="avatar">${v.v}</span><div class="body"><span class="head">${esc(v.note)}</span><span class="sup">${shortDate(v.date)} ${pd(v.date).getFullYear()}</span></div>${v.v===S.plan.version?'<span class="chip status done static">Vigente</span>':''}</div>`).join('')}</div><div class="pad btn-row"><button class="btn text sl" data-a="closeSheet">Cerrar</button></div>`});
A.planNut=el=>{
  const day=S.plan.days[S.planDay],sc=el.dataset.scope;
  const items=sc==='day'?MEALS.flatMap(m=>day[m.k].items):day[sc].items;
  const t=sumItems(items),title=sc==='day'?'Total del '+WD[S.planDay]:MEALS.find(m=>m.k===sc).l;
  sheet({label:'Composición',render:()=>`<div class="pad"><h2 class="hs">${esc(title)}</h2><p class="bm v mt8">Composición nutricional prevista</p><table class="ntable mt16"><tbody>${NK.filter(n=>n.k!=='kcal'||showE()).map(n=>`<tr class="${n.sub?'sub':''}"><td>${n.l}</td><td class="r">${t.vals[n.k]===0&&t.miss[n.k]?'<span class="na">Sin dato</span>':nv(n.k,t.vals[n.k],n.k==='sal'?2:1)+(t.miss[n.k]?' *':'')}</td></tr>`).join('')}</tbody></table><p class="bs v mt12">* Total parcial: falta el dato en algún alimento.</p><div class="btn-row mt16"><button class="btn text sl" data-a="closeSheet">Cerrar</button></div></div>`});
};
let EDM=null;
A.editMeal=el=>{
  const m=el.dataset.m;EDM={m,day:S.planDay,name:S.plan.days[S.planDay][m].name,items:clone(S.plan.days[S.planDay][m].items)};
  openFs({render:renderEditMeal});
};
function renderEditMeal(){
  const opts=[['','Elige un alimento'],...S.foods.map(f=>[f.id,foodLabel(f)+(f.brand?' · '+f.brand:'')])];
  const t=sumItems(EDM.items);
  return `${fsHeader('Editar '+MEALS.find(x=>x.k===EDM.m).l.toLowerCase(),{action:{label:'Guardar',a:'editMealSave'}})}<div class="scroll-area pad">
    <p class="bm v">${cap(WD[EDM.day])}</p>
    <div class="mt8">${tf('em-name','Nombre de la comida',EDM.name)}</div>
    <h3 class="tm mt24">Ingredientes</h3>
    ${EDM.items.map((x,i)=>{const f=food(x.id);return `<div class="row mt12" style="align-items:flex-start"><div style="flex:1"><p class="bm" style="padding-top:4px">${esc(foodLabel(f))}</p><p class="bs v">${esc(foodSub(f))}</p></div><div style="width:120px">${tf('em-q-'+i,'Cantidad',x.q,{type:'number',inputmode:'decimal',suffix:f.base,attrs:`data-in="emQty" data-i="${i}"`})}</div><button class="icon-btn sl" style="margin-top:8px" data-a="emDel" data-i="${i}" aria-label="Quitar">${ic('delete')}</button></div>`}).join('')||'<p class="bm v mt8">Sin ingredientes.</p>'}
    <div class="card out mt16"><p class="ts">Añadir ingrediente</p>${sel('em-new','Alimento',opts,'')}<div class="row mt12" style="align-items:flex-start"><div style="flex:1">${tf('em-newq','Cantidad','',{type:'number',inputmode:'decimal'})}</div><button class="btn outlined sl" style="margin-top:16px" data-a="emAdd">Añadir</button></div></div>
    <div class="card fill mt16" id="em-tot"><p class="ts">Composición</p><p class="bm v num mt8">${showE()?E(t.vals.kcal)+' · ':''}P ${fmt(t.vals.prot,0)} g · H ${fmt(t.vals.hc,0)} g · G ${fmt(t.vals.gra,0)} g</p></div>
    <p class="bs v mt12">Al guardar se crea una nueva versión del plan. Esto cambia la comida prevista, no tu registro de consumo.</p>
  </div>`;
}
function emSync(){EDM.name=val('em-name')||EDM.name;EDM.items.forEach((x,i)=>{const q=numv('em-q-'+i);if(q>0)x.q=q})}
INP.emQty=el=>{const q=Number(el.value.replace(',','.'));if(q>0)EDM.items[+el.dataset.i].q=q;const t=sumItems(EDM.items);const box=document.getElementById('em-tot');if(box)box.querySelector('.bm').textContent=`${showE()?E(t.vals.kcal)+' · ':''}P ${fmt(t.vals.prot,0)} g · H ${fmt(t.vals.hc,0)} g · G ${fmt(t.vals.gra,0)} g`};
A.emDel=el=>{emSync();EDM.items.splice(+el.dataset.i,1);refreshOv()};
A.emAdd=()=>{emSync();const id=val('em-new'),q=numv('em-newq');if(!id||!(q>0)){snack('Elige un alimento y una cantidad mayor que cero.');return}EDM.items.push({id,q});refreshOv()};
A.editMealSave=()=>{
  emSync();
  dialog({title:'¿Guardar los cambios?',body:`<p>Se creará la versión ${S.plan.version+1} del plan.</p>${profAuthHtml('em-auth')}`,actions:[{label:'Cancelar'},{label:'Guardar',fn:()=>{
    if(isProf()&&!document.getElementById('em-auth')?.checked){snack('Este plan es de tu profesional: confirma que tienes su autorización.');return false}
    const target=S.plan.days[EDM.day][EDM.m];target.name=EDM.name;target.items=EDM.items;
    bumpVersion(`Edición de ${MEALS.find(x=>x.k===EDM.m).l.toLowerCase()} (${WD[EDM.day]})`);
    closeFs();render();snack('Comida actualizada · versión '+S.plan.version);
  }}]});
};
A.reviewDiscard=()=>{S.pendingReview=null;render();snack('Propuesta descartada')};
A.reviewOpen=()=>{const r=S.pendingReview;dialog({icon:'rate_review',title:'Propuesta de revisión',body:`<div class="md"><p>Motivo: <b>${esc(r.reason)}</b>.</p><p>Con la metodología validada, aquí se recalcularían tus referencias y se ajustaría el plan. En este prototipo las referencias son de ejemplo y se mantienen.</p><p>Si confirmas, se creará la versión ${S.plan.version+1} y se actualizará la fecha de revisión.</p></div>`,actions:[{label:'Cancelar'},{label:'Confirmar revisión',fn:()=>{bumpVersion('Revisión: '+r.reason.toLowerCase());const d=addDays(TODAY,30);S.plan.review=ds(d);S.profile.revision=ds(d);S.pendingReview=null;render();snack('Plan revisado · versión '+S.plan.version)}}]})};

/* ----- Adaptar plan ----- */
const REASONS=['Disponibilidad','Gustos','Tiempo','Presupuesto','Cantidad disponible','Aporte nutricional','Restricciones'];
const CRITS=[['kcal','Energía'],['prot','Proteína'],['hc','Hidratos']];
function ensureAdapt(){
  const a=S.adapt=S.adapt||{};
  if(a.day==null)a.day=wIdx(TODAY);if(!a.meal)a.meal='comida';
  a.scope=a.scope||'comida';a.reason=a.reason||'Disponibilidad';a.crit=a.crit||'kcal';
  const items=S.plan.days[a.day][a.meal].items;
  if(!items.find(x=>x.id===a.origId)){a.origId=items[0]?.id||null;a.altId=null;a.q=null}
  return a;
}
SCREENS['plan:adaptar']={render(){
  if(!S.plan.exists)return `<div class="mascot" style="padding-top:40px"><img src="img/n-guia.webp" alt=""><p class="bm">Necesitas un plan para adaptar sus comidas.</p><button class="btn filled sl mt16" data-a="goPlanning">Ir a Planificación</button></div>`;
  const a=ensureAdapt(),meal=S.plan.days[a.day][a.meal],orig=meal.items.find(x=>x.id===a.origId);
  const of=orig?food(orig.id):null;
  const alts=orig?alternatives(orig.id,orig.q,a.crit):[];
  if(a.altId&&!alts.find(x=>x.f.id===a.altId)){a.altId=null;a.q=null}
  const alt=a.altId?alts.find(x=>x.f.id===a.altId):null;
  if(alt&&a.q==null)a.q=alt.q;
  const pantryOk=id=>S.pantry.some(p=>p.id===id&&p.ok);
  return `<div class="pad">
    <p class="bm v">Cambia un ingrediente por otro equivalente sin regenerar todo el plan.</p>
    ${exampleNote()}
    ${isProf()?`<div class="card tc mt12"><p class="bm row" style="align-items:flex-start">${ic('verified_user')}Este plan procede de tu profesional. Para modificarlo necesitas su autorización.</p></div>`:''}
    <div class="grid2 mt16">${sel('ad-day','Día',WD.map((w,i)=>[i,cap(w)]),a.day,{attrs:'data-ch="adDay"'})}${sel('ad-meal','Comida',MEALS.map(m=>[m.k,m.l]),a.meal,{attrs:'data-ch="adMeal"'})}</div>
    <p class="ll mt16 mb8">Alcance del cambio</p>${seg('sc',[['comida','Comida'],['dia','Día'],['semana','Semana']],a.scope,'adScope')}
    <p class="bs v mt8">${a.scope==='comida'?'Solo en esta comida.':a.scope==='dia'?'En todas las comidas de este día que lleven el ingrediente.':'En todas las comidas de la semana que lleven el ingrediente.'}</p>
    <p class="ll mt16">Motivo</p><div class="chips mt8">${REASONS.map(r=>chip(r,{a:'adReason',pressed:a.reason===r,data:`data-v="${r}"`})).join('')}</div>
  </div>
  <h2 class="tm section-title" style="padding-top:0">Ingrediente a cambiar</h2>
  <div class="list" style="padding-top:0">${meal.items.map(x=>{const f=food(x.id);return `<label class="li sl" style="cursor:pointer"><input type="radio" class="rb" name="ad-orig" data-ch="adOrig" value="${x.id}" ${x.id===a.origId?'checked':''}><div class="body"><span class="head">${esc(foodLabel(f))}</span><span class="sup">${qtyTxt(x.q,f)}</span></div></label>`}).join('')||'<p class="bm v pad">Esta comida no tiene ingredientes.</p>'}</div>
  ${orig?`<div class="pad" style="padding-top:0"><p class="ll mb8">Criterio de equivalencia</p>${seg('cr',CRITS,a.crit,'adCrit')}</div>
  <h2 class="tm section-title" style="padding-top:0">Alternativas</h2>
  ${alts.length?`<div class="list" style="padding-top:0">${alts.map(x=>`<label class="li two sl" style="cursor:pointer"><input type="radio" class="rb" name="ad-alt" data-ch="adAlt" value="${x.f.id}" ${x.f.id===a.altId?'checked':''}><div class="body"><span class="head">${esc(foodLabel(x.f))}</span><span class="sup num">${qtyTxt(x.q,x.f)} para la misma ${CRITS.find(c=>c[0]===a.crit)[1].toLowerCase()}</span></div>${pantryOk(x.f.id)?'<span class="chip status done static">En despensa</span>':''}</label>`).join('')}</div>`:`<p class="bm v pad" style="padding-top:0">No hay alternativas compatibles con este criterio, el estado de preparación y tus restricciones.</p>`}
  ${alt?`<div class="pad">
    ${tf('ad-q','Cantidad de '+foodLabel(alt.f).toLowerCase(),a.q,{type:'number',inputmode:'decimal',suffix:alt.f.base,attrs:'data-in="adQ"'})}
    <div class="card out mt16" id="ad-cmp">${adCompare(of,orig.q,alt.f,a.q)}</div>
    <div class="card fill mt12"><h3 class="tm row">${ic('lightbulb')}Explicación</h3><p class="bm v mt8" id="ad-exp">${adExplain(of,orig.q,alt.f,a.q,a.crit)}</p></div>
    <p class="bs v mt12">Se modifica la comida prevista. Solo cuenta como consumo cuando lo confirmes en Inicio.</p>
    ${profAuthHtml('ad-auth')}
    <div class="btn-row mt16"><button class="btn text sl" data-a="adReset">Descartar</button><button class="btn filled sl" data-a="adConfirm">Confirmar cambio</button></div>
  </div>`:''}`:''}
  <div style="height:16px"></div>`;
}};
function adCompare(of,oq,af,aq){
  const rows=['kcal','prot','hc','gra','fib'].filter(k=>k!=='kcal'||showE());
  return `<p class="ts mb8">Comparación</p><div class="compare"><div class="h">Nutriente</div><div class="h r">${esc(fmt(oq,0))} ${of.base} orig.</div><div class="h r">${esc(fmt(aq,0))} ${af.base} alt.</div><div class="h r">Dif.</div>${rows.map(k=>{const o=nutOf(of,oq,k),n=nutOf(af,aq,k),d=o==null||n==null?null:n-o;return `<div>${NK.find(x=>x.k===k).l.replace(' de carbono','')}</div><div class="r">${o==null?'—':fmt(o,1)}</div><div class="r">${n==null?'—':fmt(n,1)}</div><div class="r ${d>0?'pos':d<0?'negd':''}">${d==null?'—':(d>0?'+':'')+fmt(d,1)}</div>`}).join('')}</div><p class="bs v mt8">${showE()?'Energía en kcal; resto en gramos.':'Valores en gramos.'}</p>`;
}
function adExplain(of,oq,af,aq,crit){
  const c=CRITS.find(x=>x[0]===crit)[1].toLowerCase(),o=nutOf(of,oq,crit),n=nutOf(af,aq,crit);
  return `Para mantener la misma ${c}, ${qtyTxt(oq,of)} de ${esc(foodLabel(of).toLowerCase())} (${nv(crit,o,0)}) se cambian por ${qtyTxt(aq,af)} de ${esc(foodLabel(af).toLowerCase())} (${nv(crit,n,0)}). La cantidad se calcula con el valor por 100 ${af.base} de cada ficha y se redondea a 5 ${af.base}. Comparamos alimentos en un estado de preparación equivalente.`;
}
INP.adDay=el=>{S.adapt.day=+el.value;S.adapt.origId=null;render()};
INP.adMeal=el=>{S.adapt.meal=el.value;S.adapt.origId=null;render()};
INP.adOrig=el=>{S.adapt.origId=el.value;S.adapt.altId=null;S.adapt.q=null;render()};
INP.adAlt=el=>{S.adapt.altId=el.value;S.adapt.q=null;render()};
INP.adQ=el=>{const q=Number(el.value.replace(',','.'));if(!(q>0))return;S.adapt.q=q;const a=S.adapt,of=food(a.origId),orig=S.plan.days[a.day][a.meal].items.find(x=>x.id===a.origId),af=food(a.altId);document.getElementById('ad-cmp').innerHTML=adCompare(of,orig.q,af,q);document.getElementById('ad-exp').innerHTML=adExplain(of,orig.q,af,q,a.crit)};
A.adScope=el=>{S.adapt.scope=el.dataset.v;render()};
A.adReason=el=>{S.adapt.reason=el.dataset.v;render()};
A.adCrit=el=>{S.adapt.crit=el.dataset.v;S.adapt.altId=null;S.adapt.q=null;render()};
A.adReset=()=>{S.adapt.altId=null;S.adapt.q=null;render()};
function applySubstitution(day,meal,scope,origId,altId,ratio,fixedQ){
  let n=0;
  const days=scope==='semana'?[0,1,2,3,4,5,6]:[day];
  for(const d of days){for(const m of MEALS){if(scope==='comida'&&m.k!==meal)continue;const it=S.plan.days[d][m.k];for(const x of it.items){if(x.id===origId){const q=(d===day&&m.k===meal&&fixedQ)?fixedQ:round5(x.q*ratio);x.id=altId;x.q=q;n++}}}}
  return n;
}
A.adConfirm=()=>{
  const a=S.adapt,of=food(a.origId),af=food(a.altId),orig=S.plan.days[a.day][a.meal].items.find(x=>x.id===a.origId);
  if(!(a.q>0)){snack('Introduce una cantidad mayor que cero.');return}
  if(isProf()&&!document.getElementById('ad-auth')?.checked){snack('Este plan es de tu profesional: confirma que tienes su autorización.');return}
  dialog({title:'¿Confirmar el cambio?',body:`<p>${esc(foodLabel(of))} → ${esc(foodLabel(af))} (${qtyTxt(a.q,af)}). Alcance: ${a.scope==='comida'?'esta comida':a.scope==='dia'?'todo el '+WD[a.day]:'toda la semana'}. Se creará la versión ${S.plan.version+1}.</p>`,actions:[{label:'Cancelar'},{label:'Confirmar',fn:()=>{
    const ratio=a.q/orig.q;const n=applySubstitution(a.day,a.meal,a.scope,a.origId,a.altId,ratio,a.q);
    bumpVersion(`Sustitución: ${foodLabel(of).toLowerCase()} por ${foodLabel(af).toLowerCase()} (${a.reason.toLowerCase()})`);
    S.adapt.origId=null;S.adapt.altId=null;S.adapt.q=null;render();snack(`Plan actualizado: ${n} ${n===1?'cambio':'cambios'} · versión ${S.plan.version}`);
  }}]});
};

/* ----- Recetas y compras ----- */
function recipeBlocked(r){return r.items.some(([id])=>{const b=userBlocks(food(id));return b.hitAl.length||b.rej})}
SCREENS['plan:recetas']={render(){
  return `<div class="pad">${seg('rv',[['recetas','Recetas'],['compra','Lista de compra']],S.recView,'recView')}</div>${S.recView==='recetas'?renderRecipes():renderShopping()}`;
}};
let REC_FILTER='todas';
function renderRecipes(){
  const ok=S.recipes.filter(r=>!recipeBlocked(r)),hidden=S.recipes.length-ok.length;
  const list=REC_FILTER==='fav'?ok.filter(r=>r.fav):ok;
  return `<div style="padding:0 16px">${exampleNote('Recetas de ejemplo ficticias')}<div class="chips mt12">${chip('Compatibles',{a:'recFilter',pressed:REC_FILTER==='todas',data:'data-v="todas"'})}${chip('Favoritas',{a:'recFilter',pressed:REC_FILTER==='fav',data:'data-v="fav"'})}</div>
  ${hidden?`<p class="bs v mt8">${hidden} ${hidden===1?'receta oculta':'recetas ocultas'} por tus alergias o alimentos rechazados.</p>`:''}</div>
  <div class="pad stack">${list.map(r=>{const t=sumItems(r.items.map(([id,q])=>({id,q:q/r.serv})));return `<button class="card out sl" data-a="openRecipe" data-v="${r.id}"><div class="row"><span class="tm" style="flex:1">${esc(r.name)}</span>${r.fav?ic('favorite','f pri'):''}</div><p class="bs v mt8">${r.min} min · ${r.serv} ${r.serv===1?'ración':'raciones'}${showE()?` · ${E(t.vals.kcal)} por ración`:''}</p><div class="chips mt8">${r.tags.map(tg=>`<span class="chip static" style="height:24px;padding:0 8px;font-size:12px">${esc(tg)}</span>`).join('')}</div></button>`}).join('')||mascot('n-vacio','Sin recetas','No hay recetas en esta vista.')}</div>`;
}
A.recView=el=>{S.recView=el.dataset.v;render()};
A.recFilter=el=>{REC_FILTER=el.dataset.v;render()};
A.openRecipe=el=>{const r=S.recipes.find(x=>x.id===el.dataset.v);S.recipeServ[r.id]=S.recipeServ[r.id]||r.serv;OV.sheet=null;openFs({render:()=>renderRecipe(r)})};
function renderRecipe(r){
  const sv=S.recipeServ[r.id],k=sv/r.serv;
  const per=sumItems(r.items.map(([id,q])=>({id,q:q/r.serv})));
  return `${fsHeader(r.name,{right:`<button class="icon-btn sl" data-a="recFav" data-v="${r.id}" aria-label="${r.fav?'Quitar de favoritas':'Guardar receta'}">${ic('favorite',r.fav?'f pri':'')}</button>`})}<div class="scroll-area pad">
    ${exampleNote('Receta de ejemplo ficticia')}
    <div class="row mt12"><span class="chip static ic">${ic('schedule')}${r.min} min</span>${r.tags.map(tg=>`<span class="chip static">${esc(tg)}</span>`).join('')}</div>
    <div class="card fill mt16 row"><span class="ts" style="flex:1">Raciones</span><div class="stepper"><button class="icon-btn sl" data-a="recServ" data-v="-1" data-r="${r.id}" aria-label="Menos raciones" ${sv<=1?'disabled':''}>${ic('remove')}</button><span class="tm val num">${sv}</span><button class="icon-btn sl" data-a="recServ" data-v="1" data-r="${r.id}" aria-label="Más raciones">${ic('add')}</button></div></div>
    <h3 class="tm mt24">Ingredientes</h3>${r.items.map(([id,q])=>{const f=food(id);return `<div class="kv bm"><span>${esc(foodLabel(f))}</span><span class="num v">${qtyTxt(round5(q*k),f)}</span></div>`}).join('')}
    <h3 class="tm mt24">Por ración</h3><p class="bm v num mt8">${showE()?E(per.vals.kcal)+' · ':''}P ${fmt(per.vals.prot,0)} g · H ${fmt(per.vals.hc,0)} g · G ${fmt(per.vals.gra,0)} g · Fibra ${fmt(per.vals.fib,0)} g</p>
    <h3 class="tm mt24">Preparación</h3><ol class="bm" style="padding-left:20px;margin:8px 0">${r.steps.map(s=>`<li style="margin-top:6px">${esc(s)}</li>`).join('')}</ol>
    <div class="btn-row mt24"><button class="btn outlined sl" data-a="recToShop" data-v="${r.id}">Añadir a la lista</button><button class="btn filled sl" data-a="recFav" data-v="${r.id}">${r.fav?'Guardada':'Guardar receta'}</button></div>
  </div>`;
}
A.recServ=el=>{const id=el.dataset.r;S.recipeServ[id]=Math.max(1,S.recipeServ[id]+ +el.dataset.v);refreshOv()};
A.recFav=el=>{const r=S.recipes.find(x=>x.id===el.dataset.v);r.fav=!r.fav;refreshOv();render();snack(r.fav?'Receta guardada en favoritas':'Receta quitada de favoritas')};
A.recToShop=el=>{const r=S.recipes.find(x=>x.id===el.dataset.v),k=S.recipeServ[r.id]/r.serv;if(!S.shopping.items)S.shopping={items:[],date:TODAY_S};for(const [id,q] of r.items)addShop(id,round5(q*k),true);snack('Ingredientes añadidos a la lista de compra')};
function addShop(id,q,extra){const ex=S.shopping.items.find(x=>x.id===id);if(ex)ex.q+=q;else S.shopping.items.push({id,q,done:false,extra:!!extra})}
function renderShopping(){
  const sh=S.shopping;
  if(!sh.items)return `<div class="mascot"><img src="img/n-guia.webp" alt=""><p class="tm t">Lista de compra</p><p class="bm mt8">Genera la lista a partir de las comidas de tu plan semanal.</p><button class="btn filled sl mt16" data-a="shopGen" ${S.plan.exists?'':'disabled'}>Generar lista</button>${S.plan.exists?'':'<p class="bs mt8">Necesitas un plan para generarla.</p>'}</div>`;
  const done=sh.items.filter(x=>x.done).length;
  const groups={};sh.items.forEach((x,i)=>{const c=food(x.id).cat;(groups[c]=groups[c]||[]).push([x,i])});
  return `<div style="padding:0 16px">${exampleNote()}<div class="row mt8"><span class="bm v" style="flex:1">${done} de ${sh.items.length} comprados</span><button class="btn text sl" data-a="shopCopy">Copiar</button><button class="btn text sl" data-a="shopGen">Regenerar</button></div><div class="lin mt8"><i style="width:${sh.items.length?done/sh.items.length*100:0}%"></i></div></div>
  ${Object.entries(groups).map(([c,arr])=>`<h3 class="ts v section-title">${CATS[c]||c}</h3><div class="list" style="padding:0">${arr.map(([x,i])=>{const f=food(x.id),inP=S.pantry.some(p=>p.id===x.id&&p.ok);return `<label class="li sl" style="cursor:pointer;padding-left:4px"><input type="checkbox" class="cb" data-ch="shopTick" data-i="${i}" ${x.done?'checked':''}><div class="body"><span class="head" style="${x.done?'text-decoration:line-through;color:var(--on-surface-variant)':''}">${esc(foodLabel(f))}</span><span class="sup num">${qtyTxt(x.q,f)}${x.extra?' · de una receta':''}</span></div>${inP?'<span class="chip status done static">En despensa</span>':''}</label>`}).join('')}</div>`).join('')}<div style="height:16px"></div>`;
}
A.shopGen=()=>{S.shopping={items:[],date:TODAY_S};for(const d of S.plan.days)for(const m of MEALS)for(const x of d[m.k].items)addShop(x.id,x.q,false);render();snack('Lista generada desde tu plan semanal')};
INP.shopTick=el=>{S.shopping.items[+el.dataset.i].done=el.checked;render()};
A.shopCopy=()=>{const t=S.shopping.items.map(x=>`${x.done?'[x]':'[ ]'} ${foodLabel(food(x.id))}: ${qtyTxt(x.q,food(x.id))}`).join('\n');navigator.clipboard?.writeText(t).then(()=>snack('Lista copiada'),()=>snack('No se pudo copiar'))};
