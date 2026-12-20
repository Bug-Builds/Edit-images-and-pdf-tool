/* Keep in-session work when moving between GitHub Pages routes. */
const siteRoot=new URL('../',document.currentScript.src);
const toolURL=key=>new URL(key?routes[key].slug+'/':'',siteRoot).href;
const loaded=new Map();
function dependency(name){
  if(window[name])return Promise.resolve();
  if(!loaded.has(name)){
    const p=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src=dependencies[name];
      el.onload=()=>{
        if(!window[name])return reject(Error(name));
        if(name==='pdfjsLib')pdfjsLib.GlobalWorkerOptions.workerSrc=el.src.replace('pdf.min.js','pdf.worker.min.js');
        resolve();
      };
      el.onerror=()=>reject(Error(name));
      document.head.append(el);
    });
    loaded.set(name,p);
    p.catch(()=>loaded.delete(name));
  }
  return loaded.get(name);
}
function prepareView(key){
  const view=document.getElementById('view-'+key);
  if(key==='qrcode'&&!view.dataset.qrStarted){view.dataset.qrStarted='1';initQrTool()}
  const needed=CARD_META[key].category==='pdf'?['pdfjsLib','PDFLib']:key==='html2img'?['html2canvas']:[];
  if(!needed.length||view.dataset.ready)return;
  const shell=view.querySelector('.pro-shell');
  if(!shell)return;
  let message=view.querySelector('.ps-load');
  if(!message){
    message=document.createElement('div');
    message.className='ps-load';message.role='status';shell.before(message);
  }
  shell.inert=true;
  message.textContent='Loading editing tools…';
  Promise.all(needed.map(dependency)).then(()=>{
    view.dataset.ready='1';shell.inert=false;message.remove();
  }).catch(()=>{
    message.textContent='The editor needs a connection to load its libraries. ';
    const retry=document.createElement('button');retry.textContent='Retry';
    retry.onclick=()=>prepareView(key);message.append(retry);
  });
}
document.addEventListener('DOMContentLoaded',()=>{
  setupAwbs();
  document.getElementById("route-intro")?.remove();
  const hub=$('#hub-view'),guide=$('#ps-guide'), show=openTool, hide=backToHub;
  let restoring=false;
  function navigate(key){
    const url=toolURL(key);
    if(!restoring&&location.href!==url)history.pushState({key},'',url);
    const data=routes[key||'home'];
    document.title=data.title;
    $('link[rel=canonical]').href=url;
    $('meta[name=description]').content=data.desc;
    guide.hidden=!key;
    if(key){
      guide.innerHTML='<h2>Using '+esc(CARD_META[key].title)+'</h2><p>'+esc(data.tip)+'</p><nav aria-label="Related tools">'+data.related.map(k=>'<a data-route="'+k+'" href="'+toolURL(k)+'">'+esc(CARD_META[k].title)+'</a>').join('')+'</nav>';
    }
  }
  window.openTool=function(key){
    if(!Object.prototype.hasOwnProperty.call(CARD_META,key))return;
    show(key);prepareView(key);navigate(key);
  };
  window.backToHub=function(){hide();navigate('')};
  function restore(){
    const key=Object.keys(CARD_META).find(k=>new URL(toolURL(k)).pathname===location.pathname);
    restoring=true;
    try{if(key)openTool(key);else if(hub.style.display==='none')backToHub()}finally{restoring=false}
  }
  window.addEventListener('popstate',restore);
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[data-route]');
    if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
    e.preventDefault();openTool(link.dataset.route);
  });
  $('#ps-sellers').onclick=()=>{backToHub();$('#seller').scrollIntoView({block:'start'})};
  $('#ps-search').onsubmit=e=>{
    e.preventDefault();
    const query=$('#ps-query').value.trim();
    $('#navSearch').click();
    const field=$('#commandInput');field.value=query;field.dispatchEvent(new Event('input'));
  };
  restore();
});
