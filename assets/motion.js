(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setMotion=paused=>{
  document.body.classList.toggle('paused',paused);
  $('#motion-toggle').textContent=paused?'▶':'Ⅱ';
  $('#motion-toggle').setAttribute('aria-label',paused?'Play animation':'Pause animation');
 };
 setMotion(reduced);
 $('#motion-toggle').onclick=()=>setMotion(!document.body.classList.contains('paused'));
 const hero=$('#dropHome'), art=hero.querySelector('.artwork');
 const effects=['originalPrint','cropPrint','monoPrint','sun'].map(id=>$('#'+id));
 let current=0, manual=false;
 function preview(i){
   current=i;
   effects.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
   hero.classList.toggle('crop-print',i===1);
   hero.classList.toggle('mono-print',i===2);
   document.body.classList.toggle('dusk',i===3);
   hero.querySelector('.inscription span:last-child').textContent='PS  /  0'+(i+1);
 }
 effects.forEach((btn,i)=>btn.onclick=()=>{manual=true;preview(i)});
 const paused=()=>document.body.classList.contains('paused');
 const resetTilt=()=>{art.style.removeProperty('--pitch');art.style.removeProperty('--yaw')};
 hero.addEventListener('pointerleave',resetTilt);
 $('#motion-toggle').addEventListener('click',resetTilt);
 hero.addEventListener('pointermove',e=>{
   if(paused()||e.pointerType!=='mouse')return;
   const r=hero.getBoundingClientRect();
   art.style.setProperty('--pitch',(0.5-(e.clientY-r.top)/r.height)*9+'deg');
   art.style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*13+'deg');
 });
 if(window.IntersectionObserver){
   let visible=false;
   new window.IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:.3}).observe(hero);
   const cycle=setInterval(()=>{
     if(manual){clearInterval(cycle);return}
     if(visible&&!paused()&&!document.hidden&&!hero.querySelector('.weather:focus-within,.weather:hover'))preview((current+1)%4);
   },4400);
 }
 $('#toolGrid').addEventListener('pointermove',e=>{
   const a=e.target.closest('.desk-card a');
   if(!a||paused()||e.pointerType!=='mouse')return;
   const r=a.getBoundingClientRect();
   a.style.setProperty('--mx',e.clientX-r.left+'px');
   a.style.setProperty('--my',e.clientY-r.top+'px');
 });
 window.addEventListener('load',()=>{$('.boot-line').hidden=true},{once:true});
 const timers=new WeakMap();
 function selected(view,files){
   if(!files?.length)return;
   const strip=view.querySelector('.file-pulse');
   if(!strip)return;
   clearTimeout(timers.get(strip));
   strip.textContent=files.length===1?'Selected locally · '+files[0].name:files.length+' files selected on this device';
   strip.hidden=false;
   timers.set(strip,setTimeout(()=>{strip.hidden=true},1700));
 }
 document.addEventListener('change',e=>{const view=e.target.closest('.tool-view');if(view&&e.target.type==='file')selected(view,e.target.files)},true);
 document.addEventListener('drop',e=>{const view=e.target.closest('.tool-view');if(view&&e.target.closest('.dropzone'))selected(view,e.dataTransfer?.files)},true);
 async function sample(view,btn){
  btn.disabled=true;btn.textContent='Preparing sample…';
  const img=new Image();
  try{
   const scene=$('#coastal').cloneNode(true);
   scene.setAttribute('width','1440');scene.setAttribute('height','864');
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(scene));
   await img.decode();
   const c=document.createElement('canvas');c.width=1440;c.height=864;
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.97));
   if(!blob)throw Error('sample');
   const files=new DataTransfer();files.items.add(new File([blob],'postcard.jpg',{type:blob.type}));
   const input=view.querySelector('input.file-input');input.files=files.files;
   input.dispatchEvent(new Event('change',{bubbles:true}));
  }catch(e){toast('Sample unavailable in this browser. Choose a photo instead.')}
  finally{btn.disabled=false;btn.textContent='Use sample postcard'}
 }
 window.enhanceStudio=function(view,key){
  const strip=document.createElement('div');strip.className='file-pulse';strip.hidden=true;strip.setAttribute('role','status');
  view.querySelector('.pro-workbar').after(strip);
  view.querySelectorAll('.dropzone').forEach(zone=>{
   zone.tabIndex=0;zone.setAttribute('role','button');
   zone.addEventListener('keydown',e=>{if(e.target===zone&&(e.key==='Enter'||e.key===' ')){e.preventDefault();zone.click()}});
  });
  if(!GENERIC_TOOLS[key])return;
  if(key==='batch'){
   presets(view);
   view.querySelector('.btn-text').textContent='Run batch';
  }
  const btn=document.createElement('button');btn.type='button';btn.className='try-sample';btn.textContent='Use sample postcard';
  btn.onclick=()=>sample(view,btn);
  view.querySelector('.pro-panel-head').append(btn);
  const results=view.querySelector('.results-section'),status=view.querySelector('.pro-status');
  const next=document.createElement('div');next.className='next-step';results.append(next);
  view.addEventListener('ps-complete',()=>{
   const state=toolState[key],count=state.resultBlobs.length;
   status.textContent=count?count+' ready to download':'Check the results';
   const download=view.querySelector('.download-all-btn');
   download.disabled=!count;download.textContent=count===1?'Download file':'Download all (.zip)';
   next.replaceChildren();
   if(!count)return;
   const files=state.resultBlobs.map((blob,i)=>new File([blob],state.resultNames[i],{type:blob.type}));
   next.textContent='Continue with these results';
   for(const k of ['batch','watermark','imgToPdf','compress'].filter(k=>k!==key&&compatibleTools(files).includes(k)).slice(0,3)){
    const b=document.createElement('button');b.textContent=CARD_META[k].title+' ↗';
    b.onclick=async()=>{
     if(toolState[k]?.files.length&&!confirm('Add these results to the files already in '+CARD_META[k].title+'?'))return;
     try{await sendFiles(k,files)}catch{toast('Choose the output files manually in this browser.')}
    };
    next.append(b);
   }
   if(view.classList.contains('active'))results.scrollIntoView({block:'nearest'});
  });
 };
})();
