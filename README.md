# 易方 MODUS 企业官网

企业介绍与案例 PDF 是全站内容基准。首页使用全屏实时粒子曲面、设计原稿中的六幅白底插画和固定中文导航。首页视觉与动效规则见 [首页设计说明](docs/home/DESIGN.md)。

包含首页、关于易方、业务能力、合作方式、场景目录、六篇项目实录和三十篇场景详情，共 41 页。关于页集中展示企业定位、方法理念、三条承诺与团队履历；首页保留摘要入口。实录展示项目数据及其口径。场景页用可切换条件的业务示例展示 AI 如何辅助决策与人工复核，工时测算仅在浏览器内完成。全站页脚提供微信联系二维码和电话拨号链接。没有业务表单、统计、远程字体或外部访客依赖。配图来源见 `THIRD_PARTY_NOTICES.md`。

## 本地运行

要求 Node.js 24.19.0。固定 Astro 7.4.7、TypeScript 5.9.3，沿用既有依赖与 lockfile。

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm run verify:build
npm run preview -- --host 127.0.0.1 --port 4323
```

打开 `http://127.0.0.1:4323/Yifang-Company-Website/`。使用构建预览核对实际子路径。`dist/` 不提交。

## 内容与结构

| 路径 | 用途 |
| --- | --- |
| `src/data/content.ts` | 企业介绍、六项能力、五层架构、交付、团队 |
| `src/data/scenarios.ts`、`src/data/scenarioExamples.ts` | 场景、业务条件、AI 处理、交付物、指标与判断边界 |
| `src/data/projects.ts`、`src/data/studies.ts` | 项目实录、结果口径与关联场景 |
| `src/data/media.ts` | 图片映射与替代文字 |
| `src/pages/` | 首页、关于易方与团队、能力、合作方式、场景列表及预生成详情 |
| `src/components/` | 导航、页尾、图片、架构、流程、场景卡片和渐进交互 |
| `src/styles/theme.css` | 蓝白设计系统、响应布局、状态与减少动态效果 |
| `src/assets/cases/`、`docs/case-illustrations.json` | 场景目录配图及交付链路光带 |
| `src/assets/modus-2026/` | 旧版摄影风格素材存档 |
| `src/assets/home/`、`docs/home-illustrations.json` | 首页六张无损插图和资源信息 |
| `src/scripts/`、`public/motion/` | 首屏粒子场与同源静态首帧 |
| `docs/generated-assets.json` | 图片来源、提示词、实际尺寸、字节数、哈希和 alt |
| `docs/font-assets.json` | 固定字体来源、授权、字集与哈希 |
| `.github/workflows/preview.yml` | 保持手动触发；新分支推送不会发布 |

## 验证

```powershell
npm run verify:build
npm run verify:contract
npm run verify:browser
npm run verify:fallbacks
npm run verify:bundle
```

验收覆盖 41 个静态页面、完整本地链接、6 组/24 项能力、6 篇项目实录及 30 个场景、团队仅在关于页展示、公开电话与二维码校验、其他联系方式的隐私保护、8 种视口、菜单、筛选和 URL 恢复、场景往返、合作方式展开/收起，以及首页/导航/页尾/合作方式进入关于与团队的完整路径。回退覆盖无脚本、减少动态效果与字体失败。手机视口模拟不代表 iOS、Android 或微信真机验证。

受保护资源预算仍为首次编码资源 ≤700 KiB、压缩 JS ≤40 KiB；JS 预算包含内联脚本。截图与证据仅写入产品 Git 外的 `../runs/`。源码可以公开，原始 PDF、私人素材、授权与执行记录不可加入本仓库。

GitHub Pages 通过 `main` 分支的手动工作流发布。实际部署状态与对应提交以 GitHub Actions 运行结果为准。内容更新见 [维护说明](docs/CONTENT-UPDATES.md)，发布边界见 [预览与回退](docs/PREVIEW.md)，来源与授权见 [第三方说明](THIRD_PARTY_NOTICES.md)。
