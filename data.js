/* Datos de ejemplo ficticios. Valores ilustrativos: no son una referencia nutricional. */
window.NK = [
  {k:'kcal',l:'Energía',u:'kcal'},
  {k:'prot',l:'Proteínas',u:'g'},
  {k:'hc',l:'Hidratos de carbono',u:'g'},
  {k:'azu',l:'de los cuales azúcares',u:'g',sub:1},
  {k:'gra',l:'Grasas',u:'g'},
  {k:'sat',l:'de las cuales saturadas',u:'g',sub:1},
  {k:'fib',l:'Fibra',u:'g'},
  {k:'sal',l:'Sal',u:'g'},
  {k:'ca',l:'Calcio',u:'mg',micro:1},
  {k:'fe',l:'Hierro',u:'mg',micro:1},
  {k:'vitc',l:'Vitamina C',u:'mg',micro:1}
];

window.CATS = {lacteos:'Lácteos',cereales:'Cereales y tubérculos',proteicos:'Carnes, pescados y huevos',legumbres:'Legumbres',verduras:'Verduras',frutas:'Frutas',grasas:'Grasas y frutos secos',bebidas:'Bebidas vegetales',platos:'Platos',otros:'Otros productos'};

function F(id,name,o){
  const [kcal,prot,hc,azu,gra,sat,fib,sal]=o.v;
  return Object.assign({id,name,brand:null,type:'generico',base:'g',state:'listo',portions:[],ingredients:null,allergens:[],src:'Ejemplo ficticio',date:'2026-12-01',
    n:Object.assign({kcal,prot,hc,azu,gra,sat,fib,sal,ca:null,fe:null,vitc:null},o.m||{})},o,{v:undefined,m:undefined});
}
window.SEED_FOODS = [
  F('yogur','Yogur natural',{cat:'lacteos',grp:'lacteo',v:[65,10,4,4,0.2,0.1,0,0.1],m:{ca:120},portions:[{l:'1 unidad (125 g)',q:125}],ingredients:'Leche desnatada, fermentos lácticos.',allergens:['Leche']}),
  F('queso-batido','Queso fresco batido 0 %',{brand:'Marca Ejemplo',type:'comercial',cat:'lacteos',grp:'lacteo',v:[46,8,3.5,3.5,0.2,0.1,0,0.1],portions:[{l:'1 tarrina (250 g)',q:250}],ingredients:'Leche desnatada pasteurizada, fermentos lácticos, cuajo.',allergens:['Leche'],date:'2026-11-20'}),
  F('leche','Leche semidesnatada',{cat:'lacteos',grp:'lacteo',base:'ml',v:[46,3.3,4.8,4.8,1.6,1,0,0.13],m:{ca:120},portions:[{l:'1 vaso (200 ml)',q:200}],allergens:['Leche']}),
  F('bebida-avena','Bebida de avena',{brand:'Marca Ejemplo',type:'comercial',cat:'bebidas',grp:'lacteo',base:'ml',v:[42,0.5,7,4,1.3,0.2,0.8,0.1],portions:[{l:'1 vaso (200 ml)',q:200}],ingredients:'Agua, avena (10 %), aceite de girasol, sal.',allergens:['Gluten'],date:'2026-11-18'}),
  F('avena','Copos de avena',{cat:'cereales',grp:'desayuno',state:'crudo',v:[372,13,59,1,7,1.3,10,0.01],m:{fe:4},portions:[{l:'1 puñado (40 g)',q:40}],allergens:['Gluten']}),
  F('pan','Pan integral',{cat:'cereales',grp:'farinaceo',v:[247,13,41,6,3.4,0.7,7,1.1],portions:[{l:'1 rebanada (40 g)',q:40}],allergens:['Gluten']}),
  F('arroz-cocido','Arroz blanco',{cat:'cereales',grp:'farinaceo',state:'cocido',v:[130,2.7,28,0.1,0.3,0.1,0.4,0]}),
  F('arroz-crudo','Arroz blanco',{cat:'cereales',grp:'farinaceo',state:'crudo',v:[354,7,78,0.2,0.6,0.2,1.4,0]}),
  F('patata','Patata',{cat:'cereales',grp:'farinaceo',state:'cocido',v:[86,1.7,20,0.9,0.1,0,1.8,0.01],m:{vitc:7}}),
  F('pasta','Pasta',{cat:'cereales',grp:'farinaceo',state:'cocido',v:[158,5.8,31,0.6,0.9,0.2,1.8,0],allergens:['Gluten']}),
  F('quinoa','Quinoa',{cat:'cereales',grp:'farinaceo',state:'cocido',v:[120,4.4,21,0.9,1.9,0.2,2.8,0.01]}),
  F('pollo','Pechuga de pollo a la plancha',{cat:'proteicos',grp:'proteico',state:'cocido',v:[165,31,0,0,3.6,1,0,0.2]}),
  F('pavo','Pechuga de pavo en lonchas',{brand:'Marca Ejemplo',type:'comercial',cat:'proteicos',grp:'proteico',v:[105,19,2,1.5,2,0.6,null,1.9],portions:[{l:'4 lonchas (40 g)',q:40}],ingredients:'Pechuga de pavo (90 %), sal, dextrosa, aromas.',date:'2026-11-25'}),
  F('salmon','Salmón al horno',{cat:'proteicos',grp:'proteico',state:'cocido',v:[206,22,0,0,12,2.5,0,0.15],allergens:['Pescado']}),
  F('huevo','Huevo',{cat:'proteicos',grp:'proteico',state:'cocido',v:[155,13,1.1,1.1,11,3.3,0,0.3],m:{fe:1.2},portions:[{l:'1 unidad (50 g)',q:50}],allergens:['Huevo']}),
  F('tofu','Tofu firme',{cat:'legumbres',grp:'proteico',state:'crudo',v:[144,15,3,0.6,8.7,1.3,2,0.02],m:{ca:350},allergens:['Soja']}),
  F('lentejas','Lentejas',{cat:'legumbres',grp:'legumbre',state:'cocido',v:[116,9,20,1.8,0.4,0.1,8,0.01],m:{fe:3.3}}),
  F('garbanzos','Garbanzos cocidos en bote',{brand:'Marca Ejemplo',type:'comercial',cat:'legumbres',grp:'legumbre',state:'escurrido',v:[120,7,15,0.5,2.5,0.3,6,0.6],portions:[{l:'1 bote escurrido (240 g)',q:240}],ingredients:'Garbanzos, agua, sal.',date:'2026-11-10'}),
  F('brocoli','Brócoli',{cat:'verduras',grp:'verdura',state:'cocido',v:[35,2.4,7,1.4,0.4,0.1,3.3,0.1],m:{vitc:65}}),
  F('tomate','Tomate',{cat:'verduras',grp:'verdura',state:'crudo',v:[18,0.9,3.9,2.6,0.2,0,1.2,0.01],m:{vitc:14},portions:[{l:'1 unidad (120 g)',q:120}]}),
  F('platano','Plátano',{cat:'frutas',grp:'fruta',state:'crudo',v:[89,1.1,23,12,0.3,0.1,2.6,0],m:{vitc:9},portions:[{l:'1 unidad (120 g)',q:120}]}),
  F('manzana','Manzana',{cat:'frutas',grp:'fruta',state:'crudo',v:[52,0.3,14,10,0.2,0,2.4,0],m:{vitc:5},portions:[{l:'1 unidad (180 g)',q:180}]}),
  F('aceite','Aceite de oliva virgen extra',{cat:'grasas',grp:'grasa',v:[884,0,0,0,100,14,0,0],portions:[{l:'1 cucharada (10 g)',q:10}]}),
  F('nueces','Nueces',{cat:'grasas',grp:'grasa',state:'crudo',v:[654,15,14,2.6,65,6,6.7,0],portions:[{l:'1 puñado (15 g)',q:15}],allergens:['Frutos de cáscara']}),
  F('tortilla','Tortilla de patata casera',{type:'personalizado',cat:'platos',grp:'plato',v:[170,6,14,1,10,2,1.3,0.6],ingredients:'Patata, huevo, aceite de oliva, cebolla, sal.',allergens:['Huevo'],src:'Alta manual (ejemplo ficticio)',date:'2026-11-28'})
];

window.MEALS = [
  {k:'desayuno',l:'Desayuno',t:'08:00',ic:'egg_alt'},
  {k:'comida',l:'Comida',t:'14:00',ic:'lunch_dining'},
  {k:'merienda',l:'Merienda',t:'17:30',ic:'bakery_dining'},
  {k:'cena',l:'Cena',t:'21:00',ic:'dinner_dining'}
];

window.PLAN_TEMPLATES = {
  A:{
    desayuno:{name:'Yogur con avena y plátano',items:[['yogur',150],['avena',40],['platano',100]],prep:'Mezcla el yogur con la avena y añade el plátano en rodajas.'},
    comida:{name:'Arroz con pollo y brócoli',items:[['arroz-cocido',150],['pollo',120],['brocoli',150],['aceite',10]],prep:'Cuece el arroz y el brócoli. Haz el pollo a la plancha y aliña con el aceite.'},
    merienda:{name:'Manzana con nueces',items:[['manzana',150],['nueces',15]],prep:'Lista para tomar.'},
    cena:{name:'Salmón al horno con patata y tomate',items:[['salmon',120],['patata',200],['tomate',100],['aceite',10]],prep:'Hornea el salmón con la patata cocida. Acompaña con tomate aliñado.'}
  },
  B:{
    desayuno:{name:'Tostada con tomate y leche',items:[['leche',200],['pan',60],['tomate',50],['aceite',5]],prep:'Tuesta el pan, añade el tomate rallado y el aceite.'},
    comida:{name:'Lentejas con tomate',items:[['lentejas',250],['tomate',100],['aceite',10],['manzana',150]],prep:'Calienta las lentejas cocidas con el tomate troceado. Manzana de postre.'},
    merienda:{name:'Queso batido con nueces',items:[['queso-batido',150],['nueces',15]],prep:'Sirve el queso batido con las nueces por encima.'},
    cena:{name:'Huevos con patata y brócoli',items:[['huevo',100],['patata',150],['brocoli',150],['aceite',10]],prep:'Cuece los huevos, la patata y el brócoli. Aliña con el aceite.'}
  },
  C:{
    desayuno:{name:'Yogur con avena y plátano',items:[['yogur',150],['avena',40],['platano',100]],prep:'Mezcla el yogur con la avena y añade el plátano en rodajas.'},
    comida:{name:'Pasta con pollo y tomate',items:[['pasta',180],['pollo',100],['tomate',100],['aceite',10]],prep:'Cuece la pasta y saltea el pollo con el tomate.'},
    merienda:{name:'Plátano con nueces',items:[['platano',120],['nueces',15]],prep:'Lista para tomar.'},
    cena:{name:'Tofu salteado con quinoa y brócoli',items:[['tofu',150],['quinoa',150],['brocoli',150],['aceite',10]],prep:'Saltea el tofu en dados con el brócoli y sirve sobre la quinoa.'}
  }
};
window.WEEK_TEMPLATE = ['A','B','C','A','B','C','A']; /* lunes a domingo */

window.SEED_RECIPES = [
  {id:'r1',name:'Bowl de yogur, avena y plátano',min:5,serv:1,items:[['yogur',150],['avena',40],['platano',100]],steps:['Vierte el yogur en un bol.','Añade los copos de avena.','Corta el plátano en rodajas y colócalo encima.'],tags:['Desayuno','Rápida'],fav:true},
  {id:'r2',name:'Ensalada templada de lentejas',min:15,serv:2,items:[['lentejas',500],['tomate',200],['aceite',20]],steps:['Escurre y templa las lentejas.','Trocea el tomate.','Mezcla y aliña con el aceite.'],tags:['Comida','Legumbres'],fav:false},
  {id:'r3',name:'Salmón al horno con patata',min:30,serv:2,items:[['salmon',240],['patata',400],['aceite',20]],steps:['Precalienta el horno a 200 °C.','Coloca la patata cocida en rodajas y el salmón encima.','Riega con aceite y hornea 15 minutos.'],tags:['Cena','Pescado'],fav:true},
  {id:'r4',name:'Salteado de tofu, quinoa y brócoli',min:20,serv:2,items:[['tofu',300],['quinoa',300],['brocoli',300],['aceite',20]],steps:['Cuece la quinoa y el brócoli.','Dora el tofu en dados en una sartén con aceite.','Mezcla todo y sirve.'],tags:['Cena','Vegetal'],fav:false},
  {id:'r5',name:'Garbanzos con tomate y huevo',min:15,serv:2,items:[['garbanzos',240],['tomate',300],['huevo',100],['aceite',20]],steps:['Sofríe el tomate troceado con el aceite.','Añade los garbanzos escurridos y calienta.','Sirve con el huevo cocido en cuartos.'],tags:['Comida','Legumbres'],fav:false},
  {id:'r6',name:'Tostadas de pavo y tomate',min:5,serv:1,items:[['pan',80],['pavo',40],['tomate',60],['aceite',5]],steps:['Tuesta el pan.','Añade el tomate en rodajas y el pavo.','Termina con un hilo de aceite.'],tags:['Merienda','Rápida'],fav:false}
];

window.SEED_PANTRY = [
  {id:'avena',qty:'500 g',ok:true},
  {id:'arroz-crudo',qty:'1 kg',ok:true},
  {id:'huevo',qty:'6 unidades',ok:true},
  {id:'tomate',qty:'4 unidades',ok:true},
  {id:'garbanzos',qty:'2 botes',ok:true},
  {id:'aceite',qty:'1 botella',ok:true},
  {id:'patata',qty:'',ok:true},
  {id:'brocoli',qty:'',ok:false},
  {id:'yogur',qty:'2 unidades',ok:true}
];

window.SEED_LIBRARY = [
  {id:'yogur',hab:true,fav:true},
  {id:'avena',hab:true,fav:false},
  {id:'pollo',hab:true,fav:false},
  {id:'pan',hab:true,fav:false},
  {id:'platano',hab:true,fav:false},
  {id:'salmon',hab:false,fav:true},
  {id:'queso-batido',hab:true,fav:true},
  {id:'garbanzos',hab:false,fav:false},
  {id:'tortilla',hab:false,fav:true}
];

window.SEED_PROFILE = {
  edad:34,peso:68,altura:167,sexo:'Mujer',
  objetivo:'Mejorar hábitos',
  trabajo:'Sedentario',movimiento:'Camino a diario',ejercicio:'Fuerza',frecuencia:'3 días por semana',intensidad:'Moderada',
  refs:{kcal:1900,prot:110,hc:220,gra:65,fib:25},
  revision:'2027-01-10'
};

window.SEED_PREFS = {
  patron:'Omnívoro',
  gustos:['Legumbres','Fruta','Pescado al horno'],
  rechazados:['Coliflor'],
  alergias:[],
  intolerancias:[],
  restricciones:[],
  horarios:{desayuno:'08:00',comida:'14:00',merienda:'17:30',cena:'21:00'},
  presupuesto:'Medio',
  tiempo:'30 min o menos'
};

window.SEED_MEMORY = [
  {id:'m1',text:'Prefiere desayunos dulces entre semana.',origin:'Chatbot',date:'2026-12-02',kind:'Preferencia aprendida'},
  {id:'m2',text:'Compra habitualmente el queso fresco batido de Marca Ejemplo.',origin:'Chatbot',date:'2026-12-05',kind:'Producto habitual'},
  {id:'m3',text:'Los martes come fuera de casa.',origin:'Chatbot',date:'2026-12-07',kind:'Contexto'}
];

window.SEED_CHATS = [
  {id:'c-ej1',title:'¿Cuánto yogur para 20 g de proteína?',date:'2026-12-08T10:12',seed:true,items:[
    {t:'user',text:'¿Cuánto yogur natural necesito para llegar a 20 g de proteína?'},
    {t:'bot',text:'Con los datos de tu biblioteca (10 g de proteína por 100 g), necesitarías 200 g de yogur natural. Este cálculo lo hace el motor de la app con el valor por 100 g de la ficha.'},
    {t:'card',card:{kind:'calc-inv',foodId:'yogur',nut:'prot',target:20,qty:200}}
  ]},
  {id:'c-ej2',title:'Alternativa al arroz en la comida',date:'2026-12-06T13:40',seed:true,items:[
    {t:'user',text:'Hoy no tengo arroz, ¿por qué lo cambio en la comida?'},
    {t:'bot',text:'Puedo proponerte patata cocida, pasta o quinoa manteniendo una energía parecida. ¿Quieres que te calcule la cantidad con alguna de ellas?'}
  ]}
];

/* ===== «Aprende con Jelcy»: vídeos de datos curiosos (pendientes de grabar).
   Los guiones resumen fuentes oficiales y están pendientes de validación profesional.
   Cuando haya vídeo, se añade su ruta en src (por ejemplo 'img/minuto-proteinas.mp4'). ===== */
const MINUTO_JELCY=[
  {id:'proteinas',t:'¿Qué son las proteínas?',dur:'10 s',src:'img/aprende-proteinas.mp4',thumb:'img/aprende-proteinas.webp',
   puntos:['Las proteínas están formadas por aminoácidos. Algunos de ellos, los esenciales, solo se obtienen con la alimentación.','Sirven para construir y reparar los tejidos del cuerpo, como los músculos.','Como referencia general, la EFSA indica 0,83 g de proteína por kilo de peso al día para personas adultas sanas, combinando fuentes animales y vegetales.'],
   fuente:'EFSA: valores de referencia de proteínas',url:'https://www.efsa.europa.eu/en/press/news/120209'},
  {id:'plato',t:'¿Por qué un buen plato combina hidratos, proteínas y grasas?',dur:'10 s',src:'img/aprende-plato.mp4',thumb:'img/aprende-plato.webp',
   puntos:['Cada grupo cumple una función: los hidratos dan energía, las proteínas construyen y reparan, y las grasas saludables ayudan a absorber algunas vitaminas.','El modelo del «plato saludable» propone llenar la mitad con verduras y frutas, un cuarto con cereales integrales y un cuarto con proteína saludable.','Se completa con aceites saludables con moderación, como el de oliva, y agua como bebida principal.'],
   fuente:'Harvard T.H. Chan: El Plato para Comer Saludable',url:'https://nutritionsource.hsph.harvard.edu/spanish/healthy-eating-plate/'},
  {id:'hidratos',t:'Los hidratos de carbono no son el enemigo',dur:'10 s',src:'img/aprende-hidratos.mp4',thumb:'img/aprende-hidratos.webp',
   puntos:['Los hidratos de carbono son la principal fuente de energía del cuerpo.','La EFSA sitúa su aporte orientativo entre el 45 % y el 60 % de la energía diaria en personas adultas.','Elegir versiones integrales suma fibra: la referencia es de unos 25 g al día.'],
   fuente:'EFSA: valores de referencia de hidratos, grasas, fibra y agua',url:'https://www.efsa.europa.eu/en/press/news/nda100326'},
  {id:'grasas',t:'Grasas: cuáles elegir',dur:'10 s',src:'img/aprende-grasas.mp4',thumb:'img/aprende-grasas.webp',
   puntos:['No todas las grasas son iguales: las de los aceites vegetales, los frutos secos o el pescado son las más recomendables.','La OMS recomienda que las grasas saturadas no superen el 10 % de la energía diaria y las trans, el 1 %.','Cocinar con aceite de oliva y limitar los ultraprocesados ayuda a conseguirlo.'],
   fuente:'OMS: Alimentación sana',url:'https://www.who.int/es/news-room/fact-sheets/detail/healthy-diet'},
  {id:'agua',t:'¿Cuánta agua necesitamos?',dur:'10 s',src:'img/aprende-agua.mp4',thumb:'img/aprende-agua.webp',
   puntos:['El agua participa en casi todas las funciones del cuerpo, desde regular la temperatura hasta transportar nutrientes.','La EFSA considera adecuada una ingesta total de unos 2 litros al día en mujeres y 2,5 litros en hombres adultos.','Ese total incluye el agua de los alimentos, como frutas, verduras o sopas, no solo la que se bebe.'],
   fuente:'EFSA: valores de referencia de hidratos, grasas, fibra y agua',url:'https://www.efsa.europa.eu/en/press/news/nda100326'}
];
