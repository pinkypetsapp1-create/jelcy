/* ===== Catálogo AESAN =====
   Base de datos de alimentos y bebidas comercializados en España (AESAN, 2022; fuente original Kantar).
   Datos reales por 100 g o 100 ml: energía, grasas, saturadas, hidratos, azúcares, proteínas y sal. Sin fibra.
   Se carga solo cuando hace falta (docs/aesan.json) y cada producto se convierte en una ficha con id «aes-N». */
const AES={promise:null,d:null,idx:null,cache:new Map()};
const AES_SRC='AESAN · Alimentos y bebidas comercializados en España (2022)';
const aesNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function aesanLoad(){
  if(!AES.promise)AES.promise=fetch('docs/aesan.json').then(r=>{if(!r.ok)throw new Error('No se pudo cargar el catálogo AESAN');return r.json()}).then(d=>{
    const cl=t=>' '+aesNorm(t).replace(/[^a-z0-9ñ%]+/g,' ');AES.d=d;AES.nb=d.datos.map(x=>cl(x[0]+' '+x[1]));AES.idx=d.datos.map((x,i)=>AES.nb[i]+cl(d.subcats[x[2]]));return d;
  }).catch(e=>{AES.promise=null;throw e});
  return AES.promise;
}
/* Subcategoría AESAN → categoría y grupo de la app */
function aesCat(sub){
  const s=aesNorm(sub);const m=(...w)=>w.some(x=>s.includes(x));
  if(m('bebidas vegetales','horchata'))return ['bebidas','lacteo'];
  if(m('platos preparados','sopas'))return ['platos','plato'];
  if(m('leche liquida','leche en polvo','yogur','queso','nata','batidos'))return ['lacteos','lacteo'];
  if(m('fruta'))return ['frutas','fruta'];
  if(m('legumbres secas','legumbres cocidas'))return ['legumbres','legumbre'];
  if(m('verduras','conservas vegetales','hortalizas'))return ['verduras','verdura'];
  if(m('aceites','frutos secos','mantequilla','margarina','semillas'))return ['grasas','grasa'];
  if(m('carne','pescado','carnicos','huevos'))return ['proteicos','proteico'];
  if(m('pan ','pan de','pan fresco','pan tostado','pasta','arroces','cereales','harinas'))return ['cereales',s.includes('cereales')?'desayuno':'farinaceo'];
  return ['otros','otro'];
}
const aesCase=s=>{s=String(s||'').trim().toLowerCase();return s.charAt(0).toUpperCase()+s.slice(1)};
const aesBrand=s=>String(s||'').trim().toLowerCase().replace(/(^|[\s\-'.])(\p{L})/gu,(a,b,c)=>b+c.toUpperCase());
function aesanFood(i){
  const id='aes-'+i;if(AES.cache.has(id))return AES.cache.get(id);
  const x=AES.d?.datos[i];if(!x)return null;
  const [name,brand,si,ml,kcal,gra,sat,hc,azu,prot,sal]=x;const sub=AES.d.subcats[si];const [cat,grp]=aesCat(sub);
  const f={id,name:aesCase(name),brand:brand?aesBrand(brand):null,type:'comercial',cat,grp,sub,base:ml?'ml':'g',state:'listo',portions:[],ingredients:null,allergens:[],
    src:AES_SRC,date:'2022-01-01',dateTxt:'Datos de 2022',aesan:true,
    n:{kcal,prot,hc,azu,gra,sat,fib:null,sal,ca:null,fe:null,vitc:null}};
  AES.cache.set(id,f);return f;
}
const aesanById=id=>{if(!/^aes-\d+$/.test(id||''))return null;return aesanFood(+id.slice(4))};
/* Búsqueda: todas las palabras deben aparecer (sin tildes). Prioriza nombres que empiezan por la búsqueda y los más cortos. */
function aesanSearch(q,o={}){
  if(!AES.d)return {total:0,items:[]};
  const ws=aesNorm(q).replace(/[^a-z0-9ñ%]+/g,' ').split(/\s+/).filter(w=>w.length>1).map(w=>' '+(w.length>4?w.replace(/([^aeiou])es$/,'$1').replace(/s$/,''):w));if(!ws.length)return {total:0,items:[]};
  /* Primero palabras completas (admite plural); si no hay ninguna, inicio de palabra (para búsquedas a medio escribir) */
  const esc=w=>w.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const full=ws.map(w=>new RegExp(' '+esc(w)+'(?:s|es)?(?= |$)'));
  /* Se busca en nombre y marca; solo si no hay nada, también en la subcategoría */
  let hits=[];
  for(const ix of [AES.nb,AES.idx]){
    hits=[];for(let i=0;i<ix.length;i++){const t=ix[i];if(ws.every(w=>t.includes(w)))hits.push(i)}
    const whole=hits.filter(i=>full.every(r=>r.test(ix[i])));if(whole.length){hits=whole;break}
    if(hits.length)break;
  }
  const first=ws[0].trim(),dn=AES.d.datos;
  const sc=i=>{const n=aesNorm(dn[i][0]);return (n.startsWith(first)?0:n.includes(' '+first)?1:2)*1000+n.length};
  let items=hits.map(i=>aesanFood(i)).filter(f=>(!o.cat||f.cat===o.cat));
  const total=items.length;
  items=items.map(f=>[sc(+f.id.slice(4)),f]).sort((a,b)=>a[0]-b[0]).slice(0,o.limit||30).map(p=>p[1]);
  return {total,items};
}
