const tr = document.documentElement.lang === 'tr';
const $ = id => document.getElementById(id);
const strings = tr ? {home:'← Web sitesi',title:'Ufuk Keskin · Özgeçmiş',down:'PDF indir',out:'Uzaklaştır',in:'Yakınlaştır',fit:'Genişliğe sığdır',loading:'PDF yükleniyor…',failed:'Önizleme açılamadı. PDF’yi indirme düğmesiyle açabilirsiniz.',page:'Sayfa',controls:'PDF araçları',viewer:'Özgeçmiş PDF görüntüleyici'} : {home:'← Website',title:'Ufuk Keskin · CV',down:'Download PDF',out:'Zoom out',in:'Zoom in',fit:'Fit width',loading:'Loading PDF…',failed:'The preview could not be loaded. Use Download PDF to open the document.',page:'Page',controls:'PDF controls',viewer:'Curriculum vitae PDF viewer'};
$('home').textContent = strings.home; $('home').href = tr ? '/tr/' : '/';
$('cv-title').textContent = strings.title;
$('download').querySelector('span').textContent = strings.down;
$('fit').textContent = strings.fit;
for (const [id,label] of [['zoom-out',strings.out],['zoom-in',strings.in]]) { $(id).setAttribute('aria-label',label); $(id).title=label; }
document.querySelector('.cv-controls').setAttribute('aria-label',strings.controls);
document.querySelector('main').setAttribute('aria-label',strings.viewer);
$('status').textContent = strings.loading;
const pages = $('pages'), scroller = $('scroll'), entries = [];
let fit = true, scale = 1;
const fitScale = () => Math.min(1.34,Math.max(.1,(scroller.clientWidth - 2 * parseFloat(getComputedStyle(scroller).paddingLeft) - 2) / Math.max(...entries.map(e=>e.width))));
function resize() {
 if (!entries.length) return;
 if (fit) scale = fitScale();
 for (const {outer,sheet,width,height} of entries) {
  outer.style.width=width*scale+'px'; outer.style.height=height*scale+'px';
  sheet.style.transform='scale('+scale+')';
 }
 $('zoom-value').textContent=Math.round(scale*100)+'%';
 $('zoom-out').disabled=scale<=.25; $('zoom-in').disabled=scale>=3;
 $('fit').disabled=false;
}
function zoom(mult) {
 if (!entries.length) return;
 fit=false; scale=Math.max(.25,Math.min(3,scale*mult)); resize();
}
$('zoom-in').addEventListener('click',()=>zoom(1.2));
$('zoom-out').addEventListener('click',()=>zoom(1/1.2));
$('fit').addEventListener('click',()=>{fit=true;resize()});
window.addEventListener('resize',()=>{if(fit)resize()});
try {
 const pdfjs = await import('/cv/vendor/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc = '/cv/vendor/pdf.worker.min.mjs';
 const pdf = await pdfjs.getDocument({url:'/ufuk-keskin-cv.pdf',useWasm:false,isEvalSupported:false}).promise;
 for (let i=1;i<=pdf.numPages;i++) {
  const page = await pdf.getPage(i), viewport=page.getViewport({scale:1}), renderViewport=page.getViewport({scale:2.5});
  const outer=document.createElement('section'); outer.className='cv-page'; outer.setAttribute('aria-label',strings.page+' '+i+' / '+pdf.numPages);
  const sheet=document.createElement('div'); sheet.className='cv-sheet'; sheet.style.width=viewport.width+'px'; sheet.style.height=viewport.height+'px'; sheet.style.setProperty('--total-scale-factor','1'); sheet.style.setProperty('--scale-factor','1'); sheet.style.setProperty('--user-unit','1'); sheet.style.setProperty('--scale-round-x','1px'); sheet.style.setProperty('--scale-round-y','1px');
  const canvas=document.createElement('canvas'); canvas.width=Math.ceil(renderViewport.width); canvas.height=Math.ceil(renderViewport.height); canvas.setAttribute('aria-hidden','true');
  sheet.append(canvas); outer.append(sheet); pages.append(outer); entries.push({outer,sheet,width:viewport.width,height:viewport.height}); resize();
  await page.render({canvasContext:canvas.getContext('2d'),canvas,viewport:renderViewport,background:'#fff'}).promise;
  const text=document.createElement('div'); text.className='textLayer'; sheet.append(text);
  try { await new pdfjs.TextLayer({textContentSource:page.streamTextContent(),container:text,viewport}).render(); } catch (err) { console.warn('PDF text layer:',err); }
  const links=document.createElement('div'); links.className='cv-links'; sheet.append(links);
  try { for(const a of await page.getAnnotations({intent:'display'})) {
   if(!a.url || !a.rect) continue;
   let url;try{url=new URL(a.url);}catch{continue;}
   if(!['https:','http:','mailto:'].includes(url.protocol))continue;
   const [x1,y1]=viewport.convertToViewportPoint(a.rect[0],a.rect[1]);
   const [x2,y2]=viewport.convertToViewportPoint(a.rect[2],a.rect[3]);
   const link=document.createElement('a'); link.href=url.href; link.target='_blank'; link.rel='noopener noreferrer'; link.setAttribute('aria-label',url.href); link.title=url.href;
   Object.assign(link.style,{left:Math.min(x1,x2)+'px',top:Math.min(y1,y2)+'px',width:Math.abs(x2-x1)+'px',height:Math.abs(y2-y1)+'px'});
   links.append(link);
  } } catch(err) { console.warn('PDF links:',err); }
 }
 $('status').hidden=true; resize();
} catch(err) { console.error(err); $('status').textContent=strings.failed; }
