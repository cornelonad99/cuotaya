// Nuevo contrato, tienda y alquiler
const CATS={cel:['Celular','Celular'],moto:['Moto','Moto'],car:['Carro','Carro'],other:['Otros','Otros']};
/* o: {client, kind:'loan'|'sale'|'rent', cat, stock}. Desde la tienda se abre por pasos en una ventana */
V.new=(o={})=>newForm(o,false);
function newForm(o,wiz){
 const rent=o.kind==='rent',st=byId('stock',o.stock),model=byId('catalog',st?.modelId),cur=st?.cur||C.cur,sale=o.kind==='sale';
 const itemName=st?st.name+(st.imei1?' · IMEI '+st.imei1:'')+(st.plate?' · '+st.plate:''):'';
 const day0=rent?addD(today(),7):addM(today(),1),mtOf=k=>{const f=mine('fine',k);return C.mora&&f?'both':f?'fine':'pct'},mt=mtOf(cur);
 const w=(n,h)=>`<div data-w="${n}">${h}</div>`,s=(k,t,h)=>`<section class="s" data-s="${k}">${t?cap(t):''}${h}</section>`;
 const P={
 kind:rent?s(1,'Vehículo',fields([['item','Vehículo',itemName]])+lb('Moneda')+pick('cur',cur,[['PYG','Gs Guaraní'],['BRL','R$ Real'],['USD','US$ Dólar']]))
  :s(1,wiz?'Artículo':'Modalidad',w('mod',pick('modality',sale?'sale':'loan',[['loan','Préstamo','cash'],['sale','Venta','cel']]))+(wiz?'':`<div class="cap" style="margin:16px 0 12px">Tipo de contrato</div>`)+pick('type',o.cat?CATS[o.cat][0]:'Préstamo',TYPES.slice(wiz?1:0,7).map(t=>[t,t,TI[t]]),'tiles')+w('item',fields([['item','Artículo (marca, modelo, color, IMEI)',itemName]]))),
 value:rent?s(2,'Valor',`<div class="fg duo">${fields([['price','Precio por período',raw(model?.price,cur),'money']])}${fields([['deposit','Garantía cobrada al inicio','','money','placeholder="0"']])}</div>`)
  :s(2,'Valor e interés',lb('Moneda del contrato')+pick('cur',cur,[['PYG','Gs Guaraní'],['BRL','R$ Real'],['USD','US$ Dólar']])+(wiz?lb('Tipo de interés')+pick('ikind','pct',[['pct','% Porcentaje'],['fixed','$ Valor fijo']]):'')+`<div class="fg duo">${fields([['value','Valor total',raw(model?.price,cur),'money','placeholder="0"']])}${wiz?fields([['rate','Interés (%)','','pct','placeholder="0"']]):''}</div>`+w('sale',`<div class="fg duo">${fields([['down','Entrada','','money','placeholder="0"']])}${fields([['trade','Permuta (artículo recibido)','','money','placeholder="0"']])}</div>`)),
 interest:rent||wiz?'':s(2,'Interés',lb('Tipo de interés')+pick('ikind','pct',[['pct','% Porcentaje'],['fixed','$ Valor fijo']])+fields([['rate','Interés (%)','','pct','placeholder="0"']])),
 pay:(rent?'':s(2,'Pago',lb('Forma de pago')+pick('cash','inst',[['one','Al contado'],['inst','En cuotas']])))
  +s(2,rent?'Períodos':'Cuotas',w('inst',fields([['n',rent?'Cantidad de períodos':'Cantidad de cuotas',rent?12:'','number','min="1" max="1000" placeholder="Ej.: 12"'],['freq','Intervalo entre vencimientos',rent?'weekly':'monthly',FREQ]])+w('day',fields([['day','Vence todos los meses',+(day0.slice(8)),[...Array(31)].map((_,i)=>[i+1,`El día ${i+1} de cada mes`])]])+'<p class="k" style="margin-top:-4px">Si el mes no tiene ese día, vence el último día del mes.</p>'))
  +fields([['first','Fecha del primer vencimiento',day0,'date'],['date','Fecha del contrato',today(),'date']])
  +(rent?'':`<button type="button" class="opt" data-a="optc"><b>Opciones de cálculo</b><span id="ol"></span></button><div id="oc" style="display:none">${lb('Método de cálculo')}${pick('meth','std',[['std','Estándar'],['saldo','Amortización'],['inv','Amortización invertida'],['price','Price (cuotas iguales)'],['value','Valor de la cuota']],'wrap')}${w('base',lb('Cobro del interés')+pick('base','flat',[['flat','Sobre el total'],['per','En cada cuota']]))}${w('qval',fields([['qval','Valor de cada cuota','','money','placeholder="0"']]))}<p class="k" id="fx" style="margin:12px 0 0"></p></div>`)),
 skip:s(3,'Saltar fechas',`<p class="mu" style="font-size:12.5px">Si una cuota cae en un día marcado, pasa al siguiente día válido.</p>${[['sat','Saltar sábados'],['sun','Saltar domingos'],['hol','Saltar feriados nacionales (Paraguay)']].map(([n,l])=>`<label class="ck"><input type="checkbox" name="${n}"> ${l}</label>`).join('')}<div style="margin:12px 0 8px"><b>Días de la semana sin cobro</b></div><div class="days">${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].map((d,i)=>`<label><input type="checkbox" name="wd${i}"><span>${d}</span></label>`).join('')}</div>`),
 fine:s(3,'Recargo por atraso',lb('Tipo de recargo')+pick('mt',mt,[['pct','Mora (% por día)'],['fine','Multa fija'],['both','Ambas']])+w('mora',fields([['mora','Porcentaje por día (%)',C.mora,'pct']]))+w('fine',fields([['fine','Multa fija por cuota',raw(mine('fine',cur),cur),'money']]))),
 notes:s(3,'Observaciones y garantías',fields([['notes','Observaciones','','area','placeholder="Acuerdos extra, condiciones especiales…"'],['guarantee','Garantías','','area','placeholder="Ej.: factura del celular, vehículo, ninguna…"']])),
 client:s(0,'Cliente',`<p class="mu" style="font-size:12.5px">Elija un cliente registrado o escriba uno nuevo.</p>`+fields([['client','Cliente registrado',o.client||'',[['','Nuevo cliente'],...[...S.clients].sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name])]]])+w('newc',fields([['cname','Nombre','','text','placeholder="Ej.: Ana Souza"'],['cphone','Teléfono','','tel','placeholder="0981 000 000"'],['cdoc','C.I. / RUC / CPF','']]))),
 cash:s(4,'Caja',`<label class="ck"><input type="checkbox" name="useCash" checked> Registrar en la caja ${rent?'la garantía':sale?'la entrada':'el dinero que sale o la entrada recibida'}</label>`)};
 const order=wiz?['client','kind','value','pay','skip','fine','notes','cash']:['kind','value','pay','skip','fine','notes','client','cash'];
 // Fuera de la tienda: una pantalla por tema
 const pages=[['Cliente',['client']],[rent?'Vehículo':'Tipo de contrato',['kind']],[rent?'Precio':'Valor',['value']],...(rent?[]:[['Interés',['interest']]]),[rent?'Períodos':'Cuotas',['pay']],['Confirmar',['skip','fine','notes','cash']]];
 const paged=()=>pages.map(([,keys],i)=>{const h=keys.map(k=>P[k]).join('');return `<div data-step="${i}">${i===pages.length-1?`<details><summary class="btn full" style="list-style:none">Opciones extra: fechas, mora, notas y caja</summary><div style="margin-top:16px">${h}</div></details>`:h}</div>`}).join('');
 const form=`<div id="nf" class="${wiz?'':'card'}">${wiz?order.map(k=>P[k]).join(''):paged()}</div><div id="res"></div>`;
 if(wiz){modal(`<h3>${rent?'Nuevo alquiler':'Nueva venta'}</h3><div id="stp" class="stp"></div>${form}<div class="bar" id="wn" style="margin-top:18px"></div>`);$('#box').classList.add('big')}
 else set(head(rent?'Alquilar':sale?'Vender':'Simular contrato','Paso a paso, un dato por pantalla')+'<div id="stp" style="margin-bottom:12px"></div>'+form+'<div class="bar" id="wn"></div>');
 let q=[],files=[],last,sig,was=cur;const nf=$('#nf'),el=n=>nf.querySelector(`[name=${n}]`),vis=(n,on)=>{const e=nf.querySelector(`[data-w=${n}]`);if(e)e.style.display=on?'':'none'};
 const get=()=>{const v=read(nf);v.cur=v.cur||'PYG';v.method=v.meth==='std'?v.base:v.meth;if(v.mt==='fine')v.mora='0';if(v.mt==='pct')v.fine='0';const m=k=>num(v[k],v.cur);return{v,m}};
 const financedOf=(v,m)=>rent?0:rnd(m('value')-(v.modality==='sale'?m('down')+m('trade'):0),v.cur);
 const calc=()=>{const{v,m}=get(),n=v.cash==='one'?1:Math.min(1000,Math.floor(+v.n||0)),skip={sat:v.sat,sun:v.sun,hol:v.hol,days:[0,1,2,3,4,5,6].filter(i=>v['wd'+i])};
  vis('sale',v.modality==='sale');vis('item',v.modality==='sale'||v.type!=='Préstamo');vis('inst',v.cash!=='one');vis('day',v.freq==='monthly');vis('base',v.meth==='std');vis('qval',v.meth==='value');vis('mora',v.mt!=='fine');vis('fine',v.mt!=='pct');vis('newc',!v.client);vis('mod',!wiz);
  if(!rent){el('rate').parentNode.firstChild.textContent=v.ikind==='fixed'?`Interés (${SYM[v.cur]})`:'Interés (%)';el('value').parentNode.firstChild.textContent=v.modality==='sale'?'Precio total de venta':'Valor total';
   $('#ol').textContent=({std:'Estándar',saldo:'Amortización',inv:'Amortización invertida',price:'Price',value:'Valor de la cuota'}[v.meth])+(v.meth==='std'?v.base==='flat'?' · Sobre el total':' · En cada cuota':'');
   $('#fx').textContent=v.ikind==='fixed'&&!['flat','per','value'].includes(v.method)?'Con interés de valor fijo use “Estándar” o “Valor de la cuota”.':'Cómo se calcula: '+FORMULA[v.method]}
  let principal=0,ps;
  if(rent){const p=m('price');ps=p>0?Array.from({length:n},()=>({amt:p,principal:0,interest:p})):[]}
  else{principal=financedOf(v,m);const fx=v.ikind==='fixed';ps=principal>0&&n>0&&(!fx||['flat','per','value'].includes(v.method))&&(v.method!=='value'||m('qval')>0)?amounts({principal,rate:fx?0:pct(v.rate),fixed:fx?num(v.rate,v.cur):null,n,method:v.method,value:m('qval'),cur:v.cur}):[]}
  const all=new Set([...skip.days,...(skip.sat?[6]:[]),...(skip.sun?[0]:[])]).size>6;
  const ds=ps.length&&v.first&&!all?dates(v.first,ps.length,v.freq,v.freq==='monthly'?+v.day:0,skip):[];
  q=ds.map((due,i)=>({due,...ps[i],paid:0}));return{v,m,n,principal,skip,all}};
 const missing=()=>{const{v,m,n,all}=last,l=[];if(rent?!(m('price')>0):!(m('value')>0))l.push(rent?'Indique el precio por período':'Indique el valor');else if(!rent&&!(financedOf(v,m)>0))l.push('La entrada y la permuta deben ser menores que el valor');if(!(n>0))l.push('Indique la cantidad de '+(rent?'períodos':'cuotas'));if(v.method==='value'&&!rent&&!(m('qval')>0))l.push('Indique el valor de cada cuota');if(!rent&&v.ikind!=='fixed'&&String(v.rate).trim().startsWith('-'))l.push('El interés no puede ser negativo');if(!v.first)l.push('Indique el primer vencimiento');if(all)l.push('Deje al menos un día de la semana para cobrar');if(!v.client&&!v.cname)l.push('Indique el nombre del cliente');if(!v.client&&!v.cphone)l.push('Indique el teléfono del cliente');return l};
 const miss=()=>{const l=missing(),b=$('#miss');if(b)b.innerHTML=l.length?`<div class="card" style="border-color:transparent"><b class="row" style="font-size:14.5px;margin-bottom:8px"><span class="warn">${ic('overdue')}</span> Para completar la simulación</b>${l.map(x=>`<div class="mu" style="padding:3px 0"><span class="warn">•</span> ${x}</div>`).join('')}</div>`:'';const c=$('#res [data-a=create]');if(c)c.disabled=!!l.length};
 const stats=()=>{const{v,principal}=last,tot=sum(q,x=>x.amt);return `<div class="g3 k3 sts">${rent?box('Total a cobrar',money(tot,v.cur)):box(v.modality==='sale'?'Valor financiado':'Valor prestado',money(principal,v.cur))}${rent?box('Termina',fd(q.at(-1).due)):box('Interés usado',v.ikind==='fixed'||v.method==='value'?money(tot-principal,v.cur):String(v.rate||0)+' %')}${st?.cost?box('Margen sobre costo',money((rent?tot:last.m('value')+tot-principal)-st.cost,v.cur),'','hi'):rent?box('Períodos',q.length):box('Ganancia prevista',money(tot-principal,v.cur),'','hi')}</div>`};
 const docs=()=>{const e=$('#docs');if(e)e.innerHTML=`${cap(`Documentos (${files.length}/5) · opcional`)}<p class="k">Fotos o PDF, hasta 5 archivos de 10 MB.</p>${files.map((f,i)=>`<div class="kv"><span>${ic('clip')} ${esc(f.name)}</span><button class="sm d" data-a="rmdoc" data-i="${i}">Quitar</button></div>`).join('')}<label class="btn full" style="cursor:pointer;display:flex;color:var(--tx);font-size:13.5px">${ic('plus')} Adjuntar documento<input type="file" id="ndoc" accept="image/*,application/pdf" multiple style="display:none"></label>`;const u=$('#ndoc');if(u)u.onchange=async e2=>{for(const f of e2.target.files){if(files.length>=5){toast('Máximo 5 documentos');break}toast('Subiendo…');const r=await upload(f);if(r)files.push(r)}docs()}};
 const show=()=>{last=calc();const{v}=last,k=JSON.stringify([v.modality,v.cur,v.price,v.value,v.rate,v.ikind,v.method,v.qval,v.down,v.trade,v.cash,v.n,v.freq,v.day,v.first,last.skip]);
  if(k!==sig){sig=k;$('#res').innerHTML=!q.length?empty('new','Comience por los datos del contrato','Indique valor, interés, pago y vencimiento para ver la simulación.')
   :`<div id="miss"></div>${stats()}<div class="card">${cap('Cuotas')}<p class="k">Puede cambiar la fecha y el valor de cada una.</p><div class="tw"><table><tr><th>#</th><th>Vence</th><th>Valor</th></tr>${q.map((x,i)=>`<tr><td>${i+1}</td><td><input type="date" data-q="due" data-i="${i}" value="${x.due}" aria-label="Vencimiento de la cuota ${i+1}"></td><td><input data-q="amt" data-i="${i}" data-money data-cur="${v.cur}" inputmode="decimal" value="${raw(x.amt,v.cur)}" aria-label="Valor de la cuota ${i+1}"></td></tr>`).join('')}</table></div><button class="full" style="margin-top:12px" data-a="copySim">${ic('copy')} Copiar resumen para el cliente</button></div>${rent?'':'<div class="card" id="docs"></div>'}<button class="p full" style="min-height:40px" data-a="create">${ic('contracts')} ${rent?'Confirmar alquiler':'Crear contrato'}</button>`;docs()}
  if(q.length)miss()};
 nf.oninput=e=>{const n=e?.target?.name;
  if(n==='cur'&&e.target.value!==was){const to=e.target.value,f=el('fine'),def=f.value===raw(mine('fine',was),was);nf.querySelectorAll('input[data-money]').forEach(x=>recur(x,was,to));if(el('ikind')?.value==='fixed')recur(el('rate'),was,to);
   if(def){f.value=raw(mine('fine',to),to);setPick('mt',mtOf(to),nf)}was=to}
  if(n==='day'&&el('first').value){const f=el('first').value,l=+mEnd(f.slice(0,7)).slice(8);el('first').value=f.slice(0,8)+String(Math.min(+e.target.value,l)).padStart(2,'0')}
  // el primer vencimiento sigue al intervalo, contado desde la fecha del contrato
  if((n==='freq'||n==='date')&&el('date').value){const d=el('date').value,f=el('freq').value,nx={daily:addD(d,1),weekly:addD(d,7),biweekly:addD(d,15),monthly:addM(d,1)}[f];if(nx){el('first').value=nx;el('day').value=+nx.slice(8)}}
  if(n==='first'&&e.target.value)el('day').value=+e.target.value.slice(8);
  if(n==='type'&&!wiz&&e.target.value==='Préstamo')setPick('modality','loan',nf);if(n==='modality'&&e.target.value==='sale'&&el('type').value==='Préstamo')setPick('type','Celular',nf);show()};
 show();if(wiz)steps(rent);else pageSteps(pages.map(p=>p[0]),o.client?1:0,rent);
 $('#res').onchange=e=>{const t=e.target,x=q[+t.dataset.i];if(!x||!t.dataset.q)return;const cur=get().v.cur;if(t.dataset.q==='due')x.due=t.value;else{x.amt=num(t.value,cur);const d=x.amt-x.principal;x.interest=rnd(d,cur);if(d<0){x.principal=x.amt;x.interest=0}}$('#res .sts').outerHTML=stats()};
 H.optc=()=>{const e=$('#oc');e.style.display=e.style.display?'':'none'};H.rmdoc=e=>{files.splice(+e.dataset.i,1);docs()};
 H.copySim=shown(()=>{const{v}=get();copy(`Simulación ${C.company||''}\n${q.length} cuota(s), total ${money(sum(q,x=>x.amt),v.cur)}\n${q.map((x,i)=>`${i+1}. ${fd(x.due)}  ${money(x.amt,v.cur)}`).join('\n')}`)});
 let busy=false;
 H.create=async()=>{if(busy)return;const{v,m}=get();
  const financed=rent?0:rnd(m('value')-(v.modality==='sale'?num(v.down,v.cur)+num(v.trade,v.cur):0),v.cur);
  if(!q.length||q.some(x=>!x.due||!(x.amt>0)))return toast('Revise las cuotas: fecha y valor son obligatorios');
  let cl=byId('clients',v.client);if(!cl&&(!v.cname||!v.cphone))return toast('Elija un cliente o complete nombre y teléfono');
  busy=true;try{
  if(!cl){cl={id:uid(),name:v.cname,phone:v.cphone,doc:v.cdoc,files:[],created:today()};await save('clients',cl)}
  // si las cuotas se editaron, el capital se reparte según lo financiado
  if(!rent){const tot=sum(q,x=>x.amt);if(Math.abs(sum(q,x=>x.principal)-financed)>1||q.some(x=>x.interest<0))q.forEach(x=>{x.principal=rnd(Math.min(x.amt,financed*x.amt/tot),v.cur);x.interest=rnd(x.amt-x.principal,v.cur)})}
  const c={id:uid(),code:code(),client:cl.id,kind:rent?'rent':v.modality,type:rent?'Alquiler':v.type,item:v.item,cur:v.cur,date:v.date,day:v.freq==='monthly'?+v.day:0,principal:financed,rate:rent||v.ikind==='fixed'||v.method==='value'?0:pct(v.rate),fixed:!rent&&(v.ikind==='fixed'||v.method==='value'),cat:o.cat||'',method:v.method,freq:v.freq,mora:pct(v.mora),fine:m('fine'),guarantee:v.guarantee,notes:v.notes,stock:st?.id||'',down:v.modality==='sale'?num(v.down,v.cur):0,trade:v.modality==='sale'?num(v.trade,v.cur):0,skip:{sat:v.sat,sun:v.sun,hol:v.hol,days:[0,1,2,3,4,5,6].filter(i=>v['wd'+i])},inst:q,payments:[],files,events:[]};
  if(c.down)c.events.push({date:c.date,text:'Entrada recibida: '+real(c.down,c.cur)});if(c.trade)c.events.push({date:c.date,text:'Permuta: '+real(c.trade,c.cur)});
  if(C.cashAuto&&v.useCash){const base={date:c.date,cur:c.cur,contract:c.id};
   if(c.kind==='loan')move({...base,type:'loan',amount:-financed,desc:'Préstamo #'+c.code});
   if(c.down)move({...base,type:'down',amount:c.down,desc:'Entrada #'+c.code});
   const dep=num(v.deposit,v.cur);if(rent&&dep)move({...base,type:'deposit',amount:dep,desc:'Garantía #'+c.code});}
  await save('contracts',c);free(c,rent?'rented':'sold');log('Contrato creado #'+c.code);
  go('contracts');contractView(c.id);if(!rent)debtForm(c)}finally{busy=false}};
};
function steps(rent){
 const names=['Cliente',rent?'Vehículo':'Artículo','Plan','Extras','Confirmar'];let at=0;
 const draw=()=>{$$('#nf [data-s]').forEach(e=>e.style.display=+e.dataset.s===at?'':'none');$$('#nf section').filter(e=>+e.dataset.s===at).forEach((e,i)=>{e.style.borderTop=e.style.paddingTop=e.style.marginTop=i?'':'0'});$('#res').style.display=at===4?'':'none';
  $('#stp').innerHTML=names.map((n,i)=>`<span class="${i===at?'on':''}"><i class="num ${i>at?'off':''}" style="font-style:normal">${i+1}</i>${n}</span>`).join('<hr>');
  $('#wn').innerHTML=(at?'<button data-a="back">Atrás</button>':'')+(at<4?'<button class="p" style="flex:1" data-a="next">Continuar</button>':'');$('#modal').scrollTop=0};
 const ok=()=>{const v=read($('#nf'));if(at===0&&!v.client&&(!v.cname||!v.cphone))return toast('Elija un cliente o complete nombre y teléfono');if(at===1&&!v.item)return toast(rent?'Indique el vehículo':'Indique el artículo');if(at===2&&(!(+v.n>0)&&v.cash!=='one'||!(num(rent?v.price:v.value,v.cur)>0)))return toast('Complete el valor y las cuotas');return true};
 Object.assign(H,{next:()=>{if(ok()===true){at++;draw()}},back:()=>{at--;draw()}});draw()}
function pageSteps(names,at,rent){
 const last=names.length-1;
 const draw=()=>{$$('#nf [data-step]').forEach(e=>e.style.display=+e.dataset.step===at?'':'none');$('#res').style.display=at===last?'':'none';
  $('#stp').innerHTML=`<div class="row sb"><b>${names[at]}</b><span class="k">Paso ${at+1} de ${names.length}</span></div><div class="prog" style="margin:8px 0 0"><i style="width:${(at+1)/names.length*100}%"></i></div>`;
  $('#wn').innerHTML=(at?'<button data-a="back">Atrás</button>':'')+(at<last?'<button class="p" style="flex:1" data-a="next">Continuar</button>':'');scrollTo(0,0)};
 const ok=()=>{const v=read($('#nf')),n=names[at];if(n==='Cliente'&&!v.client&&(!v.cname||!v.cphone))return toast('Elija un cliente o complete nombre y teléfono');if(rent&&n==='Vehículo'&&!v.item)return toast('Indique el vehículo');if((n==='Valor'||n==='Precio')&&!(num(rent?v.price:v.value,v.cur||'PYG')>0))return toast('Indique el valor');if((n==='Cuotas'||n==='Períodos')&&v.cash!=='one'&&!(+v.n>0))return toast('Indique la cantidad');return true};
 Object.assign(H,{next:()=>{if(ok()===true){at++;draw()}},back:()=>{at--;draw()}});draw()}
/* Reconocimiento de deuda */
const DEBT=`RECONOCIMIENTO DE DEUDA

Yo, {NOMBRE_CLIENTE}, documento {CI_CLIENTE} / {RG_CLIENTE}, con domicilio en {DIRECCION_CLIENTE}, teléfono {TELEFONO_CLIENTE}, reconozco deber a {NOMBRE_ACREEDOR}, documento {DOC_ACREEDOR}, con domicilio en {DIRECCION_ACREEDOR}, teléfono {TELEFONO_ACREEDOR}, la suma total de {VALOR_TOTAL}, originada en la operación de {MODALIDAD} de fecha {FECHA_CONTRATO}.

Capital: {VALOR_PRESTADO}. Interés: {INTERES_TOTAL} (tasa indicada: {TASA_INTERES}).
Me obligo a pagar en {NUM_CUOTAS} cuota(s), desde el {PRIMER_VENCIMIENTO} hasta el {ULTIMO_VENCIMIENTO}:
{CRONOGRAMA}

En caso de atraso: multa de {MULTA} y mora de {MORA} por día.
Garantías: {GARANTIAS}
Observaciones: {OBSERVACIONES}
Datos para el pago: {DATOS_PAGO}

{CIUDAD_ACREEDOR}, {FECHA_CONTRATO}. Para cualquier controversia se fija la jurisdicción de {FORO}.


_____________________            _____________________
Deudor                           Acreedor`;
const payData=cur=>cur==='BRL'?[C.pix&&'PIX '+C.pix,C.benef].filter(Boolean).join(' · '):[C.alias&&'Transferencia / alias: '+C.alias,C.benef].filter(Boolean).join(' · ');
function fillDebt(c){const cl=byId('clients',c.client)||{},t=totals(c).total,m={NOMBRE_ACREEDOR:C.name||C.company,DOC_ACREEDOR:C.doc,DIRECCION_ACREEDOR:C.address,TELEFONO_ACREEDOR:C.phone,CIUDAD_ACREEDOR:C.city,FORO:C.forum,DATOS_PAGO:payData(c.cur),NOMBRE_CLIENTE:cl.name,CI_CLIENTE:cl.doc,RG_CLIENTE:cl.rg,DIRECCION_CLIENTE:addr(cl),TELEFONO_CLIENTE:cl.phone,FECHA_CONTRATO:fd(c.date),VALOR_PRESTADO:money(c.principal,c.cur),VALOR_TOTAL:money(t,c.cur),INTERES_TOTAL:money(t-c.principal,c.cur),TASA_INTERES:c.fixed?'valor fijo':(c.rate||0)+' %',NUM_CUOTAS:c.inst.length,MODALIDAD:c.kind==='sale'?'venta en cuotas':c.kind==='rent'?'alquiler':'préstamo',PRIMER_VENCIMIENTO:fd(c.inst[0]?.due),ULTIMO_VENCIMIENTO:fd(c.inst.at(-1)?.due),CRONOGRAMA:c.inst.map((q,i)=>`  ${i+1}. ${fd(q.due)} - ${money(q.amt,c.cur)}`).join('\n'),MULTA:money(c.fine||0,c.cur),MORA:(c.mora||0)+' %',GARANTIAS:c.guarantee,OBSERVACIONES:c.notes};
 return (C.debtTpl||DEBT).replace(/\{(\w+)\}/g,(x,k)=>k in m?(m[k]||m[k]===0?m[k]:'________'):x)}
function debtForm(c){const text=c.debt||fillDebt(c);modal(`<h3>Reconocimiento de deuda #${c.code}</h3><textarea id="dt" rows="18">${esc(text)}</textarea><p class="k">Modelo orientativo: pida a un abogado que lo revise antes de usarlo.</p><div class="row"><button class="p" data-a="dpdf">Guardar PDF</button><button data-a="dsave">Guardar texto</button><button data-a="dregen">Regenerar</button></div>`,{
 dpdf:()=>pdf(`reconocimiento-${c.code}.pdf`,'',$('#dt').value),dsave:()=>{c.debt=$('#dt').value;save('contracts',c);toast('Guardado')},dregen:()=>$('#dt').value=fillDebt(c)})}

/* Tienda y alquiler */
const UF=cat=>[['supplier','Proveedor'],['cost','Costo de adquisición *','money'],['invoice','Factura de entrada'],['warranty','Garantía hasta','date'],['location','Ubicación'],...(cat==='cel'?[['imei1','IMEI 1'],['imei2','IMEI 2'],['serial','Número de serie'],['battery','Batería %'],['color','Color'],['storage','Almacenamiento']]:cat==='other'?[['serial','Número de serie'],['color','Color']]:[['plate','Chapa / placa'],['chassis','Chasis'],['year','Año'],['km','Kilometraje'],['color','Color']]),['notes','Observaciones','area']];
const tabs={};
function shop(cat,isRent){const key=(isRent?'rent-':'shop-')+cat,tab=tabs[key]||'panel',name=CATS[cat][0];
 const stock=S.stock.filter(s=>s.cat===cat&&!!s.rentable===isRent),models=S.catalog.filter(m=>m.cat===cat&&!!m.rentable===isRent),ids=new Set(stock.map(s=>s.id));
 const ks=inCur().filter(c=>isRent?c.kind==='rent'&&(ids.has(c.stock)||c.cat===cat):c.kind==='sale'&&c.type===name);
 let body='',h;const add=(a,l)=>`<button class="p" data-a="${a}">${ic('plus')} ${l}</button>`,big=(k,v,c='')=>`<div class="card"><b>${k}</b><div class="v ${c}" style="font-size:25px;margin-top:6px">${v}</div></div>`;
 const list=(l,f,none)=>l.map(f).join('')||empty(TI[name],none),line=(a,b,c,d)=>`<div class="card row sb" style="padding:13px 15px;margin-bottom:8px"><div><b>${a}</b><div class="mu" style="font-size:12.5px;margin-top:3px">${b}</div></div><div class="row">${c}${d}</div></div>`;
 if(tab==='panel'){const av=stock.filter(s=>s.status==='avail'&&s.cur===C.cur);
  if(isRent){h=head('Panel','Flota, alquileres activos y cobros.',add('sell','Nuevo alquiler'));body=`<div class="g2">${big('Flota disponible',av.length)}${big('Alquilados ahora',stock.filter(s=>s.status==='rented').length,'hi')}${big('Alquileres con cuotas abiertas',ks.filter(c=>totals(c).open>0).length)}${big('Recibido (histórico)',money(sum(ks,c=>sum(c.payments,p=>p.amount))),'hi')}</div>`}
  else{const val=c=>sum(c.inst,q=>q.principal)+(c.down||0)+(c.trade||0),sold=sum(ks,val),withCost=ks.filter(c=>byId('stock',c.stock)?.cost),cost=sum(withCost,c=>byId('stock',c.stock).cost);
   h=head('Panel','Stock, ventas y margen.',add('sell','Nueva venta'));body=`<div class="g2 one"><div class="card"><b>Cuotas de las ventas</b><p class="mu" style="margin:10px 0 0">${ks.filter(c=>totals(c).open>0).length} venta(s) con cuotas abiertas.</p></div><div class="card"><b>El stock</b><div class="row" style="align-items:baseline;margin-top:6px"><span class="v" style="font-size:25px">${av.length}</span><span class="v hi">${money(sum(av,s=>s.cost||0))}</span></div><span class="k">unidad(es) disponible(s) · capital parado</span></div></div>
   <h3>Resultado de las ventas</h3><div class="g2">${tile('bills','Ventas',ks.length)}${tile('cash','Valor vendido',money(sold))}${tile('finance','Ticket promedio',money(ks.length?sold/ks.length:0))}${tile('pig','Margen bruto',withCost.length?money(sum(withCost,val)-cost):'—')}</div>`}
  if(ks.length)body+=`<h3>${isRent?'Alquileres':'Ventas'}</h3>`+list(ks,c=>line(esc(cname(c)),esc(c.item||'#'+c.code)+' · saldo '+money(totals(c).open,c.cur),tag(stateOf(c)),`<button class="sm" data-a="contract" data-c="${c.id}">Ver</button>`),'')}
 if(tab==='stock'){h=head(isRent?'Flota':'Stock',stock.length+(isRent?' vehículo(s) registrado(s).':' unidad(es) registrada(s).'),add('unit',isRent?'Nuevo vehículo':'Nueva unidad'));body=list(stock,s=>line(esc(s.name),[s.imei1||s.plate||s.serial,s.cond,'costo '+money(s.cost,s.cur)].filter(Boolean).map(x=>esc(x)).join(' · '),`<span class="tag ${s.status==='avail'?'ok':'mu'}">${{avail:'Disponible',sold:'Vendido',rented:'Alquilado'}[s.status]}</span>`,`<button class="sm" data-a="unit" data-id="${s.id}">Editar</button>${s.status==='avail'?`<button class="sm p" data-a="sell" data-id="${s.id}">${isRent?'Alquilar':'Vender'}</button>`:''}`),isRent?'Ningún vehículo registrado todavía.':'Ninguna unidad en stock todavía.')}
 if(tab==='catalog'){h=head('Catálogo',`Modelos y precios. ${isRent?'Cada vehículo se carga en Flota.':'Cada unidad se carga en Stock.'}`,add('model','Nuevo modelo'))+find('','Buscar por marca o modelo…');body=`<div id="cat">${list(models,m=>line(esc([m.brand,m.name].filter(Boolean).join(' ')),isRent?'Precio por período':'Precio de venta',`<b>${money(m.price,m.cur)}</b>`,`<button class="sm" data-a="model" data-id="${m.id}">Editar</button>`),'Ningún modelo registrado todavía.')}</div>`}
 set(`<div class="stop"><div class="tb"><b class="row">${ic(TI[name])} ${isRent?'Alquiler de '+name.toLowerCase():name}</b>${[['panel','Panel'],['stock',isRent?'Flota':'Stock'],['catalog','Catálogo']].map(([t,l])=>`<button data-a="tab" data-t="${t}" class="${t===tab?'on':''}">${l}</button>`).join('')}</div><button class="p sm" data-a="sell">${ic('plus')} ${isRent?'Alquilar':'Vender'}</button></div>${h}${body}`);
 const sq=$('#main [name=q]');if(sq)sq.oninput=()=>$$('#cat .card').forEach(e=>e.style.display=e.textContent.toLowerCase().includes(sq.value.toLowerCase())?'':'none');
 Object.assign(H,{tab:e=>{tabs[key]=e.dataset.t;render()},
  sell:e=>allowed('new')?newForm({kind:isRent?'rent':'sale',cat,stock:e.dataset.id},true):toast('Su cargo no permite crear contratos'),
  model:e=>{const m=byId('catalog',e.dataset.id)||{id:uid(),cat,rentable:isRent,cur:C.cur};modal(`<h3>Modelo</h3><div id="f">${fields([['brand','Marca',m.brand],['name','Modelo *',m.name],['cur','Moneda',m.cur,['PYG','BRL','USD']],['price',isRent?'Precio por período':'Precio de venta',raw(m.price,m.cur),'money']])}</div><button class="p" data-a="ok">Guardar</button>${m.name?' <button class="d" data-a="rm">Eliminar</button>':''}`,{ok:()=>{const v=read($('#f'));if(!v.name)return toast('Indique el modelo');save('catalog',{...m,...v,price:num(v.price,v.cur)});close();render()},rm:()=>ask('¿Eliminar el modelo?',()=>{del('catalog',m.id);render()},'Eliminar')})},
  unit:e=>{const s=byId('stock',e.dataset.id)||{id:uid(),cat,rentable:isRent,cur:C.cur,status:'avail'};modal(`<h3>${isRent?'Vehículo':'Unidad en stock'}</h3><div id="f">${fields([['modelId','Del catálogo',s.modelId||'',[['','— escribir nombre —'],...models.map(m=>[m.id,m.brand+' '+m.name])]],['name','Nombre del artículo',s.name],['cur','Moneda',s.cur,['PYG','BRL','USD']],['cond','Condición',s.cond||'Nuevo',['Nuevo','Seminuevo','Usado','Reacondicionado']],...UF(cat).map(([n,l,t='text'])=>[n,l,t==='money'?raw(s[n],s.cur):s[n],t])])}</div><button class="p" data-a="ok">Guardar</button>${s.name?' <button class="d" data-a="rm">Eliminar</button>':''}`,{ok:()=>{const v=read($('#f')),m=byId('catalog',v.modelId);v.name=v.name||(m?m.brand+' '+m.name:'');v.cost=num(v.cost,v.cur);if(!v.name||!(v.cost>0))return toast('Nombre y costo son obligatorios');save('stock',{...s,...v});close();render()},rm:()=>ask('¿Eliminar esta unidad?',()=>{del('stock',s.id);render()},'Eliminar')})}})}
for(const k in CATS)V['shop-'+k]=()=>shop(k,false);
V['rent-car']=()=>shop('car',true);V['rent-moto']=()=>shop('moto',true);
