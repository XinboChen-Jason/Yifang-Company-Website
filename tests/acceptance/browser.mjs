import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,relative,isAbsolute,extname} from 'node:path';
import {gzipSync} from 'node:zlib';
import {chromium} from 'playwright-core';
const contract=JSON.parse(await readFile(new URL('./contract.json',import.meta.url),'utf8'));
const dist=resolve('dist'),runs=resolve('../runs');
const arg=process.argv.indexOf('--evidence-root');const evidence=resolve(arg>=0?process.argv[arg+1]:'../runs/validation');
const rel=relative(runs,evidence);assert.ok(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+(process.platform==='win32'?'\\':'/')));
await mkdir(evidence,{recursive:true});const fallback=process.argv.includes('--fallbacks');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.ico':'image/x-icon','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!path.startsWith(contract.basePath)){res.writeHead(404).end();return;}
 let file=resolve(dist,path.slice(contract.basePath.length)||'index.html');const rel=relative(dist,file);if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+(process.platform==='win32'?'\\':'/'))){res.writeHead(403).end();return;}
 if((await stat(file)).isDirectory())file=resolve(file,'index.html');let bytes=await readFile(file);const ext=extname(file);const headers={'Content-Type':mime[ext]||'application/octet-stream','Cache-Control':'no-store'};
 if(['.html','.css','.js','.json','.svg','.txt'].includes(ext)&&/gzip/.test(req.headers['accept-encoding']||'')){bytes=gzipSync(bytes);headers['Content-Encoding']='gzip';}headers['Content-Length']=bytes.length;res.writeHead(200,headers).end(bytes);
}catch{res.writeHead(404).end();}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const receipts=[];
try{
 const variants=fallback?[{name:'no-js',width:390,height:844,javaScriptEnabled:false},{name:'reduced-motion',width:390,height:844,reducedMotion:'reduce'},{name:'font-fallback',width:390,height:844,blockFonts:true}]:[320,360,375,390,430,768,1366,1440].map(width=>({name:String(width),width,height:width<768?844:1000}));
 for(const variant of variants){
  const context=await browser.newContext({viewport:{width:variant.width,height:variant.height},javaScriptEnabled:variant.javaScriptEnabled!==false,reducedMotion:variant.reducedMotion||'no-preference'});const page=await context.newPage();page.setDefaultTimeout(10000);const errors=[],missing=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!variant.blockFonts)errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
  await page.route('**/*',route=>{const request=route.request(),url=request.url();if(variant.blockFonts&&request.resourceType()==='font')return route.abort();if(!url.startsWith(origin+'/')&&!url.startsWith('data:')&&!url.startsWith('blob:')){external.push(url);return route.abort();}return route.continue();});
  const load=async route=>{const response=await page.goto(origin+contract.basePath+route,{waitUntil:route?'load':'networkidle'});await page.evaluate(()=>document.fonts.ready);assert.equal(response.status(),200);assert.equal(await page.locator('h1').count(),1);assert.ok((await page.locator('main').innerText()).length>200);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+variant.name+' '+route);};
  await load('');await page.evaluate(()=>document.fonts.ready);
  const hero=await page.locator('#home').boundingBox(), heading=await page.locator('h1').boundingBox(), label=await page.locator('.mast-label').boundingBox();
  assert.ok(hero.height>=variant.height-1 && heading.y>=hero.y && label.y+label.height<=hero.y+hero.height,'Full-screen hero with unclipped copy');
  assert.equal(await page.locator('#home .mast-intro').innerText(),'让系统适应人');
  const poster=page.locator('.field-poster img');
  assert.equal(await poster.evaluate(el=>el.currentSrc.includes('field-mobile')),variant.width<768,'Correct responsive hero composition');
  assert.ok(await poster.evaluate(el=>el.naturalWidth>0),'Usable fallback');
  if(variant.javaScriptEnabled===false || variant.reducedMotion){
   assert.ok(await poster.isVisible());assert.ok(await page.locator('.field-control').isHidden());
  }
  for(const item of contract.navigation)assert.equal(await page.locator('#'+item.id).count(),1);
  const metrics=await page.evaluate(()=>{const nav=performance.getEntriesByType('navigation')[0];const resources=performance.getEntriesByType('resource').map(x=>({url:x.name,encodedBytes:x.encodedBodySize}));return{documentEncodedBytes:nav.encodedBodySize,resources,totalEncodedBytes:nav.encodedBodySize+resources.reduce((n,x)=>n+x.encodedBytes,0)};});
  await page.screenshot({path:resolve(evidence,variant.name+'-hero.png')});
  if(variant.javaScriptEnabled!==false){
   const control=page.locator('.field-control');
   if(await control.isVisible()){
    await control.click();assert.equal(await control.getAttribute('aria-label'),'播放动效');
    await control.click();assert.equal(await control.getAttribute('aria-label'),'暂停动效');
   }
   await page.locator('.scroll-cue').click();
   await page.waitForFunction(()=>document.querySelector('.site-header-shell').classList.contains('on-paper'));
   const bar=await page.locator('.site-header-shell').boundingBox();
   const firstTitle=await page.locator('#commitments h2').first().boundingBox();
   assert.ok(firstTitle.y>=bar.y+bar.height+16 && firstTitle.y<bar.height+110,'First heading below the fixed navigation');
   const email=page.locator('#contact .footer-email');
   assert.equal(await email.getAttribute('href'),'mailto:'+contract.contact.email);
   assert.equal(await email.locator('span').textContent(),contract.contact.email);
   const box=await email.boundingBox(),phoneBox=await page.locator('#contact .footer-phone').boundingBox();
   assert.ok(box.width>0 && box.height>=44 && box.x>=0 && box.x+box.width<=variant.width && box.y>=phoneBox.y+phoneBox.height-1,'Contact links fit separately');
   assert.equal(await page.locator('#cases .project-tile').count(),3);
   assert.equal(await page.locator('#cases .more-projects a').count(),3);
   if (variant.width<768) assert.ok(await page.locator('.project-grid').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  if(variant.javaScriptEnabled!==false&&variant.width<900){const menu=page.locator('.menu-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.locator('header nav').getByRole('link',{name:'场景案例',exact:true}).click();assert.equal(await menu.getAttribute('aria-expanded'),'false');assert.ok(page.url().endsWith('/cases/'));await menu.click();await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');}
  const interactive=variant.javaScriptEnabled!==false;
  const capture=['390','1440'].includes(variant.name);
  const shot=async name=>page.screenshot({path:resolve(evidence,variant.name+'-'+name+'.png'),animations:'disabled',fullPage:true});
  await load('cases/');
  const cards=page.locator('.topic-link:visible');
  assert.equal(await cards.count(),30);
  assert.equal(await page.locator('.project-tile').count(),6);
  assert.equal(await page.locator('.project-tile .tile-body p:visible').count(),6);
  if(capture){
    await page.locator('main img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()})));
    const firstTitle=await page.locator('.project-tile h3').first().boundingBox();
    assert.ok(firstTitle.y+firstTitle.height<variant.height,'First case visible');
    await shot('library');
  }
  if(interactive){
    const query=page.locator('#scene-query');
    for (const [term,alias] of [['企业资源管理','ERP'],['客户管理','CRM']]) {
      await query.fill(term);
      const ids=await cards.evaluateAll(nodes=>nodes.map(n=>n.id));
      assert.ok(ids.length>0 && ids.length<30,term);
      await query.fill(alias);
      assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(n=>n.id)),ids,alias);
    }
    await query.fill('工单 批次');
    assert.ok(await cards.count()>0 && await cards.count()<30);
    await query.fill('没有这种场景zzz');
    assert.equal(await cards.count(),0);
    await page.locator('#no-matches button').click();
    assert.equal(await cards.count(),30);
    for(const category of new Set(contract.scenarios.map(s=>s.category))){
      await page.locator('[data-filter="'+category+'"]').click();
      assert.equal(new URL(page.url()).searchParams.get('category'),category);
      assert.equal(await cards.count(),6);
      assert.equal(await page.locator('.category-bar [aria-pressed="true"]').count(),1);
    }
    await page.reload({waitUntil:'load'});
    assert.equal(await cards.count(),6);
    const categoryURL=new URL(page.url());
    const detailURL=await cards.first().evaluate(card=>card.href);
    await cards.first().click();
    // The deferred navigation script restores the filter before DOMContentLoaded.
    await page.waitForURL(detailURL,{waitUntil:'domcontentloaded'});
    const returnURL=new URL(await page.locator('[data-return]').evaluate(link=>link.href));
    assert.equal(returnURL.pathname,categoryURL.pathname);
    assert.equal(returnURL.searchParams.get('category'),categoryURL.searchParams.get('category'));
    assert.equal(await page.locator('[data-return] span').textContent(),'返回本类场景');
    await page.locator('[data-return]').click();
    await page.waitForFunction(()=>document.activeElement.id.startsWith('item-S'));
    assert.equal(await cards.count(),6);
    await page.locator('[data-filter=""]').click();
    assert.equal(await cards.count(),30);
    assert.equal(new URL(page.url()).searchParams.has('category'),false);
    if(capture){
      for(const [category,count]of [['制造与工业',4],['园区与经营',3],['运营与服务',3],['invalid',30]]){
        await page.goto(origin+contract.basePath+'cases/?category='+encodeURIComponent(category)+'#catalog');
        assert.equal(await cards.count(),count);
        assert.equal(new URL(page.url()).searchParams.has('category'),count!==30);
      }
    }
  } else assert.ok(await page.locator('.category-bar').isHidden());
  const seen=[],projectSlugs=[];
  for (const item of [...contract.projects,...contract.scenarios]){
    const route='cases/'+(item.kind?'projects/':'')+item.slug+'/';
    console.log('check',variant.name,item.id);
    await load(route);
    const image=page.locator(item.kind?'.study-art img':'.topic-cover img');
    await image.evaluate(img=>img.decode());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+route);
    assert.equal(await page.locator('.case-exit a[href="#contact"]').count(),1);
    assert.equal(await page.locator('.case-exit button').isVisible(),interactive);
    if(capture)await shot(item.id);
    if(item.kind){
      projectSlugs.push(item.slug);
      assert.equal(await page.locator('.project-data tbody tr').count(),item.rows);
      assert.equal(await page.locator('.study-contents a').count(),4);
      if(item.slug==='custom-packaging'){
      assert.ok(await page.locator('.time-bars li>span').evaluateAll(labels=>labels.length===4&&labels.every(label=>
        label.getBoundingClientRect().height<=parseFloat(getComputedStyle(label).lineHeight)+1)));
      assert.ok(await page.locator('.time-bar').evaluateAll(bars=>bars.length===8&&bars.every(bar=>bar.scrollWidth<=bar.clientWidth+1)));
      }
      assert.deepEqual(await page.locator('.study-contents a').allTextContents(),['运行实录','现场取舍','前后对比','交付验收']);
      assert.equal(await page.locator('#handover dd').count(),3);
      assert.ok(await page.locator('#record .record-figure').isVisible());
      assert.ok(await page.locator('.record-figure, .study-contents .wrap, .study-outcome strong').evaluateAll(blocks=>
        blocks.every(el=>el.scrollWidth<=el.clientWidth+1)), 'Project overflow '+route);
      if (capture||fallback) {
      const example=page.locator('.project-role details').first();
      const text=example.locator('.details-panel');
      const toggle=example.locator('summary');
      await toggle.click();
      await text.waitFor({state:'visible'});
      await toggle.click();
      await text.waitFor({state:'hidden'});
        await page.locator('.project-turn [rel="next"]').click();
        assert.ok(page.url().endsWith('/'+contract.projects[projectSlugs.length%6].slug+'/'));
      }
    } else {
      assert.equal(await page.locator('#workflow li').count(),4);
      assert.equal(await page.locator('#deliverables dd').count(),4);
      const decisions=page.locator('.decision-row:visible');
      assert.equal(await decisions.count(),interactive?1:2);
      assert.equal(await page.locator('.connection a').count(),3);
      if(interactive){
        const choices=page.locator('.change input');
        const decision=await decisions.locator('h3').textContent();
        await choices.last().check();
        assert.equal(await decisions.count(),1);
        assert.notEqual(await decisions.locator('h3').textContent(),decision);
        assert.equal(await decisions.locator('p').textContent(),await page.locator('.exception p').textContent());
        assert.ok(await page.locator('.exception').isHidden());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Branch overflow '+route);
        await choices.first().check();
        assert.ok(await page.locator('.exception').isVisible());
        assert.equal(await decisions.locator('h3').textContent(),decision);
      }
      seen.push(item.slug);
    }
  }
  await load('capabilities/');for(const family of contract.capabilities)assert.ok((await page.locator('main').innerText()).includes(family.title));
  await load('approach/');assert.equal(await page.locator('.delivery-steps>li').count(),6);assert.equal(await page.locator('.engagement-grid article').count(),4);
  const first=page.locator('.smooth-details').first();await first.locator('summary').click();await page.waitForTimeout(470);assert.equal(await first.getAttribute('open'),'');assert.ok(await first.locator('.details-panel').isVisible());await first.locator('summary').click();await page.waitForTimeout(350);assert.equal(await first.getAttribute('open'),null);
  if(variant.reducedMotion==='reduce')assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);
  await load('');assert.equal(await page.locator('#team').count(),0);
  const navLinks=page.locator('header nav a');assert.deepEqual(await navLinks.allTextContents().then(labels=>labels.map(label=>label.trim())),contract.navigation.map(item=>item.label));
  if(variant.width<900&&variant.javaScriptEnabled!==false)await page.locator('.menu-toggle').click();
  await page.locator('header nav').getByRole('link',{name:'关于易方',exact:true}).click();
  await page.waitForLoadState('networkidle');assert.ok(page.url().endsWith('/about/'));assert.ok((await page.title()).includes('关于易方'));assert.equal(await page.locator('header nav a[aria-current="page"]').textContent(),'关于易方');
  assert.equal(await page.locator('.team-member').count(),2);assert.equal(await page.locator('.company-promises article').count(),3);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'About overflow '+variant.name);
  await page.screenshot({path:resolve(evidence,variant.name+'-about.png')});
  await page.locator('.company-copy').getByRole('link',{name:'认识核心团队',exact:true}).click();
  await page.waitForFunction(()=>{const top=document.querySelector('#team').getBoundingClientRect().top,headerBottom=document.querySelector('.site-header-shell').getBoundingClientRect().bottom;return top>=headerBottom-1&&top<headerBottom+160;});
  const teamBox=await page.locator('#team').boundingBox(),headerBox=await page.locator('.site-header-shell').boundingBox();assert.ok(teamBox.y>=headerBox.height-1,'Team anchor covered by fixed header');
  await page.locator('#team').screenshot({path:resolve(evidence,variant.name+'-team.png')});
  await page.locator('#team').getByRole('link',{name:'了解交付纪律',exact:true}).click();assert.ok(page.url().endsWith('/approach/#discipline'));
  await page.locator('#discipline').getByRole('link',{name:'了解核心团队',exact:true}).click();assert.ok(page.url().endsWith('/about/#team'));
  await page.locator('.footer-explore').getByRole('link',{name:'关于易方',exact:true}).click();assert.ok(page.url().endsWith('/about/'));
  await load('');await page.locator('#about').getByRole('link',{name:'了解易方',exact:true}).click();assert.ok(page.url().endsWith('/about/'));
  await load('');await page.locator('#about').getByRole('link',{name:'认识核心团队',exact:true}).click();assert.ok(page.url().endsWith('/about/#team'));
  assert.deepEqual(errors,[],'Console/runtime errors');assert.deepEqual(missing,[],'Missing assets');assert.deepEqual(external,[],'External visitor requests');
  receipts.push({variant:variant.name,viewport:[variant.width,variant.height],metrics,status:'passed',casesChecked:seen,projectsChecked:projectSlugs,menu:'passed',filters:variant.javaScriptEnabled===false?'no-JS all visible':'passed with URL restore',interactionPath:'home -> library -> filter -> detail -> next -> list; delivery disclosure open/close; home nav -> about -> team -> delivery discipline -> team; footer and home summary -> about',errors,missing,external});await context.close();console.log('passed',variant.name);
 }
 await writeFile(resolve(evidence,fallback?'fallbacks.json':'browser.json'),JSON.stringify({schemaVersion:2,basePath:contract.basePath,browser:'Chrome through Playwright. Viewport emulation only.',realWechatTested:false,checks:receipts},null,2)+'\n');
 console.log('Protected browser checks passed: '+receipts.length+' scenarios.');
}finally{await browser.close();await new Promise(done=>server.close(done));}
