
(function(){
'use strict';
const ICONS={workspace:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M10 9v12"/></svg>',controls:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="white"/><circle cx="16" cy="17" r="3" fill="white"/></svg>',exports:'<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3"/></svg>',image:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 17 6-6 4 4 3-3 4 4"/></svg>',lock:'<svg viewBox="0 0 24 24"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3"/></svg>'};
function elm(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;}
function category(key){const m=CARD_META[key];return key==='awb'||key==='nykaaPdf'?'SELLER TOOLS':key==='removebg'||key==='upscale'?'AI PLAYGROUND':m&&m.category==='pdf'?'PDF WORKSHOP':m&&m.category==='create'?'DESIGN CORNER':'PHOTO LAB';}
function navItem(name,icon,target,active){const b=elm('button','pro-rail-button'+(active?' is-active':''),ICONS[icon]+'<span>'+name+'</span>');b.type='button';b.title=name;b.setAttribute('aria-label','Go to '+name);b.addEventListener('click',function(){const dst=target();if(dst)dst.scrollIntoView({behavior:'smooth',block:'start'});b.parentElement.querySelectorAll('.pro-rail-button').forEach(x=>x.classList.remove('is-active'));b.classList.add('is-active');});return b;}
function titlebar(label,tag){return elm('div','pro-panel-head','<strong>'+label+'</strong><span class="pro-mini-tag">'+tag+'</span>');}
function tip(){const d=elm('div','pro-tip','<span class="pro-tip-mark">'+ICONS.lock+'</span><div><strong>Private by design</strong><p>Files are processed locally in this browser. Adjust your settings, then export when ready.</p></div>');return d;}
function makeShell(view,key){
 const back=view.querySelector(':scope > .back-btn'), oldHeader=view.querySelector(':scope > .tool-header');
 const title=oldHeader?oldHeader.querySelector('h2')?.textContent:(CARD_META[key]?.title||'Editor');
 const header=elm('div','pro-header');const headerMain=elm('div','pro-header-main');
 if(back)headerMain.append(back,elm('span','pro-separator'));const heading=elm('div','pro-heading');
 if(oldHeader){const copy=oldHeader.querySelector('div:nth-child(2)');if(copy){copy.insertBefore(elm('span','pro-eyebrow',category(key)),copy.firstChild);}heading.appendChild(oldHeader);} headerMain.appendChild(heading);header.appendChild(headerMain);
 header.appendChild(elm('span','pro-safe','Local processing'));
 const shell=elm('div','pro-shell');const rail=elm('nav','pro-rail');rail.setAttribute('aria-label','Tool sections');
 const body=elm('div','pro-body');const bar=elm('div','pro-workbar','<div class="pro-workbar-left"><strong>Workspace</strong><span class="pro-workbar-divider"></span><small>Set up and edit your files</small></div><span class="pro-status">No files selected</span>');
 const layout=elm('div','pro-layout');const center=elm('main','pro-center');const inspector=elm('aside','pro-inspector');inspector.setAttribute('aria-label','Editing controls');const results=elm('section','pro-results');results.setAttribute('aria-label','Results and downloads');
 layout.append(center,inspector);body.append(bar,layout,results);shell.append(rail,body);view.prepend(header,shell);
 rail.append(navItem('Files','workspace',()=>center,true),navItem('Settings','controls',()=>inspector,false),navItem('Results','exports',()=>Array.from(results.children).some(x=>x.offsetHeight)?results:inspector,false));
 return {view,header,body,center,inspector,results,status:bar.querySelector('.pro-status')};
}
function addInspectorCard(ui){const c=elm('div','pro-controls-group');c.appendChild(elm('div','pro-controls-title','<h3>Export</h3><span></span>'));const content=elm('div','pro-action-area');c.appendChild(content);ui.inspector.appendChild(c);return content;}
function addGenericStage(ui,key,liveCard,uploadCard){
 const stage=elm('div','pro-panel pro-preview-stage');stage.appendChild(titlebar('Image preview','LIVE CANVAS'));
 const stageBody=elm('div','pro-stage-body');const blank=elm('div','pro-empty-state','<span class="pro-empty-symbol">'+ICONS.image+'</span><strong>Ready when you are</strong><p>Your first image will appear here as soon as you add it.</p>');stageBody.appendChild(blank);
 if(liveCard){const canvas=liveCard.querySelector('.preview-canvas');const canvasWrap=canvas?canvas.closest('.canvas-wrap'):null;if(canvasWrap){canvasWrap.classList.add('pro-existing-canvas');stageBody.appendChild(canvasWrap);canvasWrap.style.display='none';}}
 stage.appendChild(stageBody);const foot=elm('div','pro-stage-foot','<span>PREVIEW / ORIGINAL</span><em>Waiting for a file</em>');stage.appendChild(foot);ui.center.appendChild(stage);
 const drop=uploadCard?uploadCard.querySelector('.dropzone'):null;const originalBody=drop?uploadCard.querySelector('.wcard-body'):null;const input=uploadCard?uploadCard.querySelector('.file-input'):null;
 let current=null,url=null;function refresh(){const state=toolState[key];if(!state)return;const file=state.files[0]||null;const has=state.files.length>0;ui.view.classList.toggle('pro-has-files',has);ui.status.classList.toggle('has-input',has);ui.status.textContent=has?state.files.length+' file'+(state.files.length===1?'':'s')+' selected':'Choose images to begin';foot.querySelector('em').textContent=has?file.name:'Add an image to begin';if(uploadCard&&drop&&originalBody){uploadCard.style.display=has?'':'none';if(has&&drop.parentElement!==originalBody)originalBody.insertBefore(drop,input);if(!has&&drop.parentElement!==stageBody)stageBody.appendChild(drop);}
 blank.style.display=(has||drop)?'none':'';if(current!==file){current=file;if(url){URL.revokeObjectURL(url);url=null;}let img=stageBody.querySelector('img.pro-image');if(img)img.remove();const wrap=stageBody.querySelector('.pro-existing-canvas');blank.style.display=(has||drop)?'none':'';if(wrap)wrap.style.display=has?'':'none';if(file&&!wrap){url=URL.createObjectURL(file);img=elm('img','pro-image');img.src=url;img.alt='Preview of '+file.name;stageBody.append(img);} }
 }
 const list=ui.view.querySelector('.file-list');if(list){new MutationObserver(refresh).observe(list,{childList:true});}const fileInput=ui.view.querySelector('.file-input');if(fileInput){fileInput.addEventListener('change',()=>setTimeout(refresh,0));}ui.view.addEventListener('click',e=>{if(e.target.closest('.clear-btn,.remove-btn'))setTimeout(refresh,0)});refresh();
 return stage;
}
function mountGeneric(ui,key,nodes){const upload=nodes.find(e=>e.classList?.contains('wcard')&&e.querySelector('.dropzone'));const settings=nodes.find(e=>e.classList?.contains('wcard')&&e.querySelector('.settings-grid'));const live=nodes.find(e=>e.classList?.contains('wcard')&&e.querySelector('.preview-canvas'));const action=nodes.find(e=>e.classList?.contains('action-row'));const progress=nodes.find(e=>e.classList?.contains('progress-card'));const result=nodes.find(e=>e.classList?.contains('results-section'));
 addGenericStage(ui,key,live,upload);
 if(upload){upload.classList.add('pro-upload-card');ui.center.appendChild(upload);}
 if(settings){ui.inspector.appendChild(elm('div','pro-panel-section-title','EDIT SETTINGS'));ui.inspector.appendChild(settings);}
 const ac=addInspectorCard(ui);if(action)ac.appendChild(action);if(progress)ac.appendChild(progress);ui.inspector.append(tip());if(result)ui.results.appendChild(result);
 nodes.forEach(e=>{if(e.isConnected&&e.parentElement===ui.view)ui.results.appendChild(e);});
}
function classifyCustom(node,all){
 if(node.classList.contains('action-row'))return 'action';
 if(node.classList.contains('progress-card')||node.classList.contains('rbg-progress-wrap')||node.classList.contains('rbg-error-box'))return 'main';
 if(node.classList.contains('results-section')||node.classList.contains('rbg-result-wrap')||node.classList.contains('rbg-bulk-wrap'))return 'result';
 if(!node.classList.contains('wcard'))return 'main';
 const id=(node.id||'').toLowerCase();const head=node.querySelector('.wcard-header')?.textContent.toLowerCase()||'';
 const hasUpload=node.querySelector('.dropzone');
 if(hasUpload)return 'main';
 if(/(options|props|numbering)-card/.test(id)||/settings|compression level|how to split|choose rotation|numbering settings|text formatting|watermark settings|draw your signature/.test(head))return 'settings';
 if(node.querySelector('.canvas-wrap,.page-grid,.rbg-preview-canvas-wrap,.qr-preview-wrap,.sig-preview-wrap'))return 'main';
 if(/result|palette/.test(head))return 'result';
 return 'main';
}
function mountCustom(ui,key,nodes){let action=null,settingsCount=0,mainCount=0;
 nodes.forEach(node=>{if(!node.classList)return;let group=classifyCustom(node,nodes);if(group==='action'){if(!action)action=addInspectorCard(ui);action.appendChild(node);}else if(group==='settings'){ui.inspector.appendChild(node);settingsCount++;}else if(group==='result'){ui.results.appendChild(node);}else{ui.center.appendChild(node);mainCount++;}});
 if(!action){const nested=Array.from(ui.center.querySelectorAll('.action-row')).find(x=>!x.closest('.rbg-result-wrap,.results-section,.rbg-bulk-wrap,.rbg-progress-wrap'));if(nested){action=addInspectorCard(ui);action.appendChild(nested);}}
 if(!action){const c=elm('div','pro-controls-group');c.append(elm('div','pro-controls-title','<h3>How it works</h3><span>Your workflow</span>'),elm('div','pro-action-area','<p style="color:#777b92;font-size:12px;line-height:1.7;margin:0">Add your content or files in the main workspace, make any needed adjustments, then save or download the finished result.</p>'));ui.inspector.appendChild(c);}
 ui.inspector.append(tip());if(!ui.view.querySelector('input[type=file]')){ui.status.textContent='Ready to create';}
 const input=ui.view.querySelector('input[type=file]');if(input){input.addEventListener('change',()=>{setTimeout(()=>{const count=input.files?.length||0;ui.status.textContent=count?count+' file'+(count===1?'':'s')+' selected':'Files ready in workspace';ui.status.classList.add('has-input');},0);});}
 const progress=ui.view.querySelector('.rbg-progress-wrap');if(progress){const watch=new MutationObserver(()=>{if(progress.offsetParent!==null){ui.status.textContent='Processing in browser';ui.status.classList.add('has-input');}});watch.observe(progress,{attributes:true,attributeFilter:['style']});}
}
function decorate(key){const view=document.getElementById('view-'+key);if(!view||view.dataset.proV4)return;view.dataset.proV4='1';const nodes=Array.from(view.children).filter(e=>e.classList&&!e.classList.contains('back-btn')&&!e.classList.contains('tool-header'));
 const ui=makeShell(view,key);
 if(typeof GENERIC_TOOLS!=='undefined'&&GENERIC_TOOLS[key])mountGeneric(ui,key,nodes);else mountCustom(ui,key,nodes);
 window.enhanceLight(view,key);
}
const original=openTool;openTool=function(key){original(key);decorate(key);};window.openTool=openTool;
})();
