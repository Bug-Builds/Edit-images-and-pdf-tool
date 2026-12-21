/* One render per image. Preserve aspect ratio and never enlarge a small original. */
function batchSize(w,h,limit){
 const factor=Math.min(1,Math.max(64,Math.min(4096,Number(limit)||1600))/Math.max(w,h));
 return [Math.max(1,Math.round(w*factor)),Math.max(1,Math.round(h*factor))];
}
function batchRender(canvas,img,settings){
 [canvas.width,canvas.height]=batchSize(img.naturalWidth,img.naturalHeight,settings.limit);
 const g=canvas.getContext('2d');
 if(settings.format==='jpeg'){g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height)}
 g.imageSmoothingQuality='high';g.drawImage(img,0,0,canvas.width,canvas.height);
}
GENERIC_TOOLS.batch={
 suffix:'ready',previewExt:s=>dimsForFormat(s.format),
 fields:[
 {key:'limit',label:'Longest side in pixels',type:'number',default:1600,min:64,max:4096},
 {key:'format',label:'File format',type:'select',default:'jpeg',options:[['jpeg','JPG · white background'],['webp','WebP · keep transparency'],['png','PNG · lossless']]},
 {key:'quality',type:'range',label:'Quality',min:20,max:100,default:82,unit:'%',showIf:s=>s.format!=='png'},
 {key:'rename',label:'Number files in sequence',type:'checkbox',default:true},
 {key:'prefix',label:'Filename prefix',type:'text',default:'product-',showIf:s=>s.rename},
 {key:'startNum',type:'number',label:'First number',min:0,default:1,showIf:s=>s.rename}],
 renderPreview:batchRender,
 async process(file,s){
  const {img,url}=await loadImage(file);
  try{
   const c=document.createElement('canvas');batchRender(c,img,s);
   const blob=await canvasToBlob(c,'image/'+s.format,s.quality/100);
   if(!blob||blob.type!=='image/'+s.format)throw Error('Unsupported format');
   return {blob,ext:dimsForFormat(s.format)};
  }finally{URL.revokeObjectURL(url)}
 }
};
function presets(view){
 const container=document.createElement('div');container.className='recipes';
 container.innerHTML='<b>Quick presets</b><div><button data-preset="catalog">Catalog</button><button data-preset="web">Web</button><button data-preset="social">Social</button></div><div><button id="keepRecipe">Save settings</button><button id="getRecipe">Load saved</button></div>';
 const settings=view.querySelector('.settings-grid');
 settings.before(container);
 const presets={catalog:{limit:1600,quality:88,format:'jpeg',prefix:'product-'},web:{limit:1280,quality:78,format:'webp',prefix:'web-'},social:{limit:1080,quality:86,format:'jpeg',prefix:'post-'}};
 container.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  try{
   if(b.id==='keepRecipe'){localStorage.setItem('proofsheet:recipe',JSON.stringify(collectSettings(GENERIC_TOOLS.batch,view)));toast('Settings saved in this browser');return}
   const params=b.id==='getRecipe'?JSON.parse(localStorage.getItem('proofsheet:recipe')||'null'):presets[b.dataset.preset];
   if(!params){toast('Save a set of settings first.');return}
   for(const field of settings.querySelectorAll('[data-field]')){
    const k=field.dataset.field;if(!(k in params))continue;
    if(field.type==='checkbox')field.checked=!!params[k];else field.value=params[k];
   }
   settings.querySelector('input').dispatchEvent(new Event('input',{bubbles:true}));
   toast('Settings applied');
  }catch{toast('Saved settings unavailable. Try a quick preset.')}
 };
}
