// Copia la web estática a www/. Con --web (Render) incluye el service worker de la PWA; sin él (Capacitor) no.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'www');
const files=['index.html','styles.css','data.js','core.js','aesan.js','public.js','inicio.js','plan.js','alimentos.js','biblioteca.js','chat.js','perfil.js','app.js','manifest.webmanifest'];
const dirs=['img','docs'];
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
if(process.argv.includes('--web'))files.push('sw.js');
for(const f of files)fs.copyFileSync(path.join(root,f),path.join(out,f));
for(const d of dirs)fs.cpSync(path.join(root,d),path.join(out,d),{recursive:true});
console.log('www/ listo');
