const fs=require('node:fs'),vm=require('node:vm');
process.chdir(__dirname+'/..');
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s);
const root='https://bug-builds.github.io/Edit-images-and-pdf-tool/';
const js=read('assets/tools.js');
const meta=vm.runInNewContext(js.slice(js.indexOf('var CARD_META'),js.indexOf('var currentMode'))+';CARD_META');
const help={
 manifest:'Choose one or more text-based courier PDFs in the Delhivery or Shadowfax layout. Check shipment counts, amounts and barcodes against the originals before printing. Scanned pages cannot be read.',
 batch:'Add your photos, select a preset, and set the longest side, format and filename prefix. Smaller images keep their original dimensions. Save settings for next time or run the batch and download the results.',
 awb:'Paste one tracking number per line. Review the repeated line numbers and correct invalid rows before saving a deduplicated text file.',
 compress:'Add your photos and choose your compression settings. Compare the result sizes before saving the batch.',
 resize:'Choose a target width or percentage. Keep the aspect ratio locked to avoid stretching your products.',
 crop:'Set the crop on the first image. Check that the same frame works for the other images before exporting.',
 convertToJpg:'Add the source images. JPG cannot keep transparency, so check the background after conversion.',
 convertFromJpg:'Choose PNG for lossless re-encoding or WebP for lighter web images. Conversion cannot restore lost details.',
 rotate:'Select photos with the same orientation and apply a rotation. Check the corners before downloading.',
 watermark:'Enter a short credit line and adjust its position. Check that it remains readable on light and dark photos.',
 meme:'Add a picture and enter your captions. Keep each line short so the subject stays visible.',
 photoeditor:'Try a preset or adjust brightness and contrast. Check highlights in the preview before exporting.',
 blur:'Draw a box over each sensitive region. Inspect the exported result at full size before sharing.',
 html2img:'Paste trusted HTML, set the canvas size and check the preview. Use embedded images for reliable capture.',
 removebg:'Choose a photo with a clearly defined subject. Wait for the first model download and inspect the cutout edges.',
 upscale:'Start with one small image. Allow time for the first model download and check fine detail at full zoom.',
 qrcode:'Paste your link or text, keep a clear margin and test the exported code with a phone before printing.',
 palette:'Choose a reference photo. Copy the colour codes for your design and check contrast before using them for text.',
 mergePdf:'Add the PDFs in reading order. Check the file sequence and save the combined document.',
 imgToPdf:'Add the images in page order and check orientation before exporting the document.',
 splitPdf:'Select the pages you need or split every page. Verify the first and last page of your selection.',
 rotatePdf:'Choose a rotation angle and check the resulting orientation before sharing the PDF.',
 pdfToJpg:'Select a PDF and set the output quality. Larger pages use more memory, so split long documents first.',
 watermarkPdf:'Set the watermark text and opacity. Check a page with dense text to make sure it remains readable.',
 cropPdf:'Draw a region inside the page and check its position across pages. Use Redact PDF for sensitive text.',
 compressPdf:'Use a copy of the document. Compare the resulting size and check the smallest text for readability.',
 organizePdf:'Review the page thumbnails and reorder, rotate or remove pages. Check the final sequence before exporting.',
 signPdf:'Draw your signature and position it on the last page. This adds a visual signature only.',
 pageNumbersPdf:'Choose a position and numbering style. Check that the numbers clear existing headers and footers.',
 redactPdf:'Mark each sensitive area and export a flattened copy. Review all pages visually before sharing.',
 nykaaPdf:'Use a text-based Nykaa PDF. Compare the original page numbers with the proposed output, especially flagged quantities, then preview the cleaned PDF before printing.',
 editPdf:'Select a text area or add text. Use Redact PDF to remove sensitive information, as visual edits may leave original content behind.'
};
const routes={home:{slug:'',title:'Proofsheet — Free Bulk Image, PDF & Seller Tools',desc:'Edit photos, merge and split PDFs, clean Nykaa labels and check duplicate AWBs in your browser. No sign-up required.'}};
const keys=Object.keys(meta);
for(const k of keys){
 const m=meta[k];
 if(!help[k])throw Error(k);
 const slug=({mergePdf:'merge-pdf',pageNumbersPdf:'pdf-page-numbers',palette:'color-palette',awb:'duplicate-awb-checker'})[k]||m.title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const related=k==='manifest'?['awb','nykaaPdf','mergePdf']:k==='awb'?['manifest','nykaaPdf','qrcode']:k==='nykaaPdf'?['manifest','awb','organizePdf']:keys.filter(other=>other!==k&&meta[other].category===m.category).concat(['compress','resize','crop']).filter(other=>other!==k).slice(0,3);
 routes[k]={title:m.title+' Online | Proofsheet',slug,desc:m.desc+' Free browser tool. No sign-up required.',related,tip:help[k]};
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const shell=read('_source/page.html');
const deps=JSON.parse(read('_source/deps.json'));
write('assets/routes.js','const routes='+JSON.stringify(routes,null,2)+';\nconst dependencies='+JSON.stringify(deps,null,2)+';\n');
const addresses=[];
for(const [key,{title,slug,desc,tip}] of Object.entries(routes)){
 const dir=slug?slug+'/':'',url=root+dir;
 if(dir)fs.mkdirSync(dir,{recursive:true});
 const t=escape(title), d=escape(desc);
 const tags=`<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#134941">`;
 const catalog='<details class="catalog"><summary>All '+keys.length+' tools</summary><div>'+keys.map(k=>'<a data-route="'+k+'" href="@ROOT@'+routes[k].slug+'/">'+meta[k].title+'</a>').join('')+'</div></details>';
 let html=shell.replace('<!-- META -->',tags).replace('<!-- CATALOG -->',catalog).replaceAll('@ROOT@',dir?'../':'./');
 if(dir)html=html.replace('<div id="hub-view">','<section class="ps-guide" id="route-intro"><h1>'+meta[key].title+'</h1><p>'+escape(tip)+'</p><a href="../">All tools</a></section><div id="hub-view" style="display:none">');
 write(dir+'index.html',html);
 addresses.push(url);
}
if(new Set(addresses).size!==keys.length+1)throw Error('Bad routes');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+addresses.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+root+'sitemap.xml\n');
