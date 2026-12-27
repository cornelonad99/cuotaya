// Datos, formatos y utilidades
const KINDS=['clients','contracts','moves','bills','stock','catalog','collectors','log','cfg'];
const S={}; KINDS.forEach(k=>S[k]=[]);
const DEF={id:'main',company:'',name:'',doc:'',address:'',phone:'',city:'',forum:'',email:'',alias:'',pix:'',benef:'',prefix:'595',mora:0.4,fine:0,limit:0,cur:'PYG',cashAuto:true,msgs:{},debtTpl:'',calc:'',calcBack:false,users:[],roles:{Cobrador:['receivable','overdue','calendar','clients','payments']},logo:'',sent:{}};
let C={...DEF}, db=null, base='', assets=null, dl=null, USER=null, hidden=false;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const code=()=>Math.random().toString(36).slice(2,6).toUpperCase();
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
function curOf(e){const h=e.closest('[data-cur]');if(h)return h.dataset.cur;return e.closest('#nf,#box,#mf,#main')?.querySelector('[name=cur]')?.value||C.cur}
function liveMoney(ev){const e=ev.target;if(!e.matches?.('input[data-money]'))return;
 const dec=curOf(e)!=='PYG';let v=e.value,p=e.selectionStart??v.length;
 if(dec&&ev.data==='.')v=v.slice(0,p-1)+','+v.slice(p);
 else if(dec&&ev.inputType==='insertFromPaste'&&/^\d+\.\d{1,2}$/.test(v))v=v.replace('.',',');
 const keep=v.slice(0,p).replace(/[^\d,-]/g,'').length,out=group(v,dec);if(out===e.value)return;
 e.value=out;let i=0;for(let n=0;i<out.length&&n<keep;i++)if(/[\d,-]/.test(out[i]))n++;
 try{e.setSelectionRange(i,i)}catch(x){}}
document.addEventListener('input',liveMoney,true);
function num(s,c){s=String(s??'').trim().replace(/[^\d.,-]/g,'');if(c==='PYG')return +s.replace(/[.,]/g,'')||0;
 if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(!/^-?\d+\.\d{1,2}$/.test(s))s=s.replace(/\./g,'');return +s||0}
const pct=s=>+String(s??'').replace(',','.')||0;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>new Date(s+'T12:00:00'), today=()=>iso(new Date());
const addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const addM=(s,n,day)=>{const d=D(s),t=new Date(d.getFullYear(),d.getMonth()+n,1,12),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(day||d.getDate(),last));return iso(t)};
const diff=(a,b)=>Math.round((D(a)-D(b))/864e5);
const fd=s=>s?s.split('-').reverse().join('/'):'';
const byId=(k,id)=>S[k].find(x=>x.id===id);

function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e.t);e.t=setTimeout(()=>e.style.display='none',3200)}
const queue={};
function persist(kind,obj,del){
 if(!db){try{localStorage.setItem('cy_'+kind,JSON.stringify(S[kind]))}catch(e){toast('No se pudo guardar en este navegador')}return Promise.resolve()}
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
  else try{S[k]=JSON.parse(localStorage.getItem('cy_'+k)||'[]')}catch(e){}
 }
 clearTimeout(slow);C={...DEF,...(S.cfg[0]||{})};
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
function wa(phone,text){let p=String(phone||'').replace(/\D/g,'');if(p.startsWith('0'))p=C.prefix+p.slice(1);else if(p.length<=9)p=C.prefix+p;return 'https://wa.me/'+p+'?text='+encodeURIComponent(text)}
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
