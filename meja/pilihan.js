/* Daftar pilihan bertema terang untuk semua aplikasi Meja Kerja: menggantikan daftar bawaan sistem (yang bisa gelap). */
(()=>{if(window.__ddTerang)return;window.__ddTerang=1;const st=document.createElement('style');st.textContent=`.dd{position:fixed;z-index:2147483600;background:#fff;color:#0f1e3d;border:1px solid #d5def0;border-radius:12px;box-shadow:0 12px 32px #0d122233,0 2px 6px #0d12221a;padding:6px;overflow:auto;overscroll-behavior:contain;font:15px/1.35 Inter,system-ui,sans-serif}
.dd .og{font:600 12px Inter,system-ui,sans-serif;color:#55658a;padding:8px 10px 4px;text-transform:none}.dd .op{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:transparent;color:inherit;font:inherit;padding:9px 10px;min-height:40px;border-radius:8px;cursor:pointer}
.dd .op::before{content:"";flex:none;width:14px;height:14px}.dd .op[aria-selected=true]{font-weight:600;color:#223468}.dd .op[aria-selected=true]::before{background:no-repeat center/14px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'%3E%3Cpath d='M2 7.5l3 3 7-7' fill='none' stroke='%23223468' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.dd .op:hover,.dd .op.on{background:#e8eefa}.dd .op:focus,.dd .op:focus-visible{outline:none}.dd .op[disabled]{color:#9aa6c0;cursor:default;background:transparent}`;document.head.appendChild(st);
 /* di iPhone memfokuskan select membuka menu bawaan yang gelap, jadi saat disentuh select tidak pernah difokuskan */
 let ts=0;const hp=()=>Date.now()-ts<1500||matchMedia('(hover:none) and (pointer:coarse)').matches;
 let box=null,sel=null,items=[],ix=-1;
 const close=(back)=>{if(!box)return;box.remove();box=null;if(back&&sel&&!hp())sel.focus();sel=null;removeEventListener('resize',onRs);document.removeEventListener('scroll',onSc,true)};
 const onRs=()=>close(false),onSc=e=>{if(box&&!box.contains(e.target))close(false)};
 const pick=i=>{const o=items[i];if(!o||o.disabled)return;const s=sel;close(true);if(s.value!==o.value){s.value=o.value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}};
 const mark=i=>{const B=box.querySelectorAll('.op');B.forEach(b=>b.classList.remove('on'));ix=i;const b=B[i];if(b){b.classList.add('on');b.scrollIntoView({block:'nearest'})}};
 function open(s){close(false);sel=s;items=[...s.options];const host=s.closest('dialog[open]')||document.body;box=document.createElement('div');box.className='dd';box.setAttribute('role','listbox');
  let h='',n=0;const add=o=>{const i=items.indexOf(o);h+=`<button type="button" class="op" role="option" data-i="${i}" aria-selected="${o.selected}"${o.disabled?' disabled':''}>${o.textContent.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</button>`};
  [...s.children].forEach(c=>{if(c.tagName==='OPTGROUP'){h+=`<div class="og" role="presentation">${c.label.replace(/[&<>]/g,'')}</div>`;[...c.children].forEach(add)}else add(c)});
  box.innerHTML=h;host.appendChild(box);
  const r=s.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,w=Math.min(Math.max(r.width,220),vw-16),below=vh-r.bottom-8,above=r.top-8,up=below<240&&above>below,mh=Math.max(160,Math.min(360,up?above:below));
  box.style.width=w+'px';box.style.left=Math.max(8,Math.min(r.left,vw-w-8))+'px';box.style.maxHeight=mh+'px';
  if(up)box.style.bottom=(vh-r.top+4)+'px';else box.style.top=(r.bottom+4)+'px';
  box.addEventListener('click',e=>{const b=e.target.closest('.op');if(b)pick(+b.dataset.i)});
  const si=s.selectedIndex;const B=box.querySelectorAll('.op');const k=[...B].findIndex(b=>+b.dataset.i===si);mark(k<0?0:k);if(B[ix])B[ix].focus({preventScroll:true});
  addEventListener('resize',onRs);document.addEventListener('scroll',onSc,true)}
 const ok=t=>t instanceof HTMLSelectElement&&!t.disabled&&!t.multiple&&t.size<=1;
 document.addEventListener('mousedown',e=>{if(box&&!box.contains(e.target)&&e.target!==sel)close(false);const t=e.target;if(!ok(t)||e.button!==0)return;e.preventDefault();if(sel===t&&box){close(true);return}t.focus();open(t)},true);
 let ty=null;document.addEventListener('touchstart',e=>{ts=Date.now();const p=e.touches[0];ty=p?[p.clientX,p.clientY]:null},{capture:true,passive:true});
 document.addEventListener('touchend',e=>{const t=e.target;if(!ok(t))return;const p=e.changedTouches[0];if(ty&&p&&Math.hypot(p.clientX-ty[0],p.clientY-ty[1])>10)return;e.preventDefault();if(sel===t&&box){close(true);return}open(t)},{capture:true,passive:false});
 document.addEventListener('click',e=>{if(!hp()||e.target instanceof HTMLSelectElement)return;const l=e.target.closest&&e.target.closest('label'),s=l&&l.control;if(!s||!ok(s))return;e.preventDefault();if(sel!==s)open(s)},true);
 document.addEventListener('keydown',e=>{
  if(box){const B=[...box.querySelectorAll('.op')];if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();close(true);return}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();let i=ix;do{i+=e.key==='ArrowDown'?1:-1}while(B[i]&&B[i].disabled);if(B[i]){mark(i);B[i].focus({preventScroll:true})}return}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(B[ix])pick(+B[ix].dataset.i);return}return}
  const t=e.target;if(ok(t)&&(e.key===' '||e.key==='Enter'||(e.altKey&&(e.key==='ArrowDown'||e.key==='ArrowUp')))){e.preventDefault();open(t)}},true);
})();
