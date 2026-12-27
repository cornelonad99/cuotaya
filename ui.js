// Piezas de pantalla: encabezados, cajas, filtros, gráficos
const F={cash:'month',mv:'',cm:today().slice(0,7),dm:today().slice(0,7),rf:'today',rt:'total',q:'',from:'',to:'',sort:'due',multi:false,of:'late',fin:'month',ft:'fin',pdf:today().slice(0,7),bf:'all',bs:'open',bc:'',tt:'users',kopen:false,rsort:false,copen:false,csort:'name',ccol:'',cbills:true};
const MONTHS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const mname=m=>MONTHS[+m.slice(5,7)-1]+' de '+m.slice(0,4), cap1=s=>s[0].toUpperCase()+s.slice(1);
const mEnd=m=>addD(addM(m+'-01',1,1),-1), mAdd=(m,n)=>addM(m+'-01',n,1).slice(0,7);
const head=(t,s='',acts='')=>`<div class="hd"><div><h2>${t}</h2>${s?`<p>${s}</p>`:''}</div>${acts?`<div class="ha">${acts}</div>`:''}</div>`;
const cap=t=>`<h4 class="cap">${t}</h4>`;
const kv=(k,v,cls='',row='')=>`<div class="kv ${row}"><span>${k}</span><b class="${cls}">${v}</b></div>`;
const box=(k,v,s='',cls='')=>`<div class="box"><span class="k">${k}</span><div class="v ${cls}">${v}</div>${s?`<span class="k">${s}</span>`:''}</div>`;
const tile=(i,k,v,tone='',s='')=>`<div class="card tile ${tone}"><div class="top"><span class="sq">${ic(i)}</span>${k}</div><div class="v">${v}</div>${s?`<span class="k">${s}</span>`:''}</div>`;
const total=(i,k,v,s,tone)=>`<div class="card tot ${tone}"><span class="mu">${ic(i)} ${k}</span><div class="v">${v}</div><span class="k">${s}</span></div>`;
const empty=(i,t,s='')=>`<div class="card empty">${ic(i)}${s?`<b>${t}</b>${s}`:`<div>${t}</div>`}</div>`;
const figs=l=>`<div class="figs">${l.map(([k,v,c=''])=>`<div><span>${k}</span><b class="${c}">${v}</b></div>`).join('')}</div>`;
const find=(v,ph,n='q')=>`<div class="find">${ic('search')}<input name="${n}" value="${esc(v)}" placeholder="${ph}" aria-label="${ph}"></div>`;
// filtros de pantalla: guardan en F y vuelven a dibujar
const chips=(n,opts)=>`<div class="chips">${opts.map(([v,l,c])=>`<button data-a="flt" data-n="${n}" data-v="${v}" class="${F[n]===v?'on':''}" aria-pressed="${F[n]===v}">${l}${c!==undefined?` <i>${c}</i>`:''}</button>`).join('')}</div>`;
const tabsF=(n,opts)=>`<div class="pick" style="margin-bottom:16px">${opts.map(([v,l,i])=>`<button data-a="flt" data-n="${n}" data-v="${v}" class="${F[n]===v?'on':''}" aria-pressed="${F[n]===v}">${i?ic(i):''}${l}</button>`).join('')}</div>`;
// botones que funcionan como campo de formulario
const pick=(n,v,opts,cls='')=>`<div class="pick ${cls}"><input type="hidden" name="${n}" value="${esc(v)}">${opts.map(([k,l,i])=>`<button type="button" data-a="pk" data-v="${k}" class="${String(k)===String(v)?'on':''}" aria-pressed="${String(k)===String(v)}">${i?ic(i):''}<span>${l}</span></button>`).join('')}</div>`;
function setPick(n,v,root=document){const h=root.querySelector(`.pick [name=${n}]`);if(!h)return;h.value=v;h.parentNode.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===String(v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
const lb=t=>`<div class="lb">${t}</div>`;
const mnav=(n,m)=>`<div class="row"><button class="sm" data-a="mth" data-n="${n}" data-v="-1" aria-label="Mes anterior">‹</button><b>${cap1(mname(m))}</b><button class="sm" data-a="mth" data-n="${n}" data-v="1" aria-label="Mes siguiente">›</button></div>`;
const short=v=>{const a=Math.abs(v),f=(x,s)=>String(+x.toFixed(x<10?1:0)).replace('.',',')+s;return (v<0?'-':'')+(a>=1e9?f(a/1e9,' MM'):a>=1e6?f(a/1e6,' M'):a>=1e3?f(a/1e3,' k'):String(Math.round(a)))};
/* chart({x:[etiquetas],stacks:[[{n,c,v}]...],lines:[{n,c,v}]}): cada elemento de stacks es una columna apilada */
function chart({x,stacks=[],lines=[],every=1}){
 const W=innerWidth<700?330:660,Hh=230,L=52,B=24,T=10,w=(W-L-6)/x.length,ph=Hh-B-T;
 const tops=x.map((_,i)=>Math.max(0,...stacks.map(s=>sum(s,z=>Math.max(0,z.v[i]||0))),...lines.map(z=>z.v[i]||0))),lows=lines.flatMap(z=>z.v);
 const nice=v=>{const p=10**Math.floor(Math.log10(v)),f=v/p;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p};
 const mx=Math.max(0,...tops),mn=Math.min(0,...lows),st=nice(Math.max(mx-mn,1)/4),hi=Math.max(st,Math.ceil(mx/st)*st),lo=Math.floor(mn/st)*st,y=v=>T+ph*(hi-v)/(hi-lo);
 let g='';for(let v=lo;v<=hi+st/2;v+=st)g+=`<line x1="${L}" x2="${W-4}" y1="${y(v)}" y2="${y(v)}" stroke="var(--ln)" stroke-dasharray="${Math.abs(v)<st/2?'':'3 3'}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${hidden?'••':short(Math.abs(v)<st/2?0:v)}</text>`;
 const bw=Math.min(34,Math.max(3,(w*.72)/Math.max(1,stacks.length)));
 x.forEach((l,i)=>{const cx=L+w*i+w/2;stacks.forEach((s,j)=>{let acc=0;const bx=cx+(j-(stacks.length-1)/2)*(bw+1)-bw/2;s.forEach(z=>{const v=z.v[i]||0;if(v<=0)return;const y1=y(acc+v),h=y(acc)-y1;acc+=v;g+=`<rect x="${bx}" y="${y1}" width="${bw}" height="${Math.max(1,h)}" rx="${bw>8?3:1}" fill="${z.c}"><title>${esc(l)} · ${z.n}: ${money(v)}</title></rect>`})});
  if(i%every===0)g+=`<text x="${cx}" y="${Hh-6}" text-anchor="middle">${esc(l)}</text>`});
 lines.forEach(z=>{const p=z.v.map((v,i)=>[L+w*i+w/2,y(v)]);g+=`<polyline points="${p.map(q=>q.join()).join(' ')}" fill="none" stroke="${z.c}" stroke-width="2" stroke-linejoin="round"/>`;if(x.length<13)p.forEach(q=>g+=`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="${z.c}"/>`)});
 return `<svg class="ch" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Gráfico: ${[...stacks.flat(),...lines].map(z=>z.n).join(', ')}">${g}</svg><div class="leg">${[...stacks.flat(),...lines].map(z=>`<span><i style="background:${z.c}"></i>${z.n}</span>`).join('')}</div>`}
const CO={due:'var(--hi)',late:'var(--bad)',int:'var(--blue)',got:'var(--green)'};
const TI={'Préstamo':'cash',Celular:'cel',Carro:'car',Moto:'moto',Terreno:'home',Casa:'home',Otros:'other',Alquiler:'car'};
const ty=t=>`<span class="ty">${ic(TI[t]||'other')}${esc(t)}</span>`;
const initials=n=>esc(String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase());
const ncu=n=>n+(n===1?' cuota':' cuotas');
