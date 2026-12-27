// Navegación, inicio, clientes, contratos, pagos
const MENU=[['Principal',[['home','Panel'],['cash','Caja'],['contracts','Contratos'],['new','Simular contrato'],['receivable','Por cobrar'],['overdue','Atrasados'],['collectors','Cobradores'],['calendar','Calendario'],['clients','Clientes'],['reminders','Recordatorios WhatsApp']]],['Tienda',[['shop-cel','Celular'],['shop-moto','Moto'],['shop-car','Carro'],['shop-other','Otros']]],['Alquiler',[['rent-car','Alquiler de carro'],['rent-moto','Alquiler de moto']]],['Cuenta',[['finance','Mis finanzas'],['bills','Cuentas por pagar'],['payments','Últimos pagos'],['team','Equipo y accesos'],['settings','Configuración'],['help','Cómo usar']]]];
const V={};let route=['home'];
const NI={'shop-cel':'cel','shop-moto':'moto','shop-car':'car','shop-other':'other','rent-car':'car','rent-moto':'moto'};
const allowed=r=>!USER||USER.role==='Dueño'||r==='home'&&false||(C.roles[USER.role]||[]).includes(r);
function go(...r){route=r;location.hash=r[0];close();$('#side').classList.remove('open');render();window.scrollTo(0,0)}
function render(){
 if(!allowed(route[0]))route=[(C.roles[USER.role]||[])[0]||'help'];
 $('#nav').innerHTML=MENU.map(([g,l])=>{const x=l.filter(([r])=>allowed(r));return x.length?`<h4>${g}</h4>`+x.map(([r,t])=>`<a href="#${r}" data-a="go" data-r="${r}" class="${r===route[0]?'on':''}" ${r===route[0]?'aria-current="page"':''} aria-label="${t}" title="${t}">${ic(NI[r]||r)}<span>${t}</span></a>`).join(''):''}).join('')+(USER?`<a href="#" data-a="lock" aria-label="Cambiar de usuario" title="Cambiar de usuario">${ic('user')}<span>Cambiar de usuario</span></a>`:'');
 applyTheme();
 $('#cur').value=C.cur;document.body.classList.toggle('nok',!allowed('contracts'));const n=alerts().length;$('#menu').innerHTML=ic('menu');$('#thb').innerHTML=ic('theme');$('#bell').innerHTML=ic('reminders')+`<em>${n||''}</em>`;$('#fab').innerHTML=ic('eye');
 H={};$('#main').innerHTML='';const [r,...args]=route;(V[r]||V.home)(...args)}
const set=html=>$('#main').innerHTML=html;
const inCur=()=>S.contracts.filter(c=>c.cur===C.cur);
const cname=c=>byId('clients',c.client)?.name||'(cliente eliminado)';
const rows=(filter=()=>true)=>inCur().flatMap(c=>c.inst.map((q,i)=>({c,q,i}))).filter(x=>isOpen(x.c,x.q)&&filter(x)).sort((a,b)=>a.q.due<b.q.due?-1:1);
const balance=(acc)=>sum(S.moves.filter(m=>m.cur===C.cur&&(!acc||m.account===acc)),m=>m.amount);
const got=(from,to=today())=>inCur().flatMap(c=>c.payments.map(p=>({...p,c}))).filter(p=>p.date>=from&&p.date<=to);
const owed=x=>open(x.c,x.q)+lateFee(x.c,x.q);
function alerts(){const t=today();return[...(low?['Queda poca memoria en este navegador: descargue el respaldo completo y elimine contratos cancelados que no necesite.']:[]),...rows(x=>x.q.due<=t).map(x=>`${x.q.due<t?'Atrasada':'Vence hoy'}: ${cname(x.c)} — ${money(owed(x),C.cur)}`),...S.bills.filter(b=>b.cur===C.cur&&!b.paid&&b.due<=t).map(b=>`Cuenta por pagar: ${b.desc} — ${money(b.amount)}`)]}
/* Clientes */
const CF=[['name','Nombre *'],['phone','Teléfono / WhatsApp *'],['doc','C.I. / RUC / CPF'],['rg','Otro documento (RG)'],['nick','Apodo'],['email','Correo'],['job','Profesión'],['instagram','Instagram'],['zip','Código postal'],['street','Calle'],['district','Barrio'],['number','Número'],['extra','Complemento'],['city','Ciudad'],['state','Departamento / Estado'],['notes','Observaciones']];
const addr=c=>[c.street,c.number,c.district,c.city,c.state].filter(Boolean).join(', ');
function clientInfo(cl){const cs=inCur().filter(c=>c.client===cl.id),live=cs.filter(c=>c.status!=='lost'),late=live.some(c=>daysLate(c)>0),op=sum(live,c=>totals(c).open);
 return{cs,open:op,got:sum(cs,c=>sum(c.payments,p=>p.amount)),lateV:sum(live,c=>sum(c.inst,q=>q.due<today()?open(c,q):0)),status:late?'late':cs.length&&!op?'paid':'ok',g:grade(cl)}}
let cf={q:'',s:'',g:'',view:'list'};
function clientForm(id,after){const c=byId('clients',id)||{id:uid(),files:[]};let files=[...(c.files||[])];
 const list=()=>$('#files').innerHTML=files.map((f,i)=>`<div class="row"><a href="/_blob/${esc(f.id)}" target="_blank">${esc(f.name)}</a><button class="d" data-a="rmf" data-i="${i}">Quitar</button></div>`).join('');
 const F1=CF.map(([n,l])=>[n,l,c[n],n==='notes'?'area':'text']);
 modal(`<div class="mh row" style="gap:12px;flex-wrap:nowrap"><span class="av">${c.name?initials(c.name):ic('user')}</span><div><h2 style="font-size:17px">${c.name?'Editar cliente':'Nuevo cliente'}</h2><p>Complete los datos y toque Guardar</p></div></div><div id="f">${cap('Datos obligatorios')}${fields(F1.slice(0,2))}<section class="s">${cap('Datos adicionales (opcionales)')}${fields(F1.slice(2)).replace('class="fg"','class="fg duo"')}</section></div><section class="s">${cap('Documentos (hasta 5)')}<label>Fotos o PDF, 10 MB cada uno<input type="file" id="up" accept="image/*,application/pdf" multiple></label><div id="files"></div></section><button class="p full" style="margin-top:16px" data-a="saveC">${ic('check')} Guardar</button>`,{
  rmf:e=>{files.splice(+e.dataset.i,1);list()},
  saveC:async()=>{const v=read($('#f'));if(!v.name||!v.phone)return toast('Nombre y teléfono son obligatorios');Object.assign(c,v,{files,created:c.created||today()});await save('clients',c);log('Cliente guardado: '+c.name);close();after?after(c):render()}});
 list();$('#up').onchange=async e=>{for(const f of e.target.files){if(files.length>=5){toast('Máximo 5 documentos');break}toast('Subiendo…');const r=await upload(f);if(r)files.push(r)}e.target.value='';list()}}
function clientView(id){const c=byId('clients',id),i=clientInfo(c);
 modal(`<div class="mh row" style="gap:12px"><span class="av">${initials(c.name)}</span><h2>${esc(c.name)}</h2>${tag(i.status)}</div><p class="mu">${i.g.g==='Nuevo'?'':`Nota <b>${i.g.g}</b> · `}${i.g.label}. Sugerencia para prestar: ${money(i.g.suggest)}${mine('limit',C.cur)?` · Límite de referencia: ${money(C.limit,C.cur)}`:''}</p>
 <div class="grid">${stat('Por cobrar',money(i.open))}${stat('Cobrado',money(i.got))}${stat('En atraso',money(i.lateV),'bad')}</div>
 <div class="card lines">${CF.filter(([n])=>c[n]).map(([n,l])=>kv(l.replace(' *',''),esc(c[n]))).join('')}</div>${(c.files||[]).map(f=>`<div><a href="/_blob/${esc(f.id)}" target="_blank">${ic('clip')} ${esc(f.name)}</a></div>`).join('')}
 <h3>Contratos</h3>${table(['Código','Total','Estado',''],i.cs.map(k=>['#'+k.code,money(totals(k).total,k.cur),tag(stateOf(k)),`<button data-a="contract" data-c="${k.id}">Ver</button>`]))}
 <div class="row">${waBtn(c.phone,msg('greet',{nombre:c.name}))}<button data-a="edit">Editar</button><button data-a="newFor">Nuevo contrato</button><button class="d" data-a="delc">Eliminar</button></div>`,{
  edit:()=>clientForm(id),newFor:()=>go('new',{client:id}),
  delc:()=>S.contracts.some(k=>k.client===id)?toast('Tiene contratos: elimínelos primero'):ask('¿Eliminar a '+c.name+'?',()=>{del('clients',id);log('Cliente eliminado: '+c.name);render()},'Eliminar')})}
function parseContacts(text){
 if(/BEGIN:VCARD/i.test(text))return text.split(/END:VCARD/i).map(b=>({name:(b.match(/^FN[^:]*:(.*)$/mi)||[])[1],phone:(b.match(/^(?:item\d+\.)?TEL[^:]*:(.*)$/mi)||[])[1]})).filter(x=>x.name&&x.phone);
 const lines=text.split(/\r?\n/).filter(Boolean),sep=lines[0]?.includes(';')?';':',';const cells=l=>{const o=[''];let q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(ch==='"'){if(q&&l[i+1]==='"'){o[o.length-1]+='"';i++}else q=!q}else if(ch===sep&&!q)o.push('');else o[o.length-1]+=ch}return o.map(s=>s.trim())};
 const head=cells(lines[0]||'').map(h=>h.toLowerCase());const hasHead=head.some(h=>/nombre|name|nome/.test(h));
 const col=(re,def)=>{const i=head.findIndex(h=>re.test(h));return hasHead?i:def};
 const n=col(/nombre|name|nome/,0),p=col(/tel|phone|whats|celular/,1),d=col(/^ci|ruc|cpf|doc/,2),e=col(/mail|correo/,3);
 return lines.slice(hasHead?1:0).map(cells).map(x=>({name:x[n],phone:x[p],doc:x[d]||'',email:x[e]||''})).filter(x=>x.name&&x.phone)}
function importC(){modal(`<h3>Importar clientes</h3><p class="mu">Archivo CSV (nombre; teléfono; documento; correo) o contactos .vcf. Los teléfonos repetidos se omiten.</p><input type="file" id="imp" accept=".csv,.vcf,text/*">`);
 $('#imp').onchange=async e=>{const seen=new Set(S.clients.map(c=>c.phone.replace(/\D/g,'')));let n=0;const l=parseContacts(await e.target.files[0].text());begin();for(const x of l){const k=x.phone.replace(/\D/g,'');if(seen.has(k))continue;seen.add(k);await save('clients',{id:uid(),created:today(),files:[],...x});n++}close();toast(n+' clientes importados');render()}}
function xlsx(name,sheets){if(!window.XLSX)return toast('No se pudo cargar Excel');const wb=XLSX.utils.book_new();for(const[n,r]of Object.entries(sheets))XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r),n);saveFile(name,new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})]))}
const clientRows=()=>S.clients.map(c=>Object.fromEntries(CF.map(([n,l])=>[l.replace(' *',''),c[n]||''])));
const contractRows=()=>S.contracts.map(c=>{const t=totals(c);return{Código:c.code,Cliente:cname(c),Tipo:c.type,Moneda:c.cur,Fecha:fd(c.date),Capital:c.principal,Total:t.total,Cobrado:sum(c.payments,p=>p.amount),Saldo:t.open,Estado:STATE[stateOf(c)][0]}});

/* Contratos */
let kf={q:'',s:'',t:''};
const TYPES=['Préstamo','Celular','Carro','Moto','Terreno','Casa','Otros','Alquiler'];
function contractView(id){const c=byId('contracts',id),t=totals(c),cl=byId('clients',c.client)||{},s=stateOf(c);
 const live=s!=='paid'&&s!=='lost',done=t.total?t.paid/t.total*100:0,ev={full:'check',discount:'check',part:'cash',capital:'cash',interest:'undo',payoff:'check'};
 modal(`<div class="mh"><div class="row"><h2>${esc(cname(c))}</h2>${tag(s)}</div><p>${c.kind==='rent'?'Alquilado':c.kind==='sale'?'Vendido':'Prestado'} el ${fd(c.date)} · Contrato #${c.code} · ${esc(c.type)}</p></div>
 ${figs([[c.kind==='loan'?'Prestado':'Financiado',money(c.principal,c.cur)],['Por cobrar',money(t.open,c.cur)],['Recibido',money(sum(c.payments,p=>p.amount),c.cur),'ok'],...(t.late?[['Mora pendiente',money(t.late,c.cur),'bad']]:[]),['Termina',fd(c.inst.at(-1)?.due)]])}<div class="prog"><i style="width:${done}%"></i></div>
 <div class="box lines" style="margin-bottom:14px">${c.item?kv('Artículo',esc(c.item)):''}${kv('Total del contrato',money(t.total,c.cur))}${kv('Mora',(c.mora||0)+' % por día'+(c.fine?' + multa '+money(c.fine,c.cur):''))}${c.guarantee?kv('Garantías',esc(c.guarantee)):''}${c.notes?kv('Observaciones',esc(c.notes)):''}</div>
 <div class="row sb" style="margin:18px 0 10px"><span class="cap" style="margin:0">Cuotas</span>${live?`<div class="row"><button class="sm" data-a="batch">Cobrar marcadas</button><button class="sm p" data-a="pay" data-c="${id}" data-i="-1">Liquidar todo</button></div>`:''}</div>
 ${c.inst.map((q,i)=>{const on=isOpen(c,q),l=on&&q.due<today(),m=lateFee(c,q);return `<div class="dc ${on?l?'t-bad':'t-hi':'t-ok'}"><div class="row sb" style="flex-wrap:nowrap"><label class="ck" style="padding:0">${on?`<input type="checkbox" class="sel" value="${i}">`:''}<span><b>Cuota ${i+1}</b><br><span class="${l?'bad':'mu'}" style="font-size:12px">${on?l?'Venció el ':'Vence el ':q.paidOn?'Pagada el ':'Venció el '}${fd(on?q.due:q.paidOn||q.due)}</span></span></label><div class="row" style="justify-content:flex-end"><span style="text-align:right"><b>${money(q.amt,c.cur)}</b>${on&&q.paid?`<br><span class="k">pagado ${money(q.paid,c.cur)}</span>`:''}${m?`<br><span class="k bad">+ mora ${money(m,c.cur)}</span>`:''}</span>${on?`<button class="sm p" data-a="pay" data-c="${id}" data-i="${i}">Cobrar</button>`:open(c,q)>0?'':`<span class="ok">${ic('check')}</span>`}</div></div></div>`}).join('')}
 ${cl.phone?`<div class="two" style="margin-top:14px">${waBtn(cl.phone,msg('created',vars(c)),ic('chat')+' Enviar contrato')}${waBtn(cl.phone,msg(s==='paid'?'finished':'payoff',vars(c)),ic('chat')+(s==='paid'?' Avisar fin':' Enviar liquidación'))}</div>`:''}
 <div class="card" style="margin-top:16px"><h3>Historial del contrato</h3><div class="lines">${kv('Contrato creado<br><small>'+fd(c.date)+'</small>',money(c.principal,c.cur))}${(c.events||[]).map(e=>kv(esc(e.text)+'<br><small>'+fd(e.date)+'</small>','')).join('')}${c.payments.map((p,i)=>`<div class="kv"><span>${PTYPE[p.type]} · cuota ${p.nums.join(', ')}<br><small>${fd(p.date)}${p.note?' · '+esc(p.note):''}</small></span><div class="row" style="justify-content:flex-end"><b class="ok">${money(p.amount,c.cur)}</b><button class="sm" data-a="receipt" data-p="${p.id}">Recibo</button>${i===c.payments.length-1&&!p.locked?'<button class="sm d" data-a="rev">Revertir</button>':''}</div></div>`).join('')}</div></div>
 <div class="card">${cap(`Documentos (${(c.files||[]).length}/5)`)}${(c.files||[]).map(f=>`<div style="margin-bottom:8px"><a href="/_blob/${esc(f.id)}" target="_blank">${ic('clip')} ${esc(f.name)}</a></div>`).join('')||'<p class="mu">Ningún documento adjunto.</p>'}<label class="btn full" style="cursor:pointer;display:flex;color:var(--tx);font-size:13.5px">${ic('plus')} Adjuntar documento<input type="file" id="kup" accept="image/*,application/pdf" style="display:none"></label></div>
 <div class="row" style="margin-bottom:14px"><button class="sm" data-a="editK" data-c="${id}">${ic('pencil')} Editar</button><button class="sm" data-a="assign" data-c="${id}">${ic('collectors')} ${esc(byId('collectors',c.collector)?.name||'Pasar a cobrador')}</button>${live?`<button class="sm" data-a="reneg">${ic('hands')} Renegociar</button><button class="sm d" data-a="lose">Dar por perdido</button>`:''}${s==='lost'?'<button class="sm" data-a="unlose">Recuperar</button>':''}${c.kind==='rent'&&!c.ended?'<button class="sm" data-a="endRent">Finalizar alquiler</button>':''}<button class="sm" data-a="pdfK">${ic('contracts')} Contrato (PDF)</button><button class="sm" data-a="debt">Reconocimiento de deuda</button><button class="sm" data-a="sumK">${ic('copy')} Copiar resumen</button></div>
 <button class="d full" data-a="delK">${ic('trash')} Eliminar contrato</button>`,{
  batch:()=>{const sel=$$('.sel:checked').map(e=>+e.value);sel.length?payForm(c,sel):toast('Marque al menos una cuota')},
  reneg:()=>reneg(c),lose:()=>ask('¿Dar por perdido el saldo de este contrato?',()=>{c.status='lost';save('contracts',c);log('Contrato perdido #'+c.code);render();contractView(id)}),
  unlose:()=>{delete c.status;save('contracts',c);render();contractView(id)},
  endRent:()=>{const dep=rnd(sum(S.moves.filter(m=>m.contract===id&&m.type==='deposit'),m=>m.amount),c.cur);modal(`<h3>Finalizar alquiler #${c.code}</h3><p>Se quitan las cuotas futuras no pagadas y el vehículo queda disponible.</p>${dep>0?`<div id="er" data-cur="${c.cur}">${fields([['back',`Garantía a devolver (recibida: ${money(dep,c.cur)})`,raw(dep,c.cur),'money'],['acc','Cuenta',ACCOUNTS()[0],ACCOUNTS()]])}</div><p class="k">Ponga 0 si no la devuelve. La devolución sale de la caja.</p>`:''}<button class="p full" data-a="okE">Finalizar alquiler</button>`,{okE:()=>{
   const v=dep>0?read($('#er')):{},back=num(v.back,c.cur);if(back<0||back>dep)return toast('La devolución no puede superar la garantía recibida');
   if(back)move({cur:c.cur,contract:id,account:v.acc,type:'deposit',amount:-back,desc:'Devolución de garantía #'+c.code});if(dep>0)(c.events||=[]).push({date:today(),text:'Garantía devuelta: '+real(back,c.cur)+' de '+real(dep,c.cur)});close();c.inst=c.inst.filter(q=>(q.paid||0)>0||q.due<=today());c.ended=true;c.payments.forEach(p=>p.locked=true);delete c.debt;save('contracts',c);free(c,'avail');log('Alquiler finalizado #'+c.code);render();contractView(id)}})},
  debt:()=>debtForm(c),pdfK:()=>pdf(`contrato-${c.code}.pdf`,'Contrato #'+c.code,summary(c)),sumK:()=>copy(summary(c)),
  rev:()=>ask('¿Revertir el último cobro? Las cuotas vuelven al estado anterior.',()=>{reverse(c);render();contractView(id)},'Revertir'),
  receipt:e=>receipt(c,c.payments.find(p=>p.id===e.dataset.p)),
  delK:()=>ask('¿Eliminar el contrato #'+c.code+' con su historial y sus movimientos de caja? No se puede deshacer.',()=>{S.moves.filter(m=>m.contract===id).forEach(m=>del('moves',m.id));free(c,'avail');del('contracts',id);log('Contrato eliminado #'+c.code);render()},'Eliminar')});
 $('#kup').onchange=async e=>{if((c.files||[]).length>=5)return toast('Máximo 5 documentos');const r=await upload(e.target.files[0]);if(r){(c.files||=[]).push(r);save('contracts',c);contractView(id)}}}
function free(c,st){if(st==='avail'&&S.contracts.some(k=>k.id!==c.id&&k.stock===c.stock&&!k.ended))return;const s=byId('stock',c.stock);if(s){s.status=st;save('stock',s)}}
const summary=shown(c=>{const cl=byId('clients',c.client)||{};return `${C.company||C.name||''}\nContrato #${c.code} - ${c.type}${c.item?' - '+c.item:''}\nCliente: ${cl.name||''}\nFecha: ${fd(c.date)}\nTotal: ${money(totals(c).total,c.cur)}\n\nCuotas:\n${c.inst.map((q,i)=>`${i+1}. ${fd(q.due)}  ${money(q.amt,c.cur)}`).join('\n')}`});
function reneg(c){const late=totals(c).late;modal(`<h3>Renegociar #${c.code}</h3><p>Saldo abierto: ${money(totals(c).open,c.cur)} · Mora: ${money(totals(c).late,c.cur)}. Las cuotas pagadas no cambian.</p><div id="rf" data-cur="${c.cur}">${fields([['down','Entrada',0,'money'],['ddate','Fecha de entrada',today(),'date'],['n','Cantidad de cuotas',3,'number'],['val','Valor de cada cuota','','money'],['first','Primer vencimiento',addM(today(),1),'date'],['freq','Frecuencia','monthly',FREQ.slice(0,4)],late>0&&['mora',`Mora pendiente: ${money(late,c.cur)}`,'',[['','Elija qué hacer…'],['add','Cobrarla en una cuota aparte'],['drop','Perdonarla']]]])}</div><button class="p" data-a="okR">Aplicar nuevo acuerdo</button>`,{okR:()=>{const v=read($('#rf')),down=num(v.down,c.cur),n=+v.n,val=num(v.val,c.cur);if(!(n>0&&val>0))return toast('Indique cantidad y valor');if(!Number.isInteger(n)||n>1000)return toast('La cantidad de cuotas debe ser un número entero, hasta 1000');
  if(!v.first)return toast('Indique el primer vencimiento');if(down<0||down&&!v.ddate)return toast('Revise la entrada y su fecha');if(late>0&&!v.mora)return toast('Elija qué hacer con la mora pendiente');
  const prin=sum(c.inst,q=>rnd(q.principal-((q.paid||0)-(q.paidI||0)),c.cur)),total=down+n*val;
  c.payments.forEach(p=>p.locked=true);delete c.debt;
  c.inst=c.inst.filter(q=>(q.paid||0)>0).map(q=>({...q,amt:q.paid,interest:q.paidI||0,principal:rnd(q.paid-(q.paidI||0),c.cur),paidOn:q.paidOn||today(),lateDue:0}));
  const add=[...(down?[[v.ddate,down]]:[]),...dates(v.first,n,v.freq,null,c.skip).map(d=>[d,val])];
  let rest=prin;add.forEach(([due,amt],k)=>{const pr=Math.min(amt,k===add.length-1?rest:rnd(prin*amt/total,c.cur));rest=rnd(rest-pr,c.cur);c.inst.push({due,amt,principal:pr,interest:rnd(amt-pr,c.cur),paid:0})});
  if(v.mora==='add')c.inst.push({due:v.first,amt:late,principal:0,interest:late,paid:0});
  (c.events||=[]).push({date:today(),text:`Renegociado: ${down?'entrada '+real(down,c.cur)+' + ':''}${n}× ${real(val,c.cur)}${late>0?(v.mora==='add'?' + mora ':' · mora perdonada ')+real(late,c.cur):''}`});save('contracts',c);log('Renegociado #'+c.code);render();contractView(c.id)}})}

/* Cobros */
const PTYPE={full:'Pago total',discount:'Con descuento',part:'Pago parcial',capital:'Interés + capital',interest:'Solo interés',payoff:'Liquidación'};
const ACCOUNTS=()=>['Efectivo','Banco','Billetera digital','Tarjeta'];
function payForm(c,idx){
 const payoff=idx===-1,list=(payoff?c.inst.map((q,i)=>i):[].concat(idx)).filter(i=>isOpen(c,c.inst[i])),one=list.length===1&&!payoff,q=c.inst[list[0]];
 const opts=payoff?['payoff']:one?['full','discount','part','capital','interest']:['full','discount'];
 modal(`<h3>Cobrar a ${esc(cname(c))}</h3><p class="mu">Contrato #${c.code} · Cuota ${list.map(i=>i+1).join(', ')} · Saldo <b class="hi">${money(sum(list,i=>open(c,c.inst[i])),c.cur)}</b></p><div id="pf" data-cur="${c.cur}">${fields([['type','¿Cómo se pagó?',opts[0],opts.map(o=>[o,PTYPE[o]])],['date','Fecha',today(),'date',`max="${today()}"`],['fee','Mora a cobrar (editable, 0 la perdona)',raw(sum(list,i=>lateFee(c,c.inst[i])),c.cur),'money'],['account','Cuenta',ACCOUNTS()[0],ACCOUNTS()],['discount','Descuento',0,'money'],['amount','Valor recibido','','money'],['newInterest','Interés de la nueva cuota',one?raw(q.interest,c.cur):'','money'],['newDue','Nuevo vencimiento',one?addM(c.inst.at(-1).due,1):'','date'],['note','Nota','']])}</div><p id="pt" class="v"></p><button class="p full" data-a="okP">Confirmar cobro</button>`,{okP:()=>{const v=vals();
  if(!v.date)return toast('Indique la fecha del cobro');if(v.date>today())return toast('La fecha del cobro no puede ser futura');
  if(v.type==='part'&&!(v.amount>0&&v.amount<open(c,q)+v.fee))return toast('El pago parcial debe ser mayor que 0 y menor que saldo + mora');
  if(v.type==='capital'&&!(v.amount>0&&v.amount<open(c,q)-(q.interest-(q.paidI||0))))return toast('Indique la parte del capital (menor que el capital pendiente)');
  if(v.discount<0||v.discount>sum(list,i=>open(c,c.inst[i])))return toast('Descuento inválido');
  if(v.fee<0||v.newInterest<0)return toast('Los valores no pueden ser negativos');
  if(v.type==='interest'&&!v.newDue)return toast('Indique el nuevo vencimiento');
  const p=pay(c,{...v,idx:list});render();receipt(c,p)}});
 const vals=()=>{const v=read($('#pf'));['fee','discount','amount','newInterest'].forEach(k=>v[k]=num(v[k],c.cur));if(!['discount','payoff'].includes(v.type))v.discount=0;return v};
 const upd=e=>{const v=vals(),show={discount:['discount','payoff'],amount:['part','capital'],newInterest:['interest'],newDue:['interest']};
  for(const[n,t]of Object.entries(show))$(`#pf [name=${n}]`).parentNode.style.display=t.includes(v.type)?'':'none';
  $('#pf [name=amount]').parentNode.firstChild.textContent=v.type==='capital'?'Capital que abona':'Valor recibido';
  if(e?.target.name==='date'&&v.date&&v.date<=today()){$('#pf [name=fee]').value=raw(sum(list,i=>lateFee(c,c.inst[i],v.date)),c.cur);v.fee=num($('#pf [name=fee]').value,c.cur)}
  const s=sum(list,i=>open(c,c.inst[i])),io=one?q.interest-(q.paidI||0):0;
  $('#pt').textContent='A recibir: '+money({part:v.amount,capital:v.amount+io+v.fee,interest:io+v.fee}[v.type]??(s-v.discount+v.fee),c.cur)};
 const sel=$('#pf [name=type]');sel.parentNode.style.display='none';
 $('#pf').insertAdjacentHTML('beforebegin',`<div class="cap" style="margin-top:16px">¿Cómo se pagó?</div><div class="mv opts" style="grid-template-columns:1fr 1fr">${opts.map(o=>`<button style="min-height:42px" data-a="ptype" data-v="${o}">${PTYPE[o]}</button>`).join('')}</div>`);
 const mark=()=>$$('.opts button').forEach(b=>b.classList.toggle('on',b.dataset.v===sel.value));
 H.ptype=e=>{sel.value=e.dataset.v;mark();upd()};mark();$('#pf').oninput=upd;upd()}
function receiptText(c,p){const nx=c.inst.find(q=>isOpen(c,q));return `${C.company||C.name||'Recibo'}\nRECIBO ${p.code}\nCliente: ${cname(c)}\nContrato #${c.code} · cuota ${p.nums.join(', ')} de ${c.inst.length}\n${PTYPE[p.type]} · ${fd(p.date)}\nValor recibido: ${money(p.amount,c.cur)}${p.late?'\nIncluye mora: '+money(p.late,c.cur):''}${p.discount?'\nDescuento: '+money(p.discount,c.cur):''}\nSaldo restante: ${money(totals(c).open,c.cur)}${nx?'\nPróximo vencimiento: '+fd(nx.due):''}`}
function receipt(c,p){const t=receiptText(c,p),cl=byId('clients',c.client)||{},nx=c.inst.find(q=>isOpen(c,q));
 modal(`<div class="card">${C.logo?`<img src="/_blob/${esc(C.logo)}" alt="" style="max-height:60px">`:''}<pre style="white-space:pre-wrap;font:inherit">${esc(t)}</pre></div><div class="row"><button data-a="rpdf">Guardar PDF</button><button data-a="rcopy">Copiar</button>${cl.phone?waBtn(cl.phone,t,'Enviar recibo')+waBtn(cl.phone,msg({part:'partial',capital:'partial',interest:'renewal'}[p.type]||'paid',{...vars(c),valor:real(p.amount,c.cur),fecha:fd(p.date),nueva_fecha:nx?fd(nx.due):'-'}),'Avisar pago'):''}</div>`,{rpdf:()=>pdf(`recibo-${p.code}.pdf`,'Recibo',t),rcopy:()=>copy(t)})}

/* Por cobrar, atrasados, calendario, últimos pagos */
let cm=today().slice(0,7);
let pq='';
function assignForm(c){if(!S.collectors.length)return modal(`<h3>Pasar a cobrador</h3><p>Todavía no hay cobradores registrados.</p>${allowed('collectors')?'<button class="p" data-a="go" data-r="collectors">Ir a Cobradores</button>':''}`);
 modal(`<h3>Pasar a cobrador</h3><p class="mu">${esc(cname(c))} · Contrato #${c.code}</p>${fields([['to','Cobrador',c.collector||'',[['','Sin asignar'],...S.collectors.map(x=>[x.id,x.name])]]])}<button class="p full" data-a="ok">Guardar</button>`,{ok:()=>{c.collector=$('#box [name=to]').value;save('contracts',c);close();toast(c.collector?'Cobrador asignado':'Cobrador quitado');render()}})}
