import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,relative,extname} from 'node:path';
import {createHash} from 'node:crypto';
const contract=JSON.parse(await readFile(new URL('./contract.json',import.meta.url),'utf8'));
const root=resolve('dist');
async function files(dir){const result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,entry.name);if(entry.isDirectory())result.push(...await files(path));else result.push(path);}return result;}
const output=await files(root);
const pages=new Map(await Promise.all(output.filter(p=>extname(p)==='.html').map(async path=>[relative(root,path).replaceAll('\\','/'),await readFile(path,'utf8')])));
const home=pages.get('index.html');
const plain=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
test('all eighteen pages have Chinese semantic content and unique identity',()=>{
 assert.equal(pages.size,18);
 for(const [path,html]of pages){assert.match(html,/<html[^>]+lang="zh-CN"/);assert.match(html,/<title[^>]*>[^<]*易方/);assert.equal((html.match(/<h1\b/g)||[]).length,1,path);for(const tag of ['header','main','footer'])assert.match(html,new RegExp('<'+tag+'\\b'));assert.match(html,/<link[^>]+rel="canonical"/);assert.ok(plain(html).length>400);assert.doesNotMatch(html,/<iframe\b|<form\b/i);}
});
test('three project studies precede the intact ten-scenario catalogue and keep their own reading order',()=>{
 const list=pages.get('cases/index.html');
 assert.ok(list.indexOf('id="projects"')>=0 && list.indexOf('id="projects"')<list.indexOf('id="catalog"'));
 const projects=[
  ['order-scheduling','排产与订单协同','SO-2609-0137','99.2%'],
  ['custom-packaging','定制包装全域销售协同与智能决策中枢','DS-2606-0074','94%'],
  ['chain-operations','连锁经营全域协同与智能决策中枢','AL-2606-073','4.2 天'],
 ];
 const url=slug=>contract.basePath+'cases/projects/'+slug+'/';
 assert.equal((list.match(/class="project-book"/g)||[]).length,3);
 for(const [i,[slug,title,record,measure]] of projects.entries()){
  const html=pages.get('cases/projects/'+slug+'/index.html');
  assert.ok(html && plain(list).replaceAll(' ','').includes(title) && list.includes('href="'+url(slug)+'"'),slug);
  for(const phrase of [title,record,measure,'现场调研','运行实录','前后对比','交付验收','验收记录'])assert.ok(plain(html).includes(phrase),slug+' '+phrase);
  for(const id of ['field','record','results','handover'])assert.ok(html.includes('href="#'+id+'"')&&html.includes('id="'+id+'"'));
  assert.equal((html.match(/<th scope="row"/g)||[]).length,8);
  assert.ok(html.includes('href="'+url(projects[(i+1)%projects.length][0])+'" rel="next"'));
  assert.ok(html.includes('href="'+contract.basePath+'cases/#projects"'));
 }
});
test('hero uses the approved headline and accessible motion with responsive stills',()=>{
 const hero=home.match(/<section\b[^>]*id="home"[^>]*>([\s\S]*?)<\/section>/)[1];
 assert.ok(plain(hero).replaceAll(' ','').includes(contract.slogan));assert.ok(plain(hero).includes('让系统适应人'));
 assert.doesNotMatch(plain(hero),/探索场景案例|了解一体化能力|从业务现场出发/);
 assert.match(hero,/<canvas\b/);assert.match(hero,/aria-label="暂停动效"/);assert.match(hero,/href="#commitments"/);
 assert.match(hero,/motion\/field-mobile\.webp/);assert.match(hero,/motion\/field\.webp/);assert.match(hero,/fetchpriority="high"/);assert.match(hero,/media="\(max-width:767px\)"/);assert.doesNotMatch(hero,/SYSTEM MAP|spatial-sculpture|从问题，到可运行的系统/);
});
test('all Chinese navigation destinations are retained without fake language controls',()=>{
 for(const [path,html] of pages){
  const nav=html.match(/<nav\b[^>]*id="main-navigation"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const links=[...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(links.map(link=>plain(link[2])),contract.navigation.map(item=>item.label),path);
  for(const [index,item] of contract.navigation.entries()){
   const expected=item.path.startsWith('#')&&path==='index.html'?item.path:contract.basePath+item.path;
   assert.ok(links[index][1].includes('href="'+expected+'"'),path+' '+item.label);
  }
  assert.doesNotMatch(plain(nav),/APPROACH|CONTACT|CAPABILITIES|EN|中文/);
 }
 const about=pages.get('about/index.html');assert.ok(about);assert.match(about,/<a[^>]+href="[^"]*\/about\/"[^>]+aria-current="page"/);
});
test('all six capability families and twenty-four services come from the PDF',()=>{
 const html=plain(pages.get('capabilities/index.html'));assert.equal(contract.capabilities.length,6);assert.equal(contract.capabilities.flatMap(g=>g.points).length,24);
 for(const group of contract.capabilities){assert.ok(html.includes(group.title));for(const point of group.points)assert.ok(html.includes(point),point);}
 for(const layer of ['场景与岗位应用','智能体编排与协同','模型与知识能力','数据与系统集成','基础设施与部署'])assert.ok(html.includes(layer));
});
test('all ten scenario stories have their own deliverables, metrics and judgment boundaries',()=>{
 const list=pages.get('cases/index.html');assert.equal((list.match(/class="scenario-card"/g)||[]).length,10);
 for(const item of contract.scenarios){assert.ok(plain(list).includes(item.title));const html=pages.get('cases/'+item.slug+'/index.html');assert.ok(html,item.slug);assert.ok(plain(html).includes(item.title));for(const phrase of ['交付链路','交付物与验收口径','验收关注','清晰的判断','关联能力层'])assert.ok(plain(html).includes(phrase),item.slug+phrase);assert.equal((html.match(/class="output-number"/g)||[]).length,4);}
 assert.ok(!pages.has('cases/global-trade/index.html'));assert.doesNotMatch([...pages.values()].map(plain).join(' '),/提升\s*\d+%|降低\s*\d+%|客户评价|合作伙伴标志/);
});
test('six delivery stages and four cooperation modes are explicit',()=>{
 const html=plain(pages.get('approach/index.html'));
 for(const title of ['业务诊断','场景定义','方案与原型','建设与集成','上线验证','运营与演进','场景试点','场景包','企业专属系统','长期陪跑'])assert.ok(html.includes(title));
 for(const phrase of ['指标先于开发','评测集与回归','人工复核与权限边界','全链路留痕','数据主权','诚实的能力边界'])assert.ok(html.includes(phrase));
});
test('only the approved contact appears in each footer and biographies remain exclusive to About',async()=>{
 const about=pages.get('about/index.html'),team=about.match(/<section\b[^>]*id="team"[^>]*>([\s\S]*?)<\/section>/);assert.ok(team);assert.doesNotMatch(home,/id="team"|class="team-member"/);const approved=new Set(contract.team.map(m=>createHash('sha256').update(m.name).digest('hex')));
 for(const member of contract.team)for(const value of [member.name,member.position,member.role])assert.ok(plain(team[1]).includes(value));
 const {phone,qr,qrSha256,copyright}=contract.contact;
 const digest=value=>createHash('sha256').update(value).digest('hex');
 const qrBytes=await readFile(resolve(root,qr));
 assert.equal(digest(qrBytes),qrSha256,'The public WeChat image must match the approved PNG');
 const phoneLink=new RegExp('<a class="footer-phone" href="tel:'+phone+'">联系电话：<span>'+phone+'</span></a>');
 const contacts=new Map();
 for(const [path,html]of pages){
   const footer=html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
   assert.ok(footer,path);
   const card=footer.match(/<div class="footer-contact" id="contact">([\s\S]*?)<\/div>/)?.[1];
   assert.ok(card,path);
   const image=card.match(/<img\b[^>]*class="footer-qr"[^>]*>/)?.[0];
   assert.ok(image?.includes('src="'+contract.basePath+qr+'"')&&image.includes('alt="易方微信二维码"'),path);
   const link=card.match(phoneLink)?.[0];
   assert.ok(link&&card.indexOf(link)>card.indexOf(image),path);
   assert.equal(html.split(link).length,2,path);
   assert.equal(html.split(contract.basePath+qr).length,2,path);
   const other=html.replace(link,'').replace(image,'');
   assert.doesNotMatch(other,/(?:mailto:|tel:|微信二维码|(?<!\d)1[3-9]\d{9}(?!\d))/i,path);
   const bottom=footer.match(/<div class="footer-bottom">([\s\S]*?)<\/div>/)?.[1];
   assert.ok(bottom,path);
   assert.deepEqual([...bottom.matchAll(/<p\b[^>]*>(.*?)<\/p>/g)].map(m=>plain(m[1])),['易方 MODUS',copyright],path);
   if(path!=='about/index.html'){
     assert.doesNotMatch(plain(html),/创始人/);
     for(const member of contract.team)assert.ok(!plain(html).includes(member.name),path);
   }
   contacts.set(resolve(root,path),link);
 }
 for(const file of output){
   if(!['.html','.js','.css','.json','.svg','.txt','.xml'].includes(extname(file)))continue;
   const content=await readFile(file,'utf8');
   for(const forbidden of contract.privateIdentityHashes){
     let scanned=file===resolve(root,'about/index.html')&&approved.has(forbidden.sha256)?content.replace(team[0],''):content;
     // Only the exact footer link on the eighteen HTML pages may contain this number.
     if(forbidden.sha256===digest(phone)&&contacts.has(file))scanned=scanned.replace(contacts.get(file),'');
     for(let i=0;i<=scanned.length-forbidden.length;i++){
       if(digest(scanned.slice(i,i+forbidden.length))===forbidden.sha256)assert.fail('Private identity emitted: '+relative(root,file));
     }
   }
 }
});
test('no obsolete contact or image-generation notices reach the website',()=>{
 for(const [path,html] of pages){
   assert.doesNotMatch(html,/联系方式即将更新|场景示意|生成示意|AI\s*生成(?:场景|图像|图片|配图)|配图为\s*AI|AI[- ]generated (?:image|illustration)/i,path);
 }
});
test('company and team entry points resolve to the dedicated About page',()=>{
 const about=pages.get('about/index.html');for(const text of ['面向企业的数字化与 AI 交付服务商','MODUS，拉丁语中的','认识核心团队'])assert.ok(plain(about).includes(text),text);assert.equal((about.match(/COMMITMENT/g)||[]).length,3);
 assert.match(home,/href="[^"]*\/about\/">了解易方/);assert.match(home,/href="[^"]*\/about\/#team">认识核心团队/);assert.match(pages.get('approach/index.html'),/href="[^"]*\/about\/#team">了解核心团队/);
 for(const [route,html]of pages)assert.doesNotMatch(html,/href="\/Yifang-Company-Website\/#team"/,route);
});
test('every local link and anchor resolves inside the static project subpath',async()=>{
 const origin='https://xinbochen-jason.github.io';
 for(const [route,html]of pages){for(const [,reference]of html.matchAll(/(?:src|href)="([^"]+)"/g)){if(reference.startsWith('data:'))continue;const url=new URL(reference.replaceAll('&amp;','&'),origin+contract.basePath+route.replace(/index\.html$/,''));if(url.origin!==origin)continue;assert.ok(url.pathname.startsWith(contract.basePath),reference);const file=resolve(root,decodeURIComponent(url.pathname.slice(contract.basePath.length)),url.pathname.endsWith('/')?'index.html':'');const target=await readFile(file);if(url.hash)assert.ok(target.toString('utf8').includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),route+' '+reference);}}
});
test('build output has no original PDFs, raw materials or private execution records',()=>{
 for(const file of output){const path=relative(root,file).replaceAll('\\','/');assert.doesNotMatch(path,/(?:^|\/)(?:private|inbox|materials|runs|\.runtime|node_modules|\.git)(?:\/|$)/i);assert.doesNotMatch(path,/\.(?:zip|pdf|docx|pptx|xlsx|pem|key)$/i);assert.doesNotMatch(path,/二维码|名片|创始人|探索过程/);}
});
