(function(){
'use strict';
const view=document.getElementById('view-manifest');
const $=selector=>view.querySelector(selector.replace('#','#mc-'));
let manifests=[];
// column left edges as a fraction of page width (awb, ref, attention, city, pincode, contents, weight, declared, collectable, mode, barcode)
const EDGES=[0,.088,.166,.244,.322,.400,.478,.557,.634,.712,.790];
function colOf(x,W){let c=0;for(let i=0;i<EDGES.length;i++)if(x>=EDGES[i]*W)c=i;return c;}
function tidy(c){return c===c.toUpperCase()?c.toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase()):c;}
async function parsePdf(file){
 const pdf=await pdfjsLib.getDocument({isEvalSupported:false,data:await file.arrayBuffer()}).promise;
 try {
 const out=[];let m=null;
 for(let p=1;p<=pdf.numPages;p++){
  const page=await pdf.getPage(p),vp=page.getViewport({scale:1}),W=vp.width;
  const tc=await page.getTextContent();
  const it=tc.items.filter(i=>i.str?.trim()).map(i=>{const t=pdfjsLib.Util.transform(vp.transform,i.transform);return {s:i.str.trim(),x:t[4],y:t[5]};});
  const hi0=it.findIndex(i=>/^Airwaybill\b/i.test(i.s));
  const head=(hi0>=0?it.slice(0,hi0):it.filter(i=>i.y<vp.height*.12)).map(i=>i.s).join(" ");
  if(/Manifest No:/.test(head)||!m){
   m={file:file.name,rows:[],
    no:(head.match(/Manifest No:\s*(\S+)/)||[])[1]||file.name,
    prov:((head.match(/Shipping Provider Name:\s*(.+?)\s*(?:Channel Name:|$)/)||[])[1]||"").replace(/\s*\(CHANNEL\)/,""),
    ch:(head.match(/Channel Name:\s*(\S+)/)||[])[1]||""};
   out.push(m);
  }
  const first=it.filter(i=>i.x<EDGES[1]*W).sort((a,b)=>a.y-b.y);
  const cl=[];
  first.forEach(i=>{const c=cl[cl.length-1];if(c&&i.y-c.last<14){c.items.push(i);c.last=i.y;}else cl.push({items:[i],last:i.y});});
  cl.forEach(c=>{c.y=c.items.reduce((a,i)=>a+i.y,0)/c.items.length;c.awb=c.items.map(i=>i.s).join("");});
  cl.forEach((c,k)=>{
   if(!/^[A-Z0-9]{9,}$/.test(c.awb)||!/\d/.test(c.awb))return;
   const lo=k?(cl[k-1].y+c.y)/2:-1e9,hi=k<cl.length-1?(c.y+cl[k+1].y)/2:1e9;
   const cells=Array.from({length:11},()=>[]);
   it.filter(i=>i.y>=lo&&i.y<hi).forEach(i=>cells[colOf(i.x,W)].push(i));
   const txt=(n,sep)=>cells[n].sort((a,b)=>Math.round(a.y/3)-Math.round(b.y/3)||a.x-b.x).map(i=>i.s).join(sep);
   const num=s=>parseFloat(s)||0;
   m.rows.push({awb:c.awb,ref:txt(1,""),name:txt(2," "),city:tidy(txt(3," ")),pin:txt(4,""),wt:txt(6,""),dec:num(txt(7,"")),col:num(txt(8,"")),mode:txt(9," ")||(num(txt(8,""))>0?"COD":"NON COD")});
  });
 }
 return out;
 } finally { await pdf.destroy(); }
}
const f2=n=>n.toFixed(2);
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function render(){
 const bc=$("#oBc").checked,wt=$("#oWt").checked,dc=$("#oDec").checked,out=$("#out");
 out.innerHTML="";
 out.hidden=!manifests.length;
 out.style.display=manifests.length?"block":"none";
 // Courier names may include an NF prefix and a service level.
 const groups=new Map();
 for(const m of manifests){
  const key=m.prov.toLowerCase().split(/\s+/).find(word=>word&&word!=="nf")||"other";
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(m);
 }
 for(const group of groups.values()){
  const box=document.createElement("div");
  box.className="grp";
  out.append(box);
  for(const m of group){
   const cols=[["#",3],["Airwaybill",13],["Reference No.",14],["Attention",11],["City",8],["Pincode",7]];
   if(wt)cols.push(["Wt (gm)",6]);
   if(dc)cols.push(["Declared",8]);
   cols.push(["Collectable",9],["Mode",7]);
   if(bc)cols.push(["Barcode",18]);
   const tot=cols.reduce((a,c)=>a+c[1],0);
   let h=`<div class="sheet"><h2>Manifest ${[m.no,m.prov,m.ch].filter(Boolean).map(esc).join(" · ")}</h2><div class="wrap"><table><colgroup>${cols.map(c=>`<col style="width:${(c[1]/tot*100).toFixed(2)}%">`).join("")}</colgroup><thead><tr>${cols.map(c=>`<th>${c[0]}</th>`).join("")}</tr></thead><tbody>`;
   let dec=0,col=0,cod=0;
   m.rows.forEach((r,i)=>{
    dec+=r.dec;col+=r.col;if(r.col>0)cod++;
    h+=`<tr><td>${i+1}</td><td>${esc(r.awb)}</td><td>${esc(r.ref)}</td><td>${esc(r.name)}</td><td>${esc(r.city)}</td><td>${esc(r.pin)}</td>${wt?`<td class="n">${esc(r.wt)}</td>`:""}${dc?`<td class="n">${f2(r.dec)}</td>`:""}<td class="n">${f2(r.col)}</td><td>${esc(r.mode)}</td>${bc?`<td class="bc"><svg data-awb="${esc(r.awb)}"></svg></td>`:""}</tr>`;
   });
   const lead=6+(wt?1:0);
   h+=`</tbody><tfoot><tr><td colspan="${lead}">Total: ${m.rows.length} shipments</td>${dc?`<td class="n">${f2(dec)}</td>`:""}<td class="n">${f2(col)}</td><td>${cod} COD</td>${bc?"<td></td>":""}</tr></tfoot></table></div></div>`;
   box.insertAdjacentHTML("beforeend",h);
   }
 }
 out.querySelectorAll("svg[data-awb]").forEach(s=>{
  try{
   JsBarcode(s,s.dataset.awb,{format:"CODE128",height:30,width:1,displayValue:false,margin:0,marginLeft:10,marginRight:10});
   const w=parseInt(s.getAttribute("width")),h=parseInt(s.getAttribute("height"));
   s.setAttribute("viewBox",`0 0 ${w} ${h}`);s.setAttribute("preserveAspectRatio","none");
   s.removeAttribute("width");s.removeAttribute("height");

  }catch(e){s.replaceWith("Unavailable");}
 });
}

const input=$('#file'), drop=$('#drop'), status=$('#status'), print=$('#print');
async function handle(files){
 if(!files.length || drop.disabled)return;
 drop.disabled=input.disabled=print.disabled=true;
 manifests=[];
 render();
 const errors=[];
 for(const file of files){
  status.textContent='Reading '+file.name+'…';
  try{
   const found=(await parsePdf(file)).filter(m=>m.rows.length);
   if(found.length)manifests.push(...found);
   else errors.push('No shipment rows found in '+file.name+'.');
  }catch(e){errors.push('Could not read '+file.name+'.');}
 }
 const count=manifests.reduce((sum,m)=>sum+m.rows.length,0);
 status.textContent=[count?('Manifests: '+manifests.length+' · Shipments: '+count+'. Check the totals against your originals.'):'',...errors].join(' ').trim();
 render();
 drop.disabled=input.disabled=false;
 print.disabled=!count;
}
input.onchange=()=>handle([...input.files]);
drop.onclick=()=>{input.value='';input.click();};
drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag-over');};
drop.ondragleave=()=>drop.classList.remove('drag-over');
drop.ondrop=e=>{
 e.preventDefault();
 drop.classList.remove('drag-over');
 if(drop.disabled)return;
 input.files=e.dataTransfer.files;
 input.dispatchEvent(new Event('change',{bubbles:true}));
};
for(const box of view.querySelectorAll('input[type=checkbox]'))box.onchange=render;
print.onclick=()=>window.print();
// Isolate the printable sheets from sticky controls and the responsive editor grid.
window.addEventListener('beforeprint',()=>{
 if(!view.classList.contains('active')||!manifests.length)return;
 document.getElementById('mc-paper')?.remove();
 const paper=$('#out').cloneNode(true);
 paper.id='mc-paper';
 paper.className='';
 document.body.append(paper);
});
window.addEventListener('afterprint',()=>document.getElementById('mc-paper')?.remove());
})();
