// Datos, formatos y utilidades
const KINDS=['clients','contracts','moves','bills','stock','catalog','collectors','log','cfg'];
const S={}; KINDS.forEach(k=>S[k]=[]);
const DEF={id:'main',company:'',name:'',doc:'',address:'',phone:'',city:'',forum:'',email:'',alias:'',pix:'',benef:'',prefix:'595',mora:0.4,fine:0,limit:0,cur:'PYG',cashAuto:true,msgs:{},debtTpl:'',calc:'',calcBack:false,users:[],roles:{Cobrador:['receivable','overdue','calendar','clients','payments']},logo:'',sent:{}};
let C={...DEF}, db=null, base='', assets=null, dl=null, USER=null, hidden=false;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// código corto que no se repite entre contratos ni recibos
const code=()=>{const used=new Set(S.contracts.flatMap(c=>[c.code,...(c.payments||[]).map(p=>p.code)]));let k;do k=Math.random().toString(36).slice(2,6).toUpperCase();while(k.length<4||used.has(k));return k};
const DEC={PYG:0,BRL:2,USD:2}, SYM={PYG:'Gs',BRL:'R$',USD:'US$'};
const rnd=(v,c)=>{const f=10**DEC[c];return Math.round((v+Number.EPSILON)*f)/f};
const money=(v,c=C.cur)=>hidden?'••••':SYM[c]+' '+Number(v||0).toLocaleString('es-PY',{minimumFractionDigits:DEC[c],maximumFractionDigits:DEC[c]});
// shown(f): genera textos que salen de la app con valores reales aunque estén ocultos en pantalla
const shown=f=>(...a)=>{const h=hidden;hidden=false;try{return f(...a)}finally{hidden=h}};
const real=shown(money);
const raw=(v,c=C.cur)=>v||v===0?group(String(rnd(+v,c)).replace('.',',')):'';
// Puntos de miles mientras se escribe (Gs sin decimales; R$ y US$ con coma decimal)
function group(s,dec=true){s=String(s);const neg=s.trim().startsWith('-')?'-':'';s=s.replace(/[^\d,]/g,'');
 const k=s.indexOf(','),int=(k<0?s:s.slice(0,k)).replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
 return neg+(dec&&k>=0?(int||'0')+','+s.slice(k+1).replace(/,/g,'').slice(0,2):int)}
// Valor pegado: reconoce 1500000.00, 1,500,000 y 1.500.000,50
function pasted(v){v=v.replace(/[^\d.,]/g,'');const k=Math.max(v.lastIndexOf('.'),v.lastIndexOf(',')),d=v[k],after=v.length-k-1;
 return k>=0&&after>0&&after<3&&v.indexOf(d)===k?v.slice(0,k).replace(/[.,]/g,'')+','+v.slice(k+1):v.replace(/[.,]/g,'')}
// Al cambiar de moneda el valor se conserva y se vuelve a escribir con el formato nuevo
const recur=(e,from,to)=>{if(e.value)e.value=raw(num(e.value,from),to)};
document.addEventListener('change',ev=>{const s=ev.target;if(!s.matches?.('select[name=cur]'))return;const from=s.dataset.prev||s.querySelector('option[selected]')?.value;s.dataset.prev=s.value;
 if(from&&from!==s.value)s.closest('.fg').querySelectorAll('input[data-money]').forEach(e=>recur(e,from,s.value))},true);
function curOf(e){const h=e.closest('[data-cur]');if(h)return h.dataset.cur;return e.closest('#nf,#box,#mf,#main')?.querySelector('[name=cur]')?.value||C.cur}
function liveMoney(ev){const e=ev.target;if(e.matches?.('input[type=pct]')&&e.value.includes('-'))e.value=e.value.replace(/-/g,'');if(!e.matches?.('input[data-money]'))return;
 const dec=curOf(e)!=='PYG';let v=e.value,p=e.selectionStart??v.length;
 // solo “Corregir saldo” admite negativos
 if(!e.closest('#mf')&&v.includes('-')){v=v.replace(/-/g,'');p=Math.min(p,v.length)}
 if(ev.inputType==='insertFromPaste'){e.value=(v.trim().startsWith('-')?'-':'')+group(pasted(v),dec);return}
 if(dec&&ev.data==='.')v=v.slice(0,p-1)+','+v.slice(p);
 const keep=v.slice(0,p).replace(/[^\d,-]/g,'').length,out=group(v,dec);if(out===e.value)return;
 e.value=out;let i=0;for(let n=0;i<out.length&&n<keep;i++)if(/[\d,-]/.test(out[i]))n++;
 try{e.setSelectionRange(i,i)}catch(x){}}
document.addEventListener('input',liveMoney,true);
function num(s,c){s=String(s??'').trim().replace(/[^\d.,-]/g,'');if(c==='PYG')return +s.replace(/[.,]/g,'')||0;
 if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(!/^-?\d+\.\d{1,2}$/.test(s))s=s.replace(/\./g,'');return +s||0}
const pct=s=>Math.max(0,+String(s??'').replace(',','.')||0);
// La multa y el límite por defecto valen solo en la moneda en que se cargaron
const mine=(k,cur)=>(C.moneyCur||C.cur)===cur?C[k]||0:0;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>new Date(s+'T12:00:00'), today=()=>iso(new Date());
const addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const addM=(s,n,day)=>{const d=D(s),t=new Date(d.getFullYear(),d.getMonth()+n,1,12),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(day||d.getDate(),last));return iso(t)};
const diff=(a,b)=>Math.round((D(a)-D(b))/864e5);
const fd=s=>s?s.split('-').reverse().join('/'):'';
const byId=(k,id)=>S[k].find(x=>x.id===id);

function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e.t);e.t=setTimeout(()=>e.style.display='none',3200)}
const queue={};
/* Guardado local. seen: último texto leído o escrito de cada lista (detecta cambios de otra ventana).
   tx: copia previa de lo que toca una operación; si no entra en la memoria, se deshace entera. */
const seen={};let tx=null,low=false,writes=0;
const begin=()=>{const t=tx={};setTimeout(()=>{if(tx===t)tx=null},0)};
function write(kind,list){const old=localStorage.getItem('cy_'+kind),s=JSON.stringify(list);if(tx&&!(kind in tx))tx[kind]=old;
 try{localStorage.setItem('cy_'+kind,s);seen[kind]=s;if(++writes%25===0)low=nearFull()}catch(e){noSpace(tx||{[kind]:old})}}
function noSpace(t){tx=null;for(const k in t)localStorage.removeItem('cy_'+k);for(const k in t)if(t[k]!==null)localStorage.setItem('cy_'+k,t[k]);
 KINDS.forEach(k=>{seen[k]=undefined;sync(k)});low=true;
 if(!$('#main #nf'))render();
 modal(`<h3 class="bad">No se guardó</h3><p>La memoria de este navegador está llena. Esta operación no quedó registrada y sus datos anteriores están intactos.</p><p>Descargue el respaldo completo y luego elimine contratos cancelados que ya no necesite.</p>${allowed('settings')?'<button class="p full" data-a="backup">Descargar respaldo completo</button>':''}`);
 throw new Error('sin-espacio')}
const nearFull=()=>{if(db)return false;try{localStorage.setItem('cy__test','x'.repeat(4e5));return false}catch(e){return true}finally{localStorage.removeItem('cy__test')}};
function sync(k){const s=localStorage.getItem('cy_'+k);if(s===seen[k])return false;S[k]=tidy(k,JSON.parse(s||'[]'));seen[k]=s;if(k==='cfg')C={...DEF,...(S.cfg[0]||{})};return true}
// Otra ventana guardó algo: se vuelve a leer
function syncAll(){if(db||!ready)return;let ch;try{ch=KINDS.filter(sync)}catch(e){return}if(!ch.some(k=>k!=='log')||locked()||$('#nf'))return;const m=$('#modal').style.display==='block';close();render();if(m)toast('Los datos cambiaron en otra ventana. Vuelva a abrir.')}
let ready=false;addEventListener('storage',syncAll);addEventListener('pageshow',syncAll);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncAll()});
// Completa en memoria lo que falte, para que un registro incompleto no trabe la app
function tidy(k,l){if(!Array.isArray(l))throw new Error('lista');l=l.filter(x=>x&&typeof x==='object');
 if(k==='contracts')l.forEach(c=>{for(const n of['inst','payments'])if(!Array.isArray(c[n]))c[n]=[];if(!DEC.hasOwnProperty(c.cur))c.cur='PYG';c.date??='';c.principal??=0;c.inst.forEach(q=>{q.due??='';q.amt??=0;q.principal??=0;q.interest??=0});c.payments.forEach(p=>{p.date??='';p.nums??=[];p.before??=[]})});
 if(k==='clients')l.forEach(c=>{c.name=String(c.name??'');c.phone=String(c.phone??'')});
 if(k==='moves')l.forEach(m=>{m.date??='';m.amount??=0});if(k==='bills')l.forEach(b=>{b.due??='';b.amount??=0});return l}
// Revisa un respaldo antes de reemplazar los datos; devuelve el problema o ''
function badBackup(d){if(d?.app!=='cuotaya'||!Array.isArray(d.data?.contracts))return 'Archivo no válido';
 const text=/^[\w-]*$/,T=new Set(['id','code','client','contract','stock','modelId','collector','moveId','due','date','paidOn','lateFrom','created','freq','cur','kind','status']),N=new Set(['amt','principal','interest','rate','mora','fine','down','trade','day','amount','paid','late','discount','paidI','lateDue','price','cost','limit']);
 const ok=(o,top)=>Object.entries(o).every(([k,v])=>v==null||(typeof v==='object'?(k!=='nums'||Array.isArray(v)&&v.every(Number.isFinite))&&(k==='msgs'||k==='roles'||k==='sent'||ok(v)):T.has(k)?text.test(v):N.has(k)&&typeof v==='string'?/^[\d.,-]*$/.test(v):true));
 for(const k of KINDS){const l=d.data[k];if(l==null)continue;if(!Array.isArray(l)||l.some(x=>!x||typeof x!=='object'||!x.id))return 'El respaldo está dañado ('+k+')';if(!l.every(x=>ok(x)))return 'El respaldo tiene datos no permitidos ('+k+')'}
 if(d.data.contracts.some(c=>!Array.isArray(c.inst)||!Array.isArray(c.payments)||!DEC.hasOwnProperty(c.cur)))return 'El respaldo tiene contratos incompletos';
 return ''}
async function restore(d){begin();
 if(!db){for(const k of KINDS){tx[k]=localStorage.getItem('cy_'+k)}for(const k of KINDS)localStorage.removeItem('cy_'+k);for(const k of KINDS){S[k]=tidy(k,d.data[k]||[]);write(k,S[k])}}
 else for(const k of KINDS){const keep=new Set((d.data[k]||[]).map(x=>x.id));for(const x of[...S[k]])if(!keep.has(x.id))await del(k,x.id);for(const x of d.data[k]||[])await save(k,x)}
 C={...DEF,...(S.cfg[0]||{})}}
// Datos ilegibles: no se escribe nada hasta que el usuario decida
function rescue(kind){$('#main').innerHTML=`<div class="box" style="padding:18px"><h3 class="bad">No se pudieron leer sus datos (${kind})</h3><p>La app se detuvo para no borrar nada. Descargue la copia de lo que quedó guardado y luego restaure su último respaldo.</p><button class="p full" data-a="rawdl">Descargar copia de los datos dañados</button><label style="margin-top:14px">Restaurar desde un respaldo<input type="file" id="resc" accept=".json"></label></div>`;
 H.rawdl=()=>saveFile(`cuotaya-datos-danados-${today()}.json`,JSON.stringify(Object.fromEntries(KINDS.map(k=>[k,localStorage.getItem('cy_'+k)]))));
 $('#resc').onchange=async e=>{let d;try{d=JSON.parse(await e.target.files[0].text())}catch(x){}const bad=badBackup(d);if(bad)return toast(bad);ask('El respaldo reemplaza todos los datos de este navegador. ¿Continuar?',async()=>{await restore(d);location.reload()},'Restaurar')}}
function persist(kind,obj,del){
 if(!db){const s=localStorage.getItem('cy_'+kind);
  // otra ventana escribió: se parte de lo guardado y se aplica solo este cambio
  if(s!==seen[kind]){const l=tidy(kind,JSON.parse(s||'[]')),i=l.findIndex(x=>x.id===obj.id);if(del){if(i>=0)l.splice(i,1)}else if(i<0)l.push(obj);else l[i]=obj;S[kind]=l}
  write(kind,S[kind]);return Promise.resolve()}
 const p=base+kind+'/'+obj.id, ref=db.doc(p), body=del?null:JSON.parse(JSON.stringify(obj));
 return queue[p]=(queue[p]||Promise.resolve()).then(()=>del?ref.delete():ref.set(body)).catch(e=>toast('Error al guardar: '+(e.code||e.message)+'. Revise la conexión y repita.'));
}
function save(kind,obj){const i=S[kind].findIndex(x=>x.id===obj.id);i<0?S[kind].push(obj):S[kind][i]=obj;if(kind==='cfg')C=obj;return persist(kind,obj)}
function del(kind,id){S[kind]=S[kind].filter(x=>x.id!==id);return persist(kind,{id},true)}
function log(text){save('log',{id:uid(),at:new Date().toISOString(),who:USER?.name||'Dueño',text});const old=[...S.log].sort((a,b)=>a.at<b.at?-1:1);if(old.length>300)del('log',old[0].id)}

async function load(){
 let user=null;
 const slow=setTimeout(()=>$('#main').textContent='Sigue conectando con sus datos… compruebe su conexión.',10000);
 try{if(window.claude){[db,user,assets,dl]=await Promise.all(['db','user','assets','downloads'].map(n=>claude.use(n)))}}catch(e){}
 const id=db&&user?await user.id():null; if(!id)db=null; else base='data/users/'+id+'/lists/';
 for(const k of KINDS){
  if(db){let q;try{q={docs:[]};for(let last='';;){const p=await db.collection(base+k).where('id','>',last).orderBy('id').limit(1000).get();q.docs.push(...p.docs);if(p.docs.length<1000)break;last=p.docs.at(-1).data().id}}catch(e){clearTimeout(slow);$('#main').textContent='No se pudieron leer los datos ('+(e.code||e)+'). Recargue la página. No se modificó nada.';throw e}
   S[k]=q.docs.map(d=>JSON.parse(JSON.stringify(d.data())))}
  else try{seen[k]=undefined;sync(k)}catch(e){clearTimeout(slow);rescue(k);throw e}
 }
 clearTimeout(slow);C={...DEF,...(S.cfg[0]||{})};ready=true;low=nearFull();if(!db)navigator.storage?.persist?.().catch(()=>{});
}
async function saveFile(filename,data){
 if(dl){try{await dl.save({filename,data});return}catch(e){toast('Descarga cancelada o no permitida');return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click();
}
function pdf(filename,title,text){
 if(!window.jspdf){toast('No se pudo cargar el generador de PDF');return}
 const d=new jspdf.jsPDF();d.setFontSize(14);d.text(title,15,18);d.setFontSize(10);let y=28;
 d.splitTextToSize(text,180).forEach(l=>{if(y>282){d.addPage();y=18}d.text(l,15,y);y+=5});
 saveFile(filename,d.output('blob'));
}
function wa(phone,text){const o=String(phone||'').trim();let p=o.replace(/\D/g,'');
 if(o.startsWith('+'));else if(p.startsWith('00'))p=p.slice(2);
 // Brasil sin código de país: DDD + 8 o 9 dígitos, con o sin 0 adelante
 else if(!p.startsWith('569')&&/^0?[1-9]\d9\d{8}$/.test(p)||/^[1-9]\d{9}$/.test(p)&&!p.startsWith(C.prefix))p='55'+p.replace(/^0/,'');
 else if(p.startsWith('0'))p=C.prefix+p.slice(1);else if(p.length<=9)p=C.prefix+p;return 'https://wa.me/'+p+'?text='+encodeURIComponent(text)}
const waBtn=(phone,text,label='WhatsApp',extra='',cls='btn wa')=>`<a class="${cls}" target="_blank" rel="noopener" href="${esc(wa(phone,text))}" ${extra}>${label}</a>`;
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copiado')}catch(e){modal(`<h3>Copie el texto</h3><textarea rows="10">${esc(t)}</textarea>`)}}
async function upload(file){
 if(!assets){toast('Los adjuntos no están disponibles en esta vista');return null}
 if(file.size>10*1048576){toast('Máximo 10 MB por archivo');return null}
 try{const r=await assets.upload(file);return{id:r.id,name:file.name}}catch(e){toast('No se pudo subir: '+e.message);return null}
}
// formularios: [nombre, etiqueta, valor, tipo|opciones, atributos]
function fields(list){return '<div class="fg">'+list.filter(Boolean).map(([n,l,v,t='text',at=''])=>{
 if(Array.isArray(t))return `<label>${l}<select name="${n}" ${at}>${t.map(o=>{const[a,b]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}" ${String(a)===String(v??'')?'selected':''}>${esc(b)}</option>`}).join('')}</select></label>`;
 if(t==='area')return `<label style="grid-column:1/-1">${l}<textarea name="${n}" ${at}>${esc(v)}</textarea></label>`;
 if(t==='check')return `<label class="ck"><input type="checkbox" name="${n}" ${v?'checked':''} ${at}> ${l}</label>`;
 const m=t==='money';return `<label>${l}<input name="${n}" type="${m?'text':t}" ${m||t==='pct'?'inputmode="decimal"':''} ${m?'data-money':''} value="${esc(v)}" ${at}></label>`}).join('')+'</div>'}
function read(el){const o={};el.querySelectorAll('[name]').forEach(e=>{if(e.type!=='file')o[e.name]=e.type==='checkbox'?e.checked:e.value.trim()});return o}
let H={};
function modal(html,handlers={}){Object.assign(H,handlers);$('#box').innerHTML=`<button class="ib x" data-a="close" aria-label="Cerrar">${ic('x')}</button>`+html;$('#box').classList.remove('big');$('#modal').style.display='block';$('#modal').scrollTop=0}
const close=()=>$('#modal').style.display='none';
function ask(msg,yes,label='Confirmar'){modal(`<h3>${esc(msg)}</h3><div class="row"><button class="p" data-a="yes">${label}</button><button data-a="close">Cancelar</button></div>`,{yes:()=>{close();yes()}})}
const stat=(k,v,cls='')=>box(k,v,'',cls);
const table=(head,rows)=>rows.length?`<div class="tw"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p class="mu">Sin registros.</p>';
function applyTheme(){const t=C.theme||'dark';document.documentElement.dataset.theme=t==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t}
const themeSeg=()=>`<div class="pick">${[['light','Claro'],['dark','Oscuro'],['auto','Automático']].map(([k,l])=>`<button data-a="setTheme" data-v="${k}" class="${(C.theme||'dark')===k?'on':''}">${l}</button>`).join('')}</div>`;
