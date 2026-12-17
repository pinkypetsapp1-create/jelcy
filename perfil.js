/* ===== Perfil: Perfil nutricional / Preferencias / Memoria / Configuración ===== */
SCREENS['perfil:nutricional']={render(){
  const p=S.profile,r=p.refs;
  return `<div class="pad">
    ${exampleNote()}
    <div class="card elev mt12">
      <h3 class="tm">Datos físicos</h3>
      <div class="grid2 mt12">${[['Edad',p.edad+' años'],['Peso',S.settings.showWeight?fmt(p.peso,1)+' kg':'Oculto'],['Altura',p.altura+' cm'],['Sexo biológico',p.sexo||'Sin indicar']].map(([l,v])=>`<div><p class="bs v">${l}</p><p class="tm">${esc(v)}</p></div>`).join('')}</div>
    </div>
    <div class="card out mt12">
      <div class="kv bm"><span class="v">Objetivo</span><span>${esc(p.objetivo)}</span></div>
      <div class="kv bm"><span class="v">Trabajo</span><span>${esc(p.trabajo||'—')}</span></div>
      <div class="kv bm"><span class="v">Movimiento cotidiano</span><span>${esc(p.movimiento||'—')}</span></div>
      <div class="kv bm"><span class="v">Ejercicio</span><span>${esc([p.ejercicio,p.frecuencia,p.intensidad&&'intensidad '+p.intensidad.toLowerCase()].filter(Boolean).join(', ')||'—')}</span></div>
    </div>
    <div class="card pc mt12">
      <div class="row" style="gap:12px">${charAv('j','sm')}<div style="flex:1"><h3 class="tm">Referencias estimadas</h3><p class="bs v">Jelcy controla tus datos y referencias</p></div><button class="icon-btn sl" data-a="refsInfo" aria-label="Cómo se calculan" style="color:inherit">${ic('info')}</button></div>
      <div class="grid2 mt8">${[showE()?['Energía',E(r.kcal)]:null,['Proteínas',r.prot+' g'],['Hidratos',r.hc+' g'],['Grasas',r.gra+' g'],['Fibra',r.fib+' g']].filter(Boolean).map(([l,v])=>`<div><p class="bs v">${l}</p><p class="tm num">${v}</p></div>`).join('')}</div>
      <p class="bs v mt12">Próxima revisión: ${shortDate(p.revision)} ${pd(p.revision).getFullYear()}</p>
    </div>
    <div class="btn-row mt16" style="justify-content:flex-start"><button class="btn filled ic sl" data-a="profEdit">${ic('edit','s18')}Editar datos</button><button class="btn outlined sl" data-a="profAdapt">Solicitar adaptación del plan</button></div>
  </div>`;
}};
A.refsInfo=()=>dialog({title:'Referencias estimadas',body:'<div class="md"><p>Son estimaciones orientativas, no mediciones exactas.</p><p>Las ecuaciones energéticas, los factores de actividad y los criterios de distribución deben seleccionarse y validarse con profesionales. En este prototipo los valores son de ejemplo y no se ha aplicado ninguna ecuación.</p></div>',actions:[{label:'Entendido'}]});
A.profAdapt=()=>proposeReview('Solicitud desde el perfil');
A.profEdit=()=>{
  const p=S.profile;
  openFs({render:()=>`${fsHeader('Editar perfil',{action:{label:'Guardar',a:'profSave'}})}<div class="scroll-area pad">
    <div class="grid2">${tf('pr-edad','Edad',p.edad,{type:'number',suffix:'años'})}${tf('pr-alt','Altura',p.altura,{type:'number',suffix:'cm'})}</div>
    <div class="grid2 mt16">${tf('pr-peso','Peso',p.peso,{type:'number',step:'0.1',suffix:'kg'})}${sel('pr-sexo','Sexo biológico',['Mujer','Hombre'],p.sexo)}</div>
    <p class="bs v mt8">El sexo biológico lo piden algunas ecuaciones energéticas, pendientes de validar con profesionales.</p>
    <div class="mt16">${sel('pr-obj','Objetivo',['Mejorar hábitos','Mantener peso','Ganar masa muscular','Perder peso','Rendimiento',...(['Mejorar hábitos','Mantener peso','Ganar masa muscular','Perder peso','Rendimiento'].includes(p.objetivo)?[]:[p.objetivo])],p.objetivo)}</div>
    <div class="mt16">${sel('pr-trab','Trabajo',['Sedentario','Activo'],p.trabajo)}</div>
    <div class="mt16">${sel('pr-mov','Movimiento cotidiano',['Poco movimiento','Camino a diario','Muy activo'],p.movimiento)}</div>
    <div class="mt16">${sel('pr-ej','Ejercicio',['Ninguno','Fuerza','Cardio','Mixto','Deporte de equipo'],p.ejercicio)}</div>
    <div class="grid2 mt16">${sel('pr-frec','Frecuencia',['1 día por semana','2 días por semana','3 días por semana','4 días por semana','5 o más días por semana'],p.frecuencia)}${sel('pr-int','Intensidad',['Baja','Moderada','Alta'],p.intensidad)}</div>
    <p class="bs v mt16">Los cambios relevantes generan una propuesta de revisión del plan; nunca lo modifican en silencio.</p>
  </div>`});
};
A.profSave=()=>{
  const p=S.profile,old=clone(p);
  const edad=numv('pr-edad'),alt=numv('pr-alt'),peso=numv('pr-peso');
  if(!(edad>0)||!(alt>0)||!(peso>0)){snack('Revisa edad, altura y peso.');return}
  if(edad<18){dialog({title:'Fuera de alcance',body:'<p>Esta plataforma está pensada para personas adultas. Te recomendamos consultar con un profesional sanitario.</p>',actions:[{label:'Entendido'}]});return}
  Object.assign(p,{edad,altura:alt,peso,sexo:val('pr-sexo'),objetivo:val('pr-obj'),trabajo:val('pr-trab'),movimiento:val('pr-mov'),ejercicio:val('pr-ej'),frecuencia:val('pr-frec'),intensidad:val('pr-int')});
  closeFs();
  const relevant=['objetivo','trabajo','movimiento','ejercicio','frecuencia','intensidad','edad','altura','sexo'].some(k=>old[k]!==p[k])||Math.abs(old.peso-p.peso)>=2;
  if(peso!==old.peso)S.weights.push({date:TODAY_S,kg:peso});
  render();
  if(relevant)proposeReview('Cambio en el perfil');else snack('Perfil guardado. Las fluctuaciones puntuales no cambian tu plan.');
};

/* ----- Preferencias ----- */
const PREF_LISTS=[['gustos','Gustos','favorite'],['rechazados','Alimentos que no quieres','do_not_disturb_on'],['alergias','Alergias','warning'],['intolerancias','Intolerancias','report'],['restricciones','Restricciones','rule']];
SCREENS['perfil:preferencias']={render(){
  const pr=S.prefs;
  return `<div class="pad">${exampleNote()}</div>
  ${PREF_LISTS.map(([k,l,i])=>`<div style="padding:0 16px 16px"><div class="row"><span class="v">${ic(i)}</span><h3 class="tm" style="flex:1">${l}</h3><button class="btn text ic sl" data-a="prefAdd" data-k="${k}">${ic('add','s18')}Añadir</button></div><div class="chips mt8">${pr[k].length?pr[k].map((v,j)=>`<span class="chip input static">${esc(v)}<button class="x sl" data-a="prefDel" data-k="${k}" data-i="${j}" aria-label="Eliminar ${esc(v)}">${ic('close','s18')}</button></span>`).join(''):'<p class="bm v">Nada indicado.</p>'}</div></div><hr class="divider inset">`).join('')}
  <div class="list">
    <button class="li two sl" data-a="prefEdit" data-k="patron"><span class="lead">${ic('restaurant')}</span><div class="body"><span class="head">Patrón alimentario</span><span class="sup">${esc(pr.patron||'Sin indicar')}</span></div>${ic('edit','s18 v')}</button>
    <button class="li two sl" data-a="prefEdit" data-k="presupuesto"><span class="lead">${ic('savings')}</span><div class="body"><span class="head">Presupuesto</span><span class="sup">${esc(pr.presupuesto||'Sin indicar')}</span></div>${ic('edit','s18 v')}</button>
    <button class="li two sl" data-a="prefEdit" data-k="tiempo"><span class="lead">${ic('timer')}</span><div class="body"><span class="head">Tiempo para cocinar</span><span class="sup">${esc(pr.tiempo||'Sin indicar')}</span></div>${ic('edit','s18 v')}</button>
    <button class="li two sl" data-a="prefHours"><span class="lead">${ic('schedule')}</span><div class="body"><span class="head">Horarios</span><span class="sup num">${MEALS.map(m=>`${m.l} ${pr.horarios[m.k]}`).join(' · ')}</span></div>${ic('edit','s18 v')}</button>
  </div>`;
}};
A.prefAdd=el=>{const k=el.dataset.k,l=PREF_LISTS.find(x=>x[0]===k)[1];dialog({title:'Añadir a '+l.toLowerCase(),body:tf('pa-v','Escribe uno','',{attrs:'data-enter="prefAddOk"'}),actions:[{label:'Cancelar'},{label:'Añadir',fn:()=>prefAddDo(k)}]})};
A.prefAddOk=()=>{const k=PREF_LISTS.find(x=>OV.dlg.title.endsWith(x[1].toLowerCase()))?.[0];if(k&&prefAddDo(k)!==false)closeDialog()};
function prefAddDo(k){const v=val('pa-v');if(!v)return false;if(S.prefs[k].some(x=>x.toLowerCase()===v.toLowerCase())){snack('Ya está en la lista.');return false}S.prefs[k].push(v);render();snack(k==='alergias'?'Alergia añadida. Se tendrá en cuenta en alimentos, recetas y sustituciones.':'Preferencia añadida')}
A.prefDel=el=>{const k=el.dataset.k,i=+el.dataset.i,v=S.prefs[k][i];S.prefs[k].splice(i,1);render();snack(`«${v}» eliminado`,'Deshacer',()=>{S.prefs[k].splice(i,0,v);render()})};
A.prefEdit=el=>{const k=el.dataset.k;const O={patron:['Patrón alimentario',['Omnívoro','Vegetariano','Vegano','Pescetariano','Otro']],presupuesto:['Presupuesto',['Bajo','Medio','Alto']],tiempo:['Tiempo para cocinar',['15 min o menos','30 min o menos','Hasta 1 hora','Más de 1 hora']]}[k];
  dialog({title:O[0],body:`<div class="list" style="padding:0">${O[1].map(o=>`<label class="li" style="padding:0;min-height:48px;cursor:pointer"><input type="radio" class="rb" name="pe-r" value="${o}" ${S.prefs[k]===o?'checked':''}><span class="bl">${o}</span></label>`).join('')}</div>`,actions:[{label:'Cancelar'},{label:'Aceptar',fn:()=>{const v=document.querySelector('input[name=pe-r]:checked')?.value;if(v){S.prefs[k]=v;render()}}}]})};
A.prefHours=()=>dialog({title:'Horarios',body:`<div class="grid2">${MEALS.map(m=>tf('ph-'+m.k,m.l,S.prefs.horarios[m.k],{type:'time'})).join('')}</div>`,actions:[{label:'Cancelar'},{label:'Guardar',fn:()=>{for(const m of MEALS){const v=val('ph-'+m.k);if(v)S.prefs.horarios[m.k]=v}render();snack('Horarios actualizados')}}]});

/* ----- Memoria ----- */
SCREENS['perfil:memoria']={render(){
  const kinds=['Preferencia aprendida','Contexto','Producto habitual'];
  const hab=S.library.filter(l=>l.hab).map(l=>food(l.id)).filter(Boolean);
  return `<div class="pad">
    <div class="row mb16" style="gap:12px"><img src="img/n-recuerda.webp" alt="" style="height:56px;width:auto;flex:none"><p class="bm v">nutrIA recuerda lo que le pides para personalizar sus respuestas. Aquí puedes revisarlo, corregirlo o borrarlo.</p></div>
    <div class="card out row" style="gap:16px"><div style="flex:1"><p class="tm">Permitir que nutrIA recuerde</p><p class="bm v">Si lo desactivas, nutrIA solo podrá aplicar preferencias para hoy.</p></div><input type="checkbox" role="switch" class="switch" data-ch="memOn" ${S.memoryOn?'checked':''} aria-label="Permitir memoria"></div>
    ${exampleNote()}
  </div>
  ${kinds.map(k=>{const items=S.memory.filter(m=>m.kind===k);return `<h3 class="ts v section-title" style="padding-top:0">${k==='Preferencia aprendida'?'Preferencias aprendidas':k==='Contexto'?'Contexto guardado':'Productos mencionados'}</h3><div class="list" style="padding-top:0">${items.length?items.map(m=>`<div class="li two" style="padding-right:8px"><span class="lead">${ic(k==='Contexto'?'info':k==='Producto habitual'?'inventory_2':'psychology')}</span><div class="body"><span class="bm" style="color:var(--on-surface)">${esc(m.text)}</span><span class="bs v">${esc(m.origin)} · ${shortDate(m.date)}</span></div><button class="icon-btn sl" data-a="memEdit" data-v="${m.id}" aria-label="Corregir">${ic('edit')}</button><button class="icon-btn sl" data-a="memDel" data-v="${m.id}" aria-label="Eliminar">${ic('delete')}</button></div>`).join(''):'<p class="bm v" style="padding:0 16px 8px">Nada guardado.</p>'}</div>`}).join('')}
  <h3 class="ts v section-title" style="padding-top:0">Productos habituales</h3>
  <div class="list" style="padding-top:0">${hab.length?hab.map(f=>`<div class="li two" style="padding-right:8px"><span class="lead">${ic('bookmark')}</span><div class="body"><span class="head">${esc(foodLabel(f))}</span><span class="sup">${esc(foodSub(f))}</span></div><button class="btn text sl" data-a="memHab" data-v="${f.id}">Quitar</button></div>`).join(''):'<p class="bm v" style="padding:0 16px 8px">No hay productos habituales.</p>'}</div>
  <div class="pad"><button class="btn outlined sl" data-a="memClear" ${S.memory.length?'':'disabled'} style="color:var(--error)">Borrar toda la memoria</button></div>`;
}};
INP.memOn=el=>{S.memoryOn=el.checked;render();snack(el.checked?'nutrIA podrá recordar preferencias':'nutrIA ya no guardará nuevas preferencias')};
A.memEdit=el=>{const m=S.memory.find(x=>x.id===el.dataset.v);dialog({title:'Corregir',body:`<div class="tf"><textarea id="me-t" placeholder=" ">${esc(m.text)}</textarea><label for="me-t">Texto recordado</label></div>`,actions:[{label:'Cancelar'},{label:'Guardar',fn:()=>{const v=val('me-t');if(!v)return false;m.text=v;m.origin='Corregido por ti';m.date=TODAY_S;render();snack('Memoria corregida')}}]})};
A.memDel=el=>{const id=el.dataset.v;confirmDlg('¿Eliminar este recuerdo?','nutrIA dejará de tenerlo en cuenta.','Eliminar',()=>{S.memory=S.memory.filter(m=>m.id!==id);render();snack('Recuerdo eliminado')},true)};
A.memHab=el=>{const l=inLib(el.dataset.v);if(l)l.hab=false;render();snack('Quitado de habituales')};
A.memClear=()=>confirmDlg('¿Borrar toda la memoria?','Se eliminarán todas las preferencias y el contexto aprendidos por nutrIA. No afecta a tu biblioteca.','Borrar',()=>{S.memory=[];render();snack('Memoria borrada')},true);

/* ----- Configuración ----- */
function swRow(label,sup,ch,checked){return `<div class="li two"><div class="body"><span class="head">${label}</span>${sup?`<span class="sup">${sup}</span>`:''}</div><input type="checkbox" role="switch" class="switch" data-ch="${ch}" ${checked?'checked':''} aria-label="${esc(label)}"></div>`}
SCREENS['perfil:configuracion']={render(){
  const st=S.settings;
  return `<h3 class="ts v section-title">Cuenta</h3>
  <div class="list" style="padding-top:0"><div class="li two"><span class="lead">${ic('mail')}</span><div class="body"><span class="head">Correo electrónico</span><span class="sup">usuario@ejemplo.com (ejemplo)</span></div></div><button class="li sl" data-a="cfgPass"><span class="lead">${ic('lock')}</span><div class="body"><span class="head">Cambiar contraseña</span></div>${ic('chevron_right','v')}</button></div>
  <hr class="divider">
  <h3 class="ts v section-title">Visualización</h3>
  <div style="padding:0 16px"><p class="ll mb8">Unidad de energía</p>${seg('un',[['kcal','kcal'],['kj','kJ']],st.units,'cfgUnits')}<p class="ll mt16 mb8">Tema</p>${seg('th',[['system','Sistema'],['light','Claro'],['dark','Oscuro']],st.theme,'cfgTheme')}</div>
  <div class="list">${swRow('Mostrar calorías','Puedes ocultar la energía en toda la app','cfgKcal',st.showKcal)}${swRow('Mostrar peso','Oculta el peso en Perfil y Evolución','cfgWeight',st.showWeight)}</div>
  <hr class="divider">
  <h3 class="ts v section-title">Notificaciones</h3>
  <div class="list" style="padding-top:0">${swRow('Recordatorio de comidas','Antes de cada comida prevista','cfgN-comidas',st.notif.comidas)}${swRow('Revisión del plan','Cuando se acerque la fecha de revisión','cfgN-revision',st.notif.revision)}${swRow('Resumen semanal','Más recordatorios en próximas fases','cfgN-resumen',st.notif.resumen)}</div>
  <hr class="divider">
  <h3 class="ts v section-title">Privacidad y datos</h3>
  <div class="list" style="padding-top:0">${swRow('Consentimiento para datos de salud','Necesario para guardar perfil y registros','cfgConsent',st.consent)}
    <button class="li sl" data-a="footLink" data-v="Privacidad"><span class="lead">${ic('policy')}</span><div class="body"><span class="head">Política de privacidad</span></div>${ic('chevron_right','v')}</button>
    <button class="li two sl" data-a="cfgExport"><span class="lead">${ic('download')}</span><div class="body"><span class="head">Exportar mis datos</span><span class="sup">Copia tus datos en formato JSON</span></div></button>
    <button class="li two sl" data-a="cfgDelete"><span class="lead err">${ic('delete_forever')}</span><div class="body"><span class="head err">Eliminar mis datos</span><span class="sup">Borra perfil, registros, plan y memoria</span></div></button></div>
  <hr class="divider">
  <div class="row section-title" style="gap:12px"><img src="img/n-ayuda.webp" alt="" style="height:40px;width:auto"><h3 class="ts v">Ayuda</h3></div>
  <div class="list" style="padding-top:0">
    <button class="li sl" data-a="helpMeto"><span class="lead">${ic('science')}</span><div class="body"><span class="head">Metodología</span></div>${ic('chevron_right','v')}</button>
    <button class="li sl" data-a="helpSources"><span class="lead">${ic('menu_book')}</span><div class="body"><span class="head">Fuentes</span></div>${ic('chevron_right','v')}</button>
    <button class="li sl" data-a="footLink" data-v="Alcance nutricional"><span class="lead">${ic('health_and_safety')}</span><div class="body"><span class="head">Límites y alcance</span></div>${ic('chevron_right','v')}</button>
  </div>
  <div class="pad"><button class="btn outlined ic sl" data-a="logout">${ic('logout','s18')}Cerrar sesión</button></div>`;
}};
A.cfgUnits=el=>{S.settings.units=el.dataset.v;render()};
A.cfgTheme=el=>{S.settings.theme=el.dataset.v;applyTheme();render()};
INP.cfgKcal=el=>{S.settings.showKcal=el.checked;render()};
INP.cfgWeight=el=>{S.settings.showWeight=el.checked;render()};
['comidas','revision','resumen'].forEach(k=>{INP['cfgN-'+k]=el=>{S.settings.notif[k]=el.checked}});
INP.cfgConsent=el=>{if(!el.checked){el.checked=true;confirmDlg('¿Retirar el consentimiento?','Sin él no podríamos guardar tu perfil, tus registros ni tu plan. En este prototipo no se elimina nada automáticamente.','Retirar',()=>{S.settings.consent=false;render();snack('Consentimiento retirado')},true)}else{S.settings.consent=true;render()}};
A.cfgPass=()=>dialog({title:'Cambiar contraseña',body:`${tf('cp-a','Contraseña actual','',{type:'password'})}<div class="mt12"></div>${tf('cp-n','Nueva contraseña','',{type:'password',support:'Mínimo 8 caracteres'})}<div class="mt12"></div>${tf('cp-r','Repite la nueva contraseña','',{type:'password'})}`,actions:[{label:'Cancelar'},{label:'Guardar',fn:()=>{const a=val('cp-a'),n=val('cp-n'),r=val('cp-r');if(!a||n.length<8){snack('La nueva contraseña debe tener al menos 8 caracteres.');return false}if(n!==r){snack('Las contraseñas no coinciden.');return false}snack('Contraseña actualizada (demostración)')}}]});
A.cfgExport=()=>{const data={perfil:S.profile,preferencias:S.prefs,memoria:S.memory,plan:S.plan,registros:S.logs,biblioteca:S.library,despensa:S.pantry,nota:'Datos de ejemplo ficticios'};const txt=JSON.stringify(data,null,2);dialog({title:'Exportar mis datos',body:`<p class="mb8">${fmt(txt.length/1024,0)} KB en formato JSON. Pulsa Copiar para llevártelos.</p>`,actions:[{label:'Cerrar'},{label:'Copiar',fn:()=>{navigator.clipboard?.writeText(txt).then(()=>snack('Datos copiados'),()=>snack('No se pudo copiar'))}}]})};
A.cfgDelete=()=>confirmDlg('¿Eliminar todos tus datos?','Se borrarán tu perfil, registros, plan, biblioteca y memoria, y volverás a la página de inicio.','Eliminar',()=>{const theme=S.settings.theme;S=freshState();S.settings.theme=theme;OV.fs=[];render();snack('Datos eliminados')},true);
A.logout=()=>confirmDlg('¿Cerrar sesión?','Volverás a la página pública.','Cerrar sesión',()=>{S.view='landing';S.session=false;OV.fs=[];render()});
A.helpMeto=()=>dialog({title:'Metodología',body:'<div class="md"><p>El motor de cálculo es determinista: calcula y valida unidades. La base de datos conserva valores y versiones. La IA interpreta y explica, pero no es la fuente de verdad numérica.</p><p>Aporte de una porción = valor por 100 × cantidad ÷ 100. Cantidad para un objetivo = objetivo × 100 ÷ valor por 100, si el valor es positivo y conocido.</p><p>No se convierten gramos a mililitros sin densidad válida, los datos ausentes no cuentan como cero, y se distingue sal de sodio y azúcares de hidratos totales.</p><p>La metodología científica concreta está pendiente de validación profesional.</p></div>',actions:[{label:'Cerrar'}]});
A.helpSources=()=>dialog({title:'Fuentes',body:`<div class="md"><p>Fuentes candidatas, pendientes de revisar cobertura, licencias y vigencia antes de integrarlas:</p><ul>${[['OMS','https://www.who.int/'],['EFSA','https://www.efsa.europa.eu/'],['AESAN','https://www.aesan.gob.es/'],['BEDCA','https://www.bedca.net/'],['USDA FoodData Central','https://fdc.nal.usda.gov/']].map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul><p>Además: libros especializados con derechos de uso y estudios revisados por pares. Para marcas concretas se priorizan las etiquetas y los fabricantes identificados.</p><p>En este prototipo todos los valores son ejemplos ficticios.</p></div>`,actions:[{label:'Cerrar'}]});
