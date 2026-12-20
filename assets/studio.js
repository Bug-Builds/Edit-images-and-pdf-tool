
(function(){
 'use strict';
 var store = function(key,fallback){try {var data=JSON.parse(localStorage.getItem(key));return Array.isArray(data)?data:fallback;}catch(e){return fallback;}};
 var saved=store('proofsheet-saved-tools',[]),recent=store('proofsheet-recent-tools',[]),favOnly=false;
 var search=document.getElementById('toolSearch'),results=document.getElementById('commandResults'),cmdInput=document.getElementById('commandInput'),overlay=document.getElementById('commandOverlay');
 var allKeys=CARD_ORDER_IMG.concat(CARD_ORDER_PDF,["awb"]);
 var cursor=0,shownKeys=[];
 function persist(key,items){try{localStorage.setItem(key,JSON.stringify(items));}catch(e){}}
 function updatePins(){document.querySelectorAll('.favorite-pin').forEach(function(b){var active=saved.indexOf(b.dataset.fav)!==-1;b.classList.toggle('saved',active);b.setAttribute('aria-pressed',active?'true':'false');b.textContent=active?'★':'☆';b.title=active?'Remove from saved':'Save this tool';});}
 window.psToggleFavorite=function(key){var at=saved.indexOf(key);if(at>=0)saved.splice(at,1);else saved.push(key);persist('proofsheet-saved-tools',saved);updatePins();if(favOnly)applySavedFilter();};
 function applySavedFilter(){var visible=0;document.querySelectorAll('#toolGrid .tool-card').forEach(function(card){if(favOnly && saved.indexOf(card.dataset.key)===-1){card.style.display='none';}if(card.style.display!=='none')visible++;});var empty=document.getElementById('searchEmpty');if(empty)empty.classList.toggle('show',visible===0);updateStatus(visible);}
 function updateStatus(count){var el=document.getElementById('gridStatus');if(!el)return;var n=typeof count==='number'?count:Array.from(document.querySelectorAll('#toolGrid .tool-card')).filter(function(c){return c.style.display!=='none';}).length;el.textContent=n+' '+(currentMode==='pdf'?'PDF':currentMode==='seller'?'seller':'image')+' tools'+(favOnly?' · saved only':'');}
 function applyCurrentFilters(){if(search)search.dispatchEvent(new Event('input',{bubbles:true}));else applySavedFilter();}
 var favButton=document.getElementById('favoriteOnly');if(favButton)favButton.addEventListener('click',function(){favOnly=!favOnly;favButton.classList.toggle('active',favOnly);favButton.setAttribute('aria-pressed',favOnly?'true':'false');favButton.querySelector('span').textContent=favOnly?'★':'☆';applyCurrentFilters();});
 if(search)search.addEventListener('input',function(){queueMicrotask(applySavedFilter);});
 var grid=document.getElementById('toolGrid');if(grid){new MutationObserver(function(){updatePins();applyCurrentFilters();}).observe(grid,{childList:true});}
 document.getElementById('filterTabs').addEventListener('click',function(e){if(e.target.closest('.tab'))setTimeout(function(){applySavedFilter();},0);});
 document.querySelector('.mode-switch').addEventListener('click',function(e){if(e.target.closest('.mode-btn'))setTimeout(function(){updatePins();applySavedFilter();},0);});
 function renderRecent(){var wrap=document.getElementById('recentPanel'),dest=document.getElementById('recentTools');if(!wrap||!dest)return;var arr=recent.filter(function(k){return CARD_META[k];}).slice(0,4);wrap.hidden=arr.length===0;dest.innerHTML=arr.map(function(k){var m=CARD_META[k];return '<button type="button" class="recent-chip" data-open-tool="'+k+'"><svg><use href="#'+m.icon+'"></use></svg>'+esc(m.title)+' <span aria-hidden="true">↗</span></button>';}).join('');}
 var nativeOpen=openTool;
 openTool=function(key){nativeOpen(key);if(!CARD_META[key])return;recent=[key].concat(recent.filter(function(k){return k!==key;})).slice(0,6);persist('proofsheet-recent-tools',recent);renderRecent();closeCommand();};
 window.openTool=openTool;renderRecent();updateStatus();
 function selectMode(mode){backToHub();var btn=document.querySelector('.mode-btn[data-mode="'+mode+'"]');if(btn)btn.click();document.getElementById('library-section').scrollIntoView({behavior:'smooth',block:'start'});}
 document.addEventListener('click',function(e){var open=e.target.closest('[data-open-tool]');if(open){e.preventDefault();openTool(open.dataset.openTool);return;}var mode=e.target.closest('[data-select-mode]');if(mode){e.preventDefault();selectMode(mode.dataset.selectMode);return;}if(e.target.closest('[data-go-library]')){e.preventDefault();backToHub();document.getElementById('library-section').scrollIntoView({behavior:'smooth',block:'start'});return;}});
 var brand=document.getElementById('brandHome');brand.addEventListener('click',function(e){e.preventDefault();backToHub();window.scrollTo({top:0,behavior:'smooth'});});
 function renderCommand(){var q=cmdInput.value.trim().toLowerCase();shownKeys=allKeys.filter(function(k){var m=CARD_META[k];return m&&(m.title.toLowerCase().includes(q)||m.desc.toLowerCase().includes(q)||m.category.toLowerCase().includes(q));}).slice(0,10);cursor=0;results.innerHTML=shownKeys.length?shownKeys.map(function(k,i){var m=CARD_META[k];return '<button class="command-result'+(i===0?' is-active':'')+'" type="button" data-command-key="'+k+'"><span class="command-result-icon"><svg><use href="#'+m.icon+'"></use></svg></span><span><strong>'+esc(m.title)+'</strong><small>'+esc(m.category)+' · '+(k.endsWith('Pdf')||m.category==='pdf'?'PDF':'Image / design')+'</small></span><span class="command-arrow">↗</span></button>';}).join(''):'<div class="command-empty">No matching tools. Try a different keyword.</div>';}
 function openCommand(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');cmdInput.value='';renderCommand();setTimeout(function(){cmdInput.focus();},0);}
 function closeCommand(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');}
 document.getElementById('navSearch').addEventListener('click',openCommand);
 overlay.addEventListener('click',function(e){if(e.target===overlay)closeCommand();var button=e.target.closest('[data-command-key]');if(button)openTool(button.dataset.commandKey);});
 cmdInput.addEventListener('input',renderCommand);
 cmdInput.addEventListener('keydown',function(e){if(e.key==='Enter' && shownKeys.length){e.preventDefault();openTool(shownKeys[cursor]);}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cursor=(cursor+(e.key==='ArrowDown'?1:-1)+shownKeys.length)%Math.max(1,shownKeys.length);results.querySelectorAll('.command-result').forEach(function(el,i){el.classList.toggle('is-active',i===cursor);});var selected=results.querySelector('.is-active');if(selected)selected.scrollIntoView({block:'nearest'});}});
 document.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(overlay.classList.contains('open'))closeCommand();else openCommand();}if(e.key==='Escape' && overlay.classList.contains('open'))closeCommand();});
 var compare=document.getElementById('artCompare'),control=document.getElementById('compareControl');if(control)control.addEventListener('input',function(){compare.style.setProperty('--reveal',control.value+'%');});
 var nav=document.getElementById('mainNav');window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>12);},{passive:true});
})();
