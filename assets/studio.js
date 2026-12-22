/* Local dispatch desk and keyboard-searchable library */
(function(){
 const preferred=['batch','removebg','compress','mergePdf','resize','nykaaPdf','awb','editPdf','crop','pdfToJpg','imgToPdf','upscale'];
 const all=Array.from(new Set([...preferred,...Object.keys(CARD_META)]));
 const filter={images:all.filter(k=>!['pdf','seller'].includes(CARD_META[k].category)),pdf:CARD_ORDER_PDF,seller:['nykaaPdf','manifest','awb','batch','removebg','watermark','qrcode']};
 function read(k){try{let a=JSON.parse(localStorage.getItem('proofsheet-'+k+'-tools'));if(Array.isArray(a))return a.filter(x=>all.includes(x))}catch{}return []}
 function write(k,a){try{localStorage.setItem('proofsheet-'+k+'-tools',JSON.stringify(a))}catch{}}
 let saved=read('saved'),recent=read('recent'),group='all';
 const grid=$('#toolGrid'),search=$('#toolSearch'),landing=$('#dropHome'),handoff=$('#handoff');
 function render(){
  const list=group==='recent'?recent:group==='saved'?saved:filter[group]||all;
  const q=search.value.toLowerCase().trim();
  const keys=list.filter(k=>[CARD_META[k].title,CARD_META[k].desc,k,CARD_META[k].category].join(' ').toLowerCase().includes(q));
  $all('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.mode)));
  grid.innerHTML=keys.map((k,i)=>{
   const m=CARD_META[k],pin=saved.includes(k);
   return '<article class="desk-card" style="--n:'+Math.min(i,8)+';--t:'+(['#d9eee9','#ffe3ce','#dce9fe','#ffe8a9','#e7e1fd','#f9dfe3'][all.indexOf(k)%6])+'">'+
   '<a data-route="'+k+'" href="'+toolURL(k)+'"><span class="stamp"><svg aria-hidden="true"><use href="#'+m.icon+'"/></svg></span><h3>'+esc(m.title)+'</h3><p>'+esc(m.desc)+'</p></a>'+
   '<button data-pin="'+k+'" aria-label="Save '+esc(m.title)+'" aria-pressed="'+pin+'">'+(pin?'★':'☆')+'</button></article>';
  }).join('');
  $('#searchEmpty').hidden=!!keys.length;
  $('#searchEmpty p').textContent=q?'No matching tools. Try another category.':group==='saved'?'Star a tool to keep it here.':'Your recently opened tools will appear here.';
 }
 function browse(g,focus=false){
  if($('#hub-view').style.display==='none')backToHub();
  group=g;search.value='';render();$('#library-section').scrollIntoView({block:'start'});
  if(focus)search.focus({preventScroll:true});
 }
 window.recordTool=key=>{recent=[key,...recent.filter(x=>x!==key)].slice(0,12);write('recent',recent);if(group==='recent')render()};
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {group:g,mode,pin,openTool:key}=b.dataset;
  if(g)browse(g);
  if(mode&&b.closest('#filters')){group=mode;search.value='';render()}
  if(key)openTool(key);
  if(pin){saved=saved.includes(pin)?saved.filter(x=>x!==pin):[...saved,pin];write('saved',saved);render();grid.querySelector('[data-pin="'+pin+'"]')?.focus({preventScroll:true})}
 });
 $('#brandHome').onclick=e=>{e.preventDefault();backToHub();group='all';search.value='';render()};
 $('#navSearch').onclick=()=>browse('all',true);
 document.addEventListener('keydown',e=>{
   if(e.target.closest('input,textarea,select,[contenteditable=true]'))return;
   if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();browse('all',true)}
 });
 search.oninput=render;
 search.onkeydown=e=>{if(e.key==='Enter')grid.querySelector('a')?.click();if(e.key==='Escape'){search.value='';render()}};
 const source=$('#sourceFiles');
 let pending=[],busy=false;
 function unpick(){pending=[];handoff.hidden=true;$('#suggest').replaceChildren();$('#handoffStatus').textContent=''}
 function offer(files){
  if(busy)return;
  const items=Array.from(files);
  if(!items.length)return;
  unpick();
  const choices=compatibleTools(items);
  if(!choices.length){toast('Choose a group of images or a group of PDFs separately.');return}
  pending=items;handoff.hidden=false;
  $('#fileSummary').textContent=(items.length===1?items[0].name:items.length+' files')+' · '+fmtKB(items.reduce((n,f)=>n+f.size,0));
  for(const key of choices){
   const b=document.createElement('button');b.textContent=CARD_META[key].title+' ↗';
   b.onclick=async()=>{
    if(busy)return;
    busy=true;$('#handoffStatus').textContent='Preparing editor…';$('#unpick').disabled=true;
    try{
     if(await sendFiles(key,pending))unpick();
    }catch{toast('Could not open these files. Choose them inside the editor or retry.')}
    finally{busy=false;$('#unpick').disabled=false;$('#handoffStatus').textContent=''}
   };
   $('#suggest').appendChild(b);
  }
  handoff.scrollIntoView({block:'nearest'});
 }
 $('#chooseHome').onclick=()=>source.click();source.onchange=()=>{offer(source.files);source.value=''};
 $('#unpick').onclick=unpick;
 landing.ondragover=e=>{e.preventDefault();landing.classList.add('hovering')};
 landing.ondragleave=e=>{if(!landing.contains(e.relatedTarget))landing.classList.remove('hovering')};
 landing.ondrop=e=>{e.preventDefault();landing.classList.remove('hovering');offer(e.dataTransfer.files)};
 document.addEventListener('paste',e=>{if($('#hub-view').style.display!=='none'&&!e.target.closest('input,textarea,[contenteditable=true]')&&e.clipboardData?.files?.length){e.preventDefault();offer(e.clipboardData.files)}});
 document.addEventListener('DOMContentLoaded',render);
})();
function compatibleTools(files){
 if(!files.length)return [];
 if(files.every(f=>f.type==='application/pdf'))return files.length>1?['mergePdf','manifest']:['organizePdf','manifest','compressPdf','splitPdf','pdfToJpg','nykaaPdf','signPdf'];
 if(!files.every(f=>f.type.startsWith('image/')))return [];
 const tools=['batch','resize','compress','removebg','watermark'];
 if(files.length===1)tools.push('photoeditor','palette');
 if(files.every(f=>['image/png','image/jpeg'].includes(f.type)))tools.push('imgToPdf');
 return tools;
}
async function sendFiles(key,files){
 if(!compatibleTools(files).includes(key))return false;
 const transfer=new DataTransfer();files.forEach(f=>transfer.items.add(f));
 openTool(key);
 const view=$('#view-'+key);
 await view.libraries;
 if(!view.classList.contains('active')||view.querySelector('.pro-shell').inert)return false;
 const input=view.querySelector('input[type=file]');
 if(!input||(!input.multiple&&files.length>1))throw Error('File selection unavailable');
 input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true;
}
