(() => {
 const gallery=document.querySelector('.cps-visuals');
 if(!gallery || gallery.classList.contains('hiprc-carousel')) return;
 const slides=[...gallery.querySelectorAll(':scope > figure')];
 if(slides.length<2) return;
 const hero=document.querySelector('main .cps-hero');
 if(!hero) return;
 hero.classList.add('hc-hero');
 hero.prepend(gallery);
 gallery.classList.add('hiprc-carousel'); gallery.setAttribute('role','region'); gallery.setAttribute('aria-label','Research image carousel');
 const windowEl=document.createElement('div'), track=document.createElement('div'), controls=document.createElement('div');
 windowEl.className='hc-window'; track.className='hc-track'; controls.className='hc-controls';
 slides.forEach((slide,i)=>{const img=slide.querySelector('img'); img.removeAttribute('style'); img.loading='eager'; const backdrop=document.createElement('div'); backdrop.className='hc-blur'; backdrop.setAttribute('aria-hidden','true'); backdrop.style.backgroundImage='url('+JSON.stringify(img.currentSrc || img.src)+')'; slide.prepend(backdrop); const caption=slide.querySelector('figcaption'); if(caption) img.alt=caption.textContent.trim(); slide.setAttribute('aria-label',`${i+1} of ${slides.length}`); track.append(slide);});
 windowEl.append(track); gallery.append(windowEl,controls);
 // Clone edge slides for seamless movement in both directions.
 function cloneSlide(slide){const copy=slide.cloneNode(true); copy.removeAttribute('id'); copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id')); copy.setAttribute('aria-hidden','true'); copy.inert=true; return copy;}
 track.prepend(cloneSlide(slides[slides.length-1])); track.append(cloneSlide(slides[0]));
 let position=1, busy=false, settleTimer;
 let index=0, animateSlides=!matchMedia('(prefers-reduced-motion: reduce)').matches, timer;
 function button(parent,label,action){const b=document.createElement('button'); b.type='button'; b.textContent=label; b.addEventListener('click',action); parent.append(b); return b;}
 const prev=button(windowEl,'‹',()=>manual(index-1)); prev.className='hc-arrow hc-prev'; prev.setAttribute('aria-label','Previous image');
 const next=button(windowEl,'›',()=>manual(index+1)); next.className='hc-arrow hc-next'; next.setAttribute('aria-label','Next image');
 const dots=slides.map((_,i)=>{const dot=button(controls,'',()=>manual(i));dot.className='hc-dot';dot.setAttribute('aria-label',`Show image ${i+1}`);return dot;});
 function paint(){slides.forEach((s,j)=>{s.setAttribute('aria-hidden',String(j!==index));s.inert=j!==index;});dots.forEach((d,j)=>d.setAttribute('aria-current',String(j===index)));}
 function move(p, animate=true){track.style.transition=animate?'':'none';track.style.transform=`translateX(-${p*100}%)`;if(!animate) void track.offsetWidth;}
 function settle(){if(!busy)return;clearTimeout(settleTimer);position=index+1;move(position,false);busy=false;}
 function show(i){if(busy)settle();const n=slides.length; const target=(i+n)%n; if(target===index)return; position=(i===n)?n+1:(i===-1)?0:target+1;index=target;paint();busy=true;move(position,animateSlides);settleTimer=setTimeout(settle,650);}
 track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')settle();});
 function sync(){clearInterval(timer);if(!document.hidden)timer=setInterval(()=>show(index+1),5000);}
 function manual(i){show(i);sync();}
 document.addEventListener('visibilitychange',sync); move(1,false);paint();sync();
})();
