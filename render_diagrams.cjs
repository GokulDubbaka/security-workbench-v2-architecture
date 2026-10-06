const fs=require('fs');
const path=require('path');
const {pathToFileURL}=require('url');
const runtime=process.env.CODEX_ARTIFACT_NODE_MODULES||'C:/Users/sk rafi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=require(path.join(runtime,'playwright'));
const sharp=require(path.join(runtime,'sharp'));
const root=__dirname, out=path.join(root,'assets');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1450,height:950}});
 const records=[];
 try{
  await page.setContent('<!doctype html><html><body></body></html>');
  const localBundle=path.join(out,'mermaid-10.9.3.min.js');
  const existingAssets=path.resolve(root,'../../docs/full-platform-assets');
  if(!fs.existsSync(localBundle)){
    fs.copyFileSync(path.join(existingAssets,'mermaid-10.9.3.min.js'),localBundle);
    fs.copyFileSync(path.join(existingAssets,'MERMAID-LICENSE.txt'),path.join(out,'MERMAID-LICENSE.txt'));
  }
  const bundle=process.env.WORKBENCH_MERMAID||localBundle;
  await page.addScriptTag({path:bundle});
  await page.evaluate(()=>mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',fontFamily:'Arial',themeVariables:{primaryColor:'#eef4ff',primaryTextColor:'#142e49',primaryBorderColor:'#7a99b8',lineColor:'#526d88',fontSize:'16px'},flowchart:{htmlLabels:false,useMaxWidth:false,nodeSpacing:30,rankSpacing:40},sequence:{useMaxWidth:false,wrap:true,width:180,actorMargin:40,messageMargin:35,mirrorActors:false}}));
  for(const file of ['ARCHITECTURE.md','SEQUENCES.md']){
   const md=fs.readFileSync(path.join(root,file),'utf8');
   for(const match of md.matchAll(/```mermaid\s*\n([\s\S]*?)\n```/g)){
    const id='design-'+String(records.length+1).padStart(2,'0');
    const title=records.length===0?'D01 - AWS architecture and service workflow':[...md.slice(0,match.index).matchAll(/^## (.+)$/gm)].at(-1)[1];
    const svg=await page.evaluate(async({id,source})=>(await mermaid.render(id,source)).svg,{id,source:match[1]});
    fs.writeFileSync(path.join(out,id+'.svg'),svg);
    fs.writeFileSync(path.join(out,id+'.mmd'),match[1]+'\n');
    if([0,1,2,8,9,10,11,12,13].includes(records.length))await sharp(Buffer.from(svg)).resize({width:1900,withoutEnlargement:true}).flatten({background:'#fff'}).png().toFile(path.join(out,id+'.png'));
    records.push({id,title,file,svg:id+'.svg',source:id+'.mmd'});
   }
  }
  if(records.length!==14)throw new Error('Expected14diagrams');
  const menu=records.map((r,i)=>`<button data-i="${i}">${esc(r.title)}</button>`).join('');
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Security Workbench v2 - selected design</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#15324b;font:16px Arial,sans-serif}header{background:#16334e;color:#fff;padding:24px}h1{margin:0 0 10px;font-size:28px}header p{margin:0;line-height:1.5}.layout{display:grid;grid-template-columns:300px minmax(0,1fr)}nav{padding:15px;background:#e8eff7}button{font:inherit;cursor:pointer}nav button{display:block;width:100%;padding:13px;border:1px solid transparent;border-radius:5px;background:transparent;text-align:left;margin-bottom:7px;color:#15324b;line-height:1.4}nav button.active{background:#fff;border-color:#779abd}main{min-width:0;padding:22px}h2{font-size:23px}.tools{display:flex;gap:18px;flex-wrap:wrap;margin:14px 0}.tools button{padding:6px 12px}a{color:#13548e}figure{margin:0;background:#fff;border:1px solid #c8d6e4;padding:12px;overflow:auto}img{display:block;width:100%;height:auto;max-width:none}figure.actual img{width:auto}footer{margin-top:20px;line-height:1.6;font-size:14px}@media(max-width:750px){.layout{display:block}nav{max-height:290px;overflow:auto}main{padding:12px}header{padding:18px}h1{font-size:24px}}</style></head><body><header><h1>Security Workbench v2</h1><p>Full-scope AWS architecture · six model roles plus the Q1 profile · evidence graph · assessment and training services<br>Fourteen architecture, workflow and sequence views. Implementation and release status are recorded separately.</p></header><div class="layout"><nav aria-label="Diagrams">${menu}</nav><main><h2 id="title"></h2><div class="tools"><button id="zoom">Actual size</button><a id="vector">Open SVG</a><a id="source">Mermaid source</a></div><figure id="figure"><img id="diagram" alt=""></figure><footer><a href="../ARCHITECTURE.md">Selected product design</a> · <a href="../CONTRACTS.md">API/effect contracts</a> · <a href="../IMPLEMENTATION-PLAN.md">Implementation and acceptance</a> · <a href="../REPOSITORY-DECISIONS.md">Repository decisions</a><p>The diagrams specify behavior. They do not prove that an application, worker, model or infrastructure release has passed its operational gates.</p></footer></main></div><script>const records=${JSON.stringify(records)},buttons=[...document.querySelectorAll('nav button')];function show(i){const r=records[i];document.getElementById('title').textContent=r.title;const im=document.getElementById('diagram');im.src=r.svg;im.alt=r.title;document.getElementById('vector').href=r.svg;document.getElementById('source').href=r.source;buttons.forEach((b,n)=>b.classList.toggle('active',n===i));}buttons.forEach(b=>b.onclick=()=>show(Number(b.dataset.i)));document.getElementById('zoom').onclick=()=>{const a=document.getElementById('figure').classList.toggle('actual');document.getElementById('zoom').textContent=a?'Fit width':'Actual size'};show(0);</script></body></html>`;
  fs.writeFileSync(path.join(out,'diagrams.html'),html);
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(out,'diagrams.html')).href);
  for(let i=0;i<records.length;i++){
   await page.locator('nav button').nth(i).click();
   await page.waitForFunction(src=>{const im=document.getElementById('diagram');return im.getAttribute('src')===src&&im.complete&&im.naturalWidth>0},records[i].svg);
   if(await page.locator('#title').textContent()!==records[i].title)throw new Error('Wrongtitle');
  }
  await page.locator('nav button').first().click();
  await page.locator('#zoom').click();
  if(!(await page.locator('#figure').getAttribute('class')).includes('actual'))throw new Error('Zoom');
  await page.locator('#zoom').click();
  await page.screenshot({path:path.join(out,'desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(overflow||errors.length)throw new Error('Browsererrors');
  const result={renderer:'Mermaid10.9.3',diagrams:records.length,records,browser:{allImagesLoaded:true,navigation:true,zoom:true,mobileOverflow:overflow,errors},operationalQualification:'NOT_RUN'};
  fs.writeFileSync(path.join(out,'render-review.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({diagrams:records.length,browser:'PASS',operationalQualification:'NOT_RUN'}));
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
