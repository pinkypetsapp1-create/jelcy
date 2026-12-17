/* ===== Biblioteca de documentación de nutrIA =====
   Texto de los PDF extraído por páginas en docs/biblioteca.json.
   Búsqueda determinista (BM25) en el navegador: no depende de la IA,
   así que podrá reutilizarse tal cual cuando nutrIA pase a un servidor propio. */
const BIB={data:null,chunks:null,df:null,avg:0,promise:null};
const BIB_STOP=new Set(('de la el en y a los las del que se un una por con para su al es lo como mas o pero sus le ya entre cuando muy sin sobre tambien me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos e esto antes algunos unos yo otro otras otra tanto esa estos mucho cual poco ella estar estas algunas algo nosotros mi tu te ti si no son ser fue han ha esta este estan les els i amb per una dels als pel pels mes aquest aquesta aixo seu seva ser son que cal fer molt poc tambe qué cuál cómo cuánto cuánta cuántos cuántas puedo debo sirve sirven').split(' '));
const bibNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/l·l/g,'ll');
/* Sinónimos: «calorías», «kcal» y «kilocalorías» se buscan como «energía» */
const BIB_SYN={calori:'energi',kcal:'energi',kiloca:'energi',hidrat:'carboh',glucid:'carboh',lipido:'grasa',grasas:'grasa'};
const bibTokens=s=>bibNorm(s).split(/[^a-z0-9ñç]+/).filter(w=>w.length>2&&!BIB_STOP.has(w)).map(w=>{w=w.slice(0,6);return BIB_SYN[w]||w});
function bibLoad(){
  if(!BIB.promise)BIB.promise=fetch('docs/biblioteca.json').then(r=>{if(!r.ok)throw new Error('No se pudo cargar la documentación');return r.json()}).then(d=>{
    BIB.data=d;const chunks=[];const df=new Map();
    for(const doc of d.docs)for(const pg of doc.pages){
      // fragmentos de unos 1.200 caracteres, cortando por frases
      const parts=pg.t.split(/(?<=[\.\!\?])\s+/);let cur='';
      const push=()=>{if(cur.trim().length>40)chunks.push({doc,p:pg.p,t:cur.trim()});cur=''};
      for(const s of parts){if((cur+' '+s).length>1200&&cur)push();cur+=(cur?' ':'')+s}push();
    }
    for(const c of chunks){const tf=new Map();for(const w of bibTokens(c.t+' '+c.doc.titulo))tf.set(w,(tf.get(w)||0)+1);c.tf=tf;c.len=[...tf.values()].reduce((a,b)=>a+b,0);for(const w of tf.keys())df.set(w,(df.get(w)||0)+1)}
    BIB.chunks=chunks;BIB.df=df;BIB.avg=chunks.reduce((a,c)=>a+c.len,0)/chunks.length;
    return BIB;
  }).catch(e=>{BIB.promise=null;throw e});
  return BIB.promise;
}
/* Devuelve los fragmentos más relevantes con documento y página */
async function bibSearch(query,docId,k=6){
  await bibLoad();
  const q=[...new Set(bibTokens(query))];if(!q.length)return [];
  const N=BIB.chunks.length,k1=1.4,b=.75;
  const scored=[];
  for(const c of BIB.chunks){
    if(docId&&c.doc.id!==docId)continue;
    let s=0,hits=0;
    for(const w of q){const f=c.tf.get(w);if(!f)continue;hits++;const idf=Math.log(1+(N-BIB.df.get(w)+.5)/(BIB.df.get(w)+.5));s+=idf*f*(k1+1)/(f+k1*(1-b+b*c.len/BIB.avg))}
    if(s>0&&hits>=Math.max(1,Math.ceil(q.length*.6)))scored.push({c,s:s*(1+hits/q.length)});
  }
  scored.sort((a,b)=>b.s-a.s);
  return scored.slice(0,k).map(({c})=>({documento:c.doc.titulo,autor:c.doc.autor,anio:c.doc.anio||'sin dato',idioma:c.doc.idioma,pagina:c.p,texto:c.t}));
}
const bibCatalog=()=>BIB.data?BIB.data.docs.map(d=>({id:d.id,titulo:d.titulo,autor:d.autor,anio:d.anio||'sin dato',idioma:d.idioma,paginas:d.pages.length})):null;
