# 文案、场景与图片维护

企业介绍与早期场景源于 2026 企业介绍与案例 PDF。案例库有六篇项目实录和三十个业务场景。原始材料留在产品 Git 外。当前 GitHub 仓库和 Pages 用于公开预览，CloudBase 正式站需负责人另行确认后再更新。

## 内容位置

- 项目案例在 `cases/#projects`，与下方三十个场景分开维护。标题、摘要、配图描述及阅读顺序在 `src/data/projects.ts`，调研、岗位分工、分环节计时和验收记录在 `src/data/studies.ts`。
- `src/components/ProjectRecord.astro` 展示六篇项目各自的业务单据、运行记录与关键决策。`src/components/ProjectValue.astro` 展示每篇的两组指标图。修改数字时同步核对目录摘要、首屏结果、运行实录、图表与对照表。包装项目的合计仅计算四项人工投入。连锁项目分别呈现单店处置时间线与每店每周汇总门店和平台数据的工时。
- 六幅配图存放在 `src/assets/projects/`，由 `src/components/ProjectArt.astro` 生成不同尺寸。换图后同步更新对应清单，前三篇在 `docs/project-illustrations.json`，后三篇在 `docs/case-library-art.json`。

- 联系电话、邮箱和版权文案在 `src/data/content.ts` 的 `site.contact`。页脚引用 `public/brand/wechat.png` 原图，不做裁切或重绘。公开前同步核对 `tests/acceptance/contract.json` 中的号码、邮箱、版权、图片路径及 SHA-256，确保未公开其他联系方式。
- 所有“联系我们”入口均指向首页页脚中的 `#contact`。变更页脚后检查手机菜单和小屏高度，确认二维码、拨号和写邮件入口均完整可见，电话号码与邮箱分别可点。
- `src/data/content.ts`：公司介绍、六项能力、五层架构、交付步骤、合作模式、团队和交付纪律。
- 外贸项目用月获客总工时除以首单及试单数。跨境电商项目按进入试销准备的候选款计，包含暂缓与否决款。品牌创意项目按每套提案计，任务书另计。更新时保留工时范围和验收样本，勿将折算产能当成交付量。
- `src/data/scenarios.ts` 维护五组三十个场景的标题、触发事件、四步处理、例外、四组交付与验法、试点条件和咨询句。ID、原有路径及旧版分类映射保持稳定。
- `src/data/scenarioExamples.ts` 按 ID 维护业务示例、两种条件、AI 动作、核对量和三项实施能力。场景例子的数量只作演算。引用项目数据时给出项目 ID 和 `studies.ts` 中的准确指标名，由 `ScenarioImpact.astro` 读取同一条记录。能力名称须与 `src/data/content.ts` 对应。核对项目 `related` 和场景 `related` 的往返路径。
- 场景目录和三十个详情页共用 `src/components/CaseArt.astro`。各场景按 `slug` 关联案例、能力、首页或项目配图。替换时同步核对替代文本及 `docs/case-illustrations.json`、`docs/case-library-art.json`。构建时会生成适配首图、目录和相邻场景入口的多种尺寸。
- 检查 `cases/#catalog` 的分类筛选、关键字、清空和返回与刷新。首屏链接指向 `#example` 和 `#impact`，另有 `#workflow` 与 `#deliverables` 两个目录入口。交付物与验法成对维护。流程光带在手机上纵向展示，四个节点与原有步骤一一对应。
- 业务能力、合作方式与关于易方共用 `src/components/InnerHero.astro`。白底插图与深色点阵存放在 `src/assets/inner/`，替换时更新 `docs/inner-illustrations.json`。更换首图后应检查光线轨迹是否仍与插图吻合。
- 首页文字在 `src/data/content.ts` 的 `site.hero` 和 `src/pages/index.astro`。六张插画按原稿像素提取为无损 WebP，保留投影与留白。更新时同步修改 `docs/home-illustrations.json`，检查构建产物与插画的 SHA-256 一致。五层名称来自结构化数据。更换层板插图时，在 `HomeStack.astro` 的 `plateCenters` 中按 L5 至 L1 填写各层引线在原图中的纵坐标。
- 首页动效和手机布局见 [首页设计说明](home/DESIGN.md)。修改粒子算法后运行 `node docs/render-field.mjs`，从同一渲染器更新两张 WebP 首帧。需要 Node 24 和本地 Chrome，可用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定浏览器路径。常规构建直接使用已提交的首帧。

场景不是已披露客户成绩。不要添加虚构客户名称、推荐语、效率百分比或无依据的规模数字。验收指标描述衡量口径，不代表已经达到某个数值。两位团队成员姓名、职务和履历已获公开许可，仅在 `about/#team` 展示；首页只保留企业简介和入口，页脚只展示已核准的企业电话和微信二维码，其他个人信息与联系方式继续保护。

## 改动步骤

1. 确认范围、公开权限与当前本地/远程分支；不要覆盖他人的未提交改动。
2. 修改数据文件与对应图片映射。添加场景后同步检查目录筛选、首页精选和关联场景链接。
3. 新增中文后执行 `node --use-env-proxy docs/subset-fonts.mjs`。脚本只下载固定公开字体，在本机裁剪；不向在线裁剪服务发送网站文字。
4. 运行 README 中的五项验证，检查桌面和手机真实截图，再对照设计基准复核。
5. 只提交产品源码、公开资源和维护文档。原始资料、生成概念图、截图、日志与人工授权均留在 Git 外。
6. 本地预览后由负责人决定是否发布。推送分支、内容验收与 Pages 发布是不同动作。

## 交互与手机

固定导航在首页首屏为透明底白字，滚动进入正文后转为白底深字。内页始终使用白色顶栏。手机菜单支持 Escape 和点外关闭，无脚本时直接显示链接。场景筛选由原生按钮增强，类别和查询词写入 URL，刷新与浏览器返回恢复状态。无脚本时目录完整显示全部三十个场景。

普通导航顺序为首页、业务能力、场景案例、合作方式、关于易方，右侧保留联系入口。“关于易方”进入 `about/` 独立页；所有团队入口进入 `about/#team`。更新后须核对首页摘要、合作方式页、页尾和手机菜单的对应跳转。

交付纪律使用原生 `details/summary`，脚本增强高度过渡，减少动态效果时直接切换。保持键盘可用和正文静态 HTML。首页主图由 WebGL 绘制，响应式首帧为 1200 和 820 像素两档方形 WebP。浏览器按视口选择一张，手机竖屏将曲面排在文字下方。

修改导航高度需检查锚点避让。至少复核 320/360/375/390/430/768/1366/1440 宽度；主标题、图片主体、流程链与治理轴在手机上要重新编排。来源照片为生成示意，不用作客户现场或团队肖像证明。

## 资源与回退

三个内页的滚动反馈由 `InnerBehavior.astro` 增强。业务能力的 `#capability-matrix` 和 `#stack` 承接首页入口。合作方式按定义、构建和运行分别定位到第 1、3、5 步。更新步骤时一起检查交付物、关口和阶段对应关系。手机横滑合作模式时，应能通过两侧箭头到达相同内容。检查关于易方的 `#team` 与合作方式的 `#discipline` 可相互跳转，固定导航不会挡住标题。

当前导航和页脚共用 `public/brand/yifang.svg`，保留原折方图形和「易方」字样。标签页图标使用 `public/brand/yifang-mark.svg`。原始标志和历史变体继续留存。字体保留原始 OFL、固定来源与哈希。不要顺带升级依赖、引入追踪或改变发布触发方式。

回退应从已验证提交创建可审查恢复候选，运行同样的检查。不要强推或重写共享历史。公开环境恢复仍按负责人批准的发布步骤执行。

## 字体维护

新中文字符使用同款 Noto Sans SC 可变字体的补充子集。按 `docs/case-font.json` 的来源和 SHA-256 校验字库，执行 `node docs/subset-case-font.mjs <字库路径>`。把生成的字库子集与该清单一起提交。

## 中文搜索与收录

首页浏览器标签为「易方|企业AI与智能体」。品牌、首页摘要和主要关键词在 `src/data/content.ts`。项目页的搜索标题取自 `src/data/projects.ts` 的 `searchTopic`，场景页复用场景标题、问题和处理摘要。新增内容使用中文，正文、标签、图片说明和分享卡片只保留 AI 这一英文简称。页脚的联系邮箱使用原地址，仅作为联系入口，不放入搜索文案。地址、锚点和协议字段保持原格式，已有链接继续有效。

### 临时展示站

默认构建和现有 Pages 发布均输出到 `dist/`。页面保留标题和分享摘要，使用 `noindex,nofollow`，不生成搜索关键词、搜索摘要、规范链接、网站结构化数据或网站地图。不要向搜索平台提交预览地址。域名根目录的 `robots.txt` 对指定爬虫限制抓取，其他支持 `noindex` 的爬虫可以读取网页指令。公开链接仍可访问。

默认预览地址为 `https://modus-co.cn/`，`www` 自动跳转到根域名。所有静态资源、导航和案例路由从 `/` 开始。当前 GitHub Actions 不需要构建变量。单独修改 `YIFANG_ORIGIN` 仍保持临时展示模式，修改域名时同时检查 Pages 设置、DNS 和证书。

### 正式站

只有显式设置 `YIFANG_TARGET=production` 与 `YIFANG_ORIGIN` 才开启收录。正式构建单独输出到 `artifacts/production/`，不得混入 Pages 预览目录。下列示例仅在本机构建和验证，正式发布前替换示例域名。在独立终端执行，完成后关闭终端。

```powershell
$env:YIFANG_TARGET = 'production'
$env:YIFANG_ORIGIN = 'https://www.example.org'
npm.cmd run verify:build
npm.cmd run verify:contract
```

`src/endpoints/sitemap.ts` 只在正式版本注册，按主导航、项目和场景生成绝对网址，排除筛选参数和锚点。正式版 `robots.txt` 允许抓取并声明网站地图。正式发布时核对根路径、规范网址、地图与站点归属。不要使用构建日期代替内容更新日期。
