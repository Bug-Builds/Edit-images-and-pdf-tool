
"use strict";

function $(sel, root){ return (root||document).querySelector(sel); }
function $all(sel, root){ return Array.prototype.slice.call((root||document).querySelectorAll(sel)); }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function fmtKB(b){ return b > 1024*1024 ? (b/1024/1024).toFixed(2)+' MB' : Math.round(b/1024)+' KB'; }
function toast(msg){ var t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(function(){ t.classList.remove('show'); },3200); }
function friendlyError(e, fallback){
  // Browsers/ONNX runtime sometimes throw bare numbers, byte counts, or non-Error objects
  // instead of a real Error with a message — never surface those raw to the user.
  var msg = e && typeof e.message === 'string' ? e.message.trim() : '';
  var looksUseless = !msg || /^-?\d+(\.\d+)?$/.test(msg) || msg.length < 4;
  if(looksUseless) return fallback || 'Something unexpected went wrong. Please try again.';
  return msg;
}
function loadImage(file){ return new Promise(function(resolve,reject){ var url=URL.createObjectURL(file); var img=new Image(); img.onload=function(){ resolve({img:img,url:url}); }; img.onerror=function(){ URL.revokeObjectURL(url); reject(new Error('Could not load image')); }; img.src=url; }); }
function canvasToBlob(canvas,type,quality){ return new Promise(function(resolve){ canvas.toBlob(resolve,type,quality); }); }
function triggerDownload(blob,filename){ var url=URL.createObjectURL(blob); var a=document.createElement('a'); a.href=url; a.download=filename; a.style.display='none'; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){ URL.revokeObjectURL(url); },4000); }
async function downloadAllZip(items,zipName){ try{await dependency('JSZip')}catch{toast('ZIP unavailable. Downloading files separately.')}  if(typeof JSZip==='undefined'){ items.forEach(function(it,i){ setTimeout(function(){ triggerDownload(it.blob,it.name); },i*350); }); return; } var zip=new JSZip(); items.forEach(function(it){ zip.file(it.name,it.blob); }); var content=await zip.generateAsync({type:'blob'}); triggerDownload(content,zipName); }
function guessFormatFromMime(type){ if(type==='image/png') return 'png'; if(type==='image/webp') return 'webp'; return 'jpeg'; }
function hexToRgba(hex,alphaPct){ hex=(hex||'#ffffff').replace('#',''); if(hex.length===3) hex=hex.split('').map(function(c){ return c+c; }).join(''); var r=parseInt(hex.substr(0,2),16),g=parseInt(hex.substr(2,2),16),b=parseInt(hex.substr(4,2),16); return 'rgba('+r+','+g+','+b+','+((alphaPct==null?100:alphaPct)/100)+')'; }
function dimsForFormat(f){ return f==='jpeg'?'jpg':f; }

/* ---- CARD METADATA ---- */
var CARD_META = {
  awb: {title:'Duplicate AWB Checker',icon:'ic-check',category:'seller',kind:'custom',desc:'Check a list of shipment tracking numbers for duplicates and export unique AWBs.'},
  compress:       { title:'Compress Image',    icon:'ic-compress',  category:'optimize', kind:'generic', desc:'Shrink JPG, PNG and WEBP files down while keeping them looking sharp — pick a target size and let it find the best quality.' },
  resize:         { title:'Resize Image',      icon:'ic-resize',    category:'edit',     kind:'generic', desc:'Set exact pixel dimensions or scale by percentage, in bulk, with the aspect ratio locked or free.' },
  crop:           { title:'Crop Image',        icon:'ic-crop',      category:'edit',     kind:'custom',  desc:'Draw a crop frame once and apply it across an entire batch — built-in presets for square, 4:3, 16:9 and more.' },
  convertToJpg:   { title:'Convert to JPG',    icon:'ic-tojpg',     category:'convert',  kind:'generic', desc:'Turn PNG, WEBP, BMP or GIF images into JPG in bulk, with a background fill for transparent areas.' },
  convertFromJpg: { title:'Convert from JPG',  icon:'ic-fromjpg',   category:'convert',  kind:'generic', desc:'Turn JPG images into PNG or WEBP in bulk — handy when you need transparency back.' },
  rotate:         { title:'Rotate Image',      icon:'ic-rotate',    category:'edit',     kind:'generic', desc:'Rotate a whole batch by 90°, 180°, or a custom angle, and flip horizontally or vertically.' },
  watermark:      { title:'Watermark Image',   icon:'ic-watermark', category:'security', kind:'generic', desc:'Stamp your name, logo text or copyright line across every image — position, opacity, size and tiling all adjustable.' },
  meme:           { title:'Meme Generator',    icon:'ic-meme',      category:'create',   kind:'custom',  desc:'Drop a photo, add the classic top and bottom caption, download. No login, no watermark.' },
  photoeditor:    { title:'Photo Editor',      icon:'ic-photoedit', category:'edit',     kind:'custom',  desc:'Brightness, contrast, saturation and one-tap presets, plus a caption — a quick once-over before you publish.' },
  blur:           { title:'Blur Face',         icon:'ic-blur',      category:'security', kind:'custom',  desc:'Draw boxes over faces, plates or private details and pixelate or blur them out by hand.' },
  html2img:       { title:'HTML to Image',     icon:'ic-html2img',  category:'create',   kind:'custom',  desc:'Paste an HTML/CSS snippet, preview it live, and export it as a PNG or JPG.' },
  removebg:       { title:'Remove Background', icon:'ic-removebg',  category:'edit',     kind:'custom',  desc:'AI cuts out the background in seconds, entirely in your browser — powered by the RMBG-1.4 model. Nothing is uploaded anywhere.' },
  upscale:        { title:'Upscale Image',     icon:'ic-upscale',   category:'optimize', kind:'custom',  desc:'Enlarge a photo with AI while keeping detail sharp — pick anywhere from 1.5x to 4x, entirely in your browser. Powered by Swin2SR.' },
  qrcode:         { title:'QR Code Generator', icon:'ic-qrcode',   category:'create',   kind:'custom',  desc:'Type a URL or any text and get a high-res, branded QR code PNG in seconds — pick your own colours and error correction level.' },
  palette:        { title:'Color Palette',      icon:'ic-palette',  category:'create',   kind:'custom',  desc:'Drop any photo and instantly extract its dominant colours as HEX codes you can copy straight into your design tool.' },
  mergePdf:       { title:'Merge PDFs',        icon:'ic-upload',    category:'pdf',      kind:'custom',  desc:'Combine multiple PDF files into a single document instantly in your browser.' },
  imgToPdf:       { title:'Images to PDF',     icon:'ic-tojpg',     category:'pdf',      kind:'custom',  desc:'Convert a batch of JPG or PNG images into a single, multi-page PDF.' },
  splitPdf:       { title:'Split PDF',         icon:'ic-crop',      category:'pdf',      kind:'custom',  desc:'Pull a page range out of a PDF, or break every page out into its own separate file.' },
  rotatePdf:      { title:'Rotate PDF',        icon:'ic-rotate',    category:'pdf',      kind:'custom',  desc:'Rotate every page in a PDF by 90°, 180°, or 270°, all at once.' },
  pdfToJpg:       { title:'PDF to JPG',        icon:'ic-tojpg',     category:'pdf',      kind:'custom',  desc:'Convert every page of a PDF into a high-quality JPG image, downloaded as a zip.' },
  watermarkPdf:   { title:'Watermark PDF',     icon:'ic-watermark', category:'pdf',      kind:'custom',  desc:'Stamp text across every page of a PDF — position, size, opacity and rotation all adjustable.' },
  cropPdf:        { title:'Crop PDF',          icon:'ic-crop',      category:'pdf',      kind:'custom',  desc:'Draw cutout regions once and apply them to every page — perfect for splitting shipping-label sheets.' },
  compressPdf:    { title:'Compress PDF',      icon:'ic-compress',  category:'pdf',      kind:'custom',  desc:'Shrink scanned or image-heavy PDFs down to a fraction of the size, with three quality presets.' },
  organizePdf:    { title:'Organize PDF',      icon:'ic-organize',  category:'pdf',      kind:'custom',  desc:'Reorder, rotate, delete, or number the pages in a PDF using a visual page grid, then export.' },
  signPdf:        { title:'Sign PDF',          icon:'ic-sign',      category:'pdf',      kind:'custom',  desc:'Draw your signature and drop it onto the last page — or every page — of a PDF.' },
  pageNumbersPdf: { title:'Page Numbers',      icon:'ic-pagenum',   category:'pdf',      kind:'custom',  desc:'Stamp page numbers onto every page of a PDF — pick the position, starting number and format.' },
  redactPdf:      { title:'Redact PDF',        icon:'ic-redact',    category:'pdf',      kind:'custom',  desc:'Draw black-out boxes over sensitive text or images and permanently flatten the page so nothing can be recovered.' },
  nykaaPdf:       { title:'Nykaa Label Cleaner', icon:'ic-trash', category:'pdf',    kind:'custom',  desc:'Removes Nykaa shipping invoices and moves orders with 2 or more of the same product to the end.' },
  editPdf:        { title:'Edit PDF',          icon:'ic-editpdf',   category:'pdf',      kind:'custom',  desc:'Click existing text to change it, or add brand-new text anywhere — full control over font, size, bold/italic and colour.' }
};

var CARD_ORDER_IMG = ['compress','resize','crop','convertToJpg','convertFromJpg','rotate','watermark','removebg','meme','photoeditor','blur','html2img','upscale','qrcode','palette'];
var CARD_ORDER_PDF = ['nykaaPdf','mergePdf','imgToPdf','organizePdf','splitPdf','rotatePdf','pdfToJpg','watermarkPdf','signPdf','editPdf','pageNumbersPdf','redactPdf','cropPdf','compressPdf'];
var currentMode = 'image';

function headerHtml(meta){ return '<div class="card-icon"><svg><use href="#'+meta.icon+'"></use></svg></div><div><h2>'+esc(meta.title)+'</h2><p>'+esc(meta.desc)+'</p></div>'; }

function buildGrid(){
  var grid=$('#toolGrid');
  var order=currentMode==='seller'?['nykaaPdf','awb']:currentMode==='image'?CARD_ORDER_IMG:CARD_ORDER_PDF;
  grid.innerHTML=order.map(function(key,i){
    var m=CARD_META[key]; var soon=m.kind==='soon';
    return '<div class="tool-card'+(soon?' soon':'')+'" data-key="'+key+'" data-category="'+m.category+'">'+(soon?'<div class="soon-tape">Coming soon</div>':'')+
      '<div class="card-sprocket"></div><div class="card-meta"><span>Nº '+String(i+1).padStart(2,'0')+'</span><span>'+m.category+'</span></div>'+
      '<button class="favorite-pin" type="button" data-fav="'+key+'" aria-label="Save '+esc(m.title)+'" aria-pressed="false" title="Save this tool">☆</button>'+
      '<div class="card-body"><div class="card-icon"><svg><use href="#'+m.icon+'"></use></svg></div><div class="card-title"><a href="'+toolURL(key)+'">'+esc(m.title)+'</a></div><div class="card-desc">'+esc(m.desc)+'</div></div></div>';
  }).join('');
  $all('.tool-card',grid).forEach(function(card){
    card.addEventListener('click',function(e){
      var key=card.dataset.key; var meta=CARD_META[key];
      if(e.target.closest('.favorite-pin')){ window.psToggleFavorite(key); return; }
      if(e.target.closest('a')){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();}
      if(meta.kind==='soon'){ toast(meta.title+' is coming soon — every other tool here works right now.'); return; }
      openTool(key);
    });
  });
}

function initTabs(){
  $all('#filterTabs .tab').forEach(function(tab){
    tab.addEventListener('click',function(){
      $all('#filterTabs .tab').forEach(function(t){ t.classList.remove('active'); });
      tab.classList.add('active');
      var f=tab.dataset.filter;
      var q=($('#toolSearch')||{}).value&&$('#toolSearch').value.trim().toLowerCase()||'';
      var shown=0;
      $all('.tool-card').forEach(function(card){
        var matchCat=(f==='all'||card.dataset.category===f);
        var title=(card.querySelector('.card-title')||{}).textContent||'';
        var desc=(card.querySelector('.card-desc')||{}).textContent||'';
        var matchQ=!q||title.toLowerCase().includes(q)||desc.toLowerCase().includes(q);
        var v=matchCat&&matchQ; card.style.display=v?'':'none'; if(v) shown++;
      });
      var se=$('#searchEmpty'); if(se) se.classList.toggle('show',shown===0);
    });
  });
  $all('.mode-btn').forEach(function(btn){
    btn.addEventListener('click',function(){
      $all('.mode-btn').forEach(function(b){ b.classList.remove('active'); });
      this.classList.add('active');
      currentMode=this.dataset.mode;
      $('#filterTabs').style.display=currentMode!=='image'?'none':'flex';
      var fw=$('#featuredWrap'); if(fw) fw.style.display=currentMode==='pdf'?'none':'';
      if(currentMode==='image'){ $all('#filterTabs .tab').forEach(function(t){ t.classList.remove('active'); }); $('.tab[data-filter="all"]').classList.add('active'); }
      buildGrid();
      // Clear search
      var si=$('#toolSearch'); if(si) si.value='';
      var se=$('#searchEmpty'); if(se) se.classList.remove('show');
    });
  });
}

function openTool(key){
  if(GENERIC_TOOLS[key]) buildGenericView(key);
  $('#hub-view').style.display='none';
  $all('.tool-view').forEach(function(v){ v.classList.remove('active'); });
  $('#view-'+key).classList.add('active');
  window.scrollTo({top:0,behavior:'instant' in window?'instant':'auto'});
}
function backToHub(){ $all('.tool-view').forEach(function(v){ v.classList.remove('active'); }); $('#hub-view').style.display=''; window.scrollTo({top:0}); }
window.backToHub=backToHub;

function fillCustomHeaders(){
  $all('.tool-header[data-key]').forEach(function(el){ var meta=CARD_META[el.dataset.key]; if(meta) el.innerHTML=headerHtml(meta); });
  // Also fill removebg header
  var rbgViewEl = document.getElementById('view-removebg');
  var rbgHeader = rbgViewEl ? rbgViewEl.querySelector('.tool-header') : null;
  if(rbgHeader && !rbgHeader.dataset.key) rbgHeader.innerHTML=headerHtml(CARD_META.removebg);
}

/* ---- GENERIC ENGINE ---- */
var toolState={};

function fieldHtml(f){
  var input;
  if(f.type==='select'){ input='<select data-field="'+f.key+'">'+f.options.map(function(o){ return '<option value="'+o[0]+'"'+(o[0]===f.default?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>'; }
  else if(f.type==='number'){ input='<input type="number" data-field="'+f.key+'" value="'+f.default+'"'+(f.min!=null?' min="'+f.min+'"':'')+(f.max!=null?' max="'+f.max+'"':'')+'>';}
  else if(f.type==='text'){ input='<input type="text" data-field="'+f.key+'" value="'+esc(f.default)+'">'; }
  else if(f.type==='color'){ input='<input type="color" data-field="'+f.key+'" value="'+f.default+'">'; }
  else if(f.type==='range'){ input='<div class="range-row"><input type="range" data-field="'+f.key+'" min="'+f.min+'" max="'+f.max+'" value="'+f.default+'"><span class="range-val" data-rangeval="'+f.key+'">'+f.default+(f.unit||'')+'</span></div>'; }
  else if(f.type==='checkbox'){ return '<div class="field" data-fieldwrap="'+f.key+'"><label class="chk" style="margin-top:18px;"><input type="checkbox" data-field="'+f.key+'"'+(f.default?' checked':'')+'> <span>'+esc(f.label)+'</span></label></div>'; }
  return '<div class="field" data-fieldwrap="'+f.key+'"><label>'+esc(f.label)+'</label>'+input+'</div>';
}

function buildGenericView(key){
  var view=$('#view-'+key); if(view.dataset.built) return; view.dataset.built='1';
  var tool=GENERIC_TOOLS[key]; var meta=CARD_META[key];
  toolState[key]={files:[],resultBlobs:[],resultNames:[],previewImg:null};
  view.innerHTML=
    '<button class="back-btn" onclick="backToHub()"><svg width="14" height="14"><use href="#ic-back"></use></svg> All tools</button>'+
    '<div class="tool-header">'+headerHtml(meta)+'</div>'+
    (tool.renderPreview?'<div class="wcard"><div class="wcard-header"><span class="dot"></span>Live preview</div><div class="wcard-body"><div class="canvas-wrap"><canvas class="preview-canvas"></canvas></div><div class="hint">Preview shows your first uploaded image.</div></div></div>':'')+
    '<div class="wcard"><div class="wcard-header"><span class="dot"></span>Settings</div><div class="wcard-body"><div class="settings-grid">'+tool.fields.map(fieldHtml).join('')+'</div></div></div>'+
    '<div class="wcard"><div class="wcard-header"><span class="dot"></span>Upload</div><div class="wcard-body">'+
      '<div class="dropzone"><div class="drop-icon-wrap"><svg width="22" height="22"><use href="#ic-upload"></use></svg></div><div class="drop-title">Drop images here or choose files</div><div class="drop-sub">Add as many as you like <span>JPG</span><span>PNG</span><span>WEBP</span></div></div>'+
      '<input type="file" class="file-input" multiple accept="image/*">'+
      '<div class="list-label mono file-count" style="display:block;margin-top:12px;"></div><div class="file-list" style="margin-top:4px;"></div>'+
    '</div></div>'+
    '<div class="action-row"><button class="btn-primary process-btn" disabled><div class="spinner"></div><svg width="15" height="15"><use href="#'+meta.icon+'"></use></svg><span class="btn-text">'+meta.title+'</span></button><button class="btn-secondary clear-btn" style="display:none;">Clear all</button></div>'+
    '<div class="progress-card"><div class="progress-top"><span class="progress-status">Processing...</span><span class="progress-pct">0%</span></div><div class="progress-track"><div class="progress-fill"></div></div></div>'+
    '<div class="results-section"><div class="stats-grid"></div><button class="download-all-btn"><svg width="14" height="14"><use href="#ic-download"></use></svg> Download all (.zip)</button><div class="results-list"></div></div>';
  wireGenericView(key,view,tool);
}

function readField(f,el){ if(f.type==='checkbox') return el.checked; if(f.type==='number'||f.type==='range') return parseFloat(el.value); return el.value; }
function collectSettings(tool,view){ var s={}; tool.fields.forEach(function(f){ var el=view.querySelector('[data-field="'+f.key+'"]'); if(el) s[f.key]=readField(f,el); }); return s; }
function updateVisibility(tool,view,settings){ tool.fields.forEach(function(f){ if(f.showIf){ var wrap=view.querySelector('[data-fieldwrap="'+f.key+'"]'); if(wrap) wrap.style.display=f.showIf(settings)?'':'none'; } }); }
function makeOutputName(file,ext,settings,i,suffix){ if(settings.rename){ var prefix=settings.prefix||'image'; var start=parseInt(settings.startNum,10); if(isNaN(start)) start=1; return prefix+(start+i)+'.'+ext; } var base=file.name.replace(/\.[^.]+$/,''); return base+'-'+suffix+'.'+ext; }

function wireGenericView(key,view,tool){
  var state=toolState[key];
  var meta=CARD_META[key];
  var dropzone=view.querySelector('.dropzone'),fileInput=view.querySelector('.file-input'),processBtn=view.querySelector('.process-btn'),clearBtn=view.querySelector('.clear-btn'),spinner=view.querySelector('.spinner'),btnText=view.querySelector('.btn-text'),previewCanvas=view.querySelector('.preview-canvas');
  function refreshPreview(){ if(!tool.renderPreview||!state.previewImg) return; var settings=collectSettings(tool,view); tool.renderPreview(previewCanvas,state.previewImg,settings); }
  function onSettingsChange(){ var settings=collectSettings(tool,view); updateVisibility(tool,view,settings); view.querySelectorAll('[data-rangeval]').forEach(function(span){ var f=tool.fields.find(function(ff){ return ff.key===span.dataset.rangeval; }); var el=view.querySelector('[data-field="'+f.key+'"]'); span.textContent=el.value+(f.unit||''); }); renderFileList(); refreshPreview(); if(tool.onSettingsChange) tool.onSettingsChange(view,state,settings); }
  view.querySelectorAll('[data-field]').forEach(function(el){ el.addEventListener('input',onSettingsChange); el.addEventListener('change',onSettingsChange); });
  updateVisibility(tool,view,collectSettings(tool,view));
  function renderFileList(){ var listEl=view.querySelector('.file-list'),countEl=view.querySelector('.file-count'); countEl.textContent=state.files.length+' file'+(state.files.length!==1?'s':'')+' selected'; var settings=collectSettings(tool,view); listEl.innerHTML=''; state.files.forEach(function(f,i){ var newName=makeOutputName(f,(tool.previewExt?tool.previewExt(settings):guessFormatFromMime(f.type)==='jpeg'?'jpg':guessFormatFromMime(f.type)),settings,i,tool.suffix); var row=document.createElement('div'); row.className='file-row'; var thumb=document.createElement('img'); thumb.className='file-thumb'; thumb.alt=''; var u=URL.createObjectURL(f); thumb.src=u; thumb.onload=function(){ URL.revokeObjectURL(u); }; var info=document.createElement('div'); info.className='file-info'; info.innerHTML='<div class="file-name">'+esc(f.name)+'</div><div class="file-meta"><span>'+fmtKB(f.size)+'</span><span class="file-new-name">→ '+esc(newName)+'</span></div>'; var rm=document.createElement('button'); rm.className='remove-btn'; rm.innerHTML='&times;'; rm.title='Remove'; (function(idx){ rm.addEventListener('click',function(){ state.files.splice(idx,1); syncControls(); renderFileList(); }); })(i); row.appendChild(thumb); row.appendChild(info); row.appendChild(rm); listEl.appendChild(row); }); }
  function syncControls(){ var has=state.files.length>0; processBtn.disabled=!has; clearBtn.style.display=has?'':'none'; }
  async function addFiles(list){ var arr=Array.prototype.slice.call(list).filter(function(f){ return f.type.indexOf('image/')===0; }); if(arr.length===0) return; var firstAdd=state.files.length===0; state.files=state.files.concat(arr); syncControls(); renderFileList(); if(firstAdd&&(tool.renderPreview||tool.onFirstImage)){ try{ var loaded=await loadImage(state.files[0]); state.previewImg=loaded.img; if(tool.onFirstImage) tool.onFirstImage(view,state,loaded.img); refreshPreview(); }catch(e){} } }
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); addFiles(e.dataTransfer.files); });
  fileInput.addEventListener('change',function(){ addFiles(fileInput.files); fileInput.value=''; });
  clearBtn.addEventListener('click',function(){ state.files=[]; state.resultBlobs=[]; state.resultNames=[]; state.previewImg=null; view.querySelector('.results-section').style.display='none'; syncControls(); renderFileList(); });
  processBtn.addEventListener('click',async function(){
    if(!state.files.length)return;
    var settings=collectSettings(tool,view);
    processBtn.disabled=true; spinner.style.display='block'; btnText.textContent='Processing...';
    var progressCard=view.querySelector('.progress-card'),progressFill=view.querySelector('.progress-fill'),progressPct=view.querySelector('.progress-pct'),progressStatus=view.querySelector('.progress-status');
    progressCard.style.display='block'; progressFill.style.width='0%';
    var resultsList=view.querySelector('.results-list'); resultsList.innerHTML='';
    view.querySelector('.results-section').style.display='none'; view.querySelector('.stats-grid').innerHTML='';
    state.resultBlobs=[]; state.resultNames=[];
    view.querySelector('.pro-status').textContent='Processing locally…';
    view.querySelector('.pro-layout').inert=true;
    await new Promise(resolve=>setTimeout(resolve,20));
    var total=state.files.length,totalOrig=0,totalNew=0;
    for(var i=0;i<total;i++){
      var file=state.files[i]; progressStatus.textContent='Processing '+(i+1)+' of '+total+'...';
      var out=null; try{ out=await tool.process(file,settings,i); }catch(e){ out=null; }
      var pct=Math.round(((i+1)/total)*100); progressFill.style.width=pct+'%'; progressPct.textContent=pct+'%';
      var row=document.createElement('div'); row.className='result-row';
      if(out&&out.blob){
        var newName=makeOutputName(file,out.ext,settings,i,tool.suffix);
        state.resultBlobs.push(out.blob); state.resultNames.push(newName);
        totalOrig+=file.size; totalNew+=out.blob.size;
        var saved=Math.round((1-out.blob.size/file.size)*100);
        var thumb=document.createElement('img'); thumb.className='result-thumb'; thumb.alt=''; thumb.src=URL.createObjectURL(out.blob);
        var info=document.createElement('div'); info.className='result-info';
        info.innerHTML='<div class="result-name">'+esc(newName)+'</div><div class="result-meta"><span>'+fmtKB(file.size)+' → '+fmtKB(out.blob.size)+'</span>'+(saved>0?'<span class="badge badge-saved">↓ '+saved+'% smaller</span>':(saved<0?'<span class="badge badge-warn">↑ '+(-saved)+'% larger</span>':''))+'</div>';
        var saveBtn=document.createElement('button'); saveBtn.className='save-btn'; saveBtn.innerHTML='<svg width="12" height="12"><use href="#ic-download"></use></svg> Save';
        (function(blob,name){ saveBtn.addEventListener('click',function(){ triggerDownload(blob,name); }); })(out.blob,newName);
        row.appendChild(thumb); row.appendChild(info); row.appendChild(saveBtn);
      } else { row.innerHTML='<div class="result-info"><div class="result-name" style="color:var(--danger);">'+esc(file.name)+'</div><div class="result-meta">Could not process this file</div></div>'; }
      resultsList.appendChild(row);
    }
    view.querySelector('.pro-layout').inert=false;
    progressCard.style.display='none'; spinner.style.display='none'; btnText.textContent=CARD_META[key].title; processBtn.disabled=false;
    var statsGrid=view.querySelector('.stats-grid'); var savedPct=totalOrig>0?Math.round((1-totalNew/totalOrig)*100):0;
    statsGrid.innerHTML='<div class="stat-card"><div class="stat-value">'+total+'</div><div class="stat-label">Files processed</div></div><div class="stat-card"><div class="stat-value">'+fmtKB(totalOrig)+'</div><div class="stat-label">Original size</div></div><div class="stat-card"><div class="stat-value">'+fmtKB(totalNew)+'</div><div class="stat-label">New size</div></div><div class="stat-card"><div class="stat-value'+(savedPct>0?' green':'')+'">'+( savedPct>=0?'-':'+')+Math.abs(savedPct)+'%</div><div class="stat-label">Size change</div></div>';
    view.querySelector('.results-section').style.display='block';
    view.dispatchEvent(new Event('ps-complete'));
  });
  view.querySelector('.download-all-btn').addEventListener('click',function(){ if(state.resultBlobs.length===0) return; if(state.resultBlobs.length===1){ triggerDownload(state.resultBlobs[0],state.resultNames[0]); return; } var items=state.resultBlobs.map(function(b,i){ return {blob:b,name:state.resultNames[i]}; }); downloadAllZip(items,key+'-images.zip'); });
}

/* ---- GENERIC TOOL DEFINITIONS ---- */
var GENERIC_TOOLS = {
  compress:{ suffix:'compressed', fields:[{key:'format',label:'Output format',type:'select',default:'keep',options:[['keep','Keep original'],['jpeg','JPG'],['png','PNG'],['webp','WEBP']]},{key:'maxKB',label:'Target max size (KB)',type:'number',default:300,min:10,max:8000},{key:'rename',label:'Rename files',type:'checkbox',default:false},{key:'prefix',label:'Filename prefix',type:'text',default:'image',showIf:function(s){ return s.rename; }},{key:'startNum',label:'Start number',type:'number',default:1,min:0,showIf:function(s){ return s.rename; }}],
    process:async function(file,settings){ var loaded=await loadImage(file); var img=loaded.img; var targetFormat=settings.format==='keep'?guessFormatFromMime(file.type):settings.format; var mime='image/'+targetFormat; var canvas=document.createElement('canvas'); var ctx=canvas.getContext('2d'); var maxBytes=(settings.maxKB||300)*1024; var scale=1,quality=0.92,attempts=0,blob=null; while(attempts<22){ attempts++; canvas.width=Math.max(1,Math.round(img.naturalWidth*scale)); canvas.height=Math.max(1,Math.round(img.naturalHeight*scale)); ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0,canvas.width,canvas.height); var q=targetFormat==='png'?undefined:quality; blob=await canvasToBlob(canvas,mime,q); if(!blob) break; if(blob.size<=maxBytes||targetFormat==='png') break; if(quality>0.25){ quality=Math.max(0.1,quality-0.1); } else { scale=Math.max(0.1,scale*0.75); quality=0.85; } } URL.revokeObjectURL(loaded.url); if(!blob) return null; return {blob:blob,ext:dimsForFormat(targetFormat)}; }},
  resize:{ suffix:'resized', fields:[{key:'mode',label:'Resize by',type:'select',default:'pixels',options:[['pixels','Exact pixels'],['percent','Percentage']]},{key:'width',label:'Width (px)',type:'number',default:1200,min:1,showIf:function(s){ return s.mode==='pixels'; }},{key:'height',label:'Height (px)',type:'number',default:800,min:1,showIf:function(s){ return s.mode==='pixels'; }},{key:'lock',label:'Lock aspect ratio',type:'checkbox',default:true,showIf:function(s){ return s.mode==='pixels'; }},{key:'percent',label:'Scale (%)',type:'number',default:50,min:1,max:400,showIf:function(s){ return s.mode==='percent'; }},{key:'format',label:'Output format',type:'select',default:'keep',options:[['keep','Keep original'],['jpeg','JPG'],['png','PNG'],['webp','WEBP']]}],
    onFirstImage:function(view,state,img){ var widthEl=view.querySelector('[data-field="width"]'),heightEl=view.querySelector('[data-field="height"]'); if(widthEl&&heightEl&&!widthEl.dataset.touched){ widthEl.value=img.naturalWidth; heightEl.value=img.naturalHeight; } },
    onSettingsChange:function(view,state,settings){ var widthEl=view.querySelector('[data-field="width"]'),heightEl=view.querySelector('[data-field="height"]'); if(document.activeElement===widthEl) widthEl.dataset.touched='1'; if(settings.lock&&state.previewImg&&document.activeElement===widthEl){ var ratio=state.previewImg.naturalHeight/state.previewImg.naturalWidth; heightEl.value=Math.round(parseFloat(widthEl.value||0)*ratio)||''; } },
    process:async function(file,settings){ var loaded=await loadImage(file); var img=loaded.img; var tw,th; if(settings.mode==='percent'){ var scale=(settings.percent||100)/100; tw=Math.max(1,Math.round(img.naturalWidth*scale)); th=Math.max(1,Math.round(img.naturalHeight*scale)); } else { tw=Math.max(1,Math.round(settings.width||img.naturalWidth)); th=settings.lock?Math.max(1,Math.round(tw*(img.naturalHeight/img.naturalWidth))):Math.max(1,Math.round(settings.height||img.naturalHeight)); } var canvas=document.createElement('canvas'); canvas.width=tw; canvas.height=th; var ctx=canvas.getContext('2d'); ctx.imageSmoothingQuality='high'; ctx.drawImage(img,0,0,tw,th); URL.revokeObjectURL(loaded.url); var targetFormat=settings.format==='keep'?guessFormatFromMime(file.type):settings.format; var blob=await canvasToBlob(canvas,'image/'+targetFormat,targetFormat==='png'?undefined:0.92); if(!blob) return null; return {blob:blob,ext:dimsForFormat(targetFormat)}; }},
  rotate:{ suffix:'rotated', fields:[{key:'angle',label:'Rotate',type:'select',default:'90',options:[['90','90° clockwise'],['180','180°'],['270','90° counter-clockwise'],['custom','Custom angle']]},{key:'customAngle',label:'Angle (degrees)',type:'number',default:45,min:-360,max:360,showIf:function(s){ return s.angle==='custom'; }},{key:'flipH',label:'Flip horizontal',type:'checkbox',default:false},{key:'flipV',label:'Flip vertical',type:'checkbox',default:false},{key:'format',label:'Output format',type:'select',default:'keep',options:[['keep','Keep original'],['jpeg','JPG'],['png','PNG'],['webp','WEBP']]}],
    process:async function(file,settings){ var loaded=await loadImage(file); var img=loaded.img; var deg=settings.angle==='custom'?(parseFloat(settings.customAngle)||0):parseInt(settings.angle,10); var rad=deg*Math.PI/180; var w=img.naturalWidth,h=img.naturalHeight; var newW=Math.round(Math.abs(w*Math.cos(rad))+Math.abs(h*Math.sin(rad))); var newH=Math.round(Math.abs(w*Math.sin(rad))+Math.abs(h*Math.cos(rad))); var canvas=document.createElement('canvas'); canvas.width=newW; canvas.height=newH; var ctx=canvas.getContext('2d'); ctx.translate(newW/2,newH/2); ctx.rotate(rad); ctx.scale(settings.flipH?-1:1,settings.flipV?-1:1); ctx.drawImage(img,-w/2,-h/2); URL.revokeObjectURL(loaded.url); var targetFormat=settings.format==='keep'?guessFormatFromMime(file.type):settings.format; var blob=await canvasToBlob(canvas,'image/'+targetFormat,targetFormat==='png'?undefined:0.92); if(!blob) return null; return {blob:blob,ext:dimsForFormat(targetFormat)}; }},
  convertToJpg:{ suffix:'converted', previewExt:function(){ return 'jpg'; }, fields:[{key:'quality',label:'Quality',type:'range',default:90,min:40,max:100,unit:'%'},{key:'bg',label:'Background (for transparent areas)',type:'color',default:'#ffffff'}],
    process:async function(file,settings){ var loaded=await loadImage(file); var img=loaded.img; var canvas=document.createElement('canvas'); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight; var ctx=canvas.getContext('2d'); ctx.fillStyle=settings.bg||'#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0); URL.revokeObjectURL(loaded.url); var blob=await canvasToBlob(canvas,'image/jpeg',(settings.quality||90)/100); if(!blob) return null; return {blob:blob,ext:'jpg'}; }},
  convertFromJpg:{ suffix:'converted', previewExt:function(s){ return s.target||'png'; }, fields:[{key:'target',label:'Convert to',type:'select',default:'png',options:[['png','PNG'],['webp','WEBP']]},{key:'quality',label:'Quality (WEBP only)',type:'range',default:90,min:40,max:100,unit:'%',showIf:function(s){ return s.target==='webp'; }}],
    process:async function(file,settings){ var loaded=await loadImage(file); var img=loaded.img; var canvas=document.createElement('canvas'); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight; var ctx=canvas.getContext('2d'); ctx.drawImage(img,0,0); URL.revokeObjectURL(loaded.url); var mime='image/'+settings.target; var blob=await canvasToBlob(canvas,mime,settings.target==='webp'?(settings.quality||90)/100:undefined); if(!blob) return null; return {blob:blob,ext:settings.target}; }},
  watermark:{ suffix:'watermarked', fields:[{key:'text',label:'Watermark text',type:'text',default:'Your Brand'},{key:'position',label:'Position',type:'select',default:'br',options:[['tl','Top left'],['tc','Top centre'],['tr','Top right'],['ml','Middle left'],['center','Centre'],['mr','Middle right'],['bl','Bottom left'],['bc','Bottom centre'],['br','Bottom right']]},{key:'size',label:'Font size (px)',type:'range',default:36,min:12,max:140},{key:'opacity',label:'Opacity',type:'range',default:45,min:5,max:100,unit:'%'},{key:'color',label:'Colour',type:'color',default:'#ffffff'},{key:'rotate',label:'Rotation (°)',type:'range',default:0,min:-45,max:45},{key:'tile',label:'Repeat across image',type:'checkbox',default:false}],
    renderPreview:function(canvas,img,settings){ drawWatermark(canvas,img,settings); },
    process:async function(file,settings){ var loaded=await loadImage(file); var canvas=document.createElement('canvas'); drawWatermark(canvas,loaded.img,settings); URL.revokeObjectURL(loaded.url); var fmt=guessFormatFromMime(file.type); var blob=await canvasToBlob(canvas,'image/'+fmt,fmt==='png'?undefined:0.92); if(!blob) return null; return {blob:blob,ext:dimsForFormat(fmt)}; }}
};

function drawWatermark(canvas,img,settings){
  var w=img.naturalWidth,h=img.naturalHeight; canvas.width=w; canvas.height=h;
  var ctx=canvas.getContext('2d'); ctx.clearRect(0,0,w,h); ctx.drawImage(img,0,0,w,h);
  var fontSize=parseFloat(settings.size)||36; ctx.font='700 '+fontSize+'px "Space Grotesk", sans-serif';
  ctx.fillStyle=hexToRgba(settings.color,settings.opacity!=null?settings.opacity:45); ctx.textAlign='center'; ctx.textBaseline='middle';
  var text=settings.text||'Your Brand'; var tw=ctx.measureText(text).width; var pad=Math.max(16,fontSize*0.6); var deg=(parseFloat(settings.rotate)||0)*Math.PI/180;
  function place(x,y){ ctx.save(); ctx.translate(x,y); ctx.rotate(deg); ctx.fillText(text,0,0); ctx.restore(); }
  if(settings.tile){ var stepX=tw+pad*2.2,stepY=fontSize+pad*1.6; for(var y=stepY/2;y<h+stepY;y+=stepY){ for(var x=stepX/2;x<w+stepX;x+=stepX){ place(x,y); } } }
  else { var positions={tl:[pad+tw/2,pad+fontSize/2],tc:[w/2,pad+fontSize/2],tr:[w-pad-tw/2,pad+fontSize/2],ml:[pad+tw/2,h/2],center:[w/2,h/2],mr:[w-pad-tw/2,h/2],bl:[pad+tw/2,h-pad-fontSize/2],bc:[w/2,h-pad-fontSize/2],br:[w-pad-tw/2,h-pad-fontSize/2]}; var p=positions[settings.position]||positions.br; place(p[0],p[1]); }
}

/* ===== REMOVE BACKGROUND TOOL (Proofsheet-integrated) ===== */
(function(){
  // State
  var RBG = {
    file: null, origURL: null, origW: 0, origH: 0,
    maskCanvas: null, maskData: null, maskW: 0, maskH: 0,
    bg: 'transparent', fmt: 'png',
    model: null, processor: null,
    procT: 0
  };

  var rbgView = $('#view-removebg');
  var rbgDrop = $('#rbg-drop'), rbgInput = $('#rbg-input');
  var rbgUploadCard = $('#rbg-upload-card');
  var rbgProgressWrap = $('#rbg-progress-wrap');
  var rbgErrorBox = $('#rbg-error-box'), rbgErrorMsg = $('#rbg-error-msg');
  var rbgResultWrap = $('#rbg-result-wrap');
  var rbgBar = $('#rbg-bar'), rbgPct = $('#rbg-pct');
  var rbgPtitle = $('#rbg-ptitle'), rbgPsub = $('#rbg-psub');
  var rbgResultCanvas = $('#rbg-result-canvas');
  var rbgMeta = $('#rbg-meta');
  var _rbgPreviewTab = 'result';

  // Dropzone wiring
  rbgDrop.addEventListener('click', function(){ rbgInput.click(); });
  rbgDrop.addEventListener('dragover', function(e){ e.preventDefault(); rbgDrop.classList.add('drag-over'); });
  rbgDrop.addEventListener('dragleave', function(){ rbgDrop.classList.remove('drag-over'); });
  rbgDrop.addEventListener('drop', function(e){ e.preventDefault(); rbgDrop.classList.remove('drag-over'); var fs = Array.prototype.filter.call(e.dataTransfer.files, function(f){ return f.type.indexOf('image/')===0; }); if(fs.length>1) bulkStart(fs); else if(fs.length===1) rbgStartProcess(fs[0]); else toast('Please drop an image file.'); });
  rbgInput.addEventListener('change', function(){ var fs = Array.prototype.slice.call(rbgInput.files); rbgInput.value=''; if(fs.length>1) bulkStart(fs); else if(fs.length===1) rbgStartProcess(fs[0]); });

  function rbgSetStage(n){
    for(var i=1;i<=5;i++){
      var el=$('#rbg-s'+i);
      if(!el) continue;
      el.className='rbg-stage'+(i<n?' done':i===n?' active':'');
    }
  }

  function rbgSetP(pct, title, sub){
    rbgBar.style.width = pct+'%';
    rbgPct.textContent = pct+'%';
    if(title) rbgPtitle.textContent = title;
    if(sub !== undefined) rbgPsub.textContent = sub;
  }

  function rbgShowErr(msg){
    rbgProgressWrap.style.display = 'none';
    rbgErrorMsg.textContent = msg;
    rbgErrorBox.style.display = 'block';
  }

  async function rbgStartProcess(file){
    RBG.file = file;
    RBG.origURL = URL.createObjectURL(file);
    rbgUploadCard.style.display = 'none';
    rbgErrorBox.style.display = 'none';
    rbgResultWrap.style.display = 'none';
    rbgProgressWrap.style.display = 'block';
    rbgSetP(0, 'Loading AI module…', 'Importing Transformers.js');
    rbgSetStage(1);

    function withTimeout(promise, ms, label){
      var t;
      var timeout = new Promise(function(_,rej){ t=setTimeout(function(){ rej(new Error(label+' timed out — check your connection and try again.')); }, ms); });
      return Promise.race([promise, timeout]).finally(function(){ clearTimeout(t); });
    }

    try {
      // Dynamic import of Transformers.js (ESM)
      var tfModule;
      try {
        tfModule = await withTimeout(
          import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js'),
          20000, 'Loading the AI module'
        );
      } catch(impErr){
        throw new Error('Could not load the AI engine from the CDN. Check your internet connection (or any ad-blocker/firewall blocking jsdelivr.net) and try again.');
      }
      var AutoModel = tfModule.AutoModel, AutoProcessor = tfModule.AutoProcessor, RawImage = tfModule.RawImage, env = tfModule.env;
      env.allowLocalModels = false;

      if(!RBG.model || !RBG.processor){
        rbgSetP(10, 'Loading RMBG-1.4 model…', 'Downloading from HuggingFace (~45 MB quantized, cached after first run)');
        rbgSetStage(2);
        var loaded;
        try {
          loaded = await withTimeout(Promise.all([
            // RMBG-1.4 uses custom architecture code, so `config: { model_type: 'custom' }` is
            // required — without it transformers.js can't auto-detect the model class and the
            // load silently fails. dtype 'q8' is the quantized (small/fast) weights — much
            // lighter than 'fp32' full precision, which was causing slow/failed downloads.
            // Letting `device` auto-select lets the browser use WebGPU when available with an
            // automatic WASM fallback, instead of forcing the slower WASM path always.
            AutoModel.from_pretrained('briaai/RMBG-1.4', {
              config: { model_type: 'custom' },
              dtype: 'q8'
            }),
            AutoProcessor.from_pretrained('briaai/RMBG-1.4', {
              config: {
                do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
                image_mean: [0.5, 0.5, 0.5], feature_extractor_type: 'ImageFeatureExtractor',
                image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098,
                size: { width: 1024, height: 1024 }
              }
            })
          ]), 60000, 'Downloading the RMBG-1.4 model');
        } catch(modelErr){
          console.warn('q8 RMBG-1.4 load failed, retrying with default dtype:', modelErr);
          try {
            // Some environments don't have a q8 export cached/served correctly — retry once
            // letting the library pick its own default dtype rather than forcing one.
            loaded = await withTimeout(Promise.all([
              AutoModel.from_pretrained('briaai/RMBG-1.4', { config: { model_type: 'custom' } }),
              AutoProcessor.from_pretrained('briaai/RMBG-1.4', {
                config: {
                  do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
                  image_mean: [0.5, 0.5, 0.5], feature_extractor_type: 'ImageFeatureExtractor',
                  image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098,
                  size: { width: 1024, height: 1024 }
                }
              })
            ]), 60000, 'Downloading the RMBG-1.4 model');
          } catch(retryErr){
            console.error('RMBG-1.4 load failed on retry:', retryErr);
            throw new Error('Could not download the background-removal model from Hugging Face. Check your connection (or any blocker on huggingface.co) and try again.');
          }
        }
        RBG.model = loaded[0]; RBG.processor = loaded[1];
      } else {
        rbgSetP(40, 'Model ready (cached)', ''); rbgSetStage(2);
      }

      rbgSetP(50, 'Running AI inference…', 'Segmenting subject at 1024×1024');
      rbgSetStage(3);
      var img = await RawImage.fromURL(RBG.origURL);
      RBG.origW = img.width; RBG.origH = img.height;
      var t0 = performance.now();
      var proc = await RBG.processor(img);
      var result = await RBG.model({ input: proc.pixel_values });
      RBG.procT = ((performance.now()-t0)/1000).toFixed(2);

      rbgSetP(75, 'Refining edges…', 'Post-processing mask');
      rbgSetStage(4);

      // Extract mask tensor robustly
      var maskTensor;
      if(result && typeof result.data!=='undefined' && typeof result.dims!=='undefined'){ maskTensor=result; }
      else if(result.output && typeof result.output.data!=='undefined'){ maskTensor=result.output; }
      else if(result[0] && typeof result[0].data!=='undefined'){ maskTensor=result[0]; }
      else { var vals=Object.values(result).filter(function(v){ return v&&typeof v.data!=='undefined'&&typeof v.dims!=='undefined'; }); if(vals.length) maskTensor=vals[0]; else throw new Error('Could not extract output tensor from model result.'); }

      RBG.maskData = maskTensor.data;
      RBG.maskW = maskTensor.dims[maskTensor.dims.length-1];
      RBG.maskH = maskTensor.dims[maskTensor.dims.length-2];

      rbgSetP(88, 'Compositing…', '');
      RBG.maskCanvas = await rbgBuildMaskCanvas();

      rbgSetP(100, 'Done!', '');
      rbgSetStage(5);

      setTimeout(function(){ rbgShowResult(); }, 280);
    } catch(e) {
      console.error(e);
      rbgShowErr(friendlyError(e, 'Could not remove the background. Please try again, or try a different image.'));
    }
  }

  async function rbgBuildMaskCanvas(){
    var raw = RBG.maskData, mW = RBG.maskW, mH = RBG.maskH, iW = RBG.origW, iH = RBG.origH;
    var N = mW * mH;
    var alpha = new Float32Array(N);
    for(var i=0;i<N;i++) alpha[i] = Math.max(0, Math.min(1, raw[i]));
    var rawAlpha = alpha.slice(); // keep a copy of the model's raw confidence for the final edge check

    // 1) Despeckle: a 3x3 median filter removes isolated single-pixel confidence noise —
    //    this is the main source of "spots" inside uniformly dark/black regions, where the
    //    model's raw confidence is naturally noisier due to low local contrast.
    alpha = rbgMedianFilter3(alpha, mW, mH);

    // 2) Fill interior holes: any remaining low-confidence pixel that's surrounded by
    //    high-confidence foreground neighbors gets snapped back up — this specifically
    //    repairs the case that was causing visible holes on solid black clothing/objects.
    alpha = rbgFillInteriorHoles(alpha, mW, mH);

    // 3) Gentle smoothing for soft, natural-looking edges (does not suppress alpha).
    alpha = rbgBoxBlur(alpha, mW, mH, 1);

    // 4) Safe edge cleanup: only pull alpha down where the ORIGINAL raw confidence was
    //    already low too — this cleans up true background fringe without re-introducing
    //    holes in confident interior regions.
    for(var j=0;j<N;j++){ if(rawAlpha[j] < 0.06 && alpha[j] < 0.3) alpha[j] *= 0.4; }

    var c = document.createElement('canvas'); c.width=iW; c.height=iH;
    var ctx = c.getContext('2d');
    var origImg = new Image(); origImg.src = RBG.origURL;
    await new Promise(function(res,rej){ origImg.onload=res; origImg.onerror=function(){ rej(new Error('Failed to load original image')); }; });
    ctx.drawImage(origImg, 0, 0);
    var imgD = ctx.getImageData(0,0,iW,iH); var px = imgD.data;
    for(var y=0;y<iH;y++){
      for(var x=0;x<iW;x++){
        var mx=(x/iW)*(mW-1), my=(y/iH)*(mH-1);
        var a = rbgBilerp(alpha,mW,mH,mx,my);
        px[(y*iW+x)*4+3] = Math.round(Math.max(0,Math.min(1,a))*255);
      }
    }
    ctx.putImageData(imgD,0,0);
    return c;
  }

  function rbgMedianFilter3(src,w,h){
    var out = new Float32Array(w*h);
    var win = new Array(9);
    for(var y=0;y<h;y++){
      for(var x=0;x<w;x++){
        var n=0;
        for(var dy=-1;dy<=1;dy++){
          var ny=Math.min(h-1,Math.max(0,y+dy));
          for(var dx=-1;dx<=1;dx++){
            var nx=Math.min(w-1,Math.max(0,x+dx));
            win[n++]=src[ny*w+nx];
          }
        }
        win.sort(function(a,b){return a-b;});
        out[y*w+x]=win[4];
      }
    }
    return out;
  }

  function rbgFillInteriorHoles(src,w,h){
    var out = src.slice();
    var r=2;
    for(var y=0;y<h;y++){
      for(var x=0;x<w;x++){
        var idx=y*w+x;
        if(src[idx] > 0.5) continue; // only patch pixels currently reading as low-confidence
        var sum=0,count=0,highCount=0;
        for(var dy=-r;dy<=r;dy++){
          var ny=y+dy; if(ny<0||ny>=h) continue;
          for(var dx=-r;dx<=r;dx++){
            if(dx===0&&dy===0) continue;
            var nx=x+dx; if(nx<0||nx>=w) continue;
            var v=src[ny*w+nx];
            sum+=v; count++;
            if(v>0.85) highCount++;
          }
        }
        if(count>0 && (highCount/count) > 0.75) out[idx]=sum/count;
      }
    }
    return out;
  }

  function rbgBilerp(arr,w,h,x,y){
    var x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(x0+1,w-1),y1=Math.min(y0+1,h-1),dx=x-x0,dy=y-y0;
    return arr[y0*w+x0]*(1-dx)*(1-dy)+arr[y0*w+x1]*dx*(1-dy)+arr[y1*w+x0]*(1-dx)*dy+arr[y1*w+x1]*dx*dy;
  }

  function rbgBoxBlur(src,w,h,r){
    r=Math.max(1,Math.round(r));
    var tmp=new Float32Array(w*h),out=new Float32Array(w*h);
    for(var y=0;y<h;y++){ for(var x=0;x<w;x++){ var lo=Math.max(0,x-r),hi=Math.min(w-1,x+r),s=0; for(var k=lo;k<=hi;k++) s+=src[y*w+k]; tmp[y*w+x]=s/(hi-lo+1); } }
    for(var x2=0;x2<w;x2++){ for(var y2=0;y2<h;y2++){ var lo2=Math.max(0,y2-r),hi2=Math.min(h-1,y2+r),s2=0; for(var k2=lo2;k2<=hi2;k2++) s2+=tmp[k2*w+x2]; out[y2*w+x2]=s2/(hi2-lo2+1); } }
    return out;
  }

  function rbgShowResult(){
    rbgProgressWrap.style.display = 'none';
    rbgResultWrap.style.display = 'block';
    rbgMeta.textContent = RBG.origW+'×'+RBG.origH+'px · '+RBG.file.name+' · AI time: '+RBG.procT+'s';
    rbgRenderPreview();
  }

  var _rbgRenderGen = 0;

  function rbgRenderPreview(){
    var mc = RBG.maskCanvas;
    if(!mc){ console.warn('rbgRenderPreview called before the cut-out was ready — ignoring.'); return; }
    var myGen = ++_rbgRenderGen;
    var maxW = Math.min(800, (window.innerWidth || 800) - 80);
    var scale = Math.min(1, maxW / mc.width);
    var dW = Math.round(mc.width * scale), dH = Math.round(mc.height * scale);
    rbgResultCanvas.width = dW; rbgResultCanvas.height = dH;
    var ctx = rbgResultCanvas.getContext('2d');
    ctx.clearRect(0,0,dW,dH);

    if(_rbgPreviewTab === 'original'){
      var oimg = new Image(); oimg.src = RBG.origURL;
      oimg.onload = function(){ if(myGen !== _rbgRenderGen) return; ctx.drawImage(oimg, 0, 0, dW, dH); };
    } else {
      // Draw background
      var bg = RBG.bg;
      if(bg !== 'transparent'){
        if(bg === 'gradient-warm'){
          var grd = ctx.createLinearGradient(0,0,dW,dH);
          grd.addColorStop(0,'#ff4d2e'); grd.addColorStop(1,'#e0a435');
          ctx.fillStyle = grd;
        } else {
          ctx.fillStyle = bg;
        }
        ctx.fillRect(0,0,dW,dH);
      }
      ctx.drawImage(mc, 0, 0, dW, dH);
    }
  }

  // Tab switching
  window.rbgSetTab = function(tab, btn){
    _rbgPreviewTab = tab;
    $all('.rbg-ptab', rbgView).forEach(function(b){ b.classList.remove('active'); });
    if(btn) btn.classList.add('active');
    rbgRenderPreview();
  };

  // Background switcher
  window.rbgSetBg = function(bg, el){
    RBG.bg = bg;
    $all('.rbg-swatch', rbgView).forEach(function(s){ s.classList.remove('on'); });
    if(el){
      el.classList.add('on');
    } else {
      // Triggered from the custom colour <input type="color"> (no swatch element passed).
      // Visually mark the colour-input wrapper as the active "swatch" so there's always feedback.
      var customWrap = $('.rbg-color-input-wrap', rbgView);
      if(customWrap) customWrap.classList.add('on');
    }
    _rbgPreviewTab = 'result';
    $all('.rbg-ptab', rbgView).forEach(function(b,i){ b.classList.toggle('active',i===0); });
    rbgRenderPreview();
  };

  // Format switcher
  window.rbgSetFmt = function(fmt, btn){
    RBG.fmt = fmt;
    $all('.rbg-fmtbtn', rbgView).forEach(function(b){ b.classList.remove('active'); });
    if(btn) btn.classList.add('active');
  };

  // Download
  window.rbgDownload = function(){
    if(!RBG.maskCanvas) return;
    var mc = RBG.maskCanvas;
    var out = document.createElement('canvas'); out.width = mc.width; out.height = mc.height;
    var ctx = out.getContext('2d');
    var bg = RBG.bg;
    if(bg !== 'transparent'){
      if(bg === 'gradient-warm'){
        var grd = ctx.createLinearGradient(0,0,out.width,out.height);
        grd.addColorStop(0,'#ff4d2e'); grd.addColorStop(1,'#e0a435');
        ctx.fillStyle = grd;
      } else { ctx.fillStyle = bg; }
      ctx.fillRect(0,0,out.width,out.height);
    }
    ctx.drawImage(mc, 0, 0);
    var mime = RBG.fmt==='png' ? 'image/png' : RBG.fmt==='webp' ? 'image/webp' : 'image/jpeg';
    var ext = RBG.fmt==='jpg' ? 'jpg' : RBG.fmt;
    out.toBlob(function(blob){
      if(!blob){ toast('Could not export image.'); return; }
      var baseName = RBG.file.name.replace(/\.[^.]+$/,'');
      triggerDownload(blob, baseName+'-no-bg.'+ext);
      toast('Downloaded ✓');
    }, mime, RBG.fmt==='jpg' ? 0.95 : undefined);
  };

  // Reset
  window.rbgReset = function(){
    RBG.file=null; RBG.origURL=null; RBG.maskCanvas=null; RBG.maskData=null;
    rbgInput.value='';
    rbgErrorBox.style.display='none';
    rbgResultWrap.style.display='none';
    rbgProgressWrap.style.display='none';
    rbgUploadCard.style.display='block';
    rbgSetStage(0);
    // reset tab & bg
    _rbgPreviewTab='result';
    RBG.bg='transparent'; RBG.fmt='png';
    $all('.rbg-swatch', rbgView).forEach(function(s){ s.classList.remove('on'); });
    var customWrapReset = $('.rbg-color-input-wrap', rbgView);
    if(customWrapReset) customWrapReset.classList.remove('on');
    $('#rbg-sw-transparent').classList.add('on');
    $all('.rbg-fmtbtn', rbgView).forEach(function(b,i){ b.classList.toggle('active',i===0); });
    $all('.rbg-ptab', rbgView).forEach(function(b,i){ b.classList.toggle('active',i===0); });
  };

  /* =====================================================================
     BULK MODE — queue many images, remove each background, zip the lot
     ===================================================================== */
  var BULK = { items:[], bg:'transparent', fmt:'png', running:false, gen:0, uid:0, busyDl:false, tf:null };
  var bWrap = $('#rbg-bulk-wrap'), bList = $('#rbg-bulk-list'), bBar = $('#rbg-bulk-bar'), bPct = $('#rbg-bulk-pct');
  var bTitle = $('#rbg-bulk-title'), bSub = $('#rbg-bulk-sub'), bCount = $('#rbg-bulk-count');
  var bDl = $('#rbg-bulk-dl'), bDlLabel = $('#rbg-bulk-dl-label'), bRetry = $('#rbg-bulk-retry'), bAddInput = $('#rbg-bulk-add');
  var BULK_PROC_CFG = {
    do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
    image_mean: [0.5, 0.5, 0.5], feature_extractor_type: 'ImageFeatureExtractor',
    image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098,
    size: { width: 1024, height: 1024 }
  };

  function bulkTimeout(promise, ms, label){
    var t;
    var timeout = new Promise(function(_,rej){ t=setTimeout(function(){ rej(new Error(label+' timed out — check your connection and try again.')); }, ms); });
    return Promise.race([promise, timeout]).finally(function(){ clearTimeout(t); });
  }
  function bulkRow(it){
    var row = document.createElement('div');
    row.className = 'bulk-item queued'; row.setAttribute('data-id', it.id);
    row.innerHTML =
      '<div class="bulk-thumb"><img alt="" src="'+it.url+'"></div>'+
      '<div class="bulk-info"><div class="bulk-name">'+esc(it.file.name)+'</div>'+
      '<div class="cute-bar"><div class="cute-fill"></div></div>'+
      '<div class="bulk-status">Waiting in line…</div></div>'+
      '<div class="bulk-actions">'+
        '<button class="save-btn" data-act="dl" disabled title="Download this image"><svg width="13" height="13"><use href="#ic-download"></use></svg></button>'+
        '<button class="remove-btn" data-act="rm" title="Remove">&times;</button>'+
      '</div>';
    return row;
  }
  function bulkEl(it){ return bList.querySelector('[data-id="'+it.id+'"]'); }

  function bulkSetItem(it, status, pct, msg){
    it.status = status; it.pct = pct; it.msg = msg;
    var row = bulkEl(it); if(!row) return;
    row.className = 'bulk-item ' + status;
    row.querySelector('.cute-fill').style.width = pct + '%';
    row.querySelector('.bulk-status').textContent = msg;
    row.querySelector('[data-act="dl"]').disabled = (status !== 'done');
    if(status === 'done' && it.resultUrl) row.querySelector('.bulk-thumb img').src = it.resultUrl;
    bulkUpdateSummary();
  }

  function bulkUpdateSummary(){
    var total = BULK.items.length, done = 0, err = 0, queued = 0, cur = null, partial = 0;
    BULK.items.forEach(function(i){
      if(i.status==='done') done++;
      else if(i.status==='error') err++;
      else if(i.status==='processing'){ cur = i; partial = i.pct/100; }
      else queued++;
    });
    var pct = total ? Math.round(((done + err + partial) / total) * 100) : 0;
    bBar.style.width = pct + '%'; bPct.textContent = pct + '%';
    bCount.textContent = done + ' / ' + total;
    if(cur || queued){
      bTitle.textContent = 'Removing backgrounds…';
      bSub.textContent = cur ? 'Working on ' + cur.file.name + (queued ? ' · ' + queued + ' waiting' : '') : queued + ' waiting';
    } else if(!total){
      bTitle.textContent = 'No images yet'; bSub.textContent = '';
    } else if(err){
      bTitle.textContent = done + ' done · ' + err + ' failed'; bSub.textContent = 'Use “Retry failed” to try the failed ones again.';
    } else {
      bTitle.textContent = 'All ' + done + ' backgrounds removed ✨'; bSub.textContent = 'Pick a background and format, then download everything as a zip.';
    }
    bDl.disabled = !done || BULK.busyDl;
    if(!BULK.busyDl) bDlLabel.textContent = done > 1 ? 'Download all (' + done + ') as .zip' : 'Download image';
    bRetry.style.display = (err && !BULK.running) ? '' : 'none';
  }

  function bulkAddFiles(files){
    var imgs = Array.prototype.filter.call(files, function(f){ return f.type.indexOf('image/') === 0; });
    if(!imgs.length){ toast('Please choose image files.'); return false; }
    var room = 100 - BULK.items.length;
    if(room <= 0){ toast('Bulk limit is 100 images per batch.'); return false; }
    if(imgs.length > room){ imgs = imgs.slice(0, room); toast('Only the first 100 images are used per batch.'); }
    imgs.forEach(function(f, n){
      var it = { id: ++BULK.uid, file: f, url: URL.createObjectURL(f), status:'queued', pct:0, blob:null, resultUrl:null, msg:'' };
      BULK.items.push(it);
      var row = bulkRow(it); row.style.animationDelay = Math.min(n, 12) * 45 + 'ms';
      bList.appendChild(row);
    });
    bulkUpdateSummary();
    return true;
  }

  function bulkStart(files){
    rbgUploadCard.style.display = 'none';
    rbgErrorBox.style.display = 'none';
    rbgResultWrap.style.display = 'none';
    rbgProgressWrap.style.display = 'none';
    bWrap.style.display = 'block';
    if(bulkAddFiles(files)) bulkRun(); else if(!BULK.items.length) window.rbgReset();
  }

  async function bulkEnsureEngine(){
    var tf;
    try {
      tf = await bulkTimeout(import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js'), 20000, 'Loading the AI module');
    } catch(e){
      throw new Error('Could not load the AI engine from the CDN. Check your internet connection (or any blocker for jsdelivr.net) and try again.');
    }
    tf.env.allowLocalModels = false; BULK.tf = tf;
    if(RBG.model && RBG.processor) return;
    bTitle.textContent = 'Downloading the AI model…';
    bSub.textContent = 'RMBG-1.4 (~45 MB, cached after the first run)';
    var loaded;
    try {
      loaded = await bulkTimeout(Promise.all([
        tf.AutoModel.from_pretrained('briaai/RMBG-1.4', { config:{ model_type:'custom' }, dtype:'q8' }),
        tf.AutoProcessor.from_pretrained('briaai/RMBG-1.4', { config: BULK_PROC_CFG })
      ]), 60000, 'Downloading the RMBG-1.4 model');
    } catch(e1){
      try {
        loaded = await bulkTimeout(Promise.all([
          tf.AutoModel.from_pretrained('briaai/RMBG-1.4', { config:{ model_type:'custom' } }),
          tf.AutoProcessor.from_pretrained('briaai/RMBG-1.4', { config: BULK_PROC_CFG })
        ]), 60000, 'Downloading the RMBG-1.4 model');
      } catch(e2){
        throw new Error('Could not download the background-removal model from Hugging Face. Check your connection (or any blocker on huggingface.co) and try again.');
      }
    }
    RBG.model = loaded[0]; RBG.processor = loaded[1];
  }

  async function bulkRun(){
    if(BULK.running) return;
    if(!BULK.items.some(function(i){ return i.status === 'queued'; })) return;
    BULK.running = true; var gen = BULK.gen;
    bRetry.style.display = 'none';
    bTitle.textContent = 'Waking up the AI…'; bSub.textContent = 'Loading the engine';
    try {
      await bulkEnsureEngine();
    } catch(e){
      if(gen !== BULK.gen) return;
      BULK.running = false;
      var m = friendlyError(e, 'Could not load the AI engine. Please try again.');
      BULK.items.forEach(function(it){ if(it.status === 'queued') bulkSetItem(it, 'error', 0, m); });
      bulkUpdateSummary(); toast(m); return;
    }
    while(gen === BULK.gen){
      var it = BULK.items.find(function(i){ return i.status === 'queued'; });
      if(!it) break;
      bulkSetItem(it, 'processing', 12, 'Looking at the pixels…');
      try { await bulkProcessOne(it, gen); }
      catch(e){
        if(gen !== BULK.gen) return;
        console.error(e);
        bulkSetItem(it, 'error', 0, friendlyError(e, 'Could not process this image.'));
      }
      await new Promise(function(r){ setTimeout(r, 25); });
    }
    if(gen === BULK.gen){ BULK.running = false; bulkUpdateSummary(); }
  }

  function bulkTensor(result){
    if(result && typeof result.data !== 'undefined' && typeof result.dims !== 'undefined') return result;
    if(result && result.output && typeof result.output.data !== 'undefined') return result.output;
    if(result && result[0] && typeof result[0].data !== 'undefined') return result[0];
    var vals = Object.values(result||{}).filter(function(v){ return v && typeof v.data !== 'undefined' && typeof v.dims !== 'undefined'; });
    if(vals.length) return vals[0];
    throw new Error('Could not read the model output.');
  }

  async function bulkProcessOne(it, gen){
    var img = await BULK.tf.RawImage.fromURL(it.url);
    if(gen !== BULK.gen) return;
    bulkSetItem(it, 'processing', 30, 'Finding the subject…');
    await new Promise(function(r){ setTimeout(r, 0); });
    var proc = await RBG.processor(img);
    var result = await RBG.model({ input: proc.pixel_values });
    if(gen !== BULK.gen) return;
    bulkSetItem(it, 'processing', 65, 'Smoothing the edges…');
    var t = bulkTensor(result);
    var mW = t.dims[t.dims.length-1], mH = t.dims[t.dims.length-2];
    var mc = await bulkBuildMask(t.data, mW, mH, it.url, img.width, img.height);
    if(gen !== BULK.gen) return;
    bulkSetItem(it, 'processing', 90, 'Packing it up…');
    var blob = await canvasToBlob(mc, 'image/png');
    mc.width = 1; mc.height = 1;
    if(!blob) throw new Error('Could not encode the result.');
    it.blob = blob; it.resultUrl = URL.createObjectURL(blob);
    bulkSetItem(it, 'done', 100, 'Done · ' + img.width + '×' + img.height + ' · ' + fmtKB(blob.size));
  }

  async function bulkBuildMask(raw, mW, mH, url, iW, iH){
    var N = mW * mH;
    var alpha = new Float32Array(N);
    for(var i=0;i<N;i++) alpha[i] = Math.max(0, Math.min(1, raw[i]));
    var rawAlpha = alpha.slice();
    alpha = rbgMedianFilter3(alpha, mW, mH);
    alpha = rbgFillInteriorHoles(alpha, mW, mH);
    alpha = rbgBoxBlur(alpha, mW, mH, 1);
    for(var j=0;j<N;j++){ if(rawAlpha[j] < 0.06 && alpha[j] < 0.3) alpha[j] *= 0.4; }
    var c = document.createElement('canvas'); c.width = iW; c.height = iH;
    var ctx = c.getContext('2d');
    var im = await bulkLoadImg(url);
    ctx.drawImage(im, 0, 0);
    var imgD = ctx.getImageData(0, 0, iW, iH), px = imgD.data;
    for(var y=0;y<iH;y++){
      for(var x=0;x<iW;x++){
        var a = rbgBilerp(alpha, mW, mH, (x/iW)*(mW-1), (y/iH)*(mH-1));
        px[(y*iW+x)*4+3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
      }
    }
    ctx.putImageData(imgD, 0, 0);
    return c;
  }

  function bulkLoadImg(url){
    return new Promise(function(res, rej){
      var im = new Image();
      im.onload = function(){ res(im); };
      im.onerror = function(){ rej(new Error('Could not read the image.')); };
      im.src = url;
    });
  }

  async function bulkExport(it){
    if(BULK.bg === 'transparent' && BULK.fmt === 'png') return it.blob;
    var im = await bulkLoadImg(it.resultUrl);
    var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    var ctx = c.getContext('2d'), bg = BULK.bg;
    if(bg === 'transparent'){
      if(BULK.fmt === 'jpg'){ ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
    } else if(bg === 'gradient-warm'){
      var g = ctx.createLinearGradient(0, 0, c.width, c.height);
      g.addColorStop(0, '#ff4d2e'); g.addColorStop(1, '#e0a435');
      ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    } else { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(im, 0, 0);
    var mime = BULK.fmt === 'png' ? 'image/png' : BULK.fmt === 'webp' ? 'image/webp' : 'image/jpeg';
    var blob = await canvasToBlob(c, mime, BULK.fmt === 'jpg' ? 0.95 : undefined);
    c.width = 1; c.height = 1;
    return blob;
  }

  function bulkFileName(it, used){
    var base = it.file.name.replace(/\.[^.]+$/, '');
    var ext = BULK.fmt === 'jpg' ? 'jpg' : BULK.fmt;
    var name = base + '-no-bg.' + ext;
    if(used){
      if(used[name]){ used[name]++; name = base + '-no-bg-' + used[name] + '.' + ext; } else used[name] = 1;
    }
    return name;
  }

  function bulkApplyBg(bg){
    BULK.bg = bg;
    var bgc = '#fff', bgi = 'var(--checker)';
    if(bg === 'gradient-warm'){ bgc = 'transparent'; bgi = 'linear-gradient(135deg,#ff4d2e,#e0a435)'; }
    else if(bg !== 'transparent'){ bgc = bg; bgi = 'none'; }
    bList.style.setProperty('--bgc', bgc); bList.style.setProperty('--bgi', bgi);
  }

  // Background swatches
  $all('.bulk-sw[data-bg]', bWrap).forEach(function(sw){
    sw.addEventListener('click', function(){
      $all('.bulk-sw', bWrap).forEach(function(s){ s.classList.remove('on'); });
      sw.classList.add('on'); bulkApplyBg(sw.getAttribute('data-bg'));
    });
  });
  $('#rbg-bulk-color').addEventListener('input', function(){
    $all('.bulk-sw', bWrap).forEach(function(s){ s.classList.remove('on'); });
    this.parentNode.classList.add('on'); bulkApplyBg(this.value);
  });
  // Format buttons
  $all('.bulk-fmt', bWrap).forEach(function(b){
    b.addEventListener('click', function(){
      $all('.bulk-fmt', bWrap).forEach(function(x){ x.classList.remove('active'); });
      b.classList.add('active'); BULK.fmt = b.getAttribute('data-fmt');
    });
  });

  // Per-row actions (download / remove)
  bList.addEventListener('click', async function(e){
    var btn = e.target.closest('button[data-act]'); if(!btn) return;
    var row = btn.closest('.bulk-item'); if(!row) return;
    var it = BULK.items.find(function(i){ return String(i.id) === row.getAttribute('data-id'); }); if(!it) return;
    if(btn.getAttribute('data-act') === 'dl'){
      if(it.status !== 'done') return;
      try { var blob = await bulkExport(it); triggerDownload(blob, bulkFileName(it)); toast('Downloaded ✓'); }
      catch(err){ toast(friendlyError(err, 'Could not export this image.')); }
    } else {
      if(it.status === 'processing'){ toast('This one is being processed right now — try again in a moment.'); return; }
      URL.revokeObjectURL(it.url); if(it.resultUrl) URL.revokeObjectURL(it.resultUrl);
      BULK.items = BULK.items.filter(function(i){ return i !== it; });
      row.remove();
      if(!BULK.items.length) window.rbgReset(); else bulkUpdateSummary();
    }
  });

  // Download everything
  bDl.addEventListener('click', async function(){
    var done = BULK.items.filter(function(i){ return i.status === 'done'; });
    if(!done.length || BULK.busyDl) return;
    BULK.busyDl = true; bDl.disabled = true; bDlLabel.textContent = 'Packing your zip…';
    try {
      var out = [], used = {};
      for(var k=0;k<done.length;k++){
        bDlLabel.textContent = 'Packing ' + (k+1) + ' / ' + done.length + '…';
        out.push({ blob: await bulkExport(done[k]), name: bulkFileName(done[k], used) });
      }
      if(out.length === 1) triggerDownload(out[0].blob, out[0].name);
      else await downloadAllZip(out, 'proofsheet-no-bg.zip');
      toast('Downloaded ' + out.length + ' image' + (out.length>1?'s':'') + ' ✓');
    } catch(err){ toast(friendlyError(err, 'Could not build the download.')); }
    BULK.busyDl = false; bulkUpdateSummary();
  });

  $('#rbg-bulk-add-btn').addEventListener('click', function(){ bAddInput.click(); });
  bAddInput.addEventListener('change', function(){
    var fs = Array.prototype.slice.call(bAddInput.files); bAddInput.value = '';
    if(fs.length && bulkAddFiles(fs)) bulkRun();
  });
  bWrap.addEventListener('dragover', function(e){ e.preventDefault(); });
  bWrap.addEventListener('drop', function(e){
    e.preventDefault();
    if(bulkAddFiles(e.dataTransfer.files)) bulkRun();
  });
  bRetry.addEventListener('click', function(){
    BULK.items.forEach(function(it){ if(it.status === 'error') bulkSetItem(it, 'queued', 0, 'Waiting in line…'); });
    bulkRun();
  });
  $('#rbg-bulk-reset').addEventListener('click', function(){ window.rbgReset(); });

  function bulkReset(){
    BULK.gen++; BULK.running = false; BULK.busyDl = false;
    BULK.items.forEach(function(it){ URL.revokeObjectURL(it.url); if(it.resultUrl) URL.revokeObjectURL(it.resultUrl); });
    BULK.items = []; bList.innerHTML = '';
    bWrap.style.display = 'none';
    bBar.style.width = '0%'; bPct.textContent = '0%';
    $all('.bulk-sw', bWrap).forEach(function(s, i){ s.classList.toggle('on', i === 0); });
    $all('.bulk-fmt', bWrap).forEach(function(b, i){ b.classList.toggle('active', i === 0); });
    BULK.fmt = 'png'; bulkApplyBg('transparent');
  }

  /* =====================================================================
     ERASER — paint away leftover spots / restore removed parts
     ===================================================================== */
  var ER = { on:false, mode:'erase', size:30, undo:[], base:null, drawing:false, last:null, orig:null, raf:0 };
  var erToggle = $('#rbg-er-toggle'), erTools = $('#rbg-er-tools'), erSize = $('#rbg-er-size');
  var erUndo = $('#rbg-er-undo'), erResetBtn = $('#rbg-er-reset');
  var erBrush = document.createElement('div'); erBrush.className = 'rbg-brush';
  $('#rbg-preview-wrap').appendChild(erBrush);

  function erCloneMask(){
    var mc = RBG.maskCanvas, c = document.createElement('canvas');
    c.width = mc.width; c.height = mc.height; c.getContext('2d').drawImage(mc, 0, 0); return c;
  }
  function erSync(){ erUndo.disabled = !ER.undo.length; }
  function erSetOn(on){
    if(on && !RBG.maskCanvas){ toast('Remove a background first.'); return; }
    ER.on = on;
    erToggle.textContent = on ? 'Eraser: on' : 'Eraser: off';
    erToggle.classList.toggle('active', on);
    erTools.classList.toggle('on', on);
    rbgResultCanvas.classList.toggle('erasing', on);
    if(!on) erBrush.style.display = 'none';
    if(on){
      if(_rbgPreviewTab !== 'result'){
        _rbgPreviewTab = 'result';
        $all('.rbg-ptab', rbgView).forEach(function(b,i){ b.classList.toggle('active', i===0); });
        rbgRenderPreview();
      }
      if(!ER.base) ER.base = erCloneMask();
      if(!ER.orig){ ER.orig = new Image(); ER.orig.src = RBG.origURL; }
    }
  }
  erToggle.addEventListener('click', function(){ erSetOn(!ER.on); });
  $all('[data-ermode]', erTools).forEach(function(b){
    b.addEventListener('click', function(){
      ER.mode = b.getAttribute('data-ermode');
      $all('[data-ermode]', erTools).forEach(function(x){ x.classList.toggle('active', x === b); });
      erBrush.classList.toggle('restore', ER.mode === 'restore');
    });
  });
  erSize.addEventListener('input', function(){ ER.size = +erSize.value; erBrush.style.width = erBrush.style.height = ER.size + 'px'; });

  // The preview canvas is styled width:100% + max-height + object-fit:contain, so on tall images the
  // picture is letterboxed inside the element box. Work out where the picture is *actually* drawn so
  // the brush ring and the erased spot always land on the same pixel.
  function erGeo(){
    var c = rbgResultCanvas, r = c.getBoundingClientRect();
    var k = Math.min(r.width / c.width, r.height / c.height) || 1;
    var dw = c.width * k, dh = c.height * k;
    return { left:r.left + (r.width - dw) / 2, top:r.top + (r.height - dh) / 2, w:dw, h:dh };
  }
  function erPt(e){
    var g = erGeo(), mc = RBG.maskCanvas, sx = mc.width / g.w, sy = mc.height / g.h;
    return { x:(e.clientX - g.left) * sx, y:(e.clientY - g.top) * sy, s:sx };
  }
  function erStroke(a, b){
    var mc = RBG.maskCanvas, ctx = mc.getContext('2d');
    var rad = ER.size / 2 * a.s, dist = Math.hypot(b.x - a.x, b.y - a.y);
    var n = Math.max(1, Math.ceil(dist / Math.max(1, rad / 4)));
    for(var i=0;i<=n;i++){
      var x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI*2);
      if(ER.mode === 'erase'){ ctx.globalCompositeOperation = 'destination-out'; ctx.fill(); }
      else { ctx.clip(); ctx.drawImage(ER.orig, 0, 0, mc.width, mc.height); }
      ctx.restore();
    }
    if(!ER.raf) ER.raf = requestAnimationFrame(function(){ ER.raf = 0; rbgRenderPreview(); });
  }
  function erMoveBrush(e){
    var wrap = $('#rbg-preview-wrap'), r = rbgResultCanvas.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    erBrush.style.width = erBrush.style.height = ER.size + 'px';
    // position is relative to the wrap's padding box (inside its 1px border)
    erBrush.style.left = (e.clientX - w.left - wrap.clientLeft) + 'px';
    erBrush.style.top = (e.clientY - w.top - wrap.clientTop) + 'px';
    erBrush.style.display = (_rbgPreviewTab === 'result' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) ? 'block' : 'none';
  }
  rbgResultCanvas.addEventListener('pointerdown', function(e){
    if(!ER.on || _rbgPreviewTab !== 'result' || !RBG.maskCanvas || !ER.orig) return;
    e.preventDefault();
    try { rbgResultCanvas.setPointerCapture(e.pointerId); } catch(_){}
    var c = erCloneMask(); ER.undo.push(c); if(ER.undo.length > 8) ER.undo.shift(); erSync();
    ER.drawing = true; ER.last = erPt(e); erStroke(ER.last, ER.last); erMoveBrush(e);
  });
  rbgResultCanvas.addEventListener('pointermove', function(e){
    if(!ER.on) return;
    erMoveBrush(e);
    if(ER.drawing){ var p = erPt(e); erStroke(ER.last, p); ER.last = p; }
  });
  function erEnd(){ ER.drawing = false; ER.last = null; }
  rbgResultCanvas.addEventListener('pointerup', erEnd);
  rbgResultCanvas.addEventListener('pointercancel', erEnd);
  rbgResultCanvas.addEventListener('pointerleave', function(){ erBrush.style.display = 'none'; });

  erUndo.addEventListener('click', function(){
    var c = ER.undo.pop(); if(!c || !RBG.maskCanvas) return;
    var ctx = RBG.maskCanvas.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(c, 0, 0);
    erSync(); rbgRenderPreview();
  });
  erResetBtn.addEventListener('click', function(){
    if(!ER.base || !RBG.maskCanvas) return;
    var ctx = RBG.maskCanvas.getContext('2d'); ctx.clearRect(0, 0, ER.base.width, ER.base.height); ctx.drawImage(ER.base, 0, 0);
    ER.undo = []; erSync(); rbgRenderPreview(); toast('Edits reset');
  });
  function erFullReset(){
    ER.undo = []; ER.base = null; ER.orig = null; ER.drawing = false; ER.mode = 'erase';
    $all('[data-ermode]', erTools).forEach(function(x, i){ x.classList.toggle('active', i === 0); });
    erBrush.classList.remove('restore'); erSetOn(false); erSync();
  }

  var _singleReset = window.rbgReset;
  window.rbgReset = function(){ erFullReset(); bulkReset(); _singleReset(); };
})();

/* ===== UPSCALE IMAGE TOOL (Proofsheet-integrated) ===== */
(function(){
  // Swin2SR is trained per fixed scale factor, so there's no single model that takes an
  // arbitrary scale at runtime. To still offer a smooth 1.5x-4x slider, we pick whichever
  // fixed-scale model overshoots the requested value the least, run that model once, then
  // do one canvas downscale pass to land exactly on the slider's value. Downscaling a
  // higher-res AI output preserves far more detail than upscaling a lower-res one further
  // with plain canvas interpolation.
  var SCALE_TIERS = [
    { factor: 2, model: 'Xenova/swin2SR-classical-sr-x2-64', label: '~20 MB' },
    { factor: 4, model: 'Xenova/swin2SR-classical-sr-x4-64', label: '~55 MB' }
  ];
  function pickTier(targetScale){
    for(var i=0;i<SCALE_TIERS.length;i++){ if(SCALE_TIERS[i].factor >= targetScale) return SCALE_TIERS[i]; }
    return SCALE_TIERS[SCALE_TIERS.length-1];
  }

  var UPS = {
    file: null, origURL: null, origW: 0, origH: 0,
    resultCanvas: null, scale: 2, fmt: 'png',
    pipelines: {}, // cached per model id
    procT: 0
  };

  var upsView = $('#view-upscale');
  var upsDrop = $('#ups-drop'), upsInput = $('#ups-input');
  var upsUploadCard = $('#ups-upload-card');
  var upsSlider = $('#ups-scale-slider'), upsScaleReadout = $('#ups-scale-readout');
  var upsProgressWrap = $('#ups-progress-wrap');
  var upsErrorBox = $('#ups-error-box'), upsErrorMsg = $('#ups-error-msg');
  var upsResultWrap = $('#ups-result-wrap');
  var upsBar = $('#ups-bar'), upsPct = $('#ups-pct');
  var upsPtitle = $('#ups-ptitle'), upsPsub = $('#ups-psub');
  var upsResultCanvas = $('#ups-result-canvas');
  var upsMeta = $('#ups-meta');
  var _upsPreviewTab = 'result';
  var _upsRenderGen = 0;

  // Slider readout wiring
  upsSlider.addEventListener('input', function(){
    UPS.scale = parseFloat(upsSlider.value);
    upsScaleReadout.textContent = UPS.scale.toFixed(1)+'×';
  });

  // Dropzone wiring
  upsDrop.addEventListener('click', function(){ upsInput.click(); });
  upsDrop.addEventListener('dragover', function(e){ e.preventDefault(); upsDrop.classList.add('drag-over'); });
  upsDrop.addEventListener('dragleave', function(){ upsDrop.classList.remove('drag-over'); });
  upsDrop.addEventListener('drop', function(e){ e.preventDefault(); upsDrop.classList.remove('drag-over'); var f = Array.prototype.find.call(e.dataTransfer.files, function(f){ return f.type.indexOf('image/')===0; }); if(f) upsStartProcess(f); else toast('Please drop an image file.'); });
  upsInput.addEventListener('change', function(){ if(upsInput.files[0]) upsStartProcess(upsInput.files[0]); upsInput.value=''; });

  function upsSetStage(n){
    for(var i=1;i<=5;i++){
      var el=$('#ups-s'+i);
      if(!el) continue;
      el.className='rbg-stage'+(i<n?' done':i===n?' active':'');
    }
  }

  function upsSetP(pct, title, sub){
    upsBar.style.width = pct+'%';
    upsPct.textContent = pct+'%';
    if(title) upsPtitle.textContent = title;
    if(sub !== undefined) upsPsub.textContent = sub;
  }

  function upsShowErr(msg){
    upsProgressWrap.style.display = 'none';
    upsErrorMsg.textContent = msg;
    upsErrorBox.style.display = 'block';
  }

  function withTimeout(promise, ms, label){
    var t;
    var timeout = new Promise(function(_,rej){ t=setTimeout(function(){ rej(new Error(label+' timed out — check your connection and try again.')); }, ms); });
    return Promise.race([promise, timeout]).finally(function(){ clearTimeout(t); });
  }

  async function upsStartProcess(file){
    UPS.file = file;
    UPS.origURL = URL.createObjectURL(file);
    UPS.scale = parseFloat(upsSlider.value) || 2;
    upsUploadCard.style.display = 'none';
    upsErrorBox.style.display = 'none';
    upsResultWrap.style.display = 'none';
    upsProgressWrap.style.display = 'block';
    upsSetP(0, 'Loading AI module…', 'Importing Transformers.js');
    upsSetStage(1);

    try {
      var tfModule;
      try {
        tfModule = await withTimeout(
          import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js'),
          20000, 'Loading the AI module'
        );
      } catch(impErr){
        throw new Error('Could not load the AI engine from the CDN. Check your internet connection (or any ad-blocker/firewall blocking jsdelivr.net) and try again.');
      }
      var pipelineFn = tfModule.pipeline, RawImage = tfModule.RawImage, env = tfModule.env;
      env.allowLocalModels = false;

      var tier = pickTier(UPS.scale);
      upsSetStage(2);

      var upscaler = UPS.pipelines[tier.model];
      if(!upscaler){
        upsSetP(10, 'Loading Swin2SR ('+tier.factor+'x) model…', 'Downloading from HuggingFace ('+tier.label+', quantized, cached after first run)');
        try {
          upscaler = await withTimeout(
            pipelineFn('image-to-image', tier.model, { dtype: 'q8' }),
            60000, 'Downloading the Swin2SR model'
          );
        } catch(modelErr){
          console.warn('q8 Swin2SR load failed, retrying with default dtype:', modelErr);
          try {
            upscaler = await withTimeout(
              pipelineFn('image-to-image', tier.model),
              60000, 'Downloading the Swin2SR model'
            );
          } catch(retryErr){
            console.error('Swin2SR load failed on retry:', retryErr);
            throw new Error('Could not download the upscaling model from Hugging Face. Check your connection (or any blocker on huggingface.co) and try again.');
          }
        }
        UPS.pipelines[tier.model] = upscaler;
      } else {
        upsSetP(40, 'Model ready (cached)', '');
      }

      upsSetP(50, 'Running AI upscale…', 'Upscaling '+tier.factor+'x with Swin2SR');
      upsSetStage(3);
      var img = await RawImage.fromURL(UPS.origURL);
      UPS.origW = img.width; UPS.origH = img.height;
      var t0 = performance.now();
      var aiResult = await upscaler(UPS.origURL);
      UPS.procT = ((performance.now()-t0)/1000).toFixed(2);

      upsSetP(85, 'Resizing to target scale…', '');
      upsSetStage(4);

      // aiResult is a RawImage at tier.factor x the original; resize (usually downscale)
      // to hit the exact slider value the user asked for.
      var targetW = Math.round(UPS.origW * UPS.scale);
      var targetH = Math.round(UPS.origH * UPS.scale);
      var aiCanvas = await rawImageToCanvas(aiResult);
      var finalCanvas = document.createElement('canvas');
      finalCanvas.width = targetW; finalCanvas.height = targetH;
      var fctx = finalCanvas.getContext('2d');
      fctx.imageSmoothingEnabled = true;
      fctx.imageSmoothingQuality = 'high';
      fctx.drawImage(aiCanvas, 0, 0, aiCanvas.width, aiCanvas.height, 0, 0, targetW, targetH);
      UPS.resultCanvas = finalCanvas;

      upsSetP(100, 'Done!', '');
      upsSetStage(5);
      UPS.fallback = false;

      setTimeout(function(){ upsShowResult(); }, 280);
    } catch(e) {
      console.error('AI upscale failed, falling back to local resize:', e);
      try {
        await upsFallbackResize();
      } catch(fallbackErr) {
        console.error(fallbackErr);
        upsShowErr(friendlyError(e, 'Could not upscale the image. Please try again, or try a different image.'));
      }
    }
  }

  // If the AI model can't load (CDN/model host blocked, offline, unsupported
  // browser, etc.) we still give the user a result instead of a dead end —
  // a high-quality canvas resize using the browser's own interpolation. It
  // won't add the AI-invented detail Swin2SR would, but it reliably
  // upscales the image at the chosen ratio.
  async function upsFallbackResize(){
    upsSetP(60, 'AI model unavailable — using high-quality resize…', 'Falling back to local upscaling');
    upsSetStage(3);
    var bitmap = await createImageBitmap(UPS.file);
    UPS.origW = bitmap.width; UPS.origH = bitmap.height;
    var targetW = Math.round(UPS.origW * UPS.scale);
    var targetH = Math.round(UPS.origH * UPS.scale);

    upsSetP(85, 'Resizing…', '');
    upsSetStage(4);
    var finalCanvas = document.createElement('canvas');
    finalCanvas.width = targetW; finalCanvas.height = targetH;
    var fctx = finalCanvas.getContext('2d');
    fctx.imageSmoothingEnabled = true;
    fctx.imageSmoothingQuality = 'high';
    // Step the resize up gradually for a sharper result than one huge jump.
    var srcCanvas = document.createElement('canvas');
    srcCanvas.width = bitmap.width; srcCanvas.height = bitmap.height;
    srcCanvas.getContext('2d').drawImage(bitmap, 0, 0);
    var curW = bitmap.width, curH = bitmap.height, cur = srcCanvas;
    while(curW * 2 < targetW || curH * 2 < targetH){
      var nextW = Math.min(targetW, curW * 2), nextH = Math.min(targetH, curH * 2);
      var step = document.createElement('canvas');
      step.width = nextW; step.height = nextH;
      var sctx = step.getContext('2d');
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(cur, 0, 0, curW, curH, 0, 0, nextW, nextH);
      cur = step; curW = nextW; curH = nextH;
    }
    fctx.drawImage(cur, 0, 0, curW, curH, 0, 0, targetW, targetH);
    UPS.resultCanvas = finalCanvas;
    UPS.procT = '0.00';
    UPS.fallback = true;

    upsSetP(100, 'Done!', '');
    upsSetStage(5);
    setTimeout(function(){ upsShowResult(); toast('AI model wasn\'t reachable, so we used a high-quality local resize instead.'); }, 280);
  }

  function rawImageToCanvas(rawImage){
    return new Promise(function(resolve, reject){
      try {
        // RawImage exposes a toCanvas() helper in transformers.js; fall back to manual
        // ImageData construction if a future version ever removes it.
        if(typeof rawImage.toCanvas === 'function'){
          resolve(rawImage.toCanvas());
          return;
        }
        var c = document.createElement('canvas');
        c.width = rawImage.width; c.height = rawImage.height;
        var ctx = c.getContext('2d');
        var channels = rawImage.channels || 3;
        var src = rawImage.data;
        var out = ctx.createImageData(rawImage.width, rawImage.height);
        for(var i=0, p=0; i<src.length; i+=channels, p+=4){
          out.data[p] = src[i];
          out.data[p+1] = channels>1 ? src[i+1] : src[i];
          out.data[p+2] = channels>2 ? src[i+2] : src[i];
          out.data[p+3] = 255;
        }
        ctx.putImageData(out, 0, 0);
        resolve(c);
      } catch(err){ reject(err); }
    });
  }

  function upsShowResult(){
    upsProgressWrap.style.display = 'none';
    upsResultWrap.style.display = 'block';
    upsMeta.textContent = UPS.origW+'×'+UPS.origH+'px → '+UPS.resultCanvas.width+'×'+UPS.resultCanvas.height+'px ('+UPS.scale.toFixed(1)+'×) · '+UPS.file.name+(UPS.fallback ? ' · local resize (AI model unavailable)' : ' · AI time: '+UPS.procT+'s');
    upsRenderPreview();
  }

  function upsRenderPreview(){
    var rc = UPS.resultCanvas;
    if(!rc){ console.warn('upsRenderPreview called before the upscale was ready — ignoring.'); return; }
    var myGen = ++_upsRenderGen;
    var maxW = Math.min(800, (window.innerWidth || 800) - 80);
    var scale = Math.min(1, maxW / rc.width);
    var dW = Math.round(rc.width * scale), dH = Math.round(rc.height * scale);
    upsResultCanvas.width = dW; upsResultCanvas.height = dH;
    var ctx = upsResultCanvas.getContext('2d');
    ctx.clearRect(0,0,dW,dH);

    if(_upsPreviewTab === 'original'){
      var oimg = new Image(); oimg.src = UPS.origURL;
      oimg.onload = function(){ if(myGen !== _upsRenderGen) return; ctx.drawImage(oimg, 0, 0, dW, dH); };
    } else {
      ctx.drawImage(rc, 0, 0, dW, dH);
    }
  }

  // Tab switching
  window.upsSetTab = function(tab, btn){
    _upsPreviewTab = tab;
    $all('.rbg-ptab', upsView).forEach(function(b){ b.classList.remove('active'); });
    if(btn) btn.classList.add('active');
    upsRenderPreview();
  };

  // Format switcher
  window.upsSetFmt = function(fmt, btn){
    UPS.fmt = fmt;
    $all('.rbg-fmtbtn', upsView).forEach(function(b){ b.classList.remove('active'); });
    if(btn) btn.classList.add('active');
  };

  // Download
  window.upsDownload = function(){
    if(!UPS.resultCanvas) return;
    var rc = UPS.resultCanvas;
    var mime = UPS.fmt==='png' ? 'image/png' : UPS.fmt==='webp' ? 'image/webp' : 'image/jpeg';
    var ext = UPS.fmt==='jpg' ? 'jpg' : UPS.fmt;
    rc.toBlob(function(blob){
      if(!blob){ toast('Could not export image.'); return; }
      var baseName = UPS.file.name.replace(/\.[^.]+$/,'');
      triggerDownload(blob, baseName+'-upscaled-'+UPS.scale.toFixed(1)+'x.'+ext);
      toast('Downloaded ✓');
    }, mime, UPS.fmt==='jpg' ? 0.95 : undefined);
  };

  // Reset
  window.upsReset = function(){
    UPS.file=null; UPS.origURL=null; UPS.resultCanvas=null;
    upsInput.value='';
    upsErrorBox.style.display='none';
    upsResultWrap.style.display='none';
    upsProgressWrap.style.display='none';
    upsUploadCard.style.display='block';
    upsSetStage(0);
    _upsPreviewTab='result';
    UPS.fmt='png';
    $all('.rbg-fmtbtn', upsView).forEach(function(b,i){ b.classList.toggle('active',i===0); });
    $all('.rbg-ptab', upsView).forEach(function(b,i){ b.classList.toggle('active',i===0); });
  };
})();

/* ---- IMAGES TO PDF ---- */
(function(){
  var dropzone=$('#i2p-drop'),fileInput=$('#i2p-input'),btn=$('#i2p-btn'),files=[];
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); handleFiles(e.dataTransfer.files); });
  fileInput.addEventListener('change',function(){ handleFiles(fileInput.files); });
  function handleFiles(fileList){ files=Array.from(fileList).filter(function(f){ return f.type.indexOf('image/')===0; }); if(files.length>0){ btn.disabled=false; btn.textContent='Create PDF from '+files.length+' images'; } }
  btn.addEventListener('click',async function(){
    if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    btn.disabled=true; btn.textContent='Generating PDF…';
    try{ var pdfDoc=await PDFLib.PDFDocument.create(); for(var i=0;i<files.length;i++){ var file=files[i]; var ab=await file.arrayBuffer(); var img; if(file.type==='image/jpeg') img=await pdfDoc.embedJpg(ab); else if(file.type==='image/png') img=await pdfDoc.embedPng(ab); else continue; var page=pdfDoc.addPage([img.width,img.height]); page.drawImage(img,{x:0,y:0,width:img.width,height:img.height}); } var bytes=await pdfDoc.save(); triggerDownload(new Blob([bytes],{type:'application/pdf'}),'images-converted.pdf'); toast('PDF created!'); }catch(e){ toast('Error creating PDF.'); }
    btn.textContent='Create PDF'; btn.disabled=false;
  });
})();

/* ---- MERGE PDFS ---- */
(function(){
  var dropzone=$('#merge-drop'),fileInput=$('#merge-input'),btn=$('#merge-btn'),files=[];
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); handleFiles(e.dataTransfer.files); });
  fileInput.addEventListener('change',function(){ handleFiles(fileInput.files); });
  function handleFiles(fileList){ files=Array.from(fileList).filter(function(f){ return f.type==='application/pdf'; }); if(files.length>1){ btn.disabled=false; btn.textContent='Merge '+files.length+' PDFs'; } else if(files.length===1){ toast('Please select at least 2 PDF files.'); btn.disabled=true; btn.textContent='Merge PDFs'; } }
  btn.addEventListener('click',async function(){
    if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    btn.disabled=true; btn.textContent='Merging…';
    try{ var merged=await PDFLib.PDFDocument.create(); for(var i=0;i<files.length;i++){ var ab=await files[i].arrayBuffer(); var pdf=await PDFLib.PDFDocument.load(ab); var copied=await merged.copyPages(pdf,pdf.getPageIndices()); copied.forEach(function(page){ merged.addPage(page); }); } var bytes=await merged.save(); triggerDownload(new Blob([bytes],{type:'application/pdf'}),'merged-document.pdf'); toast('PDFs merged!'); }catch(e){ toast('Error merging PDFs.'); }
    btn.textContent='Merge PDFs'; btn.disabled=false;
  });
})();

/* ---- CROP IMAGE ---- */
(function(){
  var view=$('#view-crop'),canvas=$('#crop-canvas'),ctx=canvas.getContext('2d'),dropzone=$('#crop-drop'),fileInput=$('#crop-input'),editorCard=$('#crop-editor-card'),applyBtn=$('#crop-apply-btn'),clearBtn=$('#crop-clear-btn'),aspectsEl=$('#crop-aspects'),readout=$('#crop-readout'),countEl=$('#crop-count');
  var ASPECTS=[['Free',null],['1:1',1],['4:3',4/3],['3:4',3/4],['16:9',16/9],['9:16',9/16]]; var currentAspect=null,files=[],refImg=null,dispW=0,dispH=0,scaleToNatural=1,box={x:60,y:40,w:200,h:140},drag=null;
  aspectsEl.innerHTML=ASPECTS.map(function(a,i){ return '<button class="btn-ghost'+(i===0?' active':'')+'" data-ratio="'+(a[1]||'')+'">'+a[0]+'</button>'; }).join('');
  $all('button',aspectsEl).forEach(function(btn){ btn.addEventListener('click',function(){ $all('button',aspectsEl).forEach(function(b){ b.classList.remove('active'); }); btn.classList.add('active'); currentAspect=btn.dataset.ratio?parseFloat(btn.dataset.ratio):null; if(currentAspect){ box.h=box.w/currentAspect; clampBox(); } render(); }); });
  function clampBox(){ box.w=Math.max(20,Math.min(box.w,dispW)); box.h=Math.max(20,Math.min(box.h,dispH)); box.x=Math.max(0,Math.min(box.x,dispW-box.w)); box.y=Math.max(0,Math.min(box.y,dispH-box.h)); }
  function render(){ if(!refImg) return; ctx.clearRect(0,0,dispW,dispH); ctx.drawImage(refImg,0,0,dispW,dispH); ctx.fillStyle='rgba(34,31,26,0.55)'; ctx.fillRect(0,0,dispW,box.y); ctx.fillRect(0,box.y+box.h,dispW,dispH-box.y-box.h); ctx.fillRect(0,box.y,box.x,box.h); ctx.fillRect(box.x+box.w,box.y,dispW-box.x-box.w,box.h); ctx.strokeStyle='#ff4d2e'; ctx.lineWidth=2; ctx.strokeRect(box.x,box.y,box.w,box.h); var hs=9; ctx.fillStyle='#ff4d2e'; [[box.x,box.y],[box.x+box.w,box.y],[box.x,box.y+box.h],[box.x+box.w,box.y+box.h]].forEach(function(p){ ctx.fillRect(p[0]-hs/2,p[1]-hs/2,hs,hs); }); readout.textContent=Math.round(box.w*scaleToNatural)+'×'+Math.round(box.h*scaleToNatural)+' px'; }
  function hitHandle(px,py){ var hs=14; var corners={tl:[box.x,box.y],tr:[box.x+box.w,box.y],bl:[box.x,box.y+box.h],br:[box.x+box.w,box.y+box.h]}; for(var k in corners){ if(Math.abs(px-corners[k][0])<hs&&Math.abs(py-corners[k][1])<hs) return k; } if(px>box.x&&px<box.x+box.w&&py>box.y&&py<box.y+box.h) return 'move'; return null; }
  function getPos(e){ var r=canvas.getBoundingClientRect(); return {x:(e.touches?e.touches[0].clientX:e.clientX)-r.left,y:(e.touches?e.touches[0].clientY:e.clientY)-r.top}; }
  canvas.addEventListener('pointerdown',function(e){ if(!refImg) return; var p=getPos(e); var h=hitHandle(p.x,p.y); if(!h) return; drag={mode:h,startX:p.x,startY:p.y,box:{x:box.x,y:box.y,w:box.w,h:box.h}}; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove',function(e){ if(!drag) return; var p=getPos(e); var dx=p.x-drag.startX,dy=p.y-drag.startY; var b=drag.box; if(drag.mode==='move'){ box.x=b.x+dx; box.y=b.y+dy; } else { var nx=b.x,ny=b.y,nw=b.w,nh=b.h; if(drag.mode==='tl'){ nx=b.x+dx; ny=currentAspect?ny:b.y+dy; nw=b.w-dx; nh=currentAspect?nw/currentAspect:b.h-dy; if(currentAspect) ny=b.y+(b.h-nh); } else if(drag.mode==='tr'){ ny=currentAspect?ny:b.y+dy; nw=b.w+dx; nh=currentAspect?nw/currentAspect:b.h-dy; if(currentAspect) ny=b.y+(b.h-nh); } else if(drag.mode==='bl'){ nx=b.x+dx; nw=b.w-dx; nh=currentAspect?nw/currentAspect:b.h+dy; } else if(drag.mode==='br'){ nw=b.w+dx; nh=currentAspect?nw/currentAspect:b.h+dy; } box.x=nx; box.y=ny; box.w=Math.max(20,nw); box.h=Math.max(20,nh); } clampBox(); render(); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ canvas.addEventListener(ev,function(){ drag=null; }); });
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); addFiles(e.dataTransfer.files); });
  fileInput.addEventListener('change',function(){ addFiles(fileInput.files); fileInput.value=''; });
  async function addFiles(list){ var arr=Array.prototype.slice.call(list).filter(function(f){ return f.type.indexOf('image/')===0; }); if(arr.length===0) return; var isFirst=files.length===0; files=files.concat(arr); countEl.textContent=files.length+' image'+(files.length!==1?'s':'')+' added'; applyBtn.disabled=false; clearBtn.style.display=''; if(isFirst){ var loaded=await loadImage(files[0]); refImg=loaded.img; var maxW=Math.min(640,view.clientWidth-70||640); dispW=maxW; dispH=Math.round(maxW*(refImg.naturalHeight/refImg.naturalWidth)); canvas.width=dispW; canvas.height=dispH; scaleToNatural=refImg.naturalWidth/dispW; box={x:dispW*0.15,y:dispH*0.15,w:dispW*0.7,h:dispH*0.7}; editorCard.style.display='block'; render(); } }
  clearBtn.addEventListener('click',function(){ files=[]; refImg=null; editorCard.style.display='none'; applyBtn.disabled=true; clearBtn.style.display='none'; countEl.textContent=''; $('#crop-results').style.display='none'; });
  applyBtn.addEventListener('click',async function(){
    var fx=box.x/dispW,fy=box.y/dispH,fw=box.w/dispW,fh=box.h/dispH;
    applyBtn.disabled=true; $('#crop-spinner').style.display='block'; $('#crop-btn-text').textContent='Cropping…';
    var progressCard=$('#crop-progress'); progressCard.style.display='block'; var resultsList=$('#crop-results-list'); resultsList.innerHTML=''; $('#crop-results').style.display='none';
    var resultBlobs=[],resultNames=[],totalOrig=0,totalNew=0;
    for(var i=0;i<files.length;i++){
      var file=files[i];
      try{ var loaded=await loadImage(file); var img=loaded.img; var sx=fx*img.naturalWidth,sy=fy*img.naturalHeight,sw=fw*img.naturalWidth,sh=fh*img.naturalHeight; var out=document.createElement('canvas'); out.width=Math.max(1,Math.round(sw)); out.height=Math.max(1,Math.round(sh)); out.getContext('2d').drawImage(img,sx,sy,sw,sh,0,0,out.width,out.height); URL.revokeObjectURL(loaded.url); var fmt=guessFormatFromMime(file.type); var blob=await canvasToBlob(out,'image/'+fmt,fmt==='png'?undefined:0.92); var name=file.name.replace(/\.[^.]+$/,'')+'-cropped.'+dimsForFormat(fmt); resultBlobs.push(blob); resultNames.push(name); totalOrig+=file.size; totalNew+=blob.size; var row=document.createElement('div'); row.className='result-row'; var thumb=document.createElement('img'); thumb.className='result-thumb'; thumb.src=URL.createObjectURL(blob); var info=document.createElement('div'); info.className='result-info'; info.innerHTML='<div class="result-name">'+esc(name)+'</div><div class="result-meta"><span>'+out.width+'×'+out.height+'</span><span>'+fmtKB(blob.size)+'</span></div>'; var saveBtn=document.createElement('button'); saveBtn.className='save-btn'; saveBtn.innerHTML='<svg width="12" height="12"><use href="#ic-download"></use></svg> Save'; (function(b,n){ saveBtn.addEventListener('click',function(){ triggerDownload(b,n); }); })(blob,name); row.appendChild(thumb); row.appendChild(info); row.appendChild(saveBtn); resultsList.appendChild(row); }catch(e){}
      var pct=Math.round(((i+1)/files.length)*100); $('#crop-progress-fill').style.width=pct+'%'; $('#crop-progress-pct').textContent=pct+'%';
    }
    progressCard.style.display='none'; $('#crop-spinner').style.display='none'; $('#crop-btn-text').textContent='Apply crop to all images'; applyBtn.disabled=false;
    $('#crop-stats').innerHTML='<div class="stat-card"><div class="stat-value">'+files.length+'</div><div class="stat-label">Images cropped</div></div><div class="stat-card"><div class="stat-value">'+Math.round(box.w*scaleToNatural)+'×'+Math.round(box.h*scaleToNatural)+'</div><div class="stat-label">Crop frame</div></div><div class="stat-card"><div class="stat-value">'+fmtKB(totalNew)+'</div><div class="stat-label">Total output</div></div>';
    $('#crop-results').style.display='block';
    $('#crop-download-all').onclick=function(){ if(resultBlobs.length===1){ triggerDownload(resultBlobs[0],resultNames[0]); return; } downloadAllZip(resultBlobs.map(function(b,i){ return {blob:b,name:resultNames[i]}; }),'cropped-images.zip'); };
  });
})();

/* ---- MEME GENERATOR ---- */
(function(){
  var dropzone=$('#meme-drop'),fileInput=$('#meme-input'),editorCard=$('#meme-editor-card'),canvas=$('#meme-canvas'),img=null,fileName='meme';
  function wrapLines(ctx,text,maxWidth){ var words=(text||'').toUpperCase().split(/\s+/).filter(Boolean),lines=[],cur=''; words.forEach(function(w){ var t=cur?cur+' '+w:w; if(ctx.measureText(t).width>maxWidth&&cur){ lines.push(cur); cur=w; } else cur=t; }); if(cur) lines.push(cur); return lines; }
  function draw(){ if(!img) return; var w=img.naturalWidth,h=img.naturalHeight; canvas.width=w; canvas.height=h; var ctx=canvas.getContext('2d'); ctx.drawImage(img,0,0,w,h); var sizePct=parseFloat($('#meme-size').value)||8; $('#meme-size-val').textContent=sizePct+'%'; var fontSize=Math.max(14,Math.round(w*(sizePct/100))); ctx.font='700 '+fontSize+'px Impact, "Arial Black", sans-serif'; ctx.textAlign='center'; ctx.lineJoin='round'; ctx.lineWidth=Math.max(2,fontSize/9); ctx.strokeStyle=$('#meme-stroke').value; ctx.fillStyle=$('#meme-color').value; var maxW=w*0.94,lineH=fontSize*1.15; var topLines=wrapLines(ctx,$('#meme-top').value,maxW); ctx.textBaseline='top'; topLines.forEach(function(line,i){ var y=h*0.04+i*lineH; ctx.strokeText(line,w/2,y); ctx.fillText(line,w/2,y); }); var bottomLines=wrapLines(ctx,$('#meme-bottom').value,maxW); ctx.textBaseline='alphabetic'; bottomLines.forEach(function(line,i){ var y=h*0.97-(bottomLines.length-1-i)*lineH; ctx.strokeText(line,w/2,y); ctx.fillText(line,w/2,y); }); }
  ['meme-top','meme-bottom','meme-size','meme-color','meme-stroke'].forEach(function(id){ document.getElementById(id).addEventListener('input',draw); });
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });
  fileInput.addEventListener('change',function(){ handleFile(fileInput.files[0]); fileInput.value=''; });
  async function handleFile(file){ if(!file||file.type.indexOf('image/')!==0) return; fileName=file.name.replace(/\.[^.]+$/,''); var loaded=await loadImage(file); img=loaded.img; editorCard.style.display='block'; draw(); }
  $('#meme-download-btn').addEventListener('click',async function(){ if(!img) return; var blob=await canvasToBlob(canvas,'image/png'); triggerDownload(blob,fileName+'-meme.png'); });
})();

/* ---- PHOTO EDITOR ---- */
(function(){
  var dropzone=$('#pe-drop'),fileInput=$('#pe-input'),editorCard=$('#pe-editor-card'),canvas=$('#pe-canvas'),img=null,fileName='photo',preset='none';
  var PRESETS=[['None','none'],['Grayscale','grayscale'],['Sepia','sepia'],['Vintage','vintage'],['Cool','cool'],['Warm','warm']];
  var presetsEl=$('#pe-presets');
  presetsEl.innerHTML=PRESETS.map(function(p,i){ return '<button class="btn-ghost'+(i===0?' active':'')+'" data-preset="'+p[1]+'">'+p[0]+'</button>'; }).join('');
  $all('button',presetsEl).forEach(function(btn){ btn.addEventListener('click',function(){ $all('button',presetsEl).forEach(function(b){ b.classList.remove('active'); }); btn.classList.add('active'); preset=btn.dataset.preset; draw(); }); });
  function filterString(b,c,s,blur){ var parts=['brightness('+(100+b)+'%)','contrast('+(100+c)+'%)','saturate('+(100+s)+'%)']; if(blur>0) parts.push('blur('+blur+'px)'); if(preset==='grayscale') parts.push('grayscale(100%)'); if(preset==='sepia') parts.push('sepia(85%)'); if(preset==='cool') parts.push('hue-rotate(165deg) saturate(115%)'); if(preset==='warm') parts.push('sepia(28%) saturate(140%) hue-rotate(-6deg)'); if(preset==='vintage') parts.push('sepia(40%) contrast(96%) brightness(97%) saturate(82%)'); return parts.join(' '); }
  function draw(){ if(!img) return; var w=img.naturalWidth,h=img.naturalHeight; canvas.width=w; canvas.height=h; var ctx=canvas.getContext('2d'); var b=parseFloat($('#pe-brightness').value),c=parseFloat($('#pe-contrast').value),s=parseFloat($('#pe-saturation').value),blur=parseFloat($('#pe-blur').value); $('#pe-brightness-val').textContent=b; $('#pe-contrast-val').textContent=c; $('#pe-saturation-val').textContent=s; $('#pe-blur-val').textContent=blur+'px'; ctx.filter=filterString(b,c,s,blur); ctx.drawImage(img,0,0,w,h); ctx.filter='none'; var caption=$('#pe-caption').value; if(caption){ var fontSize=Math.round(w*0.045); ctx.font='700 '+fontSize+'px Inter, sans-serif'; ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.strokeStyle='rgba(0,0,0,0.55)'; ctx.lineWidth=fontSize/10; var pos=$('#pe-caption-pos').value; var x=pos.indexOf('l')>-1?w*0.06:pos.indexOf('r')>-1?w*0.94:w/2; ctx.textAlign=pos.indexOf('l')>-1?'left':pos.indexOf('r')>-1?'right':'center'; var y=pos.indexOf('t')>-1?fontSize+h*0.04:h*0.95; ctx.strokeText(caption,x,y); ctx.fillText(caption,x,y); } }
  ['pe-brightness','pe-contrast','pe-saturation','pe-blur','pe-caption','pe-caption-pos'].forEach(function(id){ document.getElementById(id).addEventListener('input',draw); });
  $('#pe-reset-btn').addEventListener('click',function(){ $('#pe-brightness').value=0; $('#pe-contrast').value=0; $('#pe-saturation').value=0; $('#pe-blur').value=0; $('#pe-caption').value=''; preset='none'; $all('button',presetsEl).forEach(function(b,i){ b.classList.toggle('active',i===0); }); draw(); });
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });
  fileInput.addEventListener('change',function(){ handleFile(fileInput.files[0]); fileInput.value=''; });
  async function handleFile(file){ if(!file||file.type.indexOf('image/')!==0) return; fileName=file.name.replace(/\.[^.]+$/,''); var loaded=await loadImage(file); img=loaded.img; editorCard.style.display='block'; draw(); }
  $('#pe-download-btn').addEventListener('click',async function(){ if(!img) return; var blob=await canvasToBlob(canvas,'image/jpeg',0.94); triggerDownload(blob,fileName+'-edited.jpg'); });
})();

/* ---- BLUR FACES ---- */
(function(){
  var dropzone=$('#blur-drop'),fileInput=$('#blur-input'),editorCard=$('#blur-editor-card'),canvas=$('#blur-canvas'),ctx=canvas.getContext('2d'),img=null,fileName='image',rects=[],blurredVersion=null,pixelatedVersion=null,drawingRect=null;
  function buildVariants(){ var w=canvas.width,h=canvas.height,strength=parseFloat($('#blur-strength').value); var bc=document.createElement('canvas'); bc.width=w; bc.height=h; var bctx=bc.getContext('2d'); bctx.filter='blur('+strength+'px)'; bctx.drawImage(img,0,0,w,h); blurredVersion=bc; var block=Math.max(2,Math.round(strength)); var small=document.createElement('canvas'); small.width=Math.max(1,Math.round(w/block)); small.height=Math.max(1,Math.round(h/block)); small.getContext('2d').drawImage(img,0,0,small.width,small.height); var pc=document.createElement('canvas'); pc.width=w; pc.height=h; var pctx=pc.getContext('2d'); pctx.imageSmoothingEnabled=false; pctx.drawImage(small,0,0,w,h); pixelatedVersion=pc; }
  function render(){ ctx.clearRect(0,0,canvas.width,canvas.height); if(img) ctx.drawImage(img,0,0,canvas.width,canvas.height); var mode=$('#blur-mode').value,source=mode==='blur'?blurredVersion:pixelatedVersion; rects.forEach(function(r){ ctx.drawImage(source,r.x,r.y,r.w,r.h,r.x,r.y,r.w,r.h); ctx.strokeStyle='#ff4d2e'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]); ctx.strokeRect(r.x,r.y,r.w,r.h); ctx.setLineDash([]); }); if(drawingRect){ ctx.strokeStyle='#ff4d2e'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]); ctx.strokeRect(drawingRect.x,drawingRect.y,drawingRect.w,drawingRect.h); ctx.setLineDash([]); } $('#blur-count').textContent=rects.length+' region'+(rects.length!==1?'s':'')+' marked'; }
  function getPos(e){ var r=canvas.getBoundingClientRect(); return {x:(e.touches?e.touches[0].clientX:e.clientX)-r.left,y:(e.touches?e.touches[0].clientY:e.clientY)-r.top}; }
  canvas.addEventListener('pointerdown',function(e){ if(!img) return; var p=getPos(e); drawingRect={x:p.x,y:p.y,w:0,h:0,startX:p.x,startY:p.y}; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove',function(e){ if(!drawingRect) return; var p=getPos(e); drawingRect.x=Math.min(p.x,drawingRect.startX); drawingRect.y=Math.min(p.y,drawingRect.startY); drawingRect.w=Math.abs(p.x-drawingRect.startX); drawingRect.h=Math.abs(p.y-drawingRect.startY); render(); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ canvas.addEventListener(ev,function(){ if(drawingRect&&drawingRect.w>8&&drawingRect.h>8) rects.push({x:drawingRect.x,y:drawingRect.y,w:drawingRect.w,h:drawingRect.h}); drawingRect=null; render(); }); });
  $('#blur-mode').addEventListener('change',render);
  $('#blur-strength').addEventListener('input',function(){ $('#blur-strength-val').textContent=this.value; if(img){ buildVariants(); render(); } });
  $('#blur-undo-btn').addEventListener('click',function(){ rects.pop(); render(); });
  $('#blur-clear-btn').addEventListener('click',function(){ rects=[]; render(); });
  dropzone.addEventListener('click',function(){ fileInput.click(); });
  dropzone.addEventListener('dragover',function(e){ e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave',function(){ dropzone.classList.remove('drag-over'); });
  dropzone.addEventListener('drop',function(e){ e.preventDefault(); dropzone.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });
  fileInput.addEventListener('change',function(){ handleFile(fileInput.files[0]); fileInput.value=''; });
  async function handleFile(file){ if(!file||file.type.indexOf('image/')!==0) return; fileName=file.name.replace(/\.[^.]+$/,''); var loaded=await loadImage(file); img=loaded.img; rects=[]; var maxW=640; canvas.width=Math.min(maxW,img.naturalWidth); canvas.height=Math.round(canvas.width*(img.naturalHeight/img.naturalWidth)); editorCard.style.display='block'; buildVariants(); render(); }
  $('#blur-download-btn').addEventListener('click',async function(){
    if(!img) return;
    var out=document.createElement('canvas'); out.width=img.naturalWidth; out.height=img.naturalHeight; var octx=out.getContext('2d'); octx.drawImage(img,0,0); var scale=img.naturalWidth/canvas.width; var mode=$('#blur-mode').value,strength=parseFloat($('#blur-strength').value)*scale; var fullBlur=document.createElement('canvas'); fullBlur.width=out.width; fullBlur.height=out.height; var fbctx=fullBlur.getContext('2d');
    if(mode==='blur'){ fbctx.filter='blur('+strength+'px)'; fbctx.drawImage(img,0,0,out.width,out.height); } else { var block=Math.max(2,Math.round(strength)); var small=document.createElement('canvas'); small.width=Math.max(1,Math.round(out.width/block)); small.height=Math.max(1,Math.round(out.height/block)); small.getContext('2d').drawImage(img,0,0,small.width,small.height); fbctx.imageSmoothingEnabled=false; fbctx.drawImage(small,0,0,out.width,out.height); }
    rects.forEach(function(r){ var rx=r.x*scale,ry=r.y*scale,rw=r.w*scale,rh=r.h*scale; octx.drawImage(fullBlur,rx,ry,rw,rh,rx,ry,rw,rh); });
    var blob=await canvasToBlob(out,'image/jpeg',0.94); triggerDownload(blob,fileName+'-blurred.jpg');
  });
})();

/* ---- HTML TO IMAGE ---- */
(function(){
  var frame=$('#h2i-frame');
  function updatePreview(){ var bg=$('#h2i-bg').value; frame.style.width='100%'; frame.style.height=(parseInt($('#h2i-height').value,10)||300)+'px'; frame.srcdoc='<!doctype html><html><head><style>html,body{margin:0;padding:0;background:'+bg+';} body{display:flex;align-items:flex-start;justify-content:flex-start;}</style></head><body>'+$('#h2i-code').value+'</body></html>'; }
  $('#h2i-preview-btn').addEventListener('click',updatePreview);
  updatePreview();
  $('#h2i-capture-btn').addEventListener('click',async function(){ if(typeof html2canvas==='undefined'){ toast('Capture library failed to load.'); return; } updatePreview(); await new Promise(function(r){ setTimeout(r,200); }); try{ var doc=frame.contentDocument; var w=parseInt($('#h2i-width').value,10)||600,h=parseInt($('#h2i-height').value,10)||300; var canvas=await html2canvas(doc.body,{width:w,height:h,backgroundColor:$('#h2i-bg').value,useCORS:true}); var fmt=$('#h2i-format').value; var blob=await canvasToBlob(canvas,'image/'+fmt,fmt==='jpeg'?0.95:undefined); triggerDownload(blob,'capture.'+(fmt==='jpeg'?'jpg':'png')); }catch(e){ toast('Could not capture that snippet — simplify the HTML and try again.'); } });
})();

/* ---- SHARED PDF HELPERS ---- */
function readFileAsArrayBuffer(file){ return new Promise(function(resolve,reject){ var r=new FileReader(); r.onload=function(){ resolve(r.result); }; r.onerror=function(){ reject(new Error('Could not read file')); }; r.readAsArrayBuffer(file); }); }
function wireSinglePdfDropzone(dropzoneEl,inputEl,onFile){ dropzoneEl.addEventListener('click',function(){ inputEl.click(); }); dropzoneEl.addEventListener('dragover',function(e){ e.preventDefault(); dropzoneEl.classList.add('drag-over'); }); dropzoneEl.addEventListener('dragleave',function(){ dropzoneEl.classList.remove('drag-over'); }); dropzoneEl.addEventListener('drop',function(e){ e.preventDefault(); dropzoneEl.classList.remove('drag-over'); var file=Array.prototype.find.call(e.dataTransfer.files,function(f){ return f.type==='application/pdf'; }); if(file) onFile(file); else toast('Please drop a PDF file.'); }); inputEl.addEventListener('change',function(){ if(inputEl.files[0]) onFile(inputEl.files[0]); inputEl.value=''; }); }

/* ---- SPLIT PDF ---- */
(function(){
  var dropzone=$('#sp-drop'),input=$('#sp-input'),optionsCard=$('#sp-options-card'),applyBtn=$('#sp-apply-btn'),btnText=$('#sp-btn-text'),spinner=$('#sp-spinner'),fromInput=$('#sp-from'),toInput=$('#sp-to'),pageHint=$('#sp-page-hint'),modeRow=$('#sp-mode-row'),pdfBytes=null,fileName='document',pageCount=0,spMode='range';
  modeRow.addEventListener('click',function(e){ var btn=e.target.closest('.tab'); if(!btn) return; $all('.tab',modeRow).forEach(function(t){ t.classList.remove('active'); }); btn.classList.add('active'); spMode=btn.dataset.spmode; $('#sp-range-fields').style.display=spMode==='range'?'grid':'none'; btnText.textContent=spMode==='range'?'Extract pages':'Split into '+pageCount+' PDFs'; });
  wireSinglePdfDropzone(dropzone,input,async function(file){ fileName=file.name.replace(/\.[^.]+$/,''); var buf=await readFileAsArrayBuffer(file); pdfBytes=buf; try{ var doc=await PDFLib.PDFDocument.load(buf); pageCount=doc.getPageCount(); }catch(e){ toast('Could not read that PDF.'); return; } $('#sp-count').textContent=file.name+' — '+pageCount+' page'+(pageCount!==1?'s':''); fromInput.max=pageCount; toInput.max=pageCount; toInput.value=pageCount; pageHint.textContent='This PDF has '+pageCount+' page'+(pageCount!==1?'s':'')+'.'; optionsCard.style.display='block'; applyBtn.disabled=false; btnText.textContent=spMode==='range'?'Extract pages':'Split into '+pageCount+' PDFs'; });
  applyBtn.addEventListener('click',async function(){
    if(!pdfBytes) return; if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    spinner.style.display='block'; applyBtn.disabled=true;
    try{ var srcDoc=await PDFLib.PDFDocument.load(pdfBytes); if(spMode==='range'){ var from=Math.max(1,Math.min(pageCount,parseInt(fromInput.value,10)||1)),to=Math.max(from,Math.min(pageCount,parseInt(toInput.value,10)||pageCount)); var indices=[]; for(var i=from;i<=to;i++) indices.push(i-1); var outDoc=await PDFLib.PDFDocument.create(); var pages=await outDoc.copyPages(srcDoc,indices); pages.forEach(function(p){ outDoc.addPage(p); }); var bytes=await outDoc.save(); triggerDownload(new Blob([bytes],{type:'application/pdf'}),fileName+'-pages-'+from+'-'+to+'.pdf'); } else { var items=[]; for(var p=0;p<pageCount;p++){ var single=await PDFLib.PDFDocument.create(); var copied=await single.copyPages(srcDoc,[p]); single.addPage(copied[0]); var sBytes=await single.save(); items.push({blob:new Blob([sBytes],{type:'application/pdf'}),name:fileName+'-page-'+(p+1)+'.pdf'}); } await downloadAllZip(items,fileName+'-split.zip'); } toast('PDF split!'); }catch(e){ toast('Error splitting PDF.'); }
    spinner.style.display='none'; applyBtn.disabled=false;
  });
})();

/* ---- ROTATE PDF ---- */
(function(){
  var dropzone=$('#rp-drop'),input=$('#rp-input'),optionsCard=$('#rp-options-card'),applyBtn=$('#rp-apply-btn'),btnText=$('#rp-btn-text'),spinner=$('#rp-spinner'),angleRow=$('#rp-angle-row'),pdfBytes=null,fileName='document',angle=90;
  angleRow.addEventListener('click',function(e){ var btn=e.target.closest('.tab'); if(!btn) return; $all('.tab',angleRow).forEach(function(t){ t.classList.remove('active'); }); btn.classList.add('active'); angle=parseInt(btn.dataset.angle,10); });
  wireSinglePdfDropzone(dropzone,input,async function(file){ fileName=file.name.replace(/\.[^.]+$/,''); pdfBytes=await readFileAsArrayBuffer(file); var pc=0; try{ pc=(await PDFLib.PDFDocument.load(pdfBytes)).getPageCount(); }catch(e){ toast('Could not read that PDF.'); return; } $('#rp-count').textContent=file.name+' — '+pc+' page'+(pc!==1?'s':''); optionsCard.style.display='block'; applyBtn.disabled=false; });
  applyBtn.addEventListener('click',async function(){ if(!pdfBytes) return; spinner.style.display='block'; applyBtn.disabled=true; try{ var doc=await PDFLib.PDFDocument.load(pdfBytes); doc.getPages().forEach(function(page){ var current=page.getRotation().angle||0; page.setRotation(PDFLib.degrees((current+angle)%360)); }); var bytes=await doc.save(); triggerDownload(new Blob([bytes],{type:'application/pdf'}),fileName+'-rotated.pdf'); toast('PDF rotated!'); }catch(e){ toast('Error rotating PDF.'); } spinner.style.display='none'; applyBtn.disabled=false; });
})();

/* ---- PDF TO JPG ---- */
(function(){
  var dropzone=$('#p2j-drop'),input=$('#p2j-input'),optionsCard=$('#p2j-options-card'),applyBtn=$('#p2j-apply-btn'),btnText=$('#p2j-btn-text'),spinner=$('#p2j-spinner'),progressCard=$('#p2j-progress'),progressFill=$('#p2j-progress-fill'),progressPct=$('#p2j-progress-pct'),qualitySlider=$('#p2j-quality'),qualityVal=$('#p2j-quality-val'),scaleSelect=$('#p2j-scale'),pdfBytes=null,fileName='document';
  qualitySlider.addEventListener('input',function(){ qualityVal.textContent=this.value; });
  wireSinglePdfDropzone(dropzone,input,async function(file){ fileName=file.name.replace(/\.[^.]+$/,''); pdfBytes=await readFileAsArrayBuffer(file); $('#p2j-count').textContent=file.name; optionsCard.style.display='block'; applyBtn.disabled=false; });
  applyBtn.addEventListener('click',async function(){ if(!pdfBytes) return; if(typeof pdfjsLib==='undefined'){ toast('PDF preview library failed to load.'); return; } spinner.style.display='block'; applyBtn.disabled=true; progressCard.style.display='block'; try{ var loadingTask=pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}); var doc=await loadingTask.promise; var n=doc.numPages,scale=parseFloat(scaleSelect.value),quality=parseInt(qualitySlider.value,10)/100,items=[]; for(var i=1;i<=n;i++){ var page=await doc.getPage(i); var viewport=page.getViewport({scale:scale}); var canvas=document.createElement('canvas'); canvas.width=Math.round(viewport.width); canvas.height=Math.round(viewport.height); await page.render({canvasContext:canvas.getContext('2d'),viewport:viewport}).promise; var blob=await canvasToBlob(canvas,'image/jpeg',quality); items.push({blob:blob,name:fileName+'-page-'+i+'.jpg'}); var pct=Math.round((i/n)*100); progressFill.style.width=pct+'%'; progressPct.textContent=pct+'%'; } if(n===1){ triggerDownload(items[0].blob,items[0].name); } else { await downloadAllZip(items,fileName+'-jpgs.zip'); } toast('PDF converted to JPG!'); }catch(e){ toast('Error converting PDF.'); } spinner.style.display='none'; applyBtn.disabled=false; progressCard.style.display='none'; });
})();

/* ---- WATERMARK PDF ---- */
(function(){
  var dropzone=$('#wp-drop'),input=$('#wp-input'),optionsCard=$('#wp-options-card'),previewCard=$('#wp-preview-card'),applyBtn=$('#wp-apply-btn'),spinner=$('#wp-spinner'),sizeSlider=$('#wp-size'),sizeVal=$('#wp-size-val'),opacitySlider=$('#wp-opacity'),opacityVal=$('#wp-opacity-val'),rotSlider=$('#wp-rotation'),rotVal=$('#wp-rotation-val'),textInput=$('#wp-text'),colorInput=$('#wp-color'),previewCanvas=$('#wp-preview-canvas'),pdfBytes=null,fileName='document';
  var basePageCanvas=null, pageW=0, pageH=0;

  function drawPreview(){
    if(!basePageCanvas) return;
    var pctx=previewCanvas.getContext('2d');
    previewCanvas.width=basePageCanvas.width; previewCanvas.height=basePageCanvas.height;
    pctx.drawImage(basePageCanvas,0,0);
    var text=textInput.value.trim(); if(!text) return;
    var scale=basePageCanvas.width/pageW;
    var size=parseInt(sizeSlider.value,10)*scale;
    var opacity=parseInt(opacitySlider.value,10)/100;
    var rotation=parseInt(rotSlider.value,10);
    pctx.save();
    pctx.globalAlpha=opacity;
    pctx.fillStyle=colorInput.value;
    pctx.font='bold '+size+'px Helvetica, Arial, sans-serif';
    pctx.textAlign='center'; pctx.textBaseline='middle';
    pctx.translate(basePageCanvas.width/2, basePageCanvas.height/2);
    pctx.rotate(-rotation*Math.PI/180); // canvas y-down vs PDF y-up rotates opposite
    pctx.fillText(text,0,0);
    pctx.restore();
  }

  [sizeSlider,opacitySlider,rotSlider,textInput,colorInput].forEach(function(el){
    el.addEventListener('input', function(){
      sizeVal.textContent=sizeSlider.value;
      opacityVal.textContent=opacitySlider.value+'%';
      rotVal.textContent=rotSlider.value+'°';
      drawPreview();
    });
  });

  wireSinglePdfDropzone(dropzone,input,async function(file){
    fileName=file.name.replace(/\.[^.]+$/,'');
    pdfBytes=await readFileAsArrayBuffer(file);
    $('#wp-count').textContent=file.name;
    optionsCard.style.display='block';
    applyBtn.disabled=false;
    try{
      if(typeof pdfjsLib==='undefined') throw new Error('PDF preview library not loaded');
      var pdfDoc=await pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}).promise;
      var page=await pdfDoc.getPage(1);
      var baseViewport=page.getViewport({scale:1});
      pageW=baseViewport.width; pageH=baseViewport.height;
      var scale=720/pageW;
      var viewport=page.getViewport({scale:scale});
      var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
      var cctx=c.getContext('2d'); cctx.fillStyle='#ffffff'; cctx.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:cctx,viewport:viewport}).promise;
      basePageCanvas=c;
      previewCard.style.display='block';
      drawPreview();
    }catch(e){ console.error(e); previewCard.style.display='none'; }
  });

  applyBtn.addEventListener('click',async function(){ if(!pdfBytes) return; var text=$('#wp-text').value.trim(); if(!text){ toast('Enter watermark text first.'); return; } spinner.style.display='block'; applyBtn.disabled=true; try{ var doc=await PDFLib.PDFDocument.load(pdfBytes); var font=await doc.embedFont(PDFLib.StandardFonts.HelveticaBold); var size=parseInt(sizeSlider.value,10),opacity=parseInt(opacitySlider.value,10)/100,rotation=parseInt(rotSlider.value,10); var hex=$('#wp-color').value.replace('#',''); var r=parseInt(hex.substr(0,2),16)/255,g=parseInt(hex.substr(2,2),16)/255,b=parseInt(hex.substr(4,2),16)/255; doc.getPages().forEach(function(page){ var w=page.getWidth(),h=page.getHeight(); page.drawText(text,{x:w/2-(font.widthOfTextAtSize(text,size)/2),y:h/2,size:size,font:font,color:PDFLib.rgb(r,g,b),opacity:opacity,rotate:PDFLib.degrees(rotation)}); }); var bytes=await doc.save(); triggerDownload(new Blob([bytes],{type:'application/pdf'}),fileName+'-watermarked.pdf'); toast('Watermark added!'); }catch(e){ toast('Error adding watermark.'); } spinner.style.display='none'; applyBtn.disabled=false; });
})();

/* ---- CROP PDF ---- */
(function(){
  var dropzone=$('#cp-drop'),input=$('#cp-input'),editorCard=$('#cp-editor-card'),canvas=$('#cp-canvas'),ctx=canvas.getContext('2d'),readout=$('#cp-readout'),applyBtn=$('#cp-apply-btn'),spinner=$('#cp-spinner'),progressCard=$('#cp-progress'),progressFill=$('#cp-progress-fill'),progressPct=$('#cp-progress-pct'),resultsSection=$('#cp-results'),statsGrid=$('#cp-stats'),detectRow=$('#cp-detect-row'),hintEl=$('#cp-hint'),dupBtn=$('#cp-duplicate-btn'),blankSlider=$('#cp-blank-threshold'),blankVal=$('#cp-blank-threshold-val');
  var pdfBytes=null,fileName='document',pageCount=0,previewImg=null,regions=[],drawingRect=null,dragState=null,selectedIndex=-1,detectMode='manual';
  var HANDLE_R=9; // px hit radius for a resize handle
  var HINTS={ manual:"Drag on the page to draw a region. Drag a corner or edge handle to resize, drag inside to move. Click a region to select it, then duplicate it to copy its exact size to a new spot.", auto:"Regions were auto-detected from the page's content blocks — drag any handle to fine-tune, or draw new ones manually." };

  blankSlider.addEventListener('input', function(){ blankVal.textContent=blankSlider.value+'%'; });

  detectRow.addEventListener('click', function(e){
    var btn=e.target.closest('.tab'); if(!btn) return;
    $all('.tab',detectRow).forEach(function(t){ t.classList.remove('active'); }); btn.classList.add('active');
    detectMode=btn.dataset.cpdetect; hintEl.textContent=HINTS[detectMode];
    if(detectMode==='auto' && previewImg) runAutoDetect();
  });

  function handlesFor(r){
    var mx=r.x+r.w/2, my=r.y+r.h/2;
    return [
      {id:'nw',x:r.x,y:r.y,cursor:'nwse-resize'},{id:'n',x:mx,y:r.y,cursor:'ns-resize'},{id:'ne',x:r.x+r.w,y:r.y,cursor:'nesw-resize'},
      {id:'w',x:r.x,y:my,cursor:'ew-resize'},{id:'e',x:r.x+r.w,y:my,cursor:'ew-resize'},
      {id:'sw',x:r.x,y:r.y+r.h,cursor:'nesw-resize'},{id:'s',x:mx,y:r.y+r.h,cursor:'ns-resize'},{id:'se',x:r.x+r.w,y:r.y+r.h,cursor:'nwse-resize'}
    ];
  }

  function render(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(previewImg) ctx.drawImage(previewImg,0,0,canvas.width,canvas.height);
    regions.forEach(function(r,i){
      var sel=i===selectedIndex;
      ctx.fillStyle=sel?'rgba(255,77,46,0.20)':'rgba(255,77,46,0.10)';
      ctx.fillRect(r.x,r.y,r.w,r.h);
      ctx.strokeStyle='#ff4d2e'; ctx.lineWidth=sel?2.6:2; ctx.strokeRect(r.x,r.y,r.w,r.h);
      ctx.fillStyle='#ff4d2e'; ctx.fillRect(r.x,r.y,22,18);
      ctx.fillStyle='#fff'; ctx.font='bold 12px Inter, sans-serif'; ctx.fillText(String(i+1),r.x+7,r.y+13);
      if(sel){ handlesFor(r).forEach(function(h){ ctx.beginPath(); ctx.arc(h.x,h.y,6,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='#ff4d2e'; ctx.stroke(); }); }
    });
    if(drawingRect){ ctx.strokeStyle='#ff4d2e'; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.strokeRect(drawingRect.x,drawingRect.y,drawingRect.w,drawingRect.h); ctx.setLineDash([]); }
    readout.textContent=regions.length+' region'+(regions.length!==1?'s':'')+' marked'+(regions.length?' — numbered in reading order for output':'');
    applyBtn.disabled=regions.length===0;
    dupBtn.disabled=selectedIndex<0;
  }

  function getPos(e){ var r=canvas.getBoundingClientRect(); var sx=canvas.width/r.width, sy=canvas.height/r.height; return {x:Math.max(0,Math.min(canvas.width,((e.touches?e.touches[0].clientX:e.clientX)-r.left)*sx)),y:Math.max(0,Math.min(canvas.height,((e.touches?e.touches[0].clientY:e.clientY)-r.top)*sy))}; }

  function hitTest(p){
    if(selectedIndex>=0){
      var sr=regions[selectedIndex];
      var hs=handlesFor(sr);
      for(var h=0;h<hs.length;h++){ if(Math.hypot(p.x-hs[h].x,p.y-hs[h].y)<=HANDLE_R) return {index:selectedIndex,mode:'resize',handle:hs[h].id}; }
    }
    for(var i=regions.length-1;i>=0;i--){ var r=regions[i]; if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h) return {index:i,mode:'move'}; }
    return null;
  }

  function applyResize(r,o,handle,dx,dy){
    var x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.h;
    if(handle.indexOf('w')>=0) x0=Math.min(x1-12,o.x+dx);
    if(handle.indexOf('e')>=0) x1=Math.max(x0+12,o.x+o.w+dx);
    if(handle.indexOf('n')>=0) y0=Math.min(y1-12,o.y+dy);
    if(handle.indexOf('s')>=0) y1=Math.max(y0+12,o.y+o.h+dy);
    x0=Math.max(0,x0); y0=Math.max(0,y0); x1=Math.min(canvas.width,x1); y1=Math.min(canvas.height,y1);
    r.x=x0; r.y=y0; r.w=x1-x0; r.h=y1-y0;
  }

  canvas.addEventListener('pointerdown',function(e){
    if(!previewImg) return; var p=getPos(e); var hit=hitTest(p);
    if(hit){ selectedIndex=hit.index; dragState={index:hit.index,mode:hit.mode,handle:hit.handle,startX:p.x,startY:p.y,orig:Object.assign({},regions[hit.index])}; render(); }
    else { selectedIndex=-1; drawingRect={x:p.x,y:p.y,w:0,h:0,startX:p.x,startY:p.y}; render(); }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',function(e){
    if(!previewImg) return; var p=getPos(e);
    if(drawingRect){ drawingRect.x=Math.min(p.x,drawingRect.startX); drawingRect.y=Math.min(p.y,drawingRect.startY); drawingRect.w=Math.abs(p.x-drawingRect.startX); drawingRect.h=Math.abs(p.y-drawingRect.startY); render(); }
    else if(dragState){
      var dx=p.x-dragState.startX,dy=p.y-dragState.startY,r=regions[dragState.index],o=dragState.orig;
      if(dragState.mode==='move'){ r.x=Math.max(0,Math.min(canvas.width-r.w,o.x+dx)); r.y=Math.max(0,Math.min(canvas.height-r.h,o.y+dy)); }
      else { applyResize(r,o,dragState.handle,dx,dy); }
      render();
    } else {
      var hit=hitTest(p); canvas.style.cursor = hit ? (hit.mode==='resize' ? (handlesFor(regions[hit.index]).find(function(h){return h.id===hit.handle;})||{}).cursor||'pointer' : 'move') : 'crosshair';
    }
  });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ canvas.addEventListener(ev,function(){ if(drawingRect&&drawingRect.w>14&&drawingRect.h>14){ regions.push({x:drawingRect.x,y:drawingRect.y,w:drawingRect.w,h:drawingRect.h}); selectedIndex=regions.length-1; } drawingRect=null; dragState=null; render(); }); });

  dupBtn.addEventListener('click', function(){
    if(selectedIndex<0) return; var src=regions[selectedIndex];
    var nx=Math.min(canvas.width-src.w, src.x+src.w+16); var ny=src.y;
    if(nx<=src.x){ nx=src.x; ny=Math.min(canvas.height-src.h, src.y+src.h+16); }
    var copy={x:nx,y:ny,w:src.w,h:src.h};
    regions.push(copy); selectedIndex=regions.length-1; render();
    toast('Region duplicated — drag it into place.');
  });
  $('#cp-undo-btn').addEventListener('click',function(){ regions.pop(); if(selectedIndex>=regions.length) selectedIndex=regions.length-1; render(); });
  $('#cp-clear-btn').addEventListener('click',function(){ regions=[]; selectedIndex=-1; render(); });

  // Auto-detect content blocks via whitespace projection: find row bands separated by
  // near-blank horizontal gaps, then within each row band find column gaps.
  function runAutoDetect(){
    if(!previewImg) return;
    var w=canvas.width,h=canvas.height;
    var off=document.createElement('canvas'); off.width=w; off.height=h;
    var octx=off.getContext('2d'); octx.drawImage(previewImg,0,0,w,h);
    var data=octx.getImageData(0,0,w,h).data;
    function inkAt(x,y){ var idx=(y*w+x)*4; var lum=0.299*data[idx]+0.587*data[idx+1]+0.114*data[idx+2]; return lum<245 ? 1 : 0; }
    var rowInk=new Array(h).fill(0);
    for(var y=0;y<h;y++){ var s=0; for(var x=0;x<w;x+=2) s+=inkAt(x,y); rowInk[y]=s; }
    var rowThresh=Math.max(1,w*0.002);
    var bands=[]; var inBand=false,bandStart=0,gap=0,minGap=Math.round(h*0.012);
    for(var yy=0;yy<h;yy++){
      var hasInk=rowInk[yy]>rowThresh;
      if(hasInk){ if(!inBand){ inBand=true; bandStart=yy; } gap=0; }
      else if(inBand){ gap++; if(gap>=minGap){ bands.push([bandStart,yy-gap]); inBand=false; } }
    }
    if(inBand) bands.push([bandStart,h-1]);
    var newRegions=[];
    bands.forEach(function(band){
      var by0=band[0],by1=band[1]; if(by1-by0<20) return;
      var colInk=new Array(w).fill(0);
      for(var x2=0;x2<w;x2++){ var s2=0; for(var y2=by0;y2<=by1;y2+=2) s2+=inkAt(x2,y2); colInk[x2]=s2; }
      var colThresh=Math.max(1,(by1-by0)*0.004);
      var cols=[]; var inCol=false,colStart=0,cgap=0,minCGap=Math.round(w*0.015);
      for(var xx=0;xx<w;xx++){
        var hasInk2=colInk[xx]>colThresh;
        if(hasInk2){ if(!inCol){ inCol=true; colStart=xx; } cgap=0; }
        else if(inCol){ cgap++; if(cgap>=minCGap){ cols.push([colStart,xx-cgap]); inCol=false; } }
      }
      if(inCol) cols.push([colStart,w-1]);
      cols.forEach(function(col){
        var cx0=col[0],cx1=col[1]; if(cx1-cx0<20) return;
        var pad=6;
        newRegions.push({ x:Math.max(0,cx0-pad), y:Math.max(0,by0-pad), w:Math.min(w,cx1+pad)-Math.max(0,cx0-pad), h:Math.min(h,by1+pad)-Math.max(0,by0-pad) });
      });
    });
    if(!newRegions.length){ toast('Could not auto-detect distinct regions on this page.'); return; }
    regions=newRegions; selectedIndex=-1; render();
    toast(newRegions.length+' region'+(newRegions.length!==1?'s':'')+' detected — drag to fine-tune.');
  }

  wireSinglePdfDropzone(dropzone,input,async function(file){
    fileName=file.name.replace(/\.[^.]+$/,''); regions=[]; selectedIndex=-1; resultsSection.style.display='none';
    pdfBytes=await readFileAsArrayBuffer(file);
    try{ var libDoc=await PDFLib.PDFDocument.load(pdfBytes); pageCount=libDoc.getPageCount(); }catch(e){ toast('Could not read that PDF.'); return; }
    $('#cp-count').textContent=file.name+' — '+pageCount+' page'+(pageCount!==1?'s':'');
    try{
      if(typeof pdfjsLib==='undefined') throw new Error('PDF preview library not loaded');
      var pdfDoc=await pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}).promise;
      var page=await pdfDoc.getPage(1);
      var baseViewport=page.getViewport({scale:1});
      var scale=900/baseViewport.width;
      var viewport=page.getViewport({scale:scale});
      var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
      var pctx=c.getContext('2d'); pctx.fillStyle='#ffffff'; pctx.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:pctx,viewport:viewport}).promise;
      previewImg=c; canvas.width=c.width; canvas.height=c.height;
    }catch(e){ toast('Could not render a preview of this PDF.'); return; }
    editorCard.style.display='block'; detectMode='manual'; $all('.tab',detectRow).forEach(function(t){t.classList.remove('active');}); detectRow.querySelector('[data-cpdetect="manual"]').classList.add('active'); hintEl.textContent=HINTS.manual; render();
  });

  // Blank check: render a page at modest resolution and measure the % of near-white pixels in a region.
  async function regionIsBlank(pdfDoc, pageIndex, region, canvasW, canvasH, thresholdPct){
    var page=await pdfDoc.getPage(pageIndex+1);
    var baseViewport=page.getViewport({scale:1});
    var scale=canvasW/baseViewport.width;
    var viewport=page.getViewport({scale:scale});
    var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
    var cctx=c.getContext('2d'); cctx.fillStyle='#ffffff'; cctx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:cctx,viewport:viewport}).promise;
    var rx=Math.max(0,Math.round(region.x)), ry=Math.max(0,Math.round(region.y));
    var rw=Math.min(c.width-rx,Math.round(region.w)), rh=Math.min(c.height-ry,Math.round(region.h));
    if(rw<=0||rh<=0) return true;
    var data=cctx.getImageData(rx,ry,rw,rh).data;
    var total=rw*rh,white=0;
    for(var i=0;i<data.length;i+=4){ var lum=0.299*data[i]+0.587*data[i+1]+0.114*data[i+2]; if(lum>248) white++; }
    return (white/total)*100 >= thresholdPct;
  }

  applyBtn.addEventListener('click',async function(){
    if(!pdfBytes||!regions.length) return; if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    spinner.style.display='block'; applyBtn.disabled=true; progressCard.style.display='block'; resultsSection.style.display='none';
    try{
      var srcDoc=await PDFLib.PDFDocument.load(pdfBytes);
      var outDoc=await PDFLib.PDFDocument.create();
      var srcW=srcDoc.getPage(0).getWidth(),srcH=srcDoc.getPage(0).getHeight(),scaleX=srcW/canvas.width,scaleY=srcH/canvas.height;
      var sorted=regions.map(function(r,i){ return Object.assign({originalIndex:i},r); });
      sorted.sort(function(a,b){ if(Math.abs(a.y-b.y)>Math.min(a.h,b.h)*0.5) return a.y-b.y; return a.x-b.x; });
      var pdfRegions=sorted.map(function(r){ var pdfX=r.x*scaleX,pdfW=r.w*scaleX,pdfH=r.h*scaleY,pdfY=srcH-(r.y*scaleY)-pdfH; return {x:pdfX,y:pdfY,w:pdfW,h:pdfH,canvasX:r.x,canvasY:r.y,canvasW:r.w,canvasH:r.h}; });
      var embeddedPages=await outDoc.embedPdf(pdfBytes,Array.from({length:pageCount},function(_,i){ return i; }));
      var detectDoc=null;
      try{ if(typeof pdfjsLib!=='undefined') detectDoc=await pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}).promise; }catch(e){}
      var thresholdPct=parseInt(blankSlider.value,10);
      var totalOutputPages=0,skippedBlank=0,n=pageCount;
      for(var p=0;p<n;p++){
        var embedded=embeddedPages[p];
        for(var ri=0;ri<pdfRegions.length;ri++){
          var reg=pdfRegions[ri];
          var blank=false;
          if(detectDoc){ try{ blank=await regionIsBlank(detectDoc,p,{x:reg.canvasX,y:reg.canvasY,w:reg.canvasW,h:reg.canvasH},canvas.width,canvas.height,thresholdPct); }catch(e){ blank=false; } }
          if(blank){ skippedBlank++; continue; }
          var newPage=outDoc.addPage([reg.w,reg.h]);
          newPage.drawPage(embedded,{x:-reg.x,y:-reg.y,width:srcW,height:srcH});
          totalOutputPages++;
        }
        var pct=Math.round(((p+1)/n)*100); progressFill.style.width=pct+'%'; progressPct.textContent=pct+'%';
        await new Promise(function(r){ setTimeout(r,0); });
      }
      var outBytes=await outDoc.save();
      triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-cropped.pdf');
      statsGrid.innerHTML='<div class="stat-card"><div class="stat-value">'+n+'</div><div class="stat-label">Source pages</div></div><div class="stat-card"><div class="stat-value">'+regions.length+'</div><div class="stat-label">Regions/page</div></div><div class="stat-card"><div class="stat-value">'+totalOutputPages+'</div><div class="stat-label">Output pages</div></div><div class="stat-card"><div class="stat-value">'+skippedBlank+'</div><div class="stat-label">Blank pages skipped</div></div>';
      resultsSection.style.display='block';
      toast('Cropped PDF ready!');
    }catch(e){ console.error(e); toast('Error cropping PDF.'); }
    spinner.style.display='none'; applyBtn.disabled=false; progressCard.style.display='none';
  });
})();

/* ---- COMPRESS PDF ---- */
(function(){
  var dropzone=$('#cpr-drop'),input=$('#cpr-input'),optionsCard=$('#cpr-options-card'),applyBtn=$('#cpr-apply-btn'),btnText=$('#cpr-btn-text'),spinner=$('#cpr-spinner'),progressCard=$('#cpr-progress'),progressFill=$('#cpr-progress-fill'),progressPct=$('#cpr-progress-pct'),resultsSection=$('#cpr-results'),statsGrid=$('#cpr-stats'),levelRow=$('#cpr-level-row'),levelHint=$('#cpr-level-hint'),pdfBytes=null,fileName='document',originalSize=0,level='medium';
  var LEVELS={light:{scale:2.0,quality:0.85,hint:'Re-renders at high resolution — best quality.'},medium:{scale:1.5,quality:0.72,hint:'Balanced resolution and JPEG quality — recommended.'},strong:{scale:1.1,quality:0.55,hint:'Lower resolution, strongest compression — smallest file.'}};
  levelRow.addEventListener('click',function(e){ var btn=e.target.closest('.tab'); if(!btn) return; $all('.tab',levelRow).forEach(function(t){ t.classList.remove('active'); }); btn.classList.add('active'); level=btn.dataset.level; levelHint.textContent=LEVELS[level].hint; });
  function formatBytes(n){ if(n<1024) return n+' B'; if(n<1024*1024) return (n/1024).toFixed(1)+' KB'; return (n/(1024*1024)).toFixed(2)+' MB'; }
  wireSinglePdfDropzone(dropzone,input,async function(file){ fileName=file.name.replace(/\.[^.]+$/,''); originalSize=file.size; pdfBytes=await readFileAsArrayBuffer(file); $('#cpr-count').textContent=file.name+' — '+formatBytes(file.size); optionsCard.style.display='block'; applyBtn.disabled=false; resultsSection.style.display='none'; });
  applyBtn.addEventListener('click',async function(){ if(!pdfBytes) return; if(typeof pdfjsLib==='undefined'||typeof PDFLib==='undefined'){ toast('PDF libraries failed to load.'); return; } spinner.style.display='block'; applyBtn.disabled=true; progressCard.style.display='block'; resultsSection.style.display='none'; try{ var cfg=LEVELS[level]; var loadingTask=pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}); var srcDoc=await loadingTask.promise; var n=srcDoc.numPages,outDoc=await PDFLib.PDFDocument.create(); for(var i=1;i<=n;i++){ var page=await srcDoc.getPage(i); var viewport=page.getViewport({scale:cfg.scale}); var canvas=document.createElement('canvas'); canvas.width=Math.round(viewport.width); canvas.height=Math.round(viewport.height); var ctx=canvas.getContext('2d'); ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height); await page.render({canvasContext:ctx,viewport:viewport}).promise; var jpegBlob=await canvasToBlob(canvas,'image/jpeg',cfg.quality); var jpegBytes=await jpegBlob.arrayBuffer(); var jpegImage=await outDoc.embedJpg(jpegBytes); var baseViewport=page.getViewport({scale:1}); var outPage=outDoc.addPage([baseViewport.width,baseViewport.height]); outPage.drawImage(jpegImage,{x:0,y:0,width:baseViewport.width,height:baseViewport.height}); var pct=Math.round((i/n)*100); progressFill.style.width=pct+'%'; progressPct.textContent=pct+'%'; await new Promise(function(r){ setTimeout(r,0); }); } var outBytes=await outDoc.save(); var newSize=outBytes.byteLength||outBytes.length; triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-compressed.pdf'); var pctSaved=originalSize>0?Math.max(0,Math.round((1-newSize/originalSize)*100)):0; statsGrid.innerHTML='<div class="stat-card"><div class="stat-value">'+formatBytes(originalSize)+'</div><div class="stat-label">Original</div></div><div class="stat-card"><div class="stat-value">'+formatBytes(newSize)+'</div><div class="stat-label">Compressed</div></div><div class="stat-card"><div class="stat-value green">'+(pctSaved>0?'-'+pctSaved+'%':'—')+'</div><div class="stat-label">Saved</div></div>'; resultsSection.style.display='block'; toast(newSize>=originalSize?'This PDF is mostly text — already efficient.':'PDF compressed!'); }catch(e){ console.error(e); toast('Error compressing PDF.'); } spinner.style.display='none'; applyBtn.disabled=false; progressCard.style.display='none'; });
})();

/* ---- ORGANIZE PDF ---- */
(function(){
  var dropzone=$('#og-drop'),input=$('#og-input'),editorCard=$('#og-editor-card'),numberingCard=$('#og-numbering-card'),pageGrid=$('#og-page-grid'),applyBtn=$('#og-apply-btn'),btnText=$('#og-btn-text'),spinner=$('#og-spinner'),pdfBytes=null,fileName='document',pages=[],dragSrcIndex=null;
  wireSinglePdfDropzone(dropzone,input,async function(file){ fileName=file.name.replace(/\.[^.]+$/,''); pdfBytes=await readFileAsArrayBuffer(file); if(typeof pdfjsLib==='undefined'){ toast('PDF preview library failed to load.'); return; } try{ var loadingTask=pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}); var doc=await loadingTask.promise; var n=doc.numPages; pages=[]; pageGrid.innerHTML=''; for(var i=1;i<=n;i++){ var page=await doc.getPage(i); var viewport=page.getViewport({scale:1}); var thumbScale=Math.min(2.5,300/viewport.width); var thumbViewport=page.getViewport({scale:thumbScale}); var canvas=document.createElement('canvas'); canvas.width=Math.max(1,Math.round(thumbViewport.width)); canvas.height=Math.max(1,Math.round(thumbViewport.height)); var tctx=canvas.getContext('2d'); tctx.fillStyle='#ffffff'; tctx.fillRect(0,0,canvas.width,canvas.height); await page.render({canvasContext:tctx,viewport:thumbViewport}).promise; pages.push({originalIndex:i-1,rotation:0,removed:false,thumb:canvas.toDataURL('image/png')}); } }catch(e){ toast('Could not read that PDF.'); return; } editorCard.style.display='block'; numberingCard.style.display='block'; applyBtn.disabled=false; renderGrid(); });
  function renderGrid(){ pageGrid.innerHTML=''; pages.forEach(function(p,i){ var card=document.createElement('div'); card.className='page-card'+(p.removed?' removed':''); card.draggable=true; card.dataset.index=i; card.innerHTML='<span class="page-num">'+(i+1)+'</span><div class="page-actions"><button class="ic-rotate-btn" title="Rotate"><svg width="13" height="13"><use href="#ic-rotate"></use></svg></button><button class="ic-trash-btn" title="'+(p.removed?'Restore':'Remove')+'"><svg width="13" height="13"><use href="#'+(p.removed?'ic-undo':'ic-trash')+'"></use></svg></button></div><div class="page-thumb-wrap page-rotated-'+p.rotation+'"><img src="'+p.thumb+'" alt="Page '+(i+1)+'"></div>'; pageGrid.appendChild(card); card.querySelector('.ic-rotate-btn').addEventListener('click',function(e){ e.stopPropagation(); p.rotation=(p.rotation+90)%360; renderGrid(); }); card.querySelector('.ic-trash-btn').addEventListener('click',function(e){ e.stopPropagation(); p.removed=!p.removed; renderGrid(); }); card.addEventListener('dragstart',function(){ dragSrcIndex=i; card.classList.add('dragging'); }); card.addEventListener('dragend',function(){ card.classList.remove('dragging'); $all('.page-card',pageGrid).forEach(function(c){ c.classList.remove('drag-over'); }); }); card.addEventListener('dragover',function(e){ e.preventDefault(); card.classList.add('drag-over'); }); card.addEventListener('dragleave',function(){ card.classList.remove('drag-over'); }); card.addEventListener('drop',function(e){ e.preventDefault(); var destIndex=Number(card.dataset.index); if(dragSrcIndex===null||dragSrcIndex===destIndex) return; var moved=pages.splice(dragSrcIndex,1)[0]; pages.splice(destIndex,0,moved); dragSrcIndex=null; renderGrid(); }); }); }
  function posToCoords(pos,w,h,margin){ switch(pos){ case 'bottom-right': return {x:w-margin,y:margin,align:'right'}; case 'bottom-left': return {x:margin,y:margin,align:'left'}; case 'top-right': return {x:w-margin,y:h-margin,align:'right'}; default: return {x:w/2,y:margin,align:'center'}; } }
  applyBtn.addEventListener('click',async function(){ if(!pdfBytes) return; var kept=pages.filter(function(p){ return !p.removed; }); if(!kept.length){ toast('At least one page must remain.'); return; } spinner.style.display='block'; applyBtn.disabled=true; try{ var srcDoc=await PDFLib.PDFDocument.load(pdfBytes); var outDoc=await PDFLib.PDFDocument.create(); var indices=kept.map(function(p){ return p.originalIndex; }); var copied=await outDoc.copyPages(srcDoc,indices); var addNumbers=$('#og-numbers-on').checked,numPos=$('#og-numbers-pos').value,numStart=parseInt($('#og-numbers-start').value,10)||1,font=addNumbers?await outDoc.embedFont(PDFLib.StandardFonts.Helvetica):null; copied.forEach(function(page,i){ var rot=kept[i].rotation; if(rot) page.setRotation(PDFLib.degrees((page.getRotation().angle+rot)%360)); outDoc.addPage(page); if(addNumbers){ var w=page.getWidth(),h=page.getHeight(),coords=posToCoords(numPos,w,h,28),label=String(numStart+i),size=10,textWidth=font.widthOfTextAtSize(label,size),x=coords.align==='center'?coords.x-textWidth/2:(coords.align==='right'?coords.x-textWidth:coords.x); page.drawText(label,{x:x,y:coords.y,size:size,font:font,color:PDFLib.rgb(0.35,0.32,0.27)}); } }); var outBytes=await outDoc.save(); triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-organized.pdf'); toast('PDF saved — '+kept.length+' page'+(kept.length!==1?'s':'')+' exported!'); }catch(e){ console.error(e); toast('Error saving PDF.'); } spinner.style.display='none'; applyBtn.disabled=false; });
})();

/* Creative Studio uses a consistent light appearance. */
document.documentElement.setAttribute('data-theme','light');

/* ---- SIGN PDF ---- */
(function(){
  var dropzone=$('#sig-drop'),input=$('#sig-input'),optionsCard=$('#sig-options-card'),previewCard=$('#sig-preview-card'),applyBtn=$('#sig-apply-btn'),spinner=$('#sig-spinner'),pad=$('#sig-pad'),clearBtn=$('#sig-clear-btn'),pagesRow=$('#sig-pages-row'),sizeSlider=$('#sig-size'),sizeVal=$('#sig-size-val');
  var previewWrap=$('#sig-preview-wrap'),previewPageImg=$('#sig-preview-page'),dragBox=$('#sig-drag-box'),dragImg=$('#sig-drag-img');
  var pdfBytes=null,fileName='document',sigTarget='last',drawing=false,hasInk=false,last=null;
  var ctx=pad.getContext('2d'); ctx.lineWidth=2.6; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='#1c1714';
  // fracX/fracY = top-left corner of the signature box as a fraction (0-1) of the page preview image
  var fracX=0.62, fracY=0.78, sigRatio=180/600;

  function posFromEvent(e){ var r=pad.getBoundingClientRect(); var cx=(e.touches?e.touches[0].clientX:e.clientX),cy=(e.touches?e.touches[0].clientY:e.clientY); return {x:(cx-r.left)*(pad.width/r.width),y:(cy-r.top)*(pad.height/r.height)}; }
  function start(e){ e.preventDefault(); drawing=true; last=posFromEvent(e); }
  function move(e){ if(!drawing) return; e.preventDefault(); var p=posFromEvent(e); ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke(); last=p; hasInk=true; refreshSignatureImage(); updateApplyState(); }
  function end(){ drawing=false; }
  ['mousedown','touchstart'].forEach(function(ev){ pad.addEventListener(ev,start,{passive:false}); });
  ['mousemove','touchmove'].forEach(function(ev){ pad.addEventListener(ev,move,{passive:false}); });
  ['mouseup','mouseleave','touchend','touchcancel'].forEach(function(ev){ pad.addEventListener(ev,end); });
  clearBtn.addEventListener('click', function(){ ctx.clearRect(0,0,pad.width,pad.height); hasInk=false; updateApplyState(); });
  pagesRow.addEventListener('click', function(e){ var btn=e.target.closest('.tab'); if(!btn) return; $all('.tab',pagesRow).forEach(function(t){ t.classList.remove('active'); }); btn.classList.add('active'); sigTarget=btn.dataset.sigpages; renderPagePreview(); });
  sizeSlider.addEventListener('input', function(){ sizeVal.textContent=this.value; layoutDragBox(); });

  function updateApplyState(){ applyBtn.disabled=!(pdfBytes&&hasInk); }
  function refreshSignatureImage(){ if(!hasInk){ dragImg.removeAttribute('src'); return; } dragImg.src = pad.toDataURL('image/png'); }

  var pdfDoc=null, previewPageObj=null;
  async function renderPagePreview(){
    if(!pdfDoc) return;
    try{
      var pageIndex = sigTarget==='all' ? 0 : (pdfDoc.numPages-1);
      var page = await pdfDoc.getPage(pageIndex+1);
      var baseViewport = page.getViewport({scale:1});
      var scale = 720/baseViewport.width;
      var viewport = page.getViewport({scale:scale});
      var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
      var pctx=c.getContext('2d'); pctx.fillStyle='#ffffff'; pctx.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:pctx,viewport:viewport}).promise;
      previewPageImg.src = c.toDataURL('image/png');
      previewPageObj = {width:baseViewport.width, height:baseViewport.height};
      previewCard.style.display='block';
      layoutDragBox();
    }catch(e){ console.error(e); toast('Could not render a page preview.'); }
  }

  function layoutDragBox(){
    if(!previewPageObj) return;
    var wrapW = previewWrap.clientWidth || 720;
    var boxWpx = (parseInt(sizeSlider.value,10)/previewPageObj.width) * wrapW;
    var boxHpx = boxWpx * sigRatio;
    dragBox.style.width = boxWpx+'px';
    dragBox.style.height = boxHpx+'px';
    dragBox.style.left = (fracX*wrapW)+'px';
    dragBox.style.top = (fracY*(wrapW*(previewPageObj.height/previewPageObj.width)))+'px';
  }

  // Dragging the signature box around the preview
  var dragState=null;
  dragBox.addEventListener('pointerdown', function(e){
    e.preventDefault();
    var wrapRect=previewWrap.getBoundingClientRect();
    var boxRect=dragBox.getBoundingClientRect();
    dragState={ offsetX:e.clientX-boxRect.left, offsetY:e.clientY-boxRect.top, wrapRect:wrapRect };
    dragBox.setPointerCapture(e.pointerId);
  });
  dragBox.addEventListener('pointermove', function(e){
    if(!dragState) return;
    var wrapRect=dragState.wrapRect;
    var boxRect=dragBox.getBoundingClientRect();
    var newLeft = e.clientX - wrapRect.left - dragState.offsetX;
    var newTop = e.clientY - wrapRect.top - dragState.offsetY;
    newLeft = Math.max(0, Math.min(wrapRect.width-boxRect.width, newLeft));
    newTop = Math.max(0, Math.min(wrapRect.height-boxRect.height, newTop));
    dragBox.style.left = newLeft+'px';
    dragBox.style.top = newTop+'px';
    fracX = newLeft/wrapRect.width;
    fracY = newTop/wrapRect.height;
  });
  ['pointerup','pointercancel'].forEach(function(ev){ dragBox.addEventListener(ev, function(){ dragState=null; }); });
  window.addEventListener('resize', layoutDragBox);

  wireSinglePdfDropzone(dropzone,input,async function(file){
    fileName=file.name.replace(/\.[^.]+$/,'');
    pdfBytes=await readFileAsArrayBuffer(file);
    try{ await PDFLib.PDFDocument.load(pdfBytes); }catch(e){ toast('Could not read that PDF.'); return; }
    $('#sig-count').textContent=file.name;
    optionsCard.style.display='block';
    updateApplyState();
    try{
      if(typeof pdfjsLib==='undefined') throw new Error('PDF preview library not loaded');
      pdfDoc = await pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}).promise;
      await renderPagePreview();
    }catch(e){ console.error(e); toast('Could not render a page preview.'); }
  });

  applyBtn.addEventListener('click', async function(){
    if(!pdfBytes||!hasInk) return; if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    spinner.style.display='block'; applyBtn.disabled=true;
    try{
      var pngBlob=await canvasToBlob(pad,'image/png');
      var pngBytes=await pngBlob.arrayBuffer();
      var doc=await PDFLib.PDFDocument.load(pdfBytes);
      var sigImage=await doc.embedPng(pngBytes);
      var ratio=sigImage.height/sigImage.width;
      var targetWFrac = parseInt(sizeSlider.value,10) / (previewPageObj ? previewPageObj.width : 600); // fraction of page width
      var pages=doc.getPages();
      var targetPages=sigTarget==='all'?pages:[pages[pages.length-1]];
      targetPages.forEach(function(page){
        var w=page.getWidth(),h=page.getHeight();
        var targetW = targetWFrac*w, targetH = targetW*ratio;
        var x = fracX*w;
        var y = h - (fracY*h) - targetH; // fracY is measured from the top in the preview; PDF space is bottom-up
        page.drawImage(sigImage,{x:x,y:y,width:targetW,height:targetH});
      });
      var outBytes=await doc.save();
      triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-signed.pdf');
      toast('Signature added!');
    }catch(e){ console.error(e); toast('Error adding signature.'); }
    spinner.style.display='none'; applyBtn.disabled=false;
  });
})();

/* ---- PAGE NUMBERS PDF ---- */
(function(){
  var dropzone=$('#pn-drop'),input=$('#pn-input'),optionsCard=$('#pn-options-card'),applyBtn=$('#pn-apply-btn'),spinner=$('#pn-spinner'),sizeSlider=$('#pn-size'),sizeVal=$('#pn-size-val'),pdfBytes=null,fileName='document';
  sizeSlider.addEventListener('input', function(){ sizeVal.textContent=this.value; });
  wireSinglePdfDropzone(dropzone,input,async function(file){ fileName=file.name.replace(/\.[^.]+$/,''); pdfBytes=await readFileAsArrayBuffer(file); try{ await PDFLib.PDFDocument.load(pdfBytes); }catch(e){ toast('Could not read that PDF.'); return; } $('#pn-count').textContent=file.name; optionsCard.style.display='block'; applyBtn.disabled=false; });
  function posToCoords(pos,w,h,margin){ switch(pos){ case 'bottom-right': return {x:w-margin,y:margin,align:'right'}; case 'bottom-left': return {x:margin,y:margin,align:'left'}; case 'top-right': return {x:w-margin,y:h-margin,align:'right'}; default: return {x:w/2,y:margin,align:'center'}; } }
  applyBtn.addEventListener('click', async function(){
    if(!pdfBytes) return; if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    spinner.style.display='block'; applyBtn.disabled=true;
    try{
      var doc=await PDFLib.PDFDocument.load(pdfBytes);
      var font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      var pos=$('#pn-pos').value,start=parseInt($('#pn-start').value,10)||1,size=parseInt(sizeSlider.value,10),fmt=$('#pn-format').value;
      var pages=doc.getPages(),total=pages.length;
      pages.forEach(function(page,i){
        var w=page.getWidth(),h=page.getHeight(),coords=posToCoords(pos,w,h,26);
        var label=fmt==='n-of-total'?(String(start+i)+' of '+(start-1+total)):String(start+i);
        var textWidth=font.widthOfTextAtSize(label,size);
        var x=coords.align==='center'?coords.x-textWidth/2:(coords.align==='right'?coords.x-textWidth:coords.x);
        page.drawText(label,{x:x,y:coords.y,size:size,font:font,color:PDFLib.rgb(0.35,0.32,0.27)});
      });
      var outBytes=await doc.save();
      triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-numbered.pdf');
      toast('Page numbers added!');
    }catch(e){ console.error(e); toast('Error adding page numbers.'); }
    spinner.style.display='none'; applyBtn.disabled=false;
  });
})();

/* ---- REDACT PDF ---- */
(function(){
  var dropzone=$('#rd-drop'),input=$('#rd-input'),editorCard=$('#rd-editor-card'),canvas=$('#rd-canvas'),ctx=canvas.getContext('2d'),readout=$('#rd-readout'),applyBtn=$('#rd-apply-btn'),spinner=$('#rd-spinner'),progressCard=$('#rd-progress'),progressFill=$('#rd-progress-fill'),progressPct=$('#rd-progress-pct');
  var pdfBytes=null,fileName='document',pageCount=0,previewImg=null,regions=[],drawingRect=null;
  function render(){ ctx.clearRect(0,0,canvas.width,canvas.height); if(previewImg) ctx.drawImage(previewImg,0,0,canvas.width,canvas.height); regions.forEach(function(r){ ctx.fillStyle='#0b0b0b'; ctx.fillRect(r.x,r.y,r.w,r.h); }); if(drawingRect){ ctx.strokeStyle='#ff4d2e'; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.strokeRect(drawingRect.x,drawingRect.y,drawingRect.w,drawingRect.h); ctx.setLineDash([]); } readout.textContent=regions.length+' box'+(regions.length!==1?'es':'')+' marked'; applyBtn.disabled=regions.length===0; }
  function getPos(e){ var r=canvas.getBoundingClientRect(); return {x:Math.max(0,Math.min(canvas.width,(e.touches?e.touches[0].clientX:e.clientX)-r.left*(canvas.width/r.width))),y:Math.max(0,Math.min(canvas.height,(e.touches?e.touches[0].clientY:e.clientY)-r.top*(canvas.height/r.height)))}; }
  canvas.addEventListener('pointerdown', function(e){ if(!previewImg) return; var p=getPos(e); drawingRect={x:p.x,y:p.y,w:0,h:0,startX:p.x,startY:p.y}; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function(e){ if(!previewImg||!drawingRect) return; var p=getPos(e); drawingRect.x=Math.min(p.x,drawingRect.startX); drawingRect.y=Math.min(p.y,drawingRect.startY); drawingRect.w=Math.abs(p.x-drawingRect.startX); drawingRect.h=Math.abs(p.y-drawingRect.startY); render(); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ canvas.addEventListener(ev, function(){ if(drawingRect&&drawingRect.w>10&&drawingRect.h>10) regions.push({x:drawingRect.x,y:drawingRect.y,w:drawingRect.w,h:drawingRect.h}); drawingRect=null; render(); }); });
  $('#rd-undo-btn').addEventListener('click', function(){ regions.pop(); render(); });
  $('#rd-clear-btn').addEventListener('click', function(){ regions=[]; render(); });
  wireSinglePdfDropzone(dropzone,input,async function(file){
    fileName=file.name.replace(/\.[^.]+$/,''); regions=[]; pdfBytes=await readFileAsArrayBuffer(file);
    try{ var libDoc=await PDFLib.PDFDocument.load(pdfBytes); pageCount=libDoc.getPageCount(); }catch(e){ toast('Could not read that PDF.'); return; }
    $('#rd-count').textContent=file.name+' — '+pageCount+' page'+(pageCount!==1?'s':'');
    try{
      if(typeof pdfjsLib==='undefined') throw new Error('PDF preview library not loaded');
      var loadingTask=pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)});
      var pdfDoc=await loadingTask.promise; var page=await pdfDoc.getPage(1);
      var baseViewport=page.getViewport({scale:1}); var scale=900/baseViewport.width; var viewport=page.getViewport({scale:scale});
      var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
      await page.render({canvasContext:c.getContext('2d'),viewport:viewport}).promise;
      previewImg=c; canvas.width=c.width; canvas.height=c.height;
    }catch(e){ toast('Could not render a preview of this PDF.'); return; }
    editorCard.style.display='block'; render();
  });
  applyBtn.addEventListener('click', async function(){
    if(!pdfBytes||!regions.length) return; if(typeof pdfjsLib==='undefined'||typeof PDFLib==='undefined'){ toast('PDF libraries failed to load.'); return; }
    spinner.style.display='block'; applyBtn.disabled=true; progressCard.style.display='block';
    try{
      var loadingTask=pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)});
      var srcDoc=await loadingTask.promise; var n=srcDoc.numPages; var outDoc=await PDFLib.PDFDocument.create();
      var scaleFactor=2; // render at 2x for a crisp, still-compact flattened page
      for(var i=1;i<=n;i++){
        var page=await srcDoc.getPage(i);
        var baseViewport=page.getViewport({scale:1});
        var viewport=page.getViewport({scale:scaleFactor});
        var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
        var cctx=c.getContext('2d');
        await page.render({canvasContext:cctx,viewport:viewport}).promise;
        var scaleX=c.width/canvas.width, scaleY=c.height/canvas.height;
        cctx.fillStyle='#0b0b0b';
        regions.forEach(function(r){ cctx.fillRect(r.x*scaleX, r.y*scaleY, r.w*scaleX, r.h*scaleY); });
        var jpegBlob=await canvasToBlob(c,'image/jpeg',0.85);
        var jpegBytes=await jpegBlob.arrayBuffer();
        var jpegImage=await outDoc.embedJpg(jpegBytes);
        var outPage=outDoc.addPage([baseViewport.width,baseViewport.height]);
        outPage.drawImage(jpegImage,{x:0,y:0,width:baseViewport.width,height:baseViewport.height});
        var pct=Math.round((i/n)*100); progressFill.style.width=pct+'%'; progressPct.textContent=pct+'%';
        await new Promise(function(r){ setTimeout(r,0); });
      }
      var outBytes=await outDoc.save();
      triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-redacted.pdf');
      toast('PDF redacted!');
    }catch(e){ console.error(e); toast('Error redacting PDF.'); }
    spinner.style.display='none'; applyBtn.disabled=false; progressCard.style.display='none';
  });
})();

/* ---- EDIT PDF ---- */
(function(){
  var dropzone=$('#ep-drop'),input=$('#ep-input'),editorCard=$('#ep-editor-card'),propsCard=$('#ep-props-card'),applyBtn=$('#ep-apply-btn'),spinner=$('#ep-spinner');
  var previewWrap=$('#ep-preview-wrap'),previewPageImg=$('#ep-preview-page'),itemsLayer=$('#ep-items-layer');
  var prevBtn=$('#ep-prev-btn'),nextBtn=$('#ep-next-btn'),pageIndicator=$('#ep-page-indicator');
  var textInput=$('#ep-text-input'),fontSelect=$('#ep-font'),sizeSlider=$('#ep-size'),sizeVal=$('#ep-size-val'),colorInput=$('#ep-color'),boldBtn=$('#ep-bold-btn'),italicBtn=$('#ep-italic-btn'),deleteBtn=$('#ep-delete-item-btn');
  var pdfBytes=null,fileName='document',pdfDoc=null,pageCount=0,currentPage=0,pageDims={},itemsByPage={},selected=null,nextId=1;
  var CSS_FONT={Helvetica:'Helvetica, Arial, sans-serif',TimesRoman:'"Times New Roman", Times, serif',Courier:'"Courier New", Courier, monospace'};

  function pageItems(){ if(!itemsByPage[currentPage]) itemsByPage[currentPage]={items:[],editedRunIds:{}}; return itemsByPage[currentPage]; }

  function fracToPx(frac,total){ return frac*total; }

  function itemFontSizePx(){ var wrapW=previewWrap.clientWidth||720; return (wrapW/pageDims.wPt); } // px per pt at current preview scale

  function renderItemNode(item){
    var node=item._node || document.createElement('div');
    node.className='ep-text-item'+(item.kind==='new'?' new-item':'')+(selected===item?' selected':'');
    node.textContent=item.text;
    var pxPerPt=itemFontSizePx();
    node.style.left=(item.xFrac*previewWrap.clientWidth)+'px';
    node.style.top=(item.yFrac*previewWrap.clientHeight)+'px';
    node.style.fontFamily=CSS_FONT[item.fontFamily]||CSS_FONT.Helvetica;
    node.style.fontSize=(item.size*pxPerPt)+'px';
    node.style.color=item.color;
    node.style.fontWeight=item.bold?'700':'400';
    node.style.fontStyle=item.italic?'italic':'normal';
    if(!item._node){
      itemsLayer.appendChild(node);
      node.addEventListener('pointerdown', function(e){ e.stopPropagation(); selectItem(item); startDrag(e,item,node); });
      item._node=node;
    }
    return node;
  }

  function renderAllItems(){
    itemsLayer.innerHTML='';
    pageItems().items.forEach(function(item){ item._node=null; renderItemNode(item); });
  }

  function startDrag(e,item,node){
    var wrapRect=previewWrap.getBoundingClientRect();
    var nodeRect=node.getBoundingClientRect();
    var offX=e.clientX-nodeRect.left, offY=e.clientY-nodeRect.top;
    var moved=false;
    function move(ev){
      moved=true;
      var nl=ev.clientX-wrapRect.left-offX, nt=ev.clientY-wrapRect.top-offY;
      nl=Math.max(0,Math.min(wrapRect.width-nodeRect.width,nl));
      nt=Math.max(0,Math.min(wrapRect.height-nodeRect.height,nt));
      item.xFrac=nl/wrapRect.width; item.yFrac=nt/wrapRect.height;
      node.style.left=nl+'px'; node.style.top=nt+'px';
    }
    function up(){ document.removeEventListener('pointermove',move); document.removeEventListener('pointerup',up); }
    document.addEventListener('pointermove',move);
    document.addEventListener('pointerup',up);
  }

  function selectItem(item){
    selected=item;
    $all('.ep-text-item',itemsLayer).forEach(function(n){ n.classList.remove('selected'); });
    if(item && item._node) item._node.classList.add('selected');
    if(!item){ propsCard.style.display='none'; return; }
    propsCard.style.display='block';
    textInput.value=item.text;
    fontSelect.value=item.fontFamily;
    sizeSlider.value=item.size; sizeVal.textContent=item.size;
    colorInput.value=item.color;
    boldBtn.classList.toggle('active',item.bold);
    italicBtn.classList.toggle('active',item.italic);
    textInput.focus();
  }

  function syncSelectedFromProps(){
    if(!selected) return;
    selected.text=textInput.value||' ';
    selected.fontFamily=fontSelect.value;
    selected.size=parseInt(sizeSlider.value,10);
    selected.color=colorInput.value;
    renderItemNode(selected);
  }
  [textInput].forEach(function(el){ el.addEventListener('input', syncSelectedFromProps); });
  fontSelect.addEventListener('change', syncSelectedFromProps);
  sizeSlider.addEventListener('input', function(){ sizeVal.textContent=sizeSlider.value; syncSelectedFromProps(); });
  colorInput.addEventListener('input', syncSelectedFromProps);
  boldBtn.addEventListener('click', function(){ if(!selected) return; selected.bold=!selected.bold; boldBtn.classList.toggle('active',selected.bold); renderItemNode(selected); });
  italicBtn.addEventListener('click', function(){ if(!selected) return; selected.italic=!selected.italic; italicBtn.classList.toggle('active',selected.italic); renderItemNode(selected); });
  deleteBtn.addEventListener('click', function(){
    if(!selected) return;
    var list=pageItems().items; var idx=list.indexOf(selected);
    if(idx>=0) list.splice(idx,1);
    if(selected._node) selected._node.remove();
    if(selected._runId) delete pageItems().editedRunIds[selected._runId];
    selected=null; propsCard.style.display='none';
  });

  function guessFont(fontNameRaw){
    var n=(fontNameRaw||'').toLowerCase();
    var family = /times|serif|georgia|garamond/.test(n) ? 'TimesRoman' : (/courier|mono|consolas/.test(n) ? 'Courier' : 'Helvetica');
    var bold=/bold|black|heavy|semibold/.test(n);
    var italic=/italic|oblique/.test(n);
    return {family:family,bold:bold,italic:italic};
  }

  var currentTextRuns=[]; // hit-target metadata for the current page

  async function buildHitTargets(){
    itemsLayer.querySelectorAll('.ep-existing-hit').forEach(function(n){ n.remove(); });
    currentTextRuns=[];
    try{
      var page=await pdfDoc.getPage(currentPage+1);
      var content=await page.getTextContent();
      var wrapW=previewWrap.clientWidth||720, wrapH=previewWrap.clientHeight||wrapW*(pageDims.hPt/pageDims.wPt);
      content.items.forEach(function(it,i){
        if(!it.str || !it.str.trim()) return;
        var tx=it.transform;
        var glyphH = it.height || Math.hypot(tx[2],tx[3]) || (Math.abs(tx[0])||10);
        var x0=tx[4], y0=tx[5];
        var w=it.width || (Math.abs(tx[0])*it.str.length*0.5);
        var pdfX=x0, pdfYtop=pageDims.hPt-(y0+glyphH*0.85); // approx top of glyph box, PDF is bottom-up
        var run={ id:'r'+i, str:it.str, xFrac:pdfX/pageDims.wPt, yFrac:pdfYtop/pageDims.hPt, wFrac:w/pageDims.wPt, hFrac:(glyphH*1.05)/pageDims.hPt, fontName: (content.styles && content.styles[it.fontName] && content.styles[it.fontName].fontFamily) || it.fontName, sizePt: glyphH };
        currentTextRuns.push(run);
        var hit=document.createElement('div');
        hit.className='ep-existing-hit';
        hit.style.left=(run.xFrac*wrapW)+'px'; hit.style.top=(run.yFrac*wrapH)+'px';
        hit.style.width=Math.max(6,run.wFrac*wrapW)+'px'; hit.style.height=Math.max(6,run.hFrac*wrapH)+'px';
        hit.addEventListener('click', function(e){ e.stopPropagation(); onExistingTextClick(run); });
        itemsLayer.appendChild(hit);
      });
    }catch(e){ console.error(e); }
  }

  function onExistingTextClick(run){
    var pi=pageItems();
    if(pi.editedRunIds[run.id]){ selectItem(pi.editedRunIds[run.id]); return; }
    var g=guessFont(run.fontName);
    var item={ id:nextId++, kind:'edit', text:run.str, fontFamily:g.family, size:Math.max(6,Math.round(run.sizePt))||14, color:'#1c1714', bold:g.bold, italic:g.italic, xFrac:run.xFrac, yFrac:run.yFrac, wFracOrig:run.wFrac, hFracOrig:run.hFrac, _runId:run.id };
    pi.editedRunIds[run.id]=item;
    pi.items.push(item);
    renderItemNode(item);
    selectItem(item);
  }

  previewWrap.addEventListener('click', function(e){
    if(e.target!==previewWrap && e.target!==previewPageImg && e.target!==itemsLayer) return; // clicked on an item/hit target, handled elsewhere
    var wrapRect=previewWrap.getBoundingClientRect();
    var xFrac=(e.clientX-wrapRect.left)/wrapRect.width, yFrac=(e.clientY-wrapRect.top)/wrapRect.height;
    var item={ id:nextId++, kind:'new', text:'New text', fontFamily:'Helvetica', size:14, color:'#1c1714', bold:false, italic:false, xFrac:xFrac, yFrac:yFrac };
    pageItems().items.push(item);
    renderItemNode(item);
    selectItem(item);
  });

  async function renderPage(){
    var page=await pdfDoc.getPage(currentPage+1);
    var baseViewport=page.getViewport({scale:1});
    pageDims={wPt:baseViewport.width,hPt:baseViewport.height};
    var scale=800/baseViewport.width;
    var viewport=page.getViewport({scale:scale});
    var c=document.createElement('canvas'); c.width=Math.round(viewport.width); c.height=Math.round(viewport.height);
    var cctx=c.getContext('2d'); cctx.fillStyle='#ffffff'; cctx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:cctx,viewport:viewport}).promise;
    previewPageImg.src=c.toDataURL('image/png');
    pageIndicator.textContent='Page '+(currentPage+1)+' of '+pageCount;
    prevBtn.disabled=currentPage===0; nextBtn.disabled=currentPage===pageCount-1;
    selected=null; propsCard.style.display='none';
    await new Promise(function(resolve){
      if(previewPageImg.complete) return resolve();
      previewPageImg.onload=function(){ resolve(); };
    });
    await new Promise(function(r){ requestAnimationFrame(r); });
    renderAllItems();
    await buildHitTargets();
  }

  prevBtn.addEventListener('click', function(){ if(currentPage>0){ currentPage--; renderPage(); } });
  nextBtn.addEventListener('click', function(){ if(currentPage<pageCount-1){ currentPage++; renderPage(); } });

  wireSinglePdfDropzone(dropzone,input,async function(file){
    fileName=file.name.replace(/\.[^.]+$/,'');
    pdfBytes=await readFileAsArrayBuffer(file);
    try{ var libDoc=await PDFLib.PDFDocument.load(pdfBytes); pageCount=libDoc.getPageCount(); }catch(e){ toast('Could not read that PDF.'); return; }
    $('#ep-count').textContent=file.name+' — '+pageCount+' page'+(pageCount!==1?'s':'');
    try{
      if(typeof pdfjsLib==='undefined') throw new Error('PDF preview library not loaded');
      pdfDoc=await pdfjsLib.getDocument({isEvalSupported:false,data:pdfBytes.slice(0)}).promise;
    }catch(e){ toast('Could not read that PDF.'); return; }
    currentPage=0; itemsByPage={}; selected=null; nextId=1;
    editorCard.style.display='block'; applyBtn.disabled=false;
    await renderPage();
  });

  function pdfLibFontName(family,bold,italic){
    if(family==='TimesRoman') return bold&&italic?'TimesRomanBoldItalic':bold?'TimesRomanBold':italic?'TimesRomanItalic':'TimesRoman';
    if(family==='Courier') return bold&&italic?'CourierBoldOblique':bold?'CourierBold':italic?'CourierOblique':'Courier';
    return bold&&italic?'HelveticaBoldOblique':bold?'HelveticaBold':italic?'HelveticaOblique':'Helvetica';
  }
  function hexToRgb01(hex){ hex=hex.replace('#',''); return {r:parseInt(hex.substr(0,2),16)/255,g:parseInt(hex.substr(2,2),16)/255,b:parseInt(hex.substr(4,2),16)/255}; }

  applyBtn.addEventListener('click', async function(){
    if(!pdfBytes) return;
    var anyItems=Object.keys(itemsByPage).some(function(k){ return itemsByPage[k].items.length>0; });
    if(!anyItems){ toast('Add or edit some text first.'); return; }
    if(typeof PDFLib==='undefined'){ toast('PDF library failed to load.'); return; }
    spinner.style.display='block'; applyBtn.disabled=true;
    try{
      var doc=await PDFLib.PDFDocument.load(pdfBytes);
      var pages=doc.getPages();
      var fontCache={};
      async function getFont(family,bold,italic){ var key=pdfLibFontName(family,bold,italic); if(!fontCache[key]) fontCache[key]=await doc.embedFont(PDFLib.StandardFonts[key]); return fontCache[key]; }
      for(var pi in itemsByPage){
        var pageIndex=parseInt(pi,10);
        var page=pages[pageIndex];
        var w=page.getWidth(),h=page.getHeight();
        var items=itemsByPage[pi].items;
        for(var i=0;i<items.length;i++){
          var item=items[i];
          var font=await getFont(item.fontFamily,item.bold,item.italic);
          var rgb=hexToRgb01(item.color);
          if(item.kind==='edit'){
            var bx=item.xFrac*w, by=h-(item.yFrac*h)-(item.hFracOrig*h), bw=item.wFracOrig*w, bh=item.hFracOrig*h;
            page.drawRectangle({x:bx-1,y:by-1,width:bw+2,height:bh+2,color:PDFLib.rgb(1,1,1)});
            page.drawText(item.text,{x:bx,y:by+bh*0.18,size:item.size,font:font,color:PDFLib.rgb(rgb.r,rgb.g,rgb.b)});
          } else {
            var nx=item.xFrac*w, ny=h-(item.yFrac*h)-item.size;
            page.drawText(item.text,{x:nx,y:ny,size:item.size,font:font,color:PDFLib.rgb(rgb.r,rgb.g,rgb.b)});
          }
        }
      }
      var outBytes=await doc.save();
      triggerDownload(new Blob([outBytes],{type:'application/pdf'}),fileName+'-edited.pdf');
      toast('PDF saved!');
    }catch(e){ console.error(e); toast('Error saving PDF.'); }
    spinner.style.display='none'; applyBtn.disabled=false;
  });
})();

/* ---- NYKAA LABEL CLEANER ---- */
(function(){
  var input=$('#nk-input'),btn=$('#nk-btn'),busy=false,out=null,outName='';
  const review=$('#nk-review'), report=$('#nk-report'), confirmReview=$('#nk-confirm'), preview=$('#nk-preview');
  let previewURL;
  preview.onclick=()=>{if(!out)return;if(!previewURL)previewURL=URL.createObjectURL(out);window.open(previewURL,'_blank','noopener,noreferrer')};
  confirmReview.onchange=()=>{btn.disabled=!out||!confirmReview.checked};
  function isShippingInvoice(text){
    var s=text.replace(/\s/g,'').toUpperCase();
    return s.indexOf('TAXINVOICE')>-1 && s.indexOf('SHIPPINGCHARGES')>-1 && s.indexOf('996819')>-1 && s.indexOf('ITEM(S)INTHEBOX')===-1;
  }
  function progress(p){ $('#nk-fill').style.width=p+'%'; $('#nk-pct').textContent=p+'%'; }
  btn.addEventListener('click',function(){ if(out) triggerDownload(out,outName); });
  wireSinglePdfDropzone($('#nk-drop'),input,async function(file){
    if(busy){ toast('Please wait for the current file to finish.'); return; }
    if(typeof pdfjsLib==='undefined'||typeof PDFLib==='undefined'){ toast('PDF libraries failed to load.'); return; }
    busy=true; out=null; btn.disabled=true; progress(0);
    if(previewURL) URL.revokeObjectURL(previewURL);
    previewURL=null;preview.disabled=true;confirmReview.checked=false;review.hidden=true;
    report.textContent='';
    const flags=[],removedPages=[];
    $('#nk-progress').style.display='block'; $('#nk-results').style.display='none';
    $('#nk-count').textContent=file.name;
    var doc=null;
    try{
      var bytes=await readFileAsArrayBuffer(file);
      doc=await pdfjsLib.getDocument({isEvalSupported:false,data:bytes.slice(0)}).promise;
      var total=doc.numPages,keep=[],orders=[],cur=null,unread=0;
      for(var n=1;n<=total;n++){
        var page=await doc.getPage(n);
        var content=await page.getTextContent();
        var strs=content.items.map(function(i){ return i.str; });
        var text=strs.join('');
        if(!text.trim()) flags.push(n);
        if(isShippingInvoice(text)) removedPages.push(n); else {
          var isInvoice=text.replace(/\s/g,'').toUpperCase().indexOf('TAXINVOICE')>-1;
          if(!cur||(!isInvoice&&cur.hasInvoice)){ cur={pages:[],hasInvoice:false,multi:false}; orders.push(cur); }
          cur.pages.push(n-1);
          if(isInvoice){
            cur.hasInvoice=true;
            // each product row reads: HSN code, Qty, Unit price
            var row=/(?:^|\s)\d{6,8}\s+(\d{1,3})\s+[\d,]+\.\d{2}/g,line=strs.join(' ').replace(/\s+/g,' '),m,found=0;
            while((m=row.exec(line))){ found++; if(+m[1]>=2) cur.multi=true; }
            if(!found){unread++;flags.push(n);}
          }
        }
        page.cleanup();
        progress(Math.round(n/total*100));
      }
      var last=orders.filter(function(o){ return o.multi; });
      orders.filter(function(o){ return !o.multi; }).concat(last).forEach(function(o){ keep=keep.concat(o.pages); });
      var removed=total-keep.length;
      $('#nk-stats').innerHTML=[[total,'Total pages'],[removed,'Shipping invoices removed'],[keep.length,'Pages kept'],[last.length,'Qty 2+ orders moved to end'],[unread,'Invoices with unreadable qty']].map(function(x){ return '<div class="stat-card"><div class="stat-value">'+x[0]+'</div><div class="stat-label">'+x[1]+'</div></div>'; }).join('');
      $('#nk-results').style.display='block';
      report.textContent=['Shipping invoice pages removed: '+(removedPages.join(', ')||'none'),
        'Output page order: '+(keep.map(i=>i+1).join(', ')||'none'),
        'Check quantities or missing text on pages: '+(flags.join(', ')||'none')].join('\n');
      if(flags.length===total){toast('Unable to classify these pages reliably. Check the original PDF.');}
      else 
      if(!removed&&!last.length){ toast('Nothing to change in this PDF.'); }
      else if(!keep.length){ toast('Every page is a shipping invoice, nothing to save.'); }
      else {
        var src=await PDFLib.PDFDocument.load(bytes);
        var dst=await PDFLib.PDFDocument.create();
        (await dst.copyPages(src,keep)).forEach(function(p){ dst.addPage(p); });
        out=new Blob([await dst.save()],{type:'application/pdf'});
        outName=file.name.replace(/\.pdf$/i,'')+'-cleaned.pdf';
        preview.disabled=false;review.hidden=!flags.length;btn.disabled=!!flags.length;
        toast(flags.length?'Review the flagged pages before downloading.':'Removed '+removed+' shipping invoices, moved '+last.length+' orders to the end.');
      }
    }catch(e){ console.error(e); toast('Could not clean that PDF.'); }
    if(doc) doc.destroy();
    $('#nk-progress').style.display='none'; busy=false;
  });
})();

/* ---- NAV SCROLL ---- */
(function(){ var nav=$('#mainNav'); if(!nav) return; var ticking=false; window.addEventListener('scroll',function(){ if(ticking) return; ticking=true; requestAnimationFrame(function(){ nav.classList.toggle('scrolled',window.scrollY>12); ticking=false; }); }); })();

/* ---- FOOTER LINKS ---- */
(function(){ $all('[data-card-link]').forEach(function(el){ el.addEventListener('click',function(e){ e.preventDefault(); var key=el.dataset.cardLink; if(CARD_META[key]) openTool(key); }); }); })();

/* ===== LEGAL / COMPANY PAGES ===== */
(function(){
  var overlay = $('#legalOverlay'), body = $('#legalBody'), closeBtn = $('#legalCloseBtn');
  var SITE_NAME = 'Proofsheet';
  var CONTACT_EMAIL = 'hello@proofsheet.app';
  var LAST_UPDATED = 'June 30, 2026';

  var PAGES = {
    about: function(){
      return '<h2>About Us</h2>'+
        '<p class="legal-meta">Who we are</p>'+
        '<p>'+SITE_NAME+' is a free collection of browser-based tools for editing images and PDFs in bulk — compress, resize, crop, watermark, convert, merge, split, remove backgrounds, and upscale, without uploading a single file to a server.</p>'+
        '<h3>Why we built it</h3>'+
        '<p>Most online file tools route your documents through a server somewhere, which is slow, raises privacy questions, and often comes with size limits or paywalls. We wanted a faster, more private alternative: every tool here runs entirely in your browser using JavaScript, WebAssembly, and (for AI features like background removal and upscaling) on-device machine learning models.</p>'+
        '<h3>How it works</h3>'+
        '<p>Your files never leave your device. Processing happens locally using your browser\'s own resources, and nothing is stored on our servers because nothing is ever sent to them.</p>'+
        '<h3>Get in touch</h3>'+
        '<p>Questions, feedback, or bug reports are welcome — see our <a href="#" class="legal-mail" data-legal-link="contact">Contact page</a>.</p>';
    },
    contact: function(){
      return '<h2>Contact Us</h2>'+
        '<p class="legal-meta">We read every message</p>'+
        '<p>Have a question, found a bug, or want to suggest a new tool? Reach out any time:</p>'+
        '<p><strong>Email:</strong> <a class="legal-mail" href="mailto:'+CONTACT_EMAIL+'">'+CONTACT_EMAIL+'</a></p>'+
        '<h3>What to include</h3>'+
        '<ul>'+
          '<li>Which tool you were using (e.g. Compress, Remove BG, Upscale)</li>'+
          '<li>Your browser and operating system</li>'+
          '<li>A short description of what happened, and what you expected instead</li>'+
        '</ul>'+
        '<p>We typically reply within 2–3 business days. For press or partnership inquiries, please use the same address with "Press" or "Partnership" in the subject line.</p>';
    },
    faq: function(){
      var items = [
        ['Is '+SITE_NAME+' really free?', 'Yes. Every tool on this site is free to use, with no account, watermark, or hidden file limits.'],
        ['Do you upload or store my files?', 'No. All processing — compression, resizing, cropping, background removal, upscaling, PDF merging, and so on — happens locally in your browser. Your files are never sent to a server.'],
        ['Why do some tools (Remove BG, Upscale) need to download a model?', 'Those tools use on-device AI models (run via Transformers.js) instead of a cloud API, so the first use downloads a small model file from a public model host and caches it in your browser. After that, it runs instantly offline.'],
        ['Why did a tool say "Something went wrong"?', 'AI-powered tools depend on your browser being able to reach the model host. If that fails (offline, a firewall, or an ad-blocker blocking the request), the Upscale tool will automatically fall back to a high-quality local resize instead of failing outright. Other tools, try reloading the page or using a different browser.'],
        ['Which browsers are supported?', 'Recent versions of Chrome, Edge, Firefox, and Safari all work. AI-powered tools (Remove BG, Upscale) perform best in Chrome or Edge.'],
        ['Is there a file size limit?', 'There\'s no artificial limit imposed by us — the practical limit is your device\'s available memory, since everything runs locally.'],
        ['Do you support batch / bulk processing?', 'Most tools are built with bulk workflows in mind — process one file at a time, repeatedly, with no upload wait between each one.']
      ];
      var html = '<h2>Frequently Asked Questions</h2><p class="legal-meta">Common questions about '+SITE_NAME+'</p>';
      items.forEach(function(it){ html += '<div class="legal-faq-item"><h3>'+it[0]+'</h3><p>'+it[1]+'</p></div>'; });
      return html;
    },
    privacy: function(){
      return '<h2>Privacy Policy</h2>'+
        '<p class="legal-meta">Last updated: '+LAST_UPDATED+'</p>'+
        '<p>This Privacy Policy explains how '+SITE_NAME+' ("we", "us") handles information when you use this website.</p>'+
        '<h3>Your files</h3>'+
        '<p>All file processing (compressing, resizing, cropping, watermarking, converting, merging, splitting, removing backgrounds, upscaling, etc.) happens entirely within your own browser. We do not upload, receive, view, or store the images or PDFs you process — they never leave your device.</p>'+
        '<h3>On-device AI models</h3>'+
        '<p>Some tools (such as Remove Background and Upscale Image) download a machine-learning model from a third-party model host (e.g. Hugging Face) the first time they\'re used, and cache it in your browser for future use. This download includes only the model file itself, not your images.</p>'+
        '<h3>Cookies and similar technologies</h3>'+
        '<p>We may use cookies, local storage, and similar technologies for essential site functionality, to remember your preferences, and for analytics and advertising purposes.</p>'+
        '<h3>Advertising</h3>'+
        '<p>This site may display advertisements served by third-party advertising companies, such as Google. These companies may use cookies or similar technologies to serve ads based on your prior visits to this and other websites. You can opt out of personalized advertising by visiting Google\'s Ads Settings, or by visiting <a class="legal-mail" href="https://www.aboutads.info" target="_blank" rel="noopener">www.aboutads.info</a>.</p>'+
        '<h3>Analytics</h3>'+
        '<p>We may use analytics services to understand how visitors use the site in aggregate (e.g. which pages are visited, browser/device type). This data is not linked to the files you process, which never reach our servers.</p>'+
        '<h3>Information we may collect</h3>'+
        '<ul>'+
          '<li>Standard server log data (IP address, browser type, pages visited, timestamps)</li>'+
          '<li>Information you voluntarily provide when contacting us, such as your email address</li>'+
        '</ul>'+
        '<h3>Children\'s privacy</h3>'+
        '<p>This site is not directed at children under 13, and we do not knowingly collect personal information from children.</p>'+
        '<h3>Changes to this policy</h3>'+
        '<p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated "last updated" date.</p>'+
        '<h3>Contact</h3>'+
        '<p>Questions about this policy? Email us at <a class="legal-mail" href="mailto:'+CONTACT_EMAIL+'">'+CONTACT_EMAIL+'</a>.</p>';
    },
    terms: function(){
      return '<h2>Terms of Service</h2>'+
        '<p class="legal-meta">Last updated: '+LAST_UPDATED+'</p>'+
        '<p>By using '+SITE_NAME+' ("the site"), you agree to these Terms of Service. If you do not agree, please do not use the site.</p>'+
        '<h3>Use of the service</h3>'+
        '<p>'+SITE_NAME+' provides free, browser-based tools for editing images and PDF files. The tools are provided "as is" for personal and commercial use, without warranty of any kind, express or implied.</p>'+
        '<h3>Your content</h3>'+
        '<p>You retain full ownership of any files you process using this site. Since processing happens locally in your browser, we never receive, store, or have access to your files.</p>'+
        '<p>You are solely responsible for ensuring you have the right to use, edit, and process any files you upload to the tools on this site.</p>'+
        '<h3>Acceptable use</h3>'+
        '<ul>'+
          '<li>Do not use the site for any unlawful purpose, or to process content that infringes others\' rights.</li>'+
          '<li>Do not attempt to disrupt, overload, or reverse-engineer the site or its infrastructure.</li>'+
        '</ul>'+
        '<h3>Third-party services</h3>'+
        '<p>Some tools download open-source AI models from third-party hosts to run locally in your browser. We are not responsible for the availability or content of these third-party services.</p>'+
        '<h3>Limitation of liability</h3>'+
        '<p>To the fullest extent permitted by law, '+SITE_NAME+' and its operators shall not be liable for any indirect, incidental, or consequential damages arising from your use of the site or its tools.</p>'+
        '<h3>Changes</h3>'+
        '<p>We may update these Terms from time to time. Continued use of the site after changes are posted constitutes acceptance of the revised Terms.</p>'+
        '<h3>Contact</h3>'+
        '<p>Questions about these Terms? Email <a class="legal-mail" href="mailto:'+CONTACT_EMAIL+'">'+CONTACT_EMAIL+'</a>.</p>';
    },
    disclaimer: function(){
      return '<h2>Disclaimer</h2>'+
        '<p class="legal-meta">Last updated: '+LAST_UPDATED+'</p>'+
        '<p>The tools on '+SITE_NAME+' are provided for general informational and productivity purposes. While we aim for accuracy and reliability, we make no guarantees about the results of any tool, including AI-powered tools such as Remove Background and Upscale Image, which may occasionally produce imperfect results or fall back to simpler processing methods if an AI model is unavailable.</p>'+
        '<p>You are responsible for keeping your own backups of original files before editing them. We are not liable for any loss of data resulting from use of this site.</p>'+
        '<p>This site may contain links to third-party websites or services (including advertisements). We do not control and are not responsible for the content or practices of any linked third-party site.</p>';
    }
  };

  function openLegal(key){
    var fn = PAGES[key];
    if(!fn) return;
    body.innerHTML = fn();
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    overlay.scrollTop = 0;
  }
  function closeLegal(){
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  $all('[data-legal-link]').forEach(function(el){
    el.addEventListener('click', function(e){
      e.preventDefault();
      openLegal(el.dataset.legalLink);
    });
  });
  // Links inside modal content (e.g. "see our Contact page") use the same attribute.
  body.addEventListener('click', function(e){
    var t = e.target.closest('[data-legal-link]');
    if(t){ e.preventDefault(); openLegal(t.dataset.legalLink); }
  });
  closeBtn.addEventListener('click', closeLegal);
  overlay.addEventListener('click', function(e){ if(e.target === overlay) closeLegal(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && overlay.classList.contains('open')) closeLegal(); });
})();

/* ---- PROOF STRIP ANIMATION ---- */
(function(){ var frames=$all('#proofStrip .proof-frame'); if(!frames.length) return; var i=0; function tick(){ frames.forEach(function(f){ f.classList.remove('done'); }); var stop=Math.min(i%(frames.length+2),frames.length); for(var j=0;j<stop;j++) frames[j].classList.add('done'); i++; if(i%(frames.length+2)===0) i=0; } tick(); setInterval(tick,900); })();

/* ---- INIT ---- */
/* ---- SEARCH ---- */
function initSearch(){
  var input = $('#toolSearch');
  if(!input) return;
  input.addEventListener('input', function(){
    var q = input.value.trim().toLowerCase();
    var cards = $all('.tool-card');
    var shown = 0;
    var activeFilter = (document.querySelector('#filterTabs .tab.active')||{}).dataset && document.querySelector('.tab.active').dataset.filter || 'all';
    cards.forEach(function(c){
      var title = (c.querySelector('.card-title')||{}).textContent||'';
      var desc = (c.querySelector('.card-desc')||{}).textContent||'';
      var cat = c.dataset.category||'';
      var matchesSearch = !q || title.toLowerCase().includes(q) || desc.toLowerCase().includes(q) || cat.toLowerCase().includes(q);
      var matchesFilter = currentMode!=='image' || activeFilter==='all' || cat===activeFilter;
      var visible = matchesSearch && matchesFilter;
      c.style.display = visible ? '' : 'none';
      if(visible) shown++;
    });
    var featuredWrap = $('#featuredWrap');
    if(featuredWrap) featuredWrap.style.display = (q || currentMode==='pdf') ? 'none' : '';
    var empty = $('#searchEmpty');
    if(empty) empty.classList.toggle('show', shown===0);
  });
}

/* ---- FEATURED CARD CLICKS ---- */
function initFeaturedCards(){
  $all('.featured-card').forEach(function(card){
    card.addEventListener('click', function(){
      var key = card.dataset.key;
      if(key) openTool(key);
    });
  });
}

/* ---- QR CODE TOOL ---- */
/* Loads the qrcodegen library on demand and caches the promise, so the tool
   never races against a still-loading <script> tag. Falls back gracefully
   if the CDN can't be reached. */
var _qrLibPromise = null;
var QR_LIB_SOURCES = [
  'https://cdn.jsdelivr.net/npm/qrcode-generator/qrcode.js',
  'https://unpkg.com/qrcode-generator/qrcode.js',
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];
function loadScriptOnce(src){
  return new Promise(function(resolve, reject){
    var s = document.createElement('script');
    s.src = src;
    s.onload = function(){ resolve(); };
    s.onerror = function(){ reject(new Error('failed to load '+src)); };
    document.head.appendChild(s);
  });
}
function loadQrLib(){
  if(_qrLibPromise) return _qrLibPromise;
  _qrLibPromise = (function tryLoad(i){
    if(typeof qrcode !== 'undefined') return Promise.resolve(qrcode);
    if(i >= QR_LIB_SOURCES.length) return Promise.reject(new Error('qrcode-generator failed to load'));
    return loadScriptOnce(QR_LIB_SOURCES[i]).then(function(){
      if(typeof qrcode !== 'undefined') return qrcode;
      return tryLoad(i+1);
    }).catch(function(){ return tryLoad(i+1); });
  })(0);
  return _qrLibPromise;
}

function initQrTool(){
  var view = $('#view-qrcode');
  if(!view) return;
  var textEl = $('#qr-text');
  var fgEl = $('#qr-fg');
  var bgEl = $('#qr-bg');
  var sizeEl = $('#qr-size');
  var eccEl = $('#qr-ecc');
  var canvas = $('#qr-canvas');
  var downloadBtn = $('#qr-download-btn');
  var renderToken = 0;

  function currentSettings(){
    return {
      text: textEl.value || 'https://bug-builds.github.io/Edit-images-and-pdf-tool/',
      fg: fgEl.value || '#000000',
      bg: bgEl.value || '#ffffff',
      size: Math.min(2000, Math.max(120, parseInt(sizeEl.value,10) || 600)),
      ecc: (eccEl && eccEl.value) || 'M'
    };
  }

  function renderQr(){
    var s = currentSettings();
    var myToken = ++renderToken;
    drawLoadingState(canvas, s.bg);
    drawQrOnCanvas(canvas, s.text, s.fg, s.bg, s.size, s.ecc).catch(function(){
      if(myToken===renderToken) drawErrorState(canvas, s.fg, s.bg);
    });
  }

  [textEl,fgEl,bgEl,sizeEl,eccEl].forEach(function(el){ if(el) el.addEventListener('input', renderQr); });
  downloadBtn.addEventListener('click', function(){
    var s = currentSettings();
    var off = document.createElement('canvas');
    downloadBtn.disabled = true;
    drawQrOnCanvas(off, s.text, s.fg, s.bg, s.size, s.ecc).then(function(){
      off.toBlob(function(blob){ downloadBtn.disabled=false; triggerDownload(blob,'qrcode.png'); },'image/png');
    }).catch(function(){ downloadBtn.disabled=false; toast('Could not generate the QR code — check your connection and try again.'); });
  });

  renderQr();
}

function drawLoadingState(canvas, bg){
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = bg || '#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#938c79'; ctx.font = '12px "Inter", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Generating…', canvas.width/2, canvas.height/2);
}
function drawErrorState(canvas, fg, bg){
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = bg || '#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = fg || '#1c1714'; ctx.font = '13px "Inter", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('QR preview unavailable', canvas.width/2, canvas.height/2 - 8);
  ctx.font = '11px "Inter", sans-serif'; ctx.fillStyle = '#938c79';
  ctx.fillText('Check your connection & try again', canvas.width/2, canvas.height/2 + 12);
}

/* Draws a real, scannable QR code (with quiet zone) onto the given canvas. */
function drawQrOnCanvas(canvas, text, fg, bg, size, ecc){
  return generateQrMatrix(text, ecc).then(function(matrix){
    var modules = matrix.length;
    var border = 4; // quiet zone, required for reliable scanning
    var total = modules + border*2;
    canvas.width = canvas.height = size;
    var ctx = canvas.getContext('2d');
    var cell = size / total;
    ctx.fillStyle = bg; ctx.fillRect(0,0,size,size);
    ctx.fillStyle = fg;
    for(var r=0;r<modules;r++){
      for(var c=0;c<modules;c++){
        if(matrix[r][c]){
          var x = (c+border)*cell, y = (r+border)*cell;
          ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  });
}

/* QR matrix generator using the qrcode-generator library (loaded on demand, cached). */
function generateQrMatrix(text, ecc){
  return loadQrLib().then(function(qrcodeLib){
    var ECC_MAP = {L:'L', M:'M', Q:'Q', H:'H'};
    var data = text || ' ';
    var qr, lastErr;
    for(var typeNumber=0; typeNumber<=40; typeNumber++){
      try{
        qr = qrcodeLib(typeNumber, ECC_MAP[ecc] || 'M');
        qr.addData(data);
        qr.make();
        lastErr = null;
        break;
      }catch(e){ lastErr = e; qr = null; }
    }
    if(!qr) throw lastErr || new Error('Could not generate QR code');
    var size = qr.getModuleCount();
    var matrix = [];
    for(var r=0;r<size;r++){
      matrix[r]=[];
      for(var c=0;c<size;c++) matrix[r][c]=qr.isDark(r,c);
    }
    return matrix;
  });
}

/* ---- PALETTE EXTRACTOR ---- */
function initPaletteTool(){
  var view = $('#view-palette');
  if(!view) return;
  var drop = $('#palette-drop');
  var input = $('#palette-input');
  var resultCard = $('#palette-result-card');
  var countEl = $('#palette-count');
  var countVal = $('#palette-count-val');
  var swatchGrid = $('#palette-swatches');
  var currentImg = null;

  function setupDrop(){
    drop.addEventListener('click',function(){ input.click(); });
    drop.addEventListener('dragover',function(e){ e.preventDefault(); drop.classList.add('drag-over'); });
    drop.addEventListener('dragleave',function(){ drop.classList.remove('drag-over'); });
    drop.addEventListener('drop',function(e){ e.preventDefault(); drop.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });
    input.addEventListener('change',function(){ handleFile(input.files[0]); input.value=''; });
  }

  function handleFile(file){
    if(!file||!file.type.startsWith('image/')) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function(){
      currentImg = img;
      resultCard.style.display = '';
      extractAndRender();
    };
    img.src = url;
  }

  function extractAndRender(){
    if(!currentImg) return;
    var count = parseInt(countEl.value)||6;
    var colors = extractColors(currentImg, count);
    swatchGrid.innerHTML = colors.map(function(c){
      return '<div class="swatch" onclick="copyHex(\''+c+'\')"><div class="swatch-color" style="background:'+c+'"></div><div class="swatch-label">'+c+'<svg><use href="#ic-download"></use></svg></div></div>';
    }).join('');
  }

  countEl.addEventListener('input',function(){ countVal.textContent=countEl.value; extractAndRender(); });

  $('#palette-copy-btn').addEventListener('click',function(){
    var colors = $all('.swatch-label',swatchGrid);
    var text = Array.from(colors).map(function(el){ return el.textContent.trim(); }).join(', ');
    navigator.clipboard.writeText(text).then(function(){ toast('Copied as CSS!'); }).catch(function(){});
  });

  $('#palette-download-btn').addEventListener('click',function(){
    var swatches = $all('.swatch',swatchGrid);
    if(!swatches.length) return;
    var n = swatches.length;
    var sw = 160, sh = 100, pad = 16, rows = Math.ceil(n/4), cols = Math.min(n,4);
    var off = document.createElement('canvas');
    off.width = cols*(sw+pad)+pad; off.height = rows*(sh+pad)+pad;
    var ctx = off.getContext('2d');
    ctx.fillStyle='#f5f4f2'; ctx.fillRect(0,0,off.width,off.height);
    swatches.forEach(function(sw_el,i){
      var c = sw_el.querySelector('.swatch-color');
      var hex = sw_el.querySelector('.swatch-label').textContent.trim();
      var col = i%4, row = Math.floor(i/4);
      var x=pad+col*(sw+pad), y=pad+row*(sh+pad);
      ctx.fillStyle=c.style.background; ctx.fillRect(x,y,sw,sh-24);
      ctx.fillStyle='#222'; ctx.font='bold 13px monospace';
      ctx.fillText(hex, x+8, y+sh-6);
    });
    off.toBlob(function(b){ triggerDownload(b,'palette.png'); },'image/png');
  });

  setupDrop();
}

window.copyHex = function(hex){
  navigator.clipboard.writeText(hex).then(function(){ toast('Copied '+hex); }).catch(function(){});
};

/* Dominant color extraction from canvas sampling */
function extractColors(img, count){
  var canvas = document.createElement('canvas');
  var MAX = 120;
  var scale = Math.min(1, MAX/Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height = Math.max(1,Math.round(img.naturalHeight*scale));
  var ctx = canvas.getContext('2d');
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  var data = ctx.getImageData(0,0,canvas.width,canvas.height).data;
  // Sample pixels and bucket into reduced color space
  var buckets = {};
  var step = 4; // sample every 4th pixel
  for(var i=0;i<data.length;i+=4*step){
    var r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
    if(a<128) continue;
    // Reduce to 5-bit per channel (32 buckets per channel)
    var kr=Math.round(r/8)*8, kg=Math.round(g/8)*8, kb=Math.round(b/8)*8;
    var key=kr+','+kg+','+kb;
    buckets[key]=(buckets[key]||0)+1;
  }
  // Sort by frequency and pick top N, ensuring diversity
  var sorted = Object.entries(buckets).sort(function(a,b){ return b[1]-a[1]; });
  var chosen = [];
  outer: for(var j=0;j<sorted.length && chosen.length<count;j++){
    var parts = sorted[j][0].split(',').map(Number);
    // Ensure min distance from already chosen colors
    for(var k=0;k<chosen.length;k++){
      var dr=chosen[k][0]-parts[0],dg=chosen[k][1]-parts[1],db=chosen[k][2]-parts[2];
      if(Math.sqrt(dr*dr+dg*dg+db*db)<45) continue outer;
    }
    chosen.push(parts);
  }
  return chosen.map(function(c){
    return '#'+c.map(function(v){ return Math.min(255,v).toString(16).padStart(2,'0'); }).join('');
  });
}

/* ---- INIT ALL NEW TOOLS ---- */
document.addEventListener('DOMContentLoaded',function(){
  buildGrid(); initTabs(); fillCustomHeaders();
  initSearch();
  initFeaturedCards();
  // QR preview starts when its tool is opened.
  initPaletteTool();
});
