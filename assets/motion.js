(function(){
 window.addEventListener("load",()=>{$(".boot-line").hidden=true},{once:true});
 const slider=$('#split-demo'),toggle=$('#motion-toggle'),panel=$('.compare-light');
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,manual=false,frame=0,elapsed=0,last=0;
 function render(){panel.style.setProperty('--cut',slider.value+'%')}
 function tick(t){
  elapsed+=Math.min(50,t-last);last=t;
  slider.value=Math.round(50-35*Math.cos(elapsed*.00085));render();
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  if(frame)cancelAnimationFrame(frame);
  document.body.classList.toggle('paused',paused);
  toggle.textContent=paused?'Play motion':'Pause motion';
  if(!paused&&!manual&&!document.hidden&&$('#hub-view').style.display!=='none')frame=requestAnimationFrame(tick);
 }
 slider.oninput=()=>{manual=true;sync();render()};
 slider.onpointerdown=()=>{manual=true;sync()};
 toggle.onclick=()=>{paused=!paused;if(!paused)manual=false;sync()};
 new MutationObserver(sync).observe($('#hub-view'),{attributes:true,attributeFilter:['style']});
 document.addEventListener('visibilitychange',sync);sync();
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
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString($('#headset')));
   await img.decode();
   const c=document.createElement('canvas');c.width=1000;c.height=800;
   const g=c.getContext('2d'),fill=g.createLinearGradient(0,0,900,800);
   fill.addColorStop(0,'#ffe6c5');fill.addColorStop(1,'#ef96a2');g.fillStyle=fill;
   g.fillRect(0,0,1000,800);g.drawImage(img,0,0,1000,800);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.97));
   if(!blob)throw Error('sample');
   const file=new File([blob],'headphones.jpg',{type:blob.type});
   const files=new DataTransfer();files.items.add(file);
   const input=view.querySelector('input.file-input');input.files=files.files;
   input.dispatchEvent(new Event('change',{bubbles:true}));
  }catch(e){toast('Sample unavailable in this browser. Choose a photo instead.')}
  finally{btn.disabled=false;btn.textContent='Try a sample photo'}
 }
 window.enhanceLight=function(view,key){
  if(view.dataset.light)return;
  view.dataset.light='true';
  const strip=document.createElement('div');strip.className='file-pulse';strip.hidden=true;strip.setAttribute('role','status');
  view.querySelector('.pro-workbar').after(strip);
  view.querySelectorAll('.dropzone').forEach(zone=>{
   zone.tabIndex=0;zone.setAttribute('role','button');
   zone.addEventListener('keydown',e=>{if(e.target===zone&&(e.key==='Enter'||e.key===' ')){e.preventDefault();zone.click()}});
  });
  if(GENERIC_TOOLS[key]){
   const btn=document.createElement('button');btn.type='button';btn.className='try-sample';btn.textContent='Try a sample photo';
   btn.onclick=()=>sample(view,btn);
   view.querySelector('.pro-panel-head').append(btn);
   const results=view.querySelector('.results-section');
   const status=view.querySelector('.pro-status');
   view.addEventListener('ps-complete',()=>{
    if(results.style.display!=='block')return;
    const count=toolState[key].resultBlobs.length;
    status.textContent=count?count+' ready to download':'Check the results';
    const download=view.querySelector('.download-all-btn');
    download.disabled=!count;download.textContent=count===1?'Download file':'Download all (.zip)';
   });
  }
 };
})();
