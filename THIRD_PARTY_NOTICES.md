# Third-party notices and asset provenance

本仓库发布给访客的字体、SVG 与图像均由本站提供。无运行时 CDN、在线字体、分析或嵌入服务。下列开发依赖不等于访客脚本依赖，完整传递依赖和 npm integrity 固定在 `package-lock.json`，安装包自身保留各自授权。

| 直接依赖 | 固定版本 | 授权与用途 |
| --- | --- | --- |
| [Astro](https://github.com/withastro/astro) | 7.4.7 | MIT；静态 HTML 与响应式图片构建 |
| [@astrojs/check](https://github.com/withastro/language-tools) | 0.9.10 | MIT；类型与模板检查 |
| [TypeScript](https://github.com/microsoft/TypeScript) | 5.9.3 | Apache-2.0；开发期类型检查 |
| [playwright-core](https://github.com/microsoft/playwright) | 1.64.1 | Apache-2.0；本地现有 Chrome 验证，无浏览器下载 |
| [subset-font](https://github.com/papandreou/subset-font) | 2.4.0 | BSD-3-Clause；本机字体裁剪，HarfBuzz WASM / WOFF2 工具链见 lockfile |
| [fontkitten](https://github.com/delucis/fontkitten) | 1.0.3 | MIT；构建时读取本地字体的字符覆盖范围 |

## 本地字体

构建时 `build/split-fonts.mjs` 按首页、企业介绍等内页及其余页面的用字拆分已授权的中文字库。分片沿用原字库授权和字重，保留原有授权文件。调整页面文字后会重新分片。

- **Noto Sans SC**：Copyright 2014–2021 Adobe，SIL Open Font License 1.1，保留名称 Source。来源为 [google/fonts 固定提交](https://github.com/google/fonts/tree/2894aab31764f10f29c421bdfd2340d3b382d384/ofl/notosanssc)。完整授权在 `public/fonts/noto-sans-sc-subset-OFL.txt`。
- **Inter**：Copyright 2020 The Inter Project Authors，SIL Open Font License 1.1。来源为 [google/fonts 固定提交](https://github.com/google/fonts/tree/e1d6480102fed30739fead0faee463101f892c8f/ofl/inter)。完整授权在 `public/fonts/inter-subset-OFL.txt`。

二者使用 `docs/subset-fonts.mjs` 在本机生成 WOFF2 文本子集，保留授权与名称记录，字重裁剪为 400–700；Inter 光学尺寸固定为 14。原始 Git blob、下载 URL、原始 SHA-256、子集 SHA-256、字符集及授权文件 hash 位于 `docs/font-assets.json`。未向字体提供商发送本地文字。子集在 OFL 下分发；新增文字需重新裁剪。授权文本仅移除行尾空格并归一化 LF，完整版权与条款保留，来源与交付 hash 分别记录。系统字体仅作为设备已有回退，不随站点复制。

## 品牌、图片与图标

`public/brand/` 的原始 SVG 来自 owner 确认的品牌输入，原件来源与交付 hash 对照在 `docs/brand-assets.json`。本轮添加蓝色变体：保留原始几何与文字，将强调色改为新 PDF 的蓝色，视框裁去空白；白色变体的主色同步为纯白。具体源文件、改动与 hash 见 `docs/brand-variants.json`。未重新生成标志或引入整套私有素材包。SVG 内的文字有系统字体回退。

旧版摄影风格配图保留在 `src/assets/modus-2026/`，来源与尺寸记录在 `docs/generated-assets.json`。原始生成结果、设计概念与企业 PDF 不进入产品 Git。

场景目录的玻璃书和十个业务场景的主题插图由 OpenAI Image Gen 生成，作为行业示意使用。交付链路的点阵光带由项目自行绘制。文件位于 `src/assets/cases/`，来源、尺寸和 SHA-256 见 `docs/case-illustrations.json`。插图不代表客户现场或已经取得的交付成果。

首页六幅插画取自 OpenAI Image Gen 生成的两张易方首页设计稿，按原尺寸提取并以无损 WebP 提供。尺寸、来源、用途描述和哈希见 `docs/home-illustrations.json`。业务标题、五层名称和案例要点均以独立文字呈现。

业务能力、合作方式与关于易方使用 `src/assets/inner/` 的本地 WebP。三幅玻璃主题首图由 OpenAI Image Gen 生成。四种合作模式和关于页的波纹由项目自绘点阵生成。能力栈复用三张预绘制的矢量图层，滚动只改变高光。素材来源、尺寸与文件校验值见 `docs/inner-illustrations.json`。

首页粒子曲面和光尘由项目的 WebGL 着色器实时绘制，`public/motion/` 的两张 WebP 由同一渲染器离线输出。未分发用户参考图，无需外部动画、视频或渲染服务。

箭头与菜单控件使用本项目直接编写的简洁 SVG 路径，没有引入外部图标库。参考站仅用于布局与视觉研究，未复制其源码、图片、客户标志或业务声明。

## 手动工作流 action 来源

下列提交已通过各官方仓库的版本引用核对，工作流仅引用完整 40 字符提交。Action 的嵌套依赖由上游维护；本次未运行远程工作流。

| 官方 action | 版本 / 不可变提交 |
| --- | --- |
| [actions/checkout](https://github.com/actions/checkout/tree/11bd71901bbe5b1630ceea73d27597364c9af683) | v4.2.2 / `11bd71901bbe5b1630ceea73d27597364c9af683` |
| [actions/setup-node](https://github.com/actions/setup-node/tree/49933ea5288caeca8642d1e84afbd3f7d6820020) | v4.4.0 / `49933ea5288caeca8642d1e84afbd3f7d6820020` |
| [actions/upload-pages-artifact](https://github.com/actions/upload-pages-artifact/tree/56afc609e74202658d3ffba0e8f6dda462b719fa) | v3.0.1 / `56afc609e74202658d3ffba0e8f6dda462b719fa` |
| [actions/deploy-pages](https://github.com/actions/deploy-pages/tree/d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e) | v4.0.5 / `d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e` |

以上 actions 各自使用 MIT 授权，源码与授权随链接固定提交可查。Node 与操作系统 runner 由未来授权的运行环境提供。更换依赖、字体、action 或图片时需复核版本、授权和公开边界，更新此说明与对应 hash，并重新验证。
