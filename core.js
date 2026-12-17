/* ===== Utilidades ===== */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,c='')=>`<span class="ms ${c}" aria-hidden="true">${n}</span>`;
const clone=o=>JSON.parse(JSON.stringify(o));
const pad2=n=>String(n).padStart(2,'0');
const ds=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const wIdx=d=>(d.getDay()+6)%7;
const WD=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const WDS=['L','M','X','J','V','S','D'];
const MONTHS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const longDate=d=>`${WD[wIdx(d)]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
const shortDate=s=>{const d=pd(s);return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}`};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fmt=(n,dec=1)=>n==null||isNaN(n)?'—':Number(n).toLocaleString('es-ES',{maximumFractionDigits:dec,minimumFractionDigits:0});
const uid=()=>Math.random().toString(36).slice(2,9);
const TODAY=new Date();TODAY.setHours(0,0,0,0);
const TODAY_S=ds(TODAY);

/* ===== Estado ===== */
let S;
function freshState(){
  const st={
    view:'landing',sec:'inicio',
    tab:{inicio:'hoy',plan:'planificacion',alimentos:'explorar',chat:'conversaciones',perfil:'nutricional'},
    foods:clone(SEED_FOODS),library:clone(SEED_LIBRARY),pantry:clone(SEED_PANTRY),recipes:clone(SEED_RECIPES),
    profile:clone(SEED_PROFILE),prefs:clone(SEED_PREFS),memory:clone(SEED_MEMORY),memoryOn:true,todayNotes:[],
    plan:null,logs:{},water:{},feelings:{},weights:[],
    settings:{units:'kcal',showKcal:true,showWeight:true,theme:'light',notif:{comidas:true,revision:true,resumen:false},consent:true},
    chats:clone(SEED_CHATS),curChat:null,
    hoyDate:TODAY_S,histSel:ds(addDays(TODAY,-1)),histMonth:[TODAY.getFullYear(),TODAY.getMonth()],
    evoRange:'semana',shopping:{},recipeServ:{},planView:'dia',planDay:wIdx(TODAY),
    exploreQ:'',exploreType:'todos',exploreCat:null,compare:[],libFilter:'todos',recView:'recetas',
    adapt:null,pendingReview:null,ob:null,session:false
  };
  st.plan=makePlan('Creado en la app');
  seedHistory(st);
  return st;
}
function makePlan(origin){
  return {exists:true,state:'activo',origin,name:'Plan de ejemplo',review:SEED_PROFILE.revision,version:1,
    versions:[{v:1,date:'2026-12-01',note:'Versión inicial'}],profRules:[],
    days:WEEK_TEMPLATE.map(t=>{const T=PLAN_TEMPLATES[t];const o={};for(const m of MEALS){o[m.k]={name:T[m.k].name,prep:T[m.k].prep,items:T[m.k].items.map(([id,q])=>({id,q}))}}return o})};
}
function seedHistory(st){
  let seed=7;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  for(let i=45;i>=1;i--){
    const d=addDays(TODAY,-i),k=ds(d),day=st.plan.days[wIdx(d)];
    const r=rnd();if(r<.12)continue;
    let meals=MEALS.map(m=>m.k);
    if(r<.3){meals=meals.filter(()=>rnd()>.45);if(meals.length===4)meals.pop();if(!meals.length)meals=['desayuno']}
    const arr=[];
    for(const m of meals){
      if(m==='cena'&&rnd()<.15){arr.push({u:uid(),meal:m,id:'tortilla',q:200});continue}
      for(const it of day[m].items)arr.push({u:uid(),meal:m,id:it.id,q:it.q});
    }
    st.logs[k]=arr;
  }
  st.logs[TODAY_S]=st.plan.days[wIdx(TODAY)].desayuno.items.map(it=>({u:uid(),meal:'desayuno',id:it.id,q:it.q}));
  for(let i=20;i>=1;i--){if(rnd()<.3)continue;const f=()=>2+Math.floor(rnd()*4);st.feelings[ds(addDays(TODAY,-i))]={energia:f(),hambre:f(),saciedad:f(),satisfaccion:f(),facilidad:f()}}
  [68.9,68.6,68.7,68.3,68.2,68.0].forEach((kg,j)=>st.weights.push({date:ds(addDays(TODAY,-35+j*7)),kg}));
  st.water[TODAY_S]=3;
}

/* ===== Motor de cálculo (determinista, independiente de la IA) ===== */
const food=id=>S.foods.find(f=>f.id===id)||(typeof aesanById==='function'?aesanById(id):null);
const unit=f=>f?f.base:'g';
const nutOf=(f,q,k)=>{const v=f?.n?.[k];return v==null?null:v*q/100};
function sumItems(items){
  const vals={},miss={};
  for(const n of NK){vals[n.k]=0;miss[n.k]=false}
  for(const it of items){const f=food(it.id);if(!f)continue;for(const n of NK){const v=nutOf(f,it.q,n.k);if(v==null)miss[n.k]=true;else vals[n.k]+=v}}
  return {vals,miss};
}
function inverseQty(f,k,target){const v=f?.n?.[k];if(v==null||!(v>0)||!(target>0))return null;return target*100/v}
const round5=q=>Math.max(5,Math.round(q/5)*5);
function foodLabel(f){if(!f)return 'Alimento no disponible';const st=f.state&&f.state!=='listo'?` (${f.state})`:'';return f.name+st}
function foodSub(f){const p=[];if(f.brand)p.push(f.brand);p.push(f.type==='comercial'?'Producto comercial':f.type==='personalizado'?'Personalizado':'Genérico');p.push(`por 100 ${f.base}`);return p.join(' · ')}
function userBlocks(f){
  const al=S.prefs.alergias.map(a=>a.toLowerCase());
  const hitAl=f.allergens.filter(a=>al.includes(a.toLowerCase()));
  const rej=S.prefs.rechazados.some(r=>f.name.toLowerCase().includes(r.toLowerCase()));
  return {hitAl,rej};
}
function alternatives(origId,origQ,crit){
  const o=food(origId);if(!o)return [];
  const ov=o.n[crit];if(ov==null||!(ov>0))return [];
  const grps=o.grp==='legumbre'||o.grp==='proteico'?['legumbre','proteico']:[o.grp];
  const raw=o.state==='crudo';
  return S.foods.filter(f=>f.id!==o.id&&grps.includes(f.grp)&&f.base===o.base&&((f.state==='crudo')===raw)&&f.n[crit]>0)
    .filter(f=>{const b=userBlocks(f);return !b.hitAl.length&&!b.rej})
    .map(f=>{const q=round5(origQ*ov/f.n[crit]);return {f,q}})
    .slice(0,6);
}
/* Energía: se muestra en kcal o kJ (1 kcal = 4,184 kJ) y se puede ocultar */
const showE=()=>S.settings.showKcal;
const eUnit=()=>S.settings.units==='kj'?'kJ':'kcal';
const eVal=v=>v==null?null:S.settings.units==='kj'?v*4.184:v;
const E=(v,dec=0)=>`${fmt(eVal(v),dec)} ${eUnit()}`;
function nv(k,v,dec=1){if(k==='kcal')return E(v,0);const n=NK.find(x=>x.k===k);return `${fmt(v,dec)} ${n.u}`}
const qtyTxt=(q,f)=>`${fmt(q,0)} ${unit(f)}`;

/* ===== Overlays: diálogo, hoja inferior, diálogo a pantalla completa, snackbar ===== */
const OV={dlg:null,sheet:null,fs:[],snackT:null};
const ovRoot=()=>document.getElementById('ov');
function drawOv(){
  let h='';
  OV.fs.forEach((f,i)=>{h+=`<div class="fsd" data-fs="${i}" role="dialog" aria-modal="true">${f.render()}</div>`});
  if(OV.sheet)h+=`<div class="scrim sheet-scrim" data-a="sheetScrim"><div class="sheet ${OV.sheet.cls||''}" role="dialog" aria-modal="true" aria-label="${esc(OV.sheet.label||'')}"><div class="handle"></div><div class="sheet-body">${OV.sheet.render()}</div></div></div>`;
  if(OV.dlg){const d=OV.dlg;h+=`<div class="scrim" data-a="dlgScrim"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlgh">${d.icon?`<div class="d-icon">${ic(d.icon)}</div>`:''}<h2 id="dlgh" class="hs d-head ${d.icon?'center':''}">${esc(d.title)}</h2><div class="d-body bm">${d.body||''}</div><div class="d-actions">${d.actions.map((a,i)=>`<button class="btn ${a.cls||'text'} sl" data-a="dlgAct" data-i="${i}">${esc(a.label)}</button>`).join('')}</div></div></div>`}
  const snack=ovRoot().querySelector('.snackbar');
  ovRoot().innerHTML=h;
  if(snack)ovRoot().appendChild(snack);
}
function dialog(o){OV.dlg=o;drawOv();setTimeout(()=>ovRoot().querySelector('.dialog input,.dialog select,.dialog textarea,.dialog .btn:last-child')?.focus(),50)}
function closeDialog(){OV.dlg=null;drawOv()}
function confirmDlg(title,body,okLabel,fn,danger){dialog({title,body:`<p>${body}</p>`,actions:[{label:'Cancelar'},{label:okLabel,cls:danger?'text danger':'text',fn}]})}
function sheet(o){OV.sheet=o;drawOv()}
function closeSheet(){OV.sheet=null;drawOv()}
function openFs(o){OV.fs.push(o);drawOv();ovRoot().querySelector(`[data-fs="${OV.fs.length-1}"] .scroll-area`)?.scrollTo(0,0)}
function closeFs(){OV.fs.pop();drawOv()}
function refreshOv(){
  const keep=[...ovRoot().querySelectorAll('.scroll-area,.sheet-body,.chat-msgs')].map(e=>e.scrollTop);
  drawOv();
  [...ovRoot().querySelectorAll('.scroll-area,.sheet-body,.chat-msgs')].forEach((e,i)=>{if(keep[i]!=null)e.scrollTop=keep[i]});
}
function snack(msg,action,fn){
  clearTimeout(OV.snackT);
  ovRoot().querySelector('.snackbar')?.remove();
  const el=document.createElement('div');
  const low=S.view!=='app';
  el.className='snackbar'+(low?' low':'');el.setAttribute('role','status');
  el.innerHTML=`<span class="msg"></span>${action?`<button class="btn text sl">${esc(action)}</button>`:''}`;
  el.querySelector('.msg').textContent=msg;
  if(action)el.querySelector('button').onclick=()=>{el.remove();fn&&fn()};
  ovRoot().appendChild(el);
  OV.snackT=setTimeout(()=>el.remove(),action?6000:4000);
}

/* ===== Componentes reutilizables ===== */
const exampleNote=(t='Datos de ejemplo ficticios')=>`<p class="bs example-note">${ic('info','s18')}${esc(t)}</p>`;
function tf(id,label,val,o={}){
  const t=o.type||'text';
  return `<div class="tf ${o.err?'error':''}"><input id="${id}" type="${t}" placeholder=" " value="${esc(val??'')}" ${o.step?`step="${o.step}"`:''} ${o.min!=null?`min="${o.min}"`:''} ${o.inputmode?`inputmode="${o.inputmode}"`:''} ${o.attrs||''} ${o.suffix?'style="padding-right:56px"':''}><label for="${id}">${esc(label)}</label>${o.suffix?`<span class="suffix">${esc(o.suffix)}</span>`:''}${o.support?`<span class="support">${esc(o.support)}</span>`:''}</div>`;
}
function sel(id,label,opts,val,o={}){
  return `<div class="tf"><select id="${id}" ${o.attrs||''}>${opts.map(op=>{const [v,l]=Array.isArray(op)?op:[op,op];return `<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`}).join('')}</select><label for="${id}">${esc(label)}</label>${ic('arrow_drop_down','arrow')}${o.support?`<span class="support">${esc(o.support)}</span>`:''}</div>`;
}
function seg(name,opts,val,act){return `<div class="seg" role="group">${opts.map(([v,l,icn])=>`<button class="sl" aria-pressed="${v===val}" data-a="${act}" data-v="${esc(v)}">${v===val?ic('check'):icn?ic(icn):''}${esc(l)}</button>`).join('')}</div>`}
function chip(label,o={}){return `<button class="chip sl ${o.icon||o.pressed?'ic':''} ${o.cls||''}" ${o.pressed!=null?`aria-pressed="${!!o.pressed}"`:''} data-a="${o.a||''}" ${o.data||''}>${o.pressed?ic('check'):o.icon?ic(o.icon):''}${esc(label)}</button>`}
function nutTable(f,q,o={}){
  const rows=NK.filter(n=>!n.micro||f.n[n.k]!=null||o.allMicro).map(n=>{
    const per=f.n[n.k],v=q==null?per:nutOf(f,q,n.k);
    if(n.k==='kcal'&&!showE())return '';
    const cell=x=>x==null?'<span class="na">Sin dato</span>':nv(n.k,x,n.k==='sal'?2:1);
    return `<tr class="${n.sub?'sub':''}"><td>${n.l}</td><td class="r">${cell(per)}</td>${q!=null?`<td class="r"><b>${cell(v)}</b></td>`:''}</tr>`}).join('');
  return `<table class="ntable"><thead><tr><th>Nutriente</th><th class="r">Por 100 ${f.base}</th>${q!=null?`<th class="r">${qtyTxt(q,f)}</th>`:''}</tr></thead><tbody>${rows}</tbody></table>`;
}
const MACROS=[['prot','Proteínas','var(--c-prot)'],['hc','Hidratos','var(--c-hc)'],['gra','Grasas','var(--c-gra)']];
function macroBars(tot,refs){
  return MACROS.map(([k,l,c])=>{const v=tot.vals[k],r=refs[k],p=r?Math.min(100,v/r*100):0;
    return `<div class="macro"><span class="ll row" style="gap:6px"><i class="dotl" style="background:${c}"></i>${l}</span><span class="bm v num">${fmt(v,0)} / ${fmt(r,0)} g${tot.miss[k]?' *':''}</span><div class="lin" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" aria-label="${l}" style="background:var(--surface-container-highest)"><i style="width:${p}%;background:${c}"></i></div></div>`}).join('<div class="mt12"></div>');
}
function ring(v,ref,label){
  const p=ref?Math.min(1,v/ref):0,R=56,C=2*Math.PI*R;
  return `<svg class="ring" viewBox="0 0 132 132" role="img" aria-label="${esc(label)}"><circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--secondary-container)" stroke-width="10"/><circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--primary)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 66 66)"/></svg>`;
}
function fsHeader(title,o={}){
  return `<div class="top-bar">${`<button class="icon-btn sl" data-a="${o.closeA||'fsClose'}" aria-label="${o.back?'Volver':'Cerrar'}">${ic(o.back?'arrow_back':'close')}</button>`}<h1 class="tl title">${esc(title)}</h1>${o.action?`<button class="btn text sl" data-a="${o.action.a}" ${o.action.data||''}>${esc(o.action.label)}</button>`:''}${o.right||''}</div>`;
}

/* ===== Tema (claro/oscuro) ===== */
function isDark(){const t=S.settings.theme;if(t!=='system')return t==='dark';const r=document.documentElement.dataset.theme;if(r==='dark'||r==='light')return r==='dark';return matchMedia('(prefers-color-scheme: dark)').matches}
const logoImg=(h=32)=>`<img class="logo" src="img/${isDark()?'logo-oscuro':'logo'}.webp" alt="Jelcy" style="height:${h}px">`;
const charAv=(who,cls='')=>`<span class="char-av ${who==='n'?'n':'j'} ${cls}" aria-hidden="true"><img src="img/${who==='n'?'nutria-cara':'jelcy-sola'}.webp" alt=""></span>`;
const mascot=(img,title,text,extra='')=>`<div class="mascot"><img src="img/${img}.webp" alt=""><p class="tm t">${esc(title)}</p>${text?`<p class="bm mt8">${esc(text)}</p>`:''}${extra}</div>`;
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S&&S.settings.theme==='system'){render();if(OV.fs.length||OV.sheet)refreshOv()}})}catch(e){}
function applyTheme(){const t=S.settings.theme;document.documentElement.style.colorScheme=t==='system'?'':t}

/* ===== Navegación ===== */
const SECS=[
  {k:'inicio',l:'Inicio',ic:'home',tabs:[['hoy','Hoy'],['historial','Historial'],['evolucion','Evolución']]},
  {k:'plan',l:'Mi plan',ic:'calendar_month',tabs:[['planificacion','Planificación'],['adaptar','Adaptar plan'],['recetas','Recetas y compras']]},
  {k:'alimentos',l:'Alimentos',ic:'nutrition',tabs:[['explorar','Explorar'],['biblioteca','Mi biblioteca'],['despensa','Mi despensa']]},
  {k:'perfil',l:'Perfil',ic:'person',tabs:[['nutricional','Perfil nutricional'],['preferencias','Preferencias'],['memoria','Memoria'],['configuracion','Configuración']]}
];
const SCREENS={};
let lastKey='',scrollMem={};
function render(){
  const v=document.getElementById('view');
  const prevView=lastKey.split('|')[0];
  const key=S.view+'|'+S.sec+'|'+S.tab[S.sec];
  const area=v.querySelector('#content');
  if(area)scrollMem[lastKey]=area.scrollTop;
  if(S.view==='landing')v.innerHTML=renderLanding();
  else if(S.view==='onboarding')v.innerHTML=renderOnboarding();
  else v.innerHTML=renderShell();
  const na=v.querySelector('#content');
  if(na){na.scrollTop=key===lastKey?(scrollMem[key]||0):0;na.onscroll=()=>v.querySelector('.top-bar')?.classList.toggle('scrolled',na.scrollTop>0);na.onscroll()}
  lastKey=key;
  SCREENS[S.sec+':'+S.tab[S.sec]]?.mount?.();
  if(S.view==='onboarding')obMount?.();
  if(S.view==='landing')landingVideoMount?.(prevView!=='landing');
}
function renderShell(){
  const sec=SECS.find(s=>s.k===S.sec),tab=S.tab[S.sec];
  const scr=SCREENS[S.sec+':'+tab];
  const dark=isDark();
  const themeBtn=`<button class="icon-btn sl" data-a="toggleTheme" aria-label="${dark?'Cambiar a tema claro':'Cambiar a tema oscuro'}">${ic(dark?'light_mode':'dark_mode')}</button>`;
  return `<header class="top-bar">${logoImg()}<h1 class="title" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${sec.l}</h1><span class="flex1"></span>${themeBtn}</header>
  <nav class="tabs" role="tablist" aria-label="${sec.l}">${sec.tabs.map(([k,l])=>`<button class="tab sl" role="tab" aria-selected="${k===tab}" data-a="tab" data-v="${k}"><span>${l}</span></button>`).join('')}</nav>
  <main id="content" class="scroll-area has-fab">${scr?scr.render():''}</main>
  <button class="fab fab-chat sl" data-a="chatFab" aria-label="Hablar con nutrIA" title="Hablar con nutrIA"><img src="img/nutria-cara.webp" alt=""></button>
  <nav class="nav-bar" aria-label="Navegación principal">${SECS.map(s=>`<button class="nav-item" data-a="sec" data-v="${s.k}" ${s.k===S.sec?'aria-current="page"':''}><span class="ind">${ic(s.ic)}</span><span class="lbl">${s.l}</span></button>`).join('')}</nav>`;
}
function go(sec,tab){S.view='app';S.sec=sec;if(tab)S.tab[sec]=tab;render()}

/* ===== Acciones (delegación de eventos) ===== */
const A={
  sec:el=>{S.sec=el.dataset.v;render()},
  tab:el=>{S.tab[S.sec]=el.dataset.v;render()},
  fsClose:()=>closeFs(),
  dlgScrim:(el,e)=>{if(e.target===el)closeDialog()},
  sheetScrim:(el,e)=>{if(e.target===el)closeSheet()},
  dlgAct:el=>{const a=OV.dlg.actions[+el.dataset.i];if(a.fn){if(a.fn()===false)return}closeDialog()},
  toggleTheme:()=>{S.settings.theme=isDark()?'light':'dark';applyTheme();render()},
  noop:()=>{}
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');if(!el||!el.dataset.a)return;
  const fn=A[el.dataset.a];if(fn){fn(el,e)}
});
const INP={};
document.addEventListener('input',e=>{const k=e.target.dataset?.in;if(k&&INP[k])INP[k](e.target,e)});
document.addEventListener('change',e=>{const k=e.target.dataset?.ch;if(k&&INP[k])INP[k](e.target,e)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(OV.dlg)closeDialog();else if(OV.sheet)closeSheet();else if(OV.fs.length)closeFs()}
  if(e.key==='Enter'&&e.target.dataset?.enter&&A[e.target.dataset.enter]&&!e.shiftKey){e.preventDefault();A[e.target.dataset.enter](e.target,e)}
});
const val=id=>document.getElementById(id)?.value?.trim()??'';
const numv=id=>{const v=val(id).replace(',','.');return v===''?null:Number(v)};
