import test from 'node:test';
import { site, base, indexable } from '../../publication.mjs';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,relative,extname} from 'node:path';
import {createHash} from 'node:crypto';
const contract=JSON.parse(await readFile(new URL('./contract.json',import.meta.url),'utf8'));
const production=process.env.YIFANG_TARGET==='production';
const origin=process.env.YIFANG_ORIGIN ? new URL(process.env.YIFANG_ORIGIN).origin : 'https://modus-co.cn';
if (production) assert.ok(process.env.YIFANG_ORIGIN && !origin.endsWith('.github.io'));
const root=resolve(process.env.YIFANG_TEST_DIST || (production?'artifacts/production':'dist'));
async function files(dir){const result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,entry.name);if(entry.isDirectory())result.push(...await files(path));else result.push(path);}return result;}
const output=await files(root);
const pages=new Map(await Promise.all(output.filter(p=>extname(p)==='.html').map(async path=>[relative(root,path).replaceAll('\\','/'),await readFile(path,'utf8')])));
const home=pages.get('index.html');
const plain=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
test('all forty-one pages have Chinese semantic content and unique identity',()=>{
 assert.equal(pages.size,41);
 for(const [path,html]of pages){assert.match(html,/<html[^>]+lang="zh-CN"/);assert.match(html,/<title[^>]*>[^<]*易方/);assert.equal((html.match(/<h1\b/g)||[]).length,1,path);for(const tag of ['header','main','footer'])assert.match(html,new RegExp('<'+tag+'\\b'));assert.ok(plain(html).length>400);assert.doesNotMatch(html,/<iframe\b|<form\b/i);}
});
test('six projects have distinct evidence, chapters and consultation routes',()=>{
 const list=pages.get('cases/index.html');
 assert.ok(list.indexOf('id="projects"')>=0 && list.indexOf('id="projects"')<list.indexOf('id="catalog"'));
 assert.equal((list.match(/class="project-tile"/g)||[]).length,6);
 const url=slug=>contract.basePath+'cases/projects/'+slug+'/';
 assert.equal((list.match(/class="tile-line"[^>]*>项目实录/g)||[]).length,6);
 for(const [path,page] of pages) {
   assert.doesNotMatch(page,/项目方案示例|测算条件|效率测算|试点交付|data-hours=|外贸询盘、分批报价与跟单|跨境电商从选品到补货|品牌策划与广告创意协作/,path);
 }
 const { projects }=contract;
 for(const [i,item] of projects.entries()){
   const {slug,kind,title,terms,id,related,rows}=item;
   const html=pages.get('cases/projects/'+slug+'/index.html');
   assert.ok(html && home.includes('href="'+url(slug)+'"') && list.includes('href="'+url(slug)+'"'),slug);
   const text=plain(html);
   assert.equal((html.match(/id="read-S/g)||[]).length,item.scenes.length);
   for(const id of item.scenes)assert.ok(html.includes('id="read-'+id+'"'),slug+' '+id);
   assert.equal(kind,'record');
   for(const phrase of [title,'项目实录',...terms,'运行实录','现场取舍','前后对比','交付验收','上线前','上线后','验收记录']) {
     assert.ok(text.includes(phrase),slug+' '+phrase);
   }
   for(const element of ['<title>','property="og:description"',...(production?['name="description"']:[])]) {
     const start=html.indexOf(element);
     assert.ok(start>=0 && html.slice(start,start+180).includes('项目实录'),slug+' '+element);
   }
   assert.equal((html.match(/class="record-figure"/g)||[]).length,1);
   assert.equal((html.match(/class="value-chart"/g)||[]).length,2);
   assert.equal((html.match(/class="value-line"/g)||[]).length,4);
   if(item.outcome) {
     const hero=html.match(/<a class="study-outcome" href="#results"[^>]*>([\s\S]*?)<\/a>/);
     assert.ok(hero,slug);
     const [before,after]=item.outcome;
     assert.ok(plain(hero[1]).includes(before+' '+after),slug);
   }
   let last=0;
   for(const anchor of ['record','field','results','handover']){
     const pos=html.indexOf('id="'+anchor+'"');
     assert.ok(pos>last&&html.includes('href="#'+anchor+'"'));last=pos;
   }
   assert.equal((html.match(/<th scope="row"/g)||[]).length,rows);
   assert.ok(html.includes('href="'+url(projects[(i+1)%projects.length].slug)+'" rel="next"'));
   assert.ok(html.includes('href="'+contract.basePath+'cases/#item-'+id+'"'));
   assert.ok(html.includes('id="read-'+related+'"') && html.includes('href="#contact"'));
 }
 assert.equal(new Set([...pages.values()].map(html=>html.match(/<title>(.*?)<\/title>/)[1])).size,pages.size);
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
test('thirty scenarios each have four steps, four checks and a related path',()=>{
 const list=pages.get('cases/index.html');
 assert.equal((list.match(/class="topic-link"/g)||[]).length,30);
 assert.equal(contract.scenarios.length,30);
 assert.equal(new Set(contract.projects.flatMap(p=>p.scenes)).size,30);
 assert.equal(new Set(contract.scenarios.map(s=>s.slug)).size,30);
 const abilities=new Set(),examples=new Set();
 const points=contract.capabilities.flatMap(g=>g.points);
 for(const item of contract.scenarios){
   assert.ok(plain(list).includes(item.title));
   const html=pages.get('cases/'+item.slug+'/index.html');
   assert.ok(html,item.slug);
   for(const phrase of [item.title,item.category,'碰到例外','怎么验收','先试哪一步','复制咨询句'])assert.ok(plain(html).includes(phrase),item.slug+phrase);
   const article=html.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1];
   assert.equal((article.match(/<li\b/g)||[]).length,4);
   assert.equal((article.match(/<dd\b/g)||[]).length,4);
   assert.equal((article.match(/name="condition"/g)||[]).length,2,item.slug);
   assert.equal((article.match(/class="decision-row"/g)||[]).length,2,item.slug);
   const sample=article.match(/id="example"([\s\S]+?)<\/section>/)[1];
   assert.ok(plain(sample).includes('AI 做了什么'));
   examples.add(plain(sample));
   const integration=article.match(/class="integration"([\s\S]+?)<\/section>/)[1];
   const used=points.filter(point=>plain(integration).includes(point));
   assert.ok(used.length>=3,item.slug);
   for(const point of used)abilities.add(point);
   assert.match(article,/核对量举例/);
   assert.equal((article.match(/class="work-bar"/g)||[]).length,2);
   for(const ref of ['href="#example"','href="#impact"','href="#workflow"','href="#deliverables"','href="#contact"','id="read-'+item.related+'"'])assert.ok(article.includes(ref));
 }
 assert.equal(abilities.size,24);
 assert.equal(examples.size,30);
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
 const {phone,email,qr,qrSha256,copyright}=contract.contact;
 assert.equal(email,'contact@modus-co.com');
 const emailLink='<a class="footer-email" href="mailto:'+email+'">邮箱: <span>'+email+'</span></a>';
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
   assert.ok(card.indexOf(emailLink)>card.indexOf(link),path);
   assert.equal(html.split(emailLink).length,2,path);
   const other=html.replace(link,'').replace(image,'').replace(emailLink,'');
   assert.doesNotMatch(other,/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,path);
   assert.doesNotMatch(other,/(?:mailto:|tel:|微信二维码|(?<!\d)1[3-9]\d{9}(?!\d))/i,path);
   const bottom=footer.match(/<div class="footer-bottom">([\s\S]*?)<\/div>/)?.[1];
   assert.ok(bottom,path);
   assert.deepEqual([...bottom.matchAll(/<p\b[^>]*>(.*?)<\/p>/g)].map(m=>plain(m[1])),[contract.brand,copyright],path);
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
     // Only the exact footer link on the forty-one HTML pages may contain this number.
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
 const about=pages.get('about/index.html');for(const text of ['面向企业的数字化与 AI 交付服务商','一套可复用的方法','认识核心团队'])assert.ok(plain(about).includes(text),text);assert.equal((about.match(/交付承诺/g)||[]).length,3);
 assert.match(home,/href="[^"]*\/about\/">了解易方/);assert.match(home,/href="[^"]*\/about\/#team">认识核心团队/);assert.match(pages.get('approach/index.html'),/href="[^"]*\/about\/#team">了解核心团队/);
 for(const [route,html]of pages)assert.doesNotMatch(html,/href="\/#team"/,route);
});
test('custom domain serves every page and asset at the root without the former project path',async()=>{
  assert.equal(base,'/');
  assert.equal(contract.basePath,'/');
  assert.equal(site,origin);
  assert.equal(indexable,production);
  for (const file of output) {
    if (!/\.(?:html|js|css|xml|txt)$/i.test(file)) continue;
    const text=await readFile(file,'utf8');
    assert.doesNotMatch(text,/\/Yifang-Company-Website\/|xinbochen-jason\.github\.io/i,relative(root,file));
  }
  for(const [route,html] of pages){
    for(const [,set] of html.matchAll(/\bsrcset="([^"]+)"/g)){
      for(const entry of set.split(',')){
        const path=entry.trim().split(/\s+/)[0];
        assert.match(path,/^\/(?!\/)/,route+' '+path);
        assert.ok(output.includes(resolve(root,decodeURIComponent(new URL(path,origin).pathname.slice(1)))),route+' '+path);
      }
    }
  }
});
test('every local link and anchor resolves inside the static site root',async()=>{

 for(const [route,html]of pages){for(const [,reference]of html.matchAll(/(?:src|href)="([^"]+)"/g)){if(reference.startsWith('data:'))continue;const url=new URL(reference.replaceAll('&amp;','&'),origin+contract.basePath+route.replace(/index\.html$/,''));if(url.origin!==origin)continue;assert.ok(url.pathname.startsWith(contract.basePath),reference);const file=resolve(root,decodeURIComponent(url.pathname.slice(contract.basePath.length)),url.pathname.endsWith('/')?'index.html':'');const target=await readFile(file);if(url.hash)assert.ok(target.toString('utf8').includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),route+' '+reference);}}
});
test('build output has no original PDFs, raw materials or private execution records',()=>{
 for(const file of output){const path=relative(root,file).replaceAll('\\','/');assert.doesNotMatch(path,/(?:^|\/)(?:private|inbox|materials|runs|\.runtime|node_modules|\.git)(?:\/|$)/i);assert.doesNotMatch(path,/\.(?:zip|pdf|docx|pptx|xlsx|pem|key)$/i);assert.doesNotMatch(path,/二维码|名片|创始人|探索过程/);}
});

const publicBase=new URL(contract.basePath,origin);
const mapURL=new URL('sitemap.xml',publicBase).href;
const meta=(html,key)=>html.match(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]+)"'))?.[1];
test('Chinese page titles and share copy stay intact in both editions', async()=>{
  const targets=['AI','智能体','企业AI','企业AI落地','企业智能体','系统开发','软件开发','定制开发'];
  assert.equal(contract.homeTitle,'易方|企业AI与智能体');
  assert.ok(home.includes('<title>'+contract.homeTitle+'</title>'));
  if(production) assert.deepEqual(meta(home,'keywords').split(','),targets);
  const body=plain(home.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1]);
  for(const word of targets) assert.ok(body.includes(word),'Missing home content: '+word);
  const descriptions=new Set();
  const checkCopy=(value,route)=>{
    const latin=value.replace(/&#(?:x[\da-f]+|\d+);|&(?:amp|lt|gt|quot|apos|nbsp);/gi,' ').match(/[a-z]+/gi)||[];
    assert.deepEqual(latin.filter(s=>s!=='AI'),[],route);
  };
  for(const [route,html] of pages){
    const expected=new URL(route.replace(/index\.html$/,''),publicBase).href;
    const desc=meta(html,'og:description');
    const title=html.match(/<title>([^<]+)<\/title>/)[1];
    assert.ok(desc,route);
    assert.ok(!descriptions.has(desc),route);descriptions.add(desc);
    assert.equal(meta(html,'og:site_name'),contract.brand,route);
    assert.equal(meta(html,'og:title'),title,route);
    assert.deepEqual([...html.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(m=>m[1]),
      [production?'index,follow':'noindex,nofollow'],route);
    if(production) {
      assert.equal(meta(html,'description'),desc,route);
      assert.ok(meta(html,'keywords'),route);
      assert.equal(meta(html,'og:url'),expected,route);
      assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[expected],route);
      assert.ok(html.includes('rel="sitemap" type="application/xml" href="'+mapURL+'"'),route);
      assert.ok(html.includes('href="'+contract.basePath+'sitemap.xml">网站地图'),route);
    } else {
      assert.doesNotMatch(html,/<meta name="(?:keywords|description)"|property="og:url"|rel="(?:canonical|sitemap)"|sitemap\.xml|网站地图|application\/ld\+json|schema\.org/i,route);
    }
    checkCopy(plain(html).replace(contract.contact.email,''),route);
    checkCopy([desc,meta(html,'keywords'),meta(html,'og:site_name')].join(' '),route);
    for(const [,value] of html.matchAll(/\b(?:alt|aria-label|placeholder|title|data-keywords)="([^"]+)"/g)) checkCopy(value,route);
  }
  if(production) {
    const identity=JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    assert.equal(identity.name,contract.brand);
    assert.equal(identity.url,publicBase.href);
    assert.equal(identity.description,meta(home,'description'));
    assert.equal(identity.publisher.name,'深圳市易方化科技有限公司');
  }
  for(const file of ['yifang.svg','yifang-mark.svg']){
    const svg=await readFile(resolve(root,'brand',file),'utf8');
    checkCopy(plain(svg),file);
    assert.match(svg,/aria-label="易方"/);
  }
});
test('preview stays out of search and only production exposes a complete sitemap',async()=>{
  const robots=await readFile(resolve(root,'robots.txt'),'utf8');
  if(!production) {
    assert.deepEqual(robots.trim().split(/\r?\n/),[
      'User-agent: Baiduspider','User-agent: Sogou web spider','User-agent: 360Spider',
      'User-agent: YisouSpider','Disallow: '+contract.basePath,
    ]);
    assert.ok(!output.some(file=>/sitemap.*\.(xml|txt)(\.gz)?$/i.test(file)));
    return;
  }
  assert.deepEqual(robots.trim().split(/\r?\n/).filter(Boolean),['User-agent: *','Allow: /','Sitemap: '+mapURL]);
  const xml=await readFile(resolve(root,'sitemap.xml'),'utf8');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(xml.trimEnd().endsWith('</urlset>'));
  const actual=[...xml.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g)].map(m=>m[1].replaceAll('&amp;','&'));
  const expected=[...pages.keys()].map(path=>new URL(path.replace(/index\.html$/,''),publicBase).href);
  assert.deepEqual(actual.sort(),expected.sort());
});
