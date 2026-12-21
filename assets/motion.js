(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setMotion=paused=>{
  document.body.classList.toggle('paused',paused);
  $('#motion-toggle').textContent=paused?'▶':'Ⅱ';
  $('#motion-toggle').setAttribute('aria-label',paused?'Play animation':'Pause animation');
 };
 setMotion(reduced);
 $('#motion-toggle').onclick=()=>setMotion(!document.body.classList.contains('paused'));
 $('#sun').onclick=()=>{
  const dusk=document.body.classList.toggle('dusk');
  $('#sun').textContent=dusk?'☀ Daylight':'☼ Sunset';
  $('#sun').setAttribute('aria-pressed',String(dusk));
 };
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
