/* ===== Alimentos: Explorar / Mi biblioteca / Mi despensa + ficha y calculadora ===== */
const inLib=id=>S.library.find(l=>l.id===id);
const typeIcon=f=>f.type==='comercial'?'storefront':f.type==='personalizado'?'edit_note':'eco';
const avCls=f=>f.type==='comercial'?'t':f.type==='personalizado'?'s':'';
function foodRow(f,o={}){
  const kc=showE()&&f.n.kcal!=null?`${fmt(eVal(f.n.kcal),0)} ${eUnit()}`:'';
  return `<div class="li two" style="padding-right:8px"><button class="row sl" style="flex:1;gap:16px;text-align:left;border-radius:12px;padding:4px 0" data-a="openFood" data-v="${f.id}"><span class="avatar ${avCls(f)}" style="width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex:none">${ic(typeIcon(f),'s18')}</span><span class="body" style="flex:1;display:flex;flex-direction:column"><span class="head">${esc(foodLabel(f))}</span><span class="sup">${esc(o.sub||foodSub(f))}</span></span><span class="trail">${kc}</span></button>${o.trail||''}</div>`;
}

/* ----- Explorar ----- */
function exploreList(){
  const q=aesNorm(S.exploreQ.trim());
  return S.foods.filter(f=>(S.exploreType==='todos'||(S.exploreType==='genericos'?f.type!=='comercial':f.type==='comercial'))&&(!S.exploreCat||f.cat===S.exploreCat)&&(!q||aesNorm(f.name+' '+(f.brand||'')+' '+(CATS[f.cat]||'')).includes(q)));
}
const cmpBtn=f=>`<button class="icon-btn sl" data-a="cmpToggle" data-v="${f.id}" aria-label="${S.compare.includes(f.id)?'Quitar de la comparación':'Añadir a la comparación'}" aria-pressed="${S.compare.includes(f.id)}">${ic(S.compare.includes(f.id)?'check_box':'check_box_outline_blank',S.compare.includes(f.id)?'pri':'')}</button>`;
function exploreResults(){
  const list=exploreList(),q=S.exploreQ.trim(),aesOn=S.exploreType!=='genericos';
  let aes='';
  if(aesOn&&q.length>=2){
    if(!AES.d){aesanLoad().then(()=>{const el=document.getElementById('ex-results');if(el&&S.exploreQ.trim()===q)el.innerHTML=exploreResults()}).catch(()=>{const el=document.getElementById('ex-aes');if(el)el.innerHTML='<p class="bs v" style="padding:8px 16px">No se ha podido cargar el catálogo AESAN. Inténtalo de nuevo.</p>'});
      aes=`<div id="ex-aes"><p class="bs v" style="padding:8px 16px">Buscando en el catálogo AESAN…</p></div>`}
    else{const r=aesanSearch(q,{cat:S.exploreCat,limit:30});
      aes=r.total?`<p class="ls v" style="padding:12px 16px 4px">Productos comerciales · AESAN 2022${r.total>r.items.length?` · ${r.items.length} de ${r.total.toLocaleString('es-ES')}, afina la búsqueda`:''}</p>`+r.items.map(f=>foodRow(f,{trail:cmpBtn(f)})).join(''):''}
  }else if(aesOn&&!q)aes=`<p class="bs v" style="padding:12px 16px">Escribe el nombre o la marca para buscar entre más de 26.000 productos comerciales de AESAN.</p>`;
  const own=list.map(f=>foodRow(f,{trail:cmpBtn(f)})).join('');
  return own||aes?own+aes:mascot('n-explora','Sin resultados','Puedes darlo de alta en Mi biblioteca.');
}
SCREENS['alimentos:explorar']={render(){
  return `<div class="pad"><div class="search">${ic('search')}<input id="ex-q" placeholder="Buscar por nombre, marca o categoría" value="${esc(S.exploreQ)}" data-in="exQ" aria-label="Buscar alimentos">${S.exploreQ?`<button class="icon-btn sl" data-a="exClear" aria-label="Borrar búsqueda">${ic('close')}</button>`:''}</div>
  <div class="chips mt12">${[['todos','Todos'],['genericos','Genéricos'],['comerciales','Comerciales']].map(([v,l])=>chip(l,{a:'exType',pressed:S.exploreType===v,data:`data-v="${v}"`})).join('')}</div></div>
  <div class="chips scroll-x">${Object.entries(CATS).map(([k,l])=>chip(l,{a:'exCat',pressed:S.exploreCat===k,data:`data-v="${k}"`})).join('')}</div>
  <div class="list" id="ex-results">${exploreResults()}</div>
  ${S.compare.length?`<div style="position:sticky;bottom:0;padding:12px 16px;background:var(--surface-container);display:flex;align-items:center;gap:8px"><span class="bm" style="flex:1">${S.compare.length} ${S.compare.length===1?'alimento':'alimentos'} para comparar</span><button class="btn text sl" data-a="cmpClear">Borrar</button><button class="btn filled sl" data-a="cmpOpen" ${S.compare.length<2?'disabled':''}>Comparar</button></div>`:''}`;
}};
INP.exQ=el=>{S.exploreQ=el.value;document.getElementById('ex-results').innerHTML=exploreResults()};
A.exClear=()=>{S.exploreQ='';render()};
A.exType=el=>{S.exploreType=el.dataset.v;render()};
A.exCat=el=>{S.exploreCat=S.exploreCat===el.dataset.v?null:el.dataset.v;render()};
A.cmpToggle=el=>{const id=el.dataset.v;if(S.compare.includes(id))S.compare=S.compare.filter(x=>x!==id);else{if(S.compare.length>=3){snack('Puedes comparar hasta 3 alimentos.');return}S.compare.push(id)}if(OV.fs.length)refreshOv();render()};
A.cmpClear=()=>{S.compare=[];render()};
A.cmpOpen=()=>openFs({render:()=>{
  const fs=S.compare.map(food),mixed=new Set(fs.map(f=>f.base)).size>1;
  return `${fsHeader('Comparador')}<div class="scroll-area pad">${exampleNote()}<p class="bm v mt8">Valores por 100 g o 100 ml, según la ficha de cada alimento.</p>${mixed?`<div class="card ec mt12"><p class="bm">Hay alimentos en gramos y en mililitros. No los convertimos entre sí sin una densidad válida.</p></div>`:''}
  <div style="overflow-x:auto" class="mt16"><table class="ntable"><thead><tr><th>Nutriente</th>${fs.map(f=>`<th class="r">${esc(f.name)}${f.brand?`<br><span class="v">${esc(f.brand)}</span>`:''}<br><span class="v">por 100 ${f.base}</span></th>`).join('')}</tr></thead><tbody>${NK.filter(n=>n.k!=='kcal'||showE()).map(n=>`<tr class="${n.sub?'sub':''}"><td>${n.l}</td>${fs.map(f=>`<td class="r">${f.n[n.k]==null?'<span class="na">Sin dato</span>':nv(n.k,f.n[n.k],n.k==='sal'?2:1)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="bs v mt12">Sal y sodio no son lo mismo: aquí se muestra la sal declarada. Los azúcares forman parte de los hidratos totales.</p></div>`}});

/* ----- Ficha nutricional y calculadora ----- */
let CALC=null;
A.openFood=el=>openFood(el.dataset.v);
function openFood(id){const f=food(id);CALC={id,q:f.portions[0]?.q||100,invK:'prot',invT:null};openFs({render:renderFood})}
function renderFood(){
  const f=food(CALC.id),lib=inLib(f.id),b=userBlocks(f);
  return `${fsHeader(foodLabel(f),{right:`<button class="icon-btn sl" data-a="libToggle" data-v="${f.id}" aria-label="${lib?'Quitar de mi biblioteca':'Guardar en mi biblioteca'}">${ic(lib?'bookmark':'bookmark_add',lib?'f pri':'')}</button>`})}
  <div class="scroll-area">
  <div class="pad">
    <div class="chips"><span class="chip static ic">${ic(typeIcon(f))}${f.type==='comercial'?'Producto comercial':f.type==='personalizado'?'Personalizado':'Genérico'}</span>${f.state&&f.state!=='listo'?`<span class="chip static">${cap(f.state)}</span>`:''}${f.brand?`<span class="chip static">${esc(f.brand)}</span>`:''}</div>
    <p class="bs v mt12">Fuente: ${esc(f.src)} · ${f.dateTxt||`Actualizado el ${shortDate(f.date)} ${pd(f.date).getFullYear()}`}</p>
    ${b.hitAl.length?`<div class="card ec mt12"><p class="tm row">${ic('warning')}Contiene ${esc(b.hitAl.join(', ').toLowerCase())}</p><p class="bm mt8">Has indicado una alergia a este alérgeno.</p></div>`:''}
    <div class="card out mt12">
      <h3 class="ts">Ingredientes</h3><p class="bm ${f.ingredients?'':'v'} mt8">${f.ingredients?esc(f.ingredients):'Sin datos de ingredientes.'}</p>
      <h3 class="ts mt12">Alérgenos</h3><p class="bm mt8">${f.allergens.length?esc(f.allergens.join(', ')):(f.aesan?'<span class="v">Sin datos de alérgenos.</span>':'<span class="v">Ninguno declarado en los datos disponibles.</span>')}</p>
      ${!f.ingredients?`<p class="bs v mt8 row" style="align-items:flex-start">${ic('info','s18')}Comprueba la etiqueta: faltan datos de ingredientes o de posible contaminación cruzada.</p>`:''}
    </div>
  </div>
  <h2 class="tm section-title" style="padding-top:0">Calculadora</h2>
  <div style="padding:0 16px">
    ${f.portions.length?`<div class="chips">${chip('100 '+f.base,{a:'calcPortion',pressed:CALC.q===100,data:'data-q="100"'})}${f.portions.map(p=>chip(p.l,{a:'calcPortion',pressed:CALC.q===p.q,data:`data-q="${p.q}"`})).join('')}</div>`:''}
    <div class="mt12">${tf('calc-q','Cantidad',CALC.q,{type:'number',inputmode:'decimal',suffix:f.base,attrs:'data-in="calcQ"'})}</div>
    ${f.base==='ml'?`<p class="bs v mt8">Este producto se mide en mililitros. No lo convertimos a gramos sin una densidad válida.</p>`:''}
    <div class="card fill mt12" id="calc-res">${CALC.q>0?nutTable(f,CALC.q):'<p class="bm v">Introduce una cantidad mayor que cero.</p>'}</div>
    <p class="bs v mt8">Aporte = valor por 100 ${f.base} × cantidad ÷ 100. Los datos ausentes no se tratan como cero.</p>
    <div class="card out mt16"><h3 class="ts">Cálculo inverso</h3><p class="bs v" style="margin-top:2px">¿Cuánta cantidad necesito para un objetivo?</p>
      <div class="grid2 mt8">${sel('inv-k','Nutriente',NK.filter(n=>!n.micro&&!n.sub&&(n.k!=='kcal'||showE())).map(n=>[n.k,n.l]),CALC.invK,{attrs:'data-ch="invK"'})}${tf('inv-t','Objetivo',CALC.invT??'',{type:'number',inputmode:'decimal',suffix:CALC.invK==='kcal'?'kcal':NK.find(n=>n.k===CALC.invK).u,attrs:'data-in="invT"'})}</div>
      <div class="mt12" id="inv-res">${invResult()}</div></div>
  </div>
  <div class="pad btn-row" style="justify-content:flex-start"><button class="btn filled ic sl" data-a="foodReg">${ic('add','s18')}Registrar consumo</button><button class="btn outlined sl" data-a="cmpToggle" data-v="${f.id}">${S.compare.includes(f.id)?'En comparación':'Comparar'}</button><button class="btn text ic sl" data-a="foodAsk">${ic('forum','s18')}Preguntar</button></div>
  ${lib?`<div class="pad btn-row" style="justify-content:flex-start;padding-top:0"><button class="btn text sl" data-a="foodEdit">Editar o actualizar</button><button class="btn text danger sl" data-a="libRemove" data-v="${f.id}">Quitar de mi biblioteca</button></div>`:''}
  <div style="height:16px"></div></div>`;
}
function invResult(){
  const f=food(CALC.id),t=CALC.invT;
  if(!(t>0))return '<p class="bm v">Introduce un objetivo mayor que cero.</p>';
  const tk=CALC.invK==='kcal'&&S.settings.units==='kj'?t:t;
  const q=inverseQty(f,CALC.invK,tk);
  if(q==null)return `<p class="bm err">No se puede calcular: este alimento no tiene ${NK.find(n=>n.k===CALC.invK).l.toLowerCase()} o su valor es cero.</p>`;
  return `<p class="ts v">Necesitas</p><p class="hs num pri">${fmt(q,0)} ${f.base}</p><p class="bs v">Cantidad = objetivo × 100 ÷ ${fmt(f.n[CALC.invK],1)} (valor por 100 ${f.base})</p>`;
}
INP.calcQ=el=>{CALC.q=Number(el.value.replace(',','.'));document.getElementById('calc-res').innerHTML=CALC.q>0?nutTable(food(CALC.id),CALC.q):'<p class="bm v">Introduce una cantidad mayor que cero.</p>'};
A.calcPortion=el=>{CALC.q=+el.dataset.q;refreshOv()};
INP.invK=el=>{CALC.invK=el.value;refreshOv()};
INP.invT=el=>{CALC.invT=Number(el.value.replace(',','.'));document.getElementById('inv-res').innerHTML=invResult()};
A.foodReg=()=>openRegister({date:TODAY_S,foodId:CALC.id,meal:null})||(REG.q=CALC.q>0?CALC.q:REG.q,refreshOv());
A.foodAsk=()=>{const f=food(CALC.id);openCtxChat(`Estoy viendo la ficha de «${foodLabel(f)}»${f.brand?' de '+f.brand:''} (id ${f.id}).`)};
A.libToggle=el=>{const id=el.dataset.v;if(inLib(id)){S.library=S.library.filter(l=>l.id!==id);snack('Quitado de tu biblioteca')}else{S.library.push({id,hab:false,fav:false});snack('Guardado en tu biblioteca')}refreshOv();render()};
A.libRemove=el=>{const id=el.dataset.v;confirmDlg('¿Quitar de tu biblioteca?','El alimento seguirá en el catálogo, pero dejará de aparecer en tus habituales.','Quitar',()=>{S.library=S.library.filter(l=>l.id!==id);closeFs();render();snack('Quitado de tu biblioteca')},true)};
A.foodEdit=()=>openProductForm(clone(food(CALC.id)),'edit');

/* ----- Mi biblioteca ----- */
SCREENS['alimentos:biblioteca']={render(){
  const F_=S.libFilter;
  const list=S.library.map(l=>({l,f:food(l.id)})).filter(x=>x.f&&(F_==='todos'||(F_==='hab'&&x.l.hab)||(F_==='fav'&&x.l.fav)||(F_==='pers'&&x.f.type==='personalizado')));
  return `<div class="pad"><div class="chips">${[['todos','Todos'],['hab','Habituales'],['fav','Favoritos'],['pers','Personalizados']].map(([v,l])=>chip(l,{a:'libFilter',pressed:F_===v,data:`data-v="${v}"`})).join('')}</div>${exampleNote()}<div class="btn-row mt12" style="justify-content:flex-start"><button class="btn outlined ic sl" data-a="libAdd">${ic('add','s18')}Añadir</button></div></div>
  <div class="list" style="padding-top:0">${list.map(({l,f})=>foodRow(f,{sub:`${f.brand?f.brand+' · ':''}${f.type==='personalizado'?'Personalizado':f.type==='comercial'?'Comercial':'Genérico'} · ${shortDate(f.date)}`,trail:`<button class="icon-btn sl" data-a="libFav" data-v="${f.id}" aria-label="${l.fav?'Quitar de favoritos':'Añadir a favoritos'}">${ic('star',l.fav?'f pri':'')}</button>`})).join('')||mascot('n-vacio','Nada por aquí','No hay alimentos en esta vista.')}</div>
`;
}};
A.libFilter=el=>{S.libFilter=el.dataset.v;render()};
A.libFav=el=>{const l=inLib(el.dataset.v);l.fav=!l.fav;render()};
A.libAdd=()=>sheet({label:'Añadir alimento',render:()=>`<div class="pad"><h2 class="hs">Añadir alimento</h2></div><div class="list" style="padding-top:0">
  <button class="li two sl" data-a="addManual"><span class="lead">${ic('edit_note')}</span><div class="body"><span class="head">Alta manual</span><span class="sup">Introduce los datos de la etiqueta</span></div></button>
  <button class="li two sl" data-a="addScan"><span class="lead">${ic('barcode_scanner')}</span><div class="body"><span class="head">Escanear código de barras</span><span class="sup">Simulado en este prototipo</span></div></button>
  <button class="li two sl" data-a="addPhoto"><span class="lead">${ic('photo_camera')}</span><div class="body"><span class="head">Fotografiar etiqueta</span><span class="sup">Simulado en este prototipo</span></div></button>
  <button class="li two sl" data-a="addSearch"><span class="lead">${ic('search')}</span><div class="body"><span class="head">Buscar en el catálogo</span><span class="sup">Guarda un alimento existente</span></div></button></div>`});
A.addSearch=()=>{closeSheet();go('alimentos','explorar')};
A.addManual=()=>{closeSheet();openProductForm(null,'new')};
function simulatedCapture(kind){
  closeSheet();
  const scan=kind==='scan';
  const sample=scan?{name:'Hummus clásico',brand:'Marca Ejemplo',type:'comercial',base:'g',state:'listo',n:{kcal:310,prot:7,hc:12,azu:0.5,gra:25,sat:2.5,fib:6,sal:1.1,ca:null,fe:null,vitc:null},ingredients:'Garbanzos cocidos, aceite de girasol, tahini (sésamo), zumo de limón, sal, ajo.',allergens:['Sésamo'],portions:[{l:'1 ración (50 g)',q:50}]}
    :{name:'Galletas integrales',brand:'Marca Ejemplo',type:'comercial',base:'g',state:'listo',n:{kcal:450,prot:8,hc:65,azu:null,gra:16,sat:3,fib:9,sal:0.8,ca:null,fe:null,vitc:null},ingredients:null,allergens:['Gluten'],portions:[{l:'3 galletas (30 g)',q:30}]};
  dialog({icon:scan?'barcode_scanner':'photo_camera',title:scan?'Código leído (simulado)':'Etiqueta leída (simulado)',body:`<p>Se han extraído datos de ejemplo${scan?' para el código 8400000000000':''}. Revísalos y confírmalos antes de guardar.</p>${!scan?'<p class="mt8">Algunos campos no se han podido leer y quedan como «sin dato».</p>':''}`,actions:[{label:'Cancelar'},{label:'Revisar datos',fn:()=>openProductForm(sample,'capture')}]});
}
A.addScan=()=>simulatedCapture('scan');
A.addPhoto=()=>simulatedCapture('photo');

let PF=null;
function openProductForm(f,mode){
  PF={mode,orig:f?.id||null,f:f||{name:'',brand:'',type:'personalizado',base:'g',state:'listo',n:{},ingredients:'',allergens:[],portions:[]}};
  openFs({render:renderProductForm});
}
function renderProductForm(){
  const f=PF.f,n=f.n||{};
  const title=PF.mode==='edit'?'Editar alimento':PF.mode==='capture'?'Revisar datos extraídos':'Alta manual';
  return `${fsHeader(title,{action:{label:'Guardar',a:'pfSave'}})}<div class="scroll-area pad">
    ${PF.mode==='capture'?`<div class="card tc mb16"><p class="bm">Datos de ejemplo extraídos de forma simulada. Compruébalos con la etiqueta antes de guardar.</p></div>`:''}
    ${tf('pf-name','Nombre *',f.name)}<div class="mt16">${tf('pf-brand','Marca',f.brand||'')}</div>
    <div class="grid2 mt16">${sel('pf-type','Tipo',[['personalizado','Personalizado'],['comercial','Comercial'],['generico','Genérico']],f.type)}${sel('pf-state','Estado',[['listo','Listo para consumir'],['crudo','Crudo'],['cocido','Cocido'],['escurrido','Escurrido']],f.state)}</div>
    <p class="ll mt16 mb8">Valores por</p>${seg('pfb',[['g','100 g'],['ml','100 ml']],f.base,'pfBase')}
    <div class="grid2 mt16">${tf('pf-pl','Porción (nombre)',f.portions[0]?.l||'')}${tf('pf-pq','Porción (cantidad)',f.portions[0]?.q||'',{type:'number',inputmode:'decimal',suffix:f.base})}</div>
    <h3 class="tm mt24">Información nutricional por 100 ${f.base}</h3><p class="bs v">Deja vacío lo que no aparezca en la etiqueta: se guardará como «sin dato», no como cero.</p>
    <div class="grid2 mt8">${NK.map(k=>tf('pf-n-'+k.k,k.l.replace('de los cuales ','').replace('de las cuales ',''),n[k.k]??'',{type:'number',inputmode:'decimal',step:'any',suffix:k.u})).join('')}</div>
    <div class="tf mt16"><textarea id="pf-ing" placeholder=" ">${esc(f.ingredients||'')}</textarea><label for="pf-ing">Ingredientes</label></div>
    <p class="ll mt16">Alérgenos</p><div class="chips mt8">${[...new Set([...ALERG,'Sésamo',...f.allergens])].map(a=>chip(a,{a:'pfAl',pressed:f.allergens.includes(a),data:`data-v="${esc(a)}"`})).join('')}</div>
    <p id="pf-err" class="bm err mt16"></p><div style="height:24px"></div></div>`;
}
function pfSync(){
  const f=PF.f;f.name=val('pf-name');f.brand=val('pf-brand');f.type=val('pf-type');f.state=val('pf-state');f.ingredients=val('pf-ing')||null;
  const pl=val('pf-pl'),pq=numv('pf-pq');f.portions=pl&&pq>0?[{l:pl,q:pq}]:[];
  f.n={};for(const k of NK)f.n[k.k]=numv('pf-n-'+k.k);
}
A.pfBase=el=>{pfSync();PF.f.base=el.dataset.v;refreshOv()};
A.pfAl=el=>{pfSync();const a=el.dataset.v,al=PF.f.allergens;PF.f.allergens=al.includes(a)?al.filter(x=>x!==a):[...al,a];refreshOv()};
A.pfSave=()=>{
  pfSync();const f=PF.f,errEl=document.getElementById('pf-err'),errs=[];
  if(!f.name)errs.push('El nombre es obligatorio.');
  if(!NK.some(k=>f.n[k.k]!=null))errs.push('Introduce al menos un valor nutricional.');
  if(NK.some(k=>f.n[k.k]!=null&&f.n[k.k]<0))errs.push('Los valores no pueden ser negativos.');
  if(f.n.azu!=null&&f.n.hc!=null&&f.n.azu>f.n.hc)errs.push('Los azúcares no pueden superar los hidratos de carbono.');
  if(f.n.sat!=null&&f.n.gra!=null&&f.n.sat>f.n.gra)errs.push('Las grasas saturadas no pueden superar las grasas totales.');
  if(errs.length){errEl.textContent=errs.join(' ');errEl.scrollIntoView({behavior:'smooth',block:'center'});return}
  const doSave=(targetId)=>{
    const src=PF.mode==='capture'?'Etiqueta (lectura simulada, confirmada)':'Alta manual';
    if(targetId){const ex=food(targetId);Object.assign(ex,{name:f.name,brand:f.brand||null,type:f.type,state:f.state,base:f.base,n:f.n,ingredients:f.ingredients,allergens:f.allergens,portions:f.portions,src:ex.src.includes('ficticio')&&PF.mode==='edit'?'Editado manualmente (ejemplo)':src,date:TODAY_S});if(!inLib(targetId))S.library.push({id:targetId,hab:false,fav:false});closeFs();if(OV.fs.length)refreshOv();render();snack('Alimento actualizado');return}
    const id='u-'+uid();S.foods.push({id,name:f.name,brand:f.brand||null,type:f.type,cat:'platos',grp:'plato',base:f.base,state:f.state,portions:f.portions,ingredients:f.ingredients,allergens:f.allergens,src,date:TODAY_S,n:f.n});
    S.library.push({id,hab:false,fav:false});closeFs();render();snack('Alimento guardado en tu biblioteca','Ver',()=>openFood(id));
  };
  if(PF.mode==='edit'){doSave(PF.orig);return}
  const dup=S.foods.find(x=>x.name.toLowerCase()===f.name.toLowerCase()&&(x.brand||'').toLowerCase()===(f.brand||'').toLowerCase());
  if(dup){dialog({title:'Ya existe un alimento igual',body:`<p>«${esc(dup.name)}»${dup.brand?' de '+esc(dup.brand):''} ya está guardado. ¿Quieres actualizarlo con estos datos o guardarlo como uno nuevo?</p>`,actions:[{label:'Cancelar'},{label:'Guardar nuevo',fn:()=>doSave(null)},{label:'Actualizar',fn:()=>doSave(dup.id)}]});return}
  doSave(null);
};

/* ----- Mi despensa ----- */
SCREENS['alimentos:despensa']={render(){
  return `<div class="pad"><p class="bm v">Tu biblioteca guarda lo habitual; la despensa, lo que tienes ahora. Se usa para sugerir comidas y sustituciones.</p>${exampleNote()}
  <div class="btn-row mt12" style="justify-content:flex-start"><button class="btn tonal ic sl" data-a="pantrySuggest">${ic('auto_awesome','s18')}Sugerir comidas</button><button class="btn outlined ic sl" data-a="pantryAdd">${ic('add','s18')}Añadir</button></div></div>
  <div class="list" style="padding-top:0">${S.pantry.map((p,i)=>{const f=food(p.id);return `<div class="li two"><span class="avatar ${avCls(f)}">${ic(typeIcon(f),'s18')}</span><button class="body sl" style="text-align:left;border-radius:8px" data-a="pantryEdit" data-i="${i}"><span class="head" style="${p.ok?'':'color:var(--on-surface-variant)'}">${esc(foodLabel(f))}</span><span class="sup">${p.ok?(p.qty?esc(p.qty):'Disponible'):'Agotado'}</span></button><input type="checkbox" role="switch" class="switch" data-ch="pantryOk" data-i="${i}" ${p.ok?'checked':''} aria-label="Disponible"></div>`}).join('')||mascot('n-vacio','Tu despensa está vacía','Añade lo que tienes en casa para que te sugiera comidas.')}</div>`;
}};
INP.pantryOk=el=>{S.pantry[+el.dataset.i].ok=el.checked;render()};
A.pantryAdd=()=>dialog({title:'Añadir a la despensa',body:`${sel('pa-f','Alimento',S.foods.filter(f=>!S.pantry.some(p=>p.id===f.id)).map(f=>[f.id,foodLabel(f)+(f.brand?' · '+f.brand:'')]),'')}<div class="mt12"></div>${tf('pa-q','Cantidad (opcional)','',{support:'Por ejemplo: 2 botes, 500 g'})}`,actions:[{label:'Cancelar'},{label:'Añadir',fn:()=>{const id=val('pa-f');if(!id)return false;S.pantry.push({id,qty:val('pa-q'),ok:true});render();snack('Añadido a la despensa')}}]});
A.pantryEdit=el=>{const i=+el.dataset.i,p=S.pantry[i],f=food(p.id);dialog({title:foodLabel(f),body:tf('pe-q','Cantidad (opcional)',p.qty),actions:[{label:'Eliminar',cls:'text danger',fn:()=>{S.pantry.splice(i,1);render();snack('Eliminado de la despensa')}},{label:'Cancelar'},{label:'Guardar',fn:()=>{p.qty=val('pe-q');render()}}]})};
A.pantrySuggest=()=>{
  const have=new Set(S.pantry.filter(p=>p.ok).map(p=>p.id));
  const ranked=S.recipes.filter(r=>!recipeBlocked(r)).map(r=>{const ids=r.items.map(x=>x[0]);const got=ids.filter(id=>have.has(id));return {r,got,miss:ids.filter(id=>!have.has(id)),p:got.length/ids.length}}).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
  sheet({label:'Sugerencias',render:()=>`<div class="pad"><h2 class="hs">Con lo que tienes</h2><p class="bm v mt8">Recetas ordenadas según los ingredientes disponibles en tu despensa.</p></div><div class="list" style="padding-top:0">${ranked.map(x=>`<button class="li three sl" data-a="openRecipe" data-v="${x.r.id}"><span class="avatar">${fmt(x.p*100,0)}%</span><div class="body"><span class="head">${esc(x.r.name)}</span><span class="sup">${x.miss.length?'Te falta: '+esc(x.miss.map(id=>foodLabel(food(id)).toLowerCase()).join(', ')):'Tienes todos los ingredientes'}</span></div></button>`).join('')||'<p class="bm v pad">No hay recetas con tus ingredientes disponibles.</p>'}</div><div class="pad btn-row"><button class="btn text ic sl" data-a="pantryAsk">${ic('forum','s18')}Preguntar a nutrIA</button><button class="btn text sl" data-a="closeSheet">Cerrar</button></div>`});
};
A.pantryAsk=()=>{closeSheet();openCtxChat('Estoy en Mi despensa. Disponible ahora: '+S.pantry.filter(p=>p.ok).map(p=>foodLabel(food(p.id))+(p.qty?` (${p.qty})`:'')).join(', ')+'.')};
