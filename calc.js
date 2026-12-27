// Reglas del crédito
const METHODS=[['flat','Interés único sobre el total'],['per','Interés simple en cada cuota (sobre lo prestado)'],['saldo','Amortización fija: interés sobre el saldo'],['inv','Amortización invertida (cuotas crecientes)'],['price','Price: cuota fija con interés sobre saldo'],['value','Yo defino el valor de la cuota']];
const FORMULA={flat:'total = capital + interés; cuota = total ÷ n',per:'cuota = capital ÷ n + capital × tasa',saldo:'cuota = capital ÷ n + saldo × tasa',inv:'mismas cuotas de la amortización, en orden inverso',price:'cuota = capital × tasa ÷ (1 − (1+tasa)^−n)',value:'total = cuota × n; interés = total − capital'};
const FREQ=[['daily','Diario'],['weekly','Semanal'],['biweekly','Quincenal'],['monthly','Mensual (día fijo)'],['flex','Flexible (fechas libres)']];
function amounts({principal:P,rate,fixed,n,method,value,cur}){
 const i=rate/100,F=fixed!=null?fixed:null,r=v=>rnd(v,cur);let L=[];
 if(method==='value')L=Array.from({length:n},()=>({amt:value,principal:P/n,interest:value-P/n}));
 else if(method==='flat'){const I=F??P*i;L=Array.from({length:n},()=>({amt:(P+I)/n,principal:P/n,interest:I/n}))}
 else if(method==='per'){const I=F??P*i;L=Array.from({length:n},()=>({amt:P/n+I,principal:P/n,interest:I}))}
 else if(method==='price'){const q=i?P*i/(1-(1+i)**-n):P/n;let s=P;for(let k=0;k<n;k++){const it=s*i,pr=q-it;s-=pr;L.push({amt:q,principal:pr,interest:it})}}
 else{let s=P;for(let k=0;k<n;k++){const it=s*i;L.push({amt:P/n+it,principal:P/n,interest:it});s-=P/n}if(method==='inv')L.reverse()}
 // redondeo: la última cuota absorbe la diferencia
 const T=r(L.reduce((a,x)=>a+x.amt,0));let ta=0,tp=0;
 return L.map((x,k)=>{const last=k===n-1,amt=last?r(T-ta):r(x.amt),pr=last?r(P-tp):r(x.principal);ta+=amt;tp+=pr;return{amt,principal:pr,interest:r(amt-pr)}});
}
function easter(y){const a=y%19,b=y/100|0,c=y%100,d=b/4|0,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c/4|0,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return iso(new Date(y,(n/31|0)-1,n%31+1,12))}
// Feriados nacionales de Paraguay (los traslados por decreto no se incluyen)
function holiday(s){const e=easter(+s.slice(0,4));return ['01-01','03-01','05-01','05-14','05-15','06-12','08-15','09-29','12-08','12-25'].includes(s.slice(5))||s===addD(e,-3)||s===addD(e,-2)}
function blocked(s,sk){const w=D(s).getDay();return (sk.sat&&w===6)||(sk.sun&&w===0)||(sk.days||[]).includes(w)||(sk.hol&&holiday(s))}
function nextValid(s,sk){for(let k=0;k<30&&blocked(s,sk);k++)s=addD(s,1);return s}
function dates(first,n,freq,day,sk={}){const out=[];
 for(let k=0;k<n;k++){let d;
  if(freq==='daily')d=k?addD(out[k-1],1):first;
  else if(freq==='weekly')d=addD(first,7*k);else if(freq==='biweekly')d=addD(first,15*k);
  else d=k?addM(first,k,day||D(first).getDate()):first;
  out.push(nextValid(d,sk))}
 return out}
const openAmt=q=>rnd(q.amt-(q.paid||0),q.cur||'BRL');
const open=(c,q)=>rnd(q.amt-(q.paid||0),c.cur);
const isOpen=(c,q)=>c.status!=='lost'&&open(c,q)>0;
function lateFee(c,q,at=today()){
 const o=open(c,q),days=diff(at,q.due);if(o<=0||days<=0)return 0;
 if(!(days>0))return 0;const from=q.lateFrom&&q.lateFrom>q.due?q.lateFrom:q.due,dd=Math.max(0,diff(at,from));
 let v=o*(c.mora||0)/100*dd+(q.lateDue||0);if(c.fine&&!q.fined)v+=c.fine;return rnd(v,c.cur)}
const daysLate=c=>Math.max(0,...c.inst.filter(q=>isOpen(c,q)).map(q=>diff(today(),q.due)));
const stateOf=c=>c.status==='lost'?'lost':!c.inst.some(q=>open(c,q)>0)?'paid':daysLate(c)>0?'late':'ok';
const STATE={ok:['Al día','ok'],late:['Atrasado','bad'],paid:['Cancelado','hi'],lost:['Perdido','mu']};
const tag=s=>`<span class="tag ${STATE[s][1]}">${STATE[s][0]}</span>`;
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const totals=c=>({total:sum(c.inst,q=>q.amt),paid:sum(c.inst,q=>q.paid||0),open:c.status==='lost'?0:sum(c.inst,q=>open(c,q)),late:c.status==='lost'?0:sum(c.inst,q=>lateFee(c,q)),lateGot:sum(c.payments,p=>p.late||0),count:c.inst.filter(q=>open(c,q)<=0).length});
// Aplica un pago a una cuota: mora, luego interés, luego capital
function apply(c,q,amount,fee,date){
 let a=amount;const f=Math.min(a,fee);a=rnd(a-f,c.cur);
 const it=Math.min(a,rnd(q.interest-(q.paidI||0),c.cur));a=rnd(a-it,c.cur);
 const pr=Math.min(a,open(c,q)-it);
 q.paidI=rnd((q.paidI||0)+it,c.cur);q.paid=rnd((q.paid||0)+it+pr,c.cur);
 q.lateDue=rnd(fee-f,c.cur);q.lateFrom=date;if(diff(date,q.due)>0)q.fined=true;if(open(c,q)<=0)q.paidOn=date;
 return{late:f,interest:it,principal:pr}}
function move(o){const m={id:uid(),date:today(),cur:C.cur,account:'Efectivo',desc:'',...o};save('moves',m);return m.id}
/* tipos: full, discount, part, capital, interest, payoff */
function pay(c,{type,idx,amount=0,fee,discount=0,date,account,newDue,newInterest,note}){
 const before=JSON.parse(JSON.stringify(c.inst));let got={late:0,interest:0,principal:0};
 const add=r=>{for(const k in got)got[k]=rnd(got[k]+r[k],c.cur)};
 const cut=(q,d)=>{const di=Math.min(d,rnd(q.interest-(q.paidI||0),c.cur));q.interest=rnd(q.interest-di,c.cur);q.principal=rnd(q.principal-(d-di),c.cur);q.amt=rnd(q.amt-d,c.cur)};
 const list=(type==='payoff'?c.inst.map((q,i)=>i):[].concat(idx)).filter(i=>open(c,c.inst[i])>0);
 let left=discount,feeLeft=fee;
 list.forEach((i,k)=>{const q=c.inst[i],own=lateFee(c,q,date);
  const f=list.length===1?(fee??own):feeLeft!=null?Math.min(k===list.length-1?feeLeft:own,feeLeft):own;if(feeLeft!=null)feeLeft-=f;
  if(left>0){const d=Math.min(left,open(c,q));cut(q,d);left=rnd(left-d,c.cur)}
  if(type==='part')add(apply(c,q,amount,f,date));
  else if(type==='capital'){add(apply(c,q,rnd(f+q.interest-(q.paidI||0)+amount,c.cur),f,date))}
  else if(type==='interest'){const io=rnd(q.interest-(q.paidI||0),c.cur),pr=rnd(open(c,q)-io,c.cur);add(apply(c,q,rnd(f+io,c.cur),f,date));
   q.amt=q.paid;q.principal=rnd(q.amt-q.interest,c.cur);q.paidOn=date;
   c.inst.push({due:newDue,amt:rnd(pr+newInterest,c.cur),principal:pr,interest:newInterest,paid:0})}
  else add(apply(c,q,rnd(f+open(c,q),c.cur),f,date));
 });
 const total=rnd(got.late+got.interest+got.principal,c.cur);
 const p={id:uid(),code:code(),...(c.collector&&{collector:c.collector}),date,type,discount,note:note||'',amount:total,...got,account,nums:list.map(i=>i+1),before};
 if(C.cashAuto)p.moveId=move({date,cur:c.cur,account,type:'payment',amount:total,desc:'Cobro contrato #'+c.code,contract:c.id});
 c.payments.push(p);save('contracts',c);log(`Cobro ${real(total,c.cur)} en #${c.code}`);return p}
function reverse(c){if(!c.payments.length)return;if(c.payments.at(-1).locked)return toast('No se puede revertir: el contrato se renegoció o finalizó después de este cobro');const p=c.payments.pop();c.inst=p.before;if(p.moveId)del('moves',p.moveId);save('contracts',c);log(`Cobro revertido en #${c.code}`)}
function grade(cl){
 const cs=S.contracts.filter(c=>c.client===cl.id&&c.kind!=='rent');let worst=-1,hist=false,best=0;
 cs.forEach(c=>{if(c.status==='lost'){worst=999;hist=true}c.inst.forEach(q=>{const d=q.paidOn?diff(q.paidOn,q.due):isOpen(c,q)&&q.due<today()?diff(today(),q.due):null;if(d!==null){hist=true;worst=Math.max(worst,d)}});if(stateOf(c)==='paid'&&c.cur===C.cur)best=Math.max(best,c.principal)});
 const g=!hist?'Nuevo':worst<=0?'A':worst<=7?'B':worst<=30?'C':'D';
 return{g,suggest:best*({A:1.5,B:1,C:.5}[g]||0),label:{Nuevo:'Sin historial',A:'Excelente pagador',B:'Buen pagador',C:'Con atrasos',D:'Alto riesgo'}[g]}}
