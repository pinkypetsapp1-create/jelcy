/* ===== Web pública (landing con anclas) ===== */
function renderLanding(){
  return `<div class="scroll-area" id="landing" style="display:flex;flex-direction:column">
  <header class="top-bar">${logoImg()}<span class="flex1"></span><button class="icon-btn sl" data-a="toggleTheme" aria-label="${isDark()?'Cambiar a tema claro':'Cambiar a tema oscuro'}">${ic(isDark()?'light_mode':'dark_mode')}</button></header>
  <section class="hero" style="padding-bottom:0;overflow:hidden;display:flex;flex-direction:column;border-radius:28px 28px 0 0;flex:1 1 auto;min-height:0">
    <div style="flex:none"><p class="tagline">TU NUTRICIÓN, A TU RITMO</p>
    <h1 class="hm mt12">Una alimentación que se adapta a tus necesidades, tus alimentos y tu vida.</h1>
    <p class="bl mt16">Crea o incorpora tu plan nutricional, adáptalo a tu día a día y trasládalo a los alimentos que de verdad consumes.</p>
    <div class="row wrap mt24"><button class="btn filled sl" data-a="start">Empezar</button><button class="btn outlined sl" data-a="login" style="background:var(--surface)">Iniciar sesión</button></div>
    </div><div class="hero-ill" style="margin-top:24px;flex:1 1 0;min-height:120px;position:relative"><div class="hero-video"><video id="landing-video" src="${isDark()?'img/landing-oscuro.mp4':'img/landing-claro.mp4'}" autoplay playsinline preload="auto" aria-label="Vídeo de Jelcy, la nutricionista de la app, que saluda junto a nutrIA, su nutria"></video><button class="icon-btn tonal sl hero-mute" data-a="landingMute" aria-label="${LV.muted?'Activar el sonido del vídeo':'Silenciar el vídeo'}">${ic(LV.muted?'volume_off':'volume_up')}</button></div></div>
  </section>
  </div>`;
}
A.anchor=el=>document.getElementById(el.dataset.v)?.scrollIntoView({behavior:'smooth'});
A.footLink=el=>{
  const l=el.dataset.v;
  if(l==='Alcance nutricional'){dialog({title:l,body:`<div class="md"><p>La plataforma ofrece orientación general para personas adultas y no sustituye la atención profesional.</p><p>Queda fuera de su alcance: menores, diagnóstico, tratamiento de patologías, dietas terapéuticas y la modificación autónoma de prescripciones profesionales.</p><p>Embarazo, lactancia, antecedentes de trastornos alimentarios y otras situaciones que requieran atención individualizada activan límites de seguridad y la recomendación de consultar con un profesional.</p></div>`,actions:[{label:'Cerrar'}]});return}
  dialog({title:l,body:'<p>Contenido pendiente de redactar.</p>',actions:[{label:'Cerrar'}]});
};
/* Vídeo de la landing: se reproduce desde el principio cada vez que se entra en la landing, una sola vez, y se queda en el último fotograma (cambiar de tema no lo reinicia). Intenta reproducirse con sonido; si el navegador lo bloquea, sigue silenciado y el botón permite activarlo */
const LV={muted:false,t:0,ended:false};
function landingVideoMount(entering){
  const v=document.getElementById('landing-video');if(!v)return;
  if(entering){LV.t=0;LV.ended=false;if(!LV.userSet)LV.muted=false}
  v.muted=LV.muted;
  const t0=LV.t;
  v.onended=()=>{LV.ended=true};
  if(LV.ended){v.autoplay=false;v.pause();v.addEventListener('loadedmetadata',()=>{v.currentTime=v.duration},{once:true});return}
  if(t0)v.addEventListener('loadedmetadata',()=>{v.currentTime=t0},{once:true});
  v.ontimeupdate=()=>{if(v.readyState>0&&!(t0&&v.currentTime<0.05))LV.t=v.currentTime};
  v.play().catch(()=>{LV.muted=true;v.muted=true;landingMuteBtn();v.play().catch(()=>{})});
}
function landingMuteBtn(){
  const b=document.querySelector('.hero-mute');if(!b)return;
  b.setAttribute('aria-label',LV.muted?'Activar el sonido del vídeo':'Silenciar el vídeo');
  b.innerHTML=ic(LV.muted?'volume_off':'volume_up');
}
A.landingMute=()=>{const v=document.getElementById('landing-video');LV.muted=!LV.muted;LV.userSet=true;if(v){v.muted=LV.muted;if(v.paused&&!LV.ended)v.play().catch(()=>{})}landingMuteBtn()};
A.login=()=>dialog({title:'Iniciar sesión',body:`<p class="mb8">Acceso de demostración con datos de ejemplo ficticios.</p>${tf('lg-mail','Correo electrónico','usuario@ejemplo.com',{type:'email'})}<div class="mt12"></div>${tf('lg-pass','Contraseña','demo1234',{type:'password'})}`,actions:[{label:'Cancelar'},{label:'Entrar',fn:()=>{S.session=true;go('inicio','hoy')}}]});
A.start=()=>{
  if(S.ob&&S.ob.step>0){dialog({title:'¿Continuar donde lo dejaste?',body:'<p>Tienes un onboarding a medias guardado.</p>',actions:[{label:'Empezar de nuevo',fn:()=>{S.ob=newOb();S.view='onboarding';render()}},{label:'Continuar',fn:()=>{S.view='onboarding';render()}}]});return}
  S.ob=newOb();S.view='onboarding';render();
};

/* ===== Onboarding híbrido ===== */
function newOb(){return {step:0,route:null,returnTo:null,err:null,data:{objetivos:[],edad:'',peso:'',altura:'',sexo:'',alergias:[],otrasAlergias:'',intolerancias:'',restrProf:'',situaciones:[],trabajo:'',movimiento:'',ejercicio:'',frecuencia:'',intensidad:'',ncomidas:'4',horarios:{desayuno:'08:00',comida:'14:00',merienda:'17:30',cena:'21:00'},habitual:'',dificultades:[],patron:'',gustos:'',rechazados:'',presupuesto:'',tiempo:'',disponibilidad:'',meals:{desayuno:[],comida:[],merienda:[],cena:[]},mealNames:{},imported:false,profesional:'',reglas:'',revisionProf:''}}}
const ROUTES={
  crear:['ruta','objetivos','fisico','seguridad','actividad','habitos','preferencias','contexto','validacion','resultado'],
  tengo:['ruta','objetivos','fisico','seguridad','incorporar','restricciones','validacion','resumen'],
  explorar:['ruta','explorar']
};
const SKIPPABLE={crear:['actividad','habitos','preferencias','contexto'],tengo:['objetivos','fisico'],explorar:[]};
const obSteps=()=>ROUTES[S.ob.route||'crear'];
const obCur=()=>obSteps()[S.ob.step];
const SITS=['Embarazo','Lactancia','Antecedentes de trastornos alimentarios','Patología que requiere una dieta terapéutica'];
const ALERG=['Gluten','Leche','Huevo','Pescado','Frutos de cáscara','Soja'];

function botSay(text,sub,who='n'){return `<div class="ob-bot">${charAv(who)}<div class="bubble bot"><p class="bl" style="font-size:16px;line-height:24px">${text}</p>${sub?`<p class="bm v mt8">${sub}</p>`:''}</div></div>`}
function chipGroup(field,opts,multi=true){const cur=S.ob.data[field];return `<div class="chips mt16">${opts.map(o=>chip(o,{a:'obChip',pressed:multi?cur.includes(o):cur===o,data:`data-f="${field}" data-v="${esc(o)}" data-m="${multi?1:0}"`})).join('')}</div>`}

function renderOnboarding(){
  const ob=S.ob,steps=obSteps(),cur=obCur(),d=ob.data;
  const total=ob.route?steps.length:1,n=ob.step+1;
  let body='';
  switch(cur){
    case 'ruta':
      body=botSay('¡Hola! Soy nutrIA, la compañera de Jelcy. Te acompaño para preparar tu espacio. ¿Cómo quieres empezar?','Podrás retroceder, corregir y guardar tu progreso en cualquier momento.')+
      `<div class="stack mt16">${[['crear','add_circle','Crear mi plan','Te hago unas preguntas, estimo tus necesidades y te muestro una propuesta orientativa.'],['tengo','assignment','Ya tengo un plan','Incorporas el plan de tu profesional manteniendo su origen y sus restricciones.'],['explorar','explore','Explorar y aprender','Consultas generales y herramientas básicas, sin completar todo el perfil.']].map(([k,i,t,s])=>`<button class="choice sl" aria-pressed="${ob.route===k}" data-a="obRoute" data-v="${k}">${ic(i)}<span><span class="tm" style="display:block">${t}</span><span class="bm v" style="display:block">${s}</span></span></button>`).join('')}</div>`;break;
    case 'objetivos':
      body=botSay('¿Qué te gustaría conseguir?','Puedes elegir varios. No hace falta que tu objetivo esté centrado en el peso.')+chipGroup('objetivos',['Mejorar hábitos','Mantener peso','Ganar masa muscular','Perder peso','Rendimiento']);break;
    case 'fisico':
      body=botSay('Ahora unos datos físicos.','Los usamos para estimar tus necesidades. El sexo biológico lo piden algunas ecuaciones energéticas; la ecuación concreta está pendiente de validar con profesionales.')+
      `<div class="mt16">${tf('ob-edad','Edad',d.edad,{type:'number',inputmode:'numeric',suffix:'años',min:0})}<div class="grid2 mt16">${tf('ob-peso','Peso',d.peso,{type:'number',inputmode:'decimal',suffix:'kg',step:'0.1'})}${tf('ob-altura','Altura',d.altura,{type:'number',inputmode:'numeric',suffix:'cm'})}</div><p class="ll mt16 mb8">Sexo biológico</p>${seg('sexo',[['Mujer','Mujer'],['Hombre','Hombre']],d.sexo,'obSexo')}</div>`;break;
    case 'seguridad':
      body=botSay('Tu seguridad es lo primero. ¿Tienes alguna alergia o intolerancia?','También necesito saber si hay restricciones de un profesional o alguna situación que requiera atención individualizada.')+
      `<p class="ll mt16">Alergias</p>${chipGroup('alergias',ALERG)}<div class="mt16">${tf('ob-otras','Otras alergias',d.otrasAlergias)}</div><div class="mt16">${tf('ob-intol','Intolerancias',d.intolerancias)}</div><div class="mt16">${tf('ob-restr','Restricciones indicadas por un profesional',d.restrProf)}</div>
      <p class="ll mt24">¿Te encuentras en alguna de estas situaciones?</p><div class="list" style="padding:0">${SITS.map(s=>`<label class="li" style="padding:0;min-height:48px;cursor:pointer"><input type="checkbox" class="cb" data-ch="obSit" value="${esc(s)}" ${d.situaciones.includes(s)?'checked':''}><span class="bl">${s}</span></label>`).join('')}</div>`;break;
    case 'actividad':
      body=botSay('Cuéntame cómo te mueves en tu día a día.')+
      `<p class="ll mt16 mb8">Trabajo</p>${seg('trabajo',[['Sedentario','Sedentario'],['Activo','Activo']],d.trabajo,'obTrabajo')}
      <div class="mt16">${sel('ob-mov','Movimiento cotidiano',['','Poco movimiento','Camino a diario','Muy activo'],d.movimiento)}</div>
      <div class="mt16">${sel('ob-ej','Ejercicio',['','Ninguno','Fuerza','Cardio','Mixto','Deporte de equipo'],d.ejercicio)}</div>
      <div class="mt16">${sel('ob-frec','Frecuencia',['','1 día por semana','2 días por semana','3 días por semana','4 días por semana','5 o más días por semana'],d.frecuencia)}</div>
      <p class="ll mt16 mb8">Intensidad</p>${seg('intensidad',[['Baja','Baja'],['Moderada','Moderada'],['Alta','Alta']],d.intensidad,'obInt')}`;break;
    case 'habitos':
      body=botSay('¿Cómo son tus comidas habituales?')+
      `<p class="ll mt16 mb8">Comidas al día</p>${seg('ncomidas',[['3','3'],['4','4'],['5','5']],d.ncomidas,'obNcom')}
      <div class="grid2 mt16">${MEALS.map(m=>tf('ob-h-'+m.k,m.l,d.horarios[m.k],{type:'time'})).join('')}</div>
      <div class="tf mt16"><textarea id="ob-habitual" placeholder=" ">${esc(d.habitual)}</textarea><label for="ob-habitual">Qué sueles comer</label></div>
      <p class="ll mt16">¿Qué te resulta más difícil?</p>${chipGroup('dificultades',['Falta de tiempo','Falta de ingredientes','Presupuesto','Calcular cantidades','Planes rígidos','Información contradictoria'])}`;break;
    case 'preferencias':
      body=botSay('Hablemos de gustos.')+
      `<div class="mt16">${sel('ob-patron','Patrón alimentario',['','Omnívoro','Vegetariano','Vegano','Pescetariano','Otro'],d.patron)}</div>
      <div class="mt16">${tf('ob-gustos','Alimentos que te gustan',d.gustos,{support:'Sepáralos con comas'})}</div>
      <div class="mt16">${tf('ob-rech','Alimentos que no quieres',d.rechazados,{support:'Sepáralos con comas'})}</div>`;break;
    case 'contexto':
      body=botSay('Por último, tu contexto.')+
      `<p class="ll mt16 mb8">Presupuesto</p>${seg('presupuesto',[['Bajo','Bajo'],['Medio','Medio'],['Alto','Alto']],d.presupuesto,'obPres')}
      <div class="mt16">${sel('ob-tiempo','Tiempo para cocinar',['','15 min o menos','30 min o menos','Hasta 1 hora','Más de 1 hora'],d.tiempo)}</div>
      <div class="mt16">${tf('ob-disp','Disponibilidad de alimentos',d.disponibilidad,{support:'Por ejemplo: compro una vez por semana'})}</div>`;break;
    case 'incorporar':{
      const opts=[['','Elige un alimento'],...S.foods.map(f=>[f.id,foodLabel(f)+(f.brand?' · '+f.brand:'')])];
      body=botSay('Incorpora tu plan comida a comida.','Añade los alimentos y cantidades de cada comida. La importación de documentos está simulada en este prototipo.')+
      `<button class="btn tonal ic sl mt16" data-a="obImport">${ic('upload_file','s18')}Importar documento (simulado)</button>${d.imported?exampleNote('Se han cargado datos de ejemplo como si vinieran de un documento.'):''}
      ${MEALS.map(m=>`<div class="card out mt16"><h3 class="tm">${m.l}</h3>
        <div class="mt8">${d.meals[m.k].length?d.meals[m.k].map((it,i)=>{const f=food(it.id);return `<span class="chip input static mt8" style="margin-right:8px">${esc(foodLabel(f))} · ${qtyTxt(it.q,f)}<button class="x sl" data-a="obDelItem" data-m="${m.k}" data-i="${i}" aria-label="Quitar">${ic('close','s18')}</button></span>`}).join(''):'<p class="bm v">Sin alimentos todavía.</p>'}</div>
        ${sel('ob-f-'+m.k,'Alimento',opts,'')}<div class="row mt12" style="align-items:flex-start">${`<div style="flex:1">${tf('ob-q-'+m.k,'Cantidad','',{type:'number',inputmode:'decimal'})}</div>`}<button class="btn outlined sl" style="margin-top:16px" data-a="obAddItem" data-m="${m.k}">Añadir</button></div></div>`).join('')}`;break;}
    case 'restricciones':
      body=botSay('¿Tu profesional te indicó alguna restricción o regla?','Las mantendré y no modificaré su plan sin la autorización adecuada.')+
      `<div class="mt16">${tf('ob-prof','Profesional (opcional)',d.profesional)}</div><div class="tf mt16"><textarea id="ob-reglas" placeholder=" ">${esc(d.reglas)}</textarea><label for="ob-reglas">Restricciones e indicaciones</label></div><div class="mt16">${tf('ob-rev','Próxima revisión con tu profesional',d.revisionProf,{type:'date'})}</div>`;break;
    case 'validacion':body=renderObValidation();break;
    case 'resultado':body=renderObResult();break;
    case 'resumen':body=renderObSummaryTengo();break;
    case 'explorar':
      body=botSay('¡Perfecto! Puedes explorar sin completar el perfil.','Tendrás el buscador de alimentos, la calculadora y el chatbot para consultas generales. Cuando quieras, podrás crear o incorporar un plan desde Mi plan.');break;
  }
  const skip=ob.route&&SKIPPABLE[ob.route].includes(cur);
  const last=['resultado','resumen','explorar'].includes(cur);
  const nextLabel=cur==='validacion'?(ob.route==='crear'?'Calcular propuesta':'Continuar'):ob.returnTo?'Volver al resumen':'Continuar';
  const blocked=cur==='ruta'&&!ob.route||cur==='validacion'&&obMissing().length>0;
  let actions='';
  if(cur==='resultado'){const safe=obSafety().length===0&&obAgeOk();actions=safe?`<button class="btn outlined sl" data-a="obFinish" data-v="borrador">Guardar borrador</button><span class="sp"></span><button class="btn filled sl" data-a="obFinish" data-v="activo">Confirmar plan</button>`:`<span class="sp"></span><button class="btn filled sl" data-a="obFinish" data-v="none">Explorar la app</button>`}
  else if(cur==='resumen')actions=`<button class="btn text sl" data-a="obBack">Atrás</button><span class="sp"></span><button class="btn filled sl" data-a="obFinish" data-v="prof">Confirmar plan</button>`;
  else if(cur==='explorar')actions=`<button class="btn text sl" data-a="obBack">Atrás</button><span class="sp"></span><button class="btn filled sl" data-a="obFinish" data-v="none">Entrar a la app</button>`;
  else actions=`${ob.step>0?`<button class="btn text sl" data-a="obBack">Atrás</button>`:''}<span class="sp"></span>${skip?`<button class="btn text sl" data-a="obSkip">Omitir</button>`:''}<button class="btn filled sl" data-a="obNext" ${blocked?'disabled':''}>${nextLabel}</button>`;
  return `<header class="top-bar"><button class="icon-btn sl" data-a="obExit" aria-label="Guardar y salir">${ic('close')}</button><div class="title"><span class="ts" style="display:block">${ob.route?`Paso ${n} de ${total}`:'Paso 1'}</span></div><button class="btn text sl" data-a="obExit">Guardar y salir</button></header>
  <div class="lin" style="border-radius:0;flex:none" role="progressbar" aria-valuenow="${n}" aria-valuemax="${total}" aria-label="Progreso"><i style="width:${ob.route?n/total*100:0}%"></i></div>
  <div class="scroll-area pad" id="ob-body" style="display:flex;flex-direction:column"><div style="margin:auto 0;width:100%">${ob.err?`<div class="card ec mb16 row">${ic('error')}<span class="bm">${esc(ob.err)}</span></div>`:''}${body}</div></div>
  <div class="bottom-actions">${actions}</div>`;
}
function obMount(){}
function obCollect(){
  const d=S.ob.data,g=id=>document.getElementById(id);
  const c=obCur();
  if(c==='fisico'){d.edad=val('ob-edad');d.peso=val('ob-peso');d.altura=val('ob-altura')}
  if(c==='seguridad'){d.otrasAlergias=val('ob-otras');d.intolerancias=val('ob-intol');d.restrProf=val('ob-restr')}
  if(c==='actividad'){d.movimiento=val('ob-mov');d.ejercicio=val('ob-ej');d.frecuencia=val('ob-frec')}
  if(c==='habitos'){for(const m of MEALS)d.horarios[m.k]=val('ob-h-'+m.k);d.habitual=val('ob-habitual')}
  if(c==='preferencias'){d.patron=val('ob-patron');d.gustos=val('ob-gustos');d.rechazados=val('ob-rech')}
  if(c==='contexto'){d.tiempo=val('ob-tiempo');d.disponibilidad=val('ob-disp')}
  if(c==='restricciones'){d.profesional=val('ob-prof');d.reglas=val('ob-reglas');d.revisionProf=val('ob-rev')}
  if(c==='incorporar'){for(const m of MEALS){}}
  return g;
}
function obMissing(){
  const d=S.ob.data,m=[];
  if(S.ob.route==='crear'){if(!d.objetivos.length)m.push('Objetivo');if(!d.edad)m.push('Edad');if(!d.peso)m.push('Peso');if(!d.altura)m.push('Altura');if(!d.sexo)m.push('Sexo biológico')}
  if(S.ob.route==='tengo'){if(!MEALS.some(x=>d.meals[x.k].length))m.push('Al menos una comida del plan')}
  return m;
}
const obSafety=()=>S.ob.data.situaciones.slice();
const obAgeOk=()=>!(S.ob.data.edad&&Number(S.ob.data.edad)<18);
function renderObValidation(){
  const d=S.ob.data,miss=obMissing(),saf=obSafety(),ageOk=obAgeOk();
  const rows=[
    ['objetivos','Objetivos',d.objetivos.join(', ')],
    ['fisico','Datos físicos',[d.edad&&d.edad+' años',d.peso&&d.peso+' kg',d.altura&&d.altura+' cm',d.sexo].filter(Boolean).join(' · ')],
    ['seguridad','Seguridad',[...d.alergias,d.otrasAlergias,d.intolerancias&&'Intolerancias: '+d.intolerancias,d.restrProf&&'Restricciones: '+d.restrProf].filter(Boolean).join(' · ')||'Sin alergias ni restricciones declaradas'],
  ];
  if(S.ob.route==='crear')rows.push(
    ['actividad','Actividad',[d.trabajo,d.movimiento,d.ejercicio,d.frecuencia,d.intensidad].filter(Boolean).join(' · ')],
    ['habitos','Hábitos',[d.ncomidas+' comidas al día',...d.dificultades].filter(Boolean).join(' · ')],
    ['preferencias','Preferencias',[d.patron,d.gustos&&'Le gusta: '+d.gustos,d.rechazados&&'No quiere: '+d.rechazados].filter(Boolean).join(' · ')],
    ['contexto','Contexto',[d.presupuesto&&'Presupuesto '+d.presupuesto.toLowerCase(),d.tiempo,d.disponibilidad].filter(Boolean).join(' · ')]);
  else rows.push(['incorporar','Plan incorporado',MEALS.filter(m=>d.meals[m.k].length).map(m=>`${m.l} (${d.meals[m.k].length})`).join(' · ')],['restricciones','Indicaciones profesionales',[d.profesional,d.reglas].filter(Boolean).join(' · ')]);
  return botSay('Revisa tus datos antes de que se los pase a Jelcy.','Comprobamos los datos esenciales y la seguridad antes de calcular nada.')+
  (miss.length?`<div class="card ec mt16"><p class="tm row">${ic('error')}Faltan datos esenciales</p><p class="bm mt8">${miss.join(', ')}. Sin ellos no podemos generar resultados.</p></div>`:'')+
  (!ageOk?`<div class="card ec mt16"><p class="tm row">${ic('block')}Fuera de alcance</p><p class="bm mt8">Esta plataforma está pensada para personas adultas. Te recomendamos consultar con un profesional sanitario.</p></div>`:'')+
  (saf.length?`<div class="card tc mt16"><p class="tm row">${ic('health_and_safety')}Atención individualizada</p><p class="bm mt8">Has indicado: ${esc(saf.join(', '))}. En estas situaciones te recomendamos el acompañamiento de un profesional${S.ob.route==='crear'?' y no generaremos una propuesta automática':' y no modificaremos el plan que te haya indicado'}.</p></div>`:'')+
  `<div class="card out mt16 flush"><div class="list" style="padding:0">${rows.map(([st,t,v])=>`<div class="li two"><div class="body"><span class="over">${t}</span><span class="bm">${esc(v||'Sin indicar')}</span></div><button class="btn text sl" data-a="obEdit" data-v="${st}">Editar</button></div>`).join('<hr class="divider">')}</div></div>`;
}
function renderObResult(){
  if(obSafety().length||!obAgeOk())return botSay('Soy Jelcy. He revisado tus datos.','Por las situaciones que has indicado, no voy a generar una propuesta automática. Te recomiendo consultar con un profesional. Mientras tanto, puedes explorar la app, usar el buscador de alimentos y hacer consultas generales.','j');
  const refs=SEED_PROFILE.refs,day=PLAN_TEMPLATES.A;
  const totDay=sumItems(MEALS.flatMap(m=>day[m.k].items.map(([id,q])=>({id,q}))));
  return botSay('¡Hola, soy Jelcy! Esta es tu propuesta orientativa.','Revísala y confírmala. Puedes guardarla como borrador si prefieres revisarla más tarde.','j')+
  `<div class="mt16">${exampleNote('Resultado ficticio de ejemplo: no se ha aplicado ninguna ecuación.')}</div>
  <div class="card pc mt12"><p class="ts">Estimación energética</p><p class="ds mt8 num">${showE()?E(refs.kcal):'Oculta'}</p><p class="bm mt8">Referencia orientativa. Es una estimación, no una medición exacta.</p></div>
  <div class="card out mt12"><h3 class="tm mb12">Referencias diarias</h3>
    <div class="kv bm"><span>Proteínas</span><span class="num">${refs.prot} g</span></div><div class="kv bm"><span>Hidratos de carbono</span><span class="num">${refs.hc} g</span></div><div class="kv bm"><span>Grasas</span><span class="num">${refs.gra} g</span></div><div class="kv bm"><span>Fibra</span><span class="num">${refs.fib} g</span></div><div class="kv bm"><span>Micronutrientes</span><span class="v">Pendiente de metodología</span></div></div>
  <div class="card out mt12"><h3 class="tm mb12">Distribución de comidas</h3>${MEALS.map(m=>{const t=sumItems(day[m.k].items.map(([id,q])=>({id,q})));const p=t.vals.kcal/totDay.vals.kcal*100;return `<div class="macro mt8"><span class="ll">${m.l} · ${m.t}</span><span class="bm v num">${fmt(p,0)} %</span><div class="lin"><i style="width:${p}%"></i></div></div>`}).join('')}</div>
  <h3 class="tm mt24">Menú orientativo</h3>
  ${MEALS.map(m=>{const it=day[m.k];const first=it.items[0];const alt=alternatives(first[0],first[1],'kcal')[0];return `<div class="card out mt12"><p class="over lm v">${m.l} · ${m.t}</p><p class="tm" style="margin-top:2px">${it.name}</p><div class="mt8">${it.items.map(([id,q])=>`<div class="row bm" style="justify-content:space-between"><span>${esc(foodLabel(food(id)))}</span><span class="num v">${qtyTxt(q,food(id))}</span></div>`).join('')}</div>${alt?`<p class="bs v mt8 row">${ic('swap_horiz','s18')}Alternativa: ${esc(foodLabel(alt.f))}, ${qtyTxt(alt.q,alt.f)} en lugar de ${esc(foodLabel(food(first[0])).toLowerCase())}</p>`:''}</div>`}).join('')}
  <div class="card fill mt12"><h3 class="tm row">${ic('lightbulb')}Por qué esta propuesta</h3><p class="bm v mt8">Se reparte la energía en ${MEALS.length} comidas según los horarios que indicaste. Las alternativas mantienen una energía parecida. Las ecuaciones energéticas, los factores de actividad y los criterios de distribución deben validarse con profesionales.</p></div>`;
}
function renderObSummaryTengo(){
  const d=S.ob.data;
  return botSay('¡Hola, soy Jelcy! Así queda tu plan incorporado.','Se guardará como plan profesional. No lo modificaré sin tu confirmación y la autorización adecuada.','j')+
  (d.imported?`<div class="mt12">${exampleNote('Contiene datos de ejemplo de la importación simulada.')}</div>`:'')+
  MEALS.filter(m=>d.meals[m.k].length).map(m=>`<div class="card out mt12"><p class="tm">${m.l}</p>${d.meals[m.k].map(it=>`<div class="row bm mt8" style="justify-content:space-between"><span>${esc(foodLabel(food(it.id)))}</span><span class="num v">${qtyTxt(it.q,food(it.id))}</span></div>`).join('')}</div>`).join('')+
  (d.reglas?`<div class="card tc mt12"><p class="tm row">${ic('verified_user')}Indicaciones profesionales</p><p class="bm mt8">${esc(d.reglas)}</p>${d.profesional?`<p class="bs mt8">${esc(d.profesional)}</p>`:''}</div>`:'')+
  (obSafety().length?`<div class="card tc mt12"><p class="bm">Has indicado una situación que requiere atención individualizada. Consulta cualquier cambio con tu profesional.</p></div>`:'');
}
A.obRoute=el=>{S.ob.route=el.dataset.v;S.ob.err=null;render()};
A.obChip=el=>{obCollect();const f=el.dataset.f,v=el.dataset.v,d=S.ob.data;if(el.dataset.m==='1'){d[f]=d[f].includes(v)?d[f].filter(x=>x!==v):[...d[f],v]}else d[f]=v;render()};
INP.obSit=el=>{const d=S.ob.data;d.situaciones=el.checked?[...d.situaciones,el.value]:d.situaciones.filter(x=>x!==el.value)};
const obSegSetter=f=>el=>{obCollect();S.ob.data[f]=el.dataset.v;render()};
A.obSexo=obSegSetter('sexo');A.obTrabajo=obSegSetter('trabajo');A.obInt=obSegSetter('intensidad');A.obNcom=obSegSetter('ncomidas');A.obPres=obSegSetter('presupuesto');
A.obNext=()=>{
  obCollect();const ob=S.ob,cur=obCur();
  if(cur==='fisico'){const e=Number(ob.data.edad);if(ob.data.edad&&(e<1||e>120)){ob.err='Revisa la edad introducida.';render();return}}
  ob.err=null;
  if(ob.returnTo){ob.step=obSteps().indexOf(ob.returnTo);ob.returnTo=null}else ob.step++;
  render();document.getElementById('ob-body')?.scrollTo(0,0);
};
A.obSkip=()=>{obCollect();S.ob.step++;S.ob.err=null;render()};
A.obBack=()=>{obCollect();S.ob.err=null;S.ob.returnTo=null;if(S.ob.step>0)S.ob.step--;render()};
A.obEdit=el=>{S.ob.returnTo=obCur();S.ob.step=obSteps().indexOf(el.dataset.v);render()};
A.obExit=()=>{obCollect();S.view=S.session?'app':'landing';render();snack('Progreso guardado. Puedes continuar cuando quieras.')};
A.obImport=()=>{const d=S.ob.data;const T=PLAN_TEMPLATES.B;for(const m of MEALS){d.meals[m.k]=T[m.k].items.map(([id,q])=>({id,q}));d.mealNames[m.k]=T[m.k].name}d.imported=true;render();snack('Documento importado (simulado). Revisa los datos.')};
A.obAddItem=el=>{const m=el.dataset.m,id=val('ob-f-'+m),q=numv('ob-q-'+m);if(!id||!(q>0)){snack('Elige un alimento y una cantidad mayor que cero.');return}S.ob.data.meals[m].push({id,q});render()};
A.obDelItem=el=>{S.ob.data.meals[el.dataset.m].splice(+el.dataset.i,1);render()};
A.obFinish=el=>{
  obCollect();const mode=el.dataset.v,d=S.ob.data;
  const p=S.profile,pr=S.prefs;
  if(d.edad)p.edad=Number(d.edad);if(d.peso)p.peso=Number(d.peso);if(d.altura)p.altura=Number(d.altura);if(d.sexo)p.sexo=d.sexo;
  if(d.objetivos.length)p.objetivo=d.objetivos.join(', ');
  if(d.trabajo)p.trabajo=d.trabajo;if(d.movimiento)p.movimiento=d.movimiento;if(d.ejercicio)p.ejercicio=d.ejercicio;if(d.frecuencia)p.frecuencia=d.frecuencia;if(d.intensidad)p.intensidad=d.intensidad;
  if(S.ob.route!=='explorar'){
    pr.alergias=[...d.alergias,...d.otrasAlergias.split(',').map(s=>s.trim()).filter(Boolean)];
    pr.intolerancias=d.intolerancias?d.intolerancias.split(',').map(s=>s.trim()).filter(Boolean):[];
    pr.restricciones=d.restrProf?[d.restrProf]:[];
  }
  if(d.patron)pr.patron=d.patron;if(d.gustos)pr.gustos=d.gustos.split(',').map(s=>s.trim()).filter(Boolean);if(d.rechazados)pr.rechazados=d.rechazados.split(',').map(s=>s.trim()).filter(Boolean);
  if(d.presupuesto)pr.presupuesto=d.presupuesto;if(d.tiempo)pr.tiempo=d.tiempo;
  if(S.ob.route==='crear')pr.horarios=Object.assign({},d.horarios);
  if(mode==='none'){S.plan=Object.assign(makePlan('—'),{exists:false})}
  else if(mode==='prof'){
    const pl=makePlan('Plan profesional');pl.name='Plan de mi profesional';
    pl.days=pl.days.map(()=>{const o={};for(const m of MEALS)o[m.k]={name:d.mealNames[m.k]||m.l,prep:'',items:d.meals[m.k].map(x=>({...x}))};return o});
    pl.profRules=d.reglas?[d.reglas]:[];pl.professional=d.profesional;if(d.revisionProf)pl.review=d.revisionProf;
    pl.versions=[{v:1,date:TODAY_S,note:'Plan incorporado manualmente'}];
    S.plan=pl;S.logs[TODAY_S]=[];
  } else {S.plan=makePlan('Creado en la app');S.plan.state=mode;S.plan.versions=[{v:1,date:TODAY_S,note:mode==='borrador'?'Borrador inicial':'Versión inicial confirmada'}]}
  S.ob=null;S.session=true;go('inicio','hoy');
  snack(mode==='activo'||mode==='prof'?'Plan confirmado':mode==='borrador'?'Plan guardado como borrador':'Ya puedes explorar la app');
};
