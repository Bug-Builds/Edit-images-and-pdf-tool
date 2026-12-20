/* Local-only processing. Preserve leading zeroes and source line numbers. */
function checkAwbs(input) {
  const seen = new Map(), invalid = [];
  input.split(/\r?\n/).forEach((line,i)=>{
    const raw=line.trim();
    if (!raw) return;
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,79}$/.test(raw)) {
      invalid.push(i+1);
      return;
    }
    const id=raw.toUpperCase();
    if (!seen.has(id)) seen.set(id, []);
    seen.get(id).push(i+1);
  });
  const repeated=[...seen].filter(([,lines])=>lines.length>1);
  return {seen,invalid,repeated,extra:repeated.reduce((sum,[,lines])=>sum+lines.length-1,0)};
}
function setupAwbs(){
  const input=$('#awb-list'), summary=$('#awb-summary'), exportBtn=$('#awb-export');
  function report(){
    const {seen,invalid,repeated,extra}=checkAwbs(input.value);
    summary.textContent=seen.size+' unique AWBs · '+extra+' repeated rows · '+invalid.length+' invalid rows';
    const details=$('#awb-details');
    details.textContent=[
      ...(invalid.length?['Check lines '+invalid.join(', ')+' before exporting.']:[]),
      ...repeated.map(([id,lines])=>id+'   ·   lines '+lines.join(', ')),
      ...(seen.size&&!extra?['No duplicates found.']:[])
    ].join('\n');
    exportBtn.disabled=!seen.size||!!invalid.length;
  }
  input.oninput=report;
  $('#awb-sample').onclick=()=>{if(input.value.trim()&&!confirm('Replace your list with sample IDs?'))return;input.value='NYK00482\n00129948\nNYK00482\nBLR-3221';report()};
  $('#awb-clear').onclick=()=>{input.value='';report();input.focus()};
  exportBtn.onclick=()=>{
    const {seen,invalid}=checkAwbs(input.value);
    if(seen.size&&!invalid.length)triggerDownload(new Blob([[...seen.keys()].join('\n')+'\n'],{type:'text/plain'}),'unique-awbs.txt');
  };
  report();
}
