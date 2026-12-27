// Bloques plegables: se ve un tema a la vez. El Panel queda completo.
(()=>{
const seen={};
function fold(box,key,open){if(box.dataset.fold||box.matches('details,.ins,.kc,.tot,.tile,.box,.empty,.hero')||box.querySelector(':scope .av'))return;const h=box.firstElementChild;if(!h||box.children.length<2||h.matches('input,select,textarea,button,.tw,.fg,.lines'))return;
 const k=key+'|'+h.textContent.trim().split('·')[0].slice(0,40);box.dataset.fold=k;box.classList.add('fold');if(!(k in seen))seen[k]=open;box.classList.toggle('closed',!seen[k]);
 h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded',seen[k])}
function toggle(ev){const h=ev.target.closest('.fold>:first-child');if(!h||ev.target.closest('button,input,select,a,label'))return;
 const b=h.parentNode,k=b.dataset.fold;seen[k]=!seen[k];b.classList.toggle('closed',!seen[k]);h.setAttribute('aria-expanded',seen[k])}
document.addEventListener('click',toggle);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.fold>:first-child')){e.preventDefault();toggle(e)}});
function run(){
 const page=document.querySelector('#nav a.on')?.dataset.r||'';
 if(!['home','new','settings','help','calendar'].includes(page))
  document.querySelectorAll('#main>.card,#main>div:not([class])>.card').forEach(c=>fold(c,page,page==='cash'&&!!c.querySelector('.mv')));
 document.querySelectorAll('#box #f>section.s,#box>section.s').forEach(s=>{if(!s.closest('#nf'))fold(s,'form',false)});
}
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();
})();
