# 本地预览、分支与发布边界

## 当前重做版本

本轮只构建并推送新分支 `redesign/20261201-pdf-aibest`。不合并到 `main` 或 `website-source`，不改 Pages 设置，不触发远程部署。原线上版本继续运行。

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm run verify:build
npm run preview -- --host 127.0.0.1 --port 4323
```

本机打开 `http://127.0.0.1:4323/Yifang-Company-Website/`。预览绑定回环地址，手机不能把这台电脑的 `127.0.0.1` 当成外网网址访问。电脑浏览器可检查手机尺寸；真实手机验证需要后续获准的可达地址。

构建输出在 `dist/`，不提交。验收脚本另启随机本地端口并自行关闭；截图与 JSON 证据在 Git 外的 `../runs/validation/`，本轮专用证据可通过 `--evidence-root` 指定在项目 runs 内。

## 后续 Pages 发布

仓库已经启用 Pages；公开网址为 `https://xinbochen-jason.github.io/Yifang-Company-Website/`。这不是本轮候选的部署证据。

`.github/workflows/preview.yml` 保持仅 `workflow_dispatch`。`candidate_sha` 必须等于完整已审查提交，默认 `publish_pages=false` 只构建与上传 artifact；部署还要求显式 true 和 `main` 分支。本轮未改变工作流或运行它。推送新分支不会触发它。

准备上线时，负责人先确认新版本内容、资源、公开范围和真实设备表现，再单独授权合并与发布。按已审查提交执行；不得自动改变仓库可见性、购买权益或放宽发布条件。

## 真机与回退

后续在 iOS/Android 微信及手机浏览器核对打开、首屏、滚动、菜单、案例筛选、返回和图片加载。记录具体设备、系统与微信版本。本地 Chrome 的视口、UA 或弱网模拟不能替代真实微信内核。

保留当前候选与此前已验证版本的提交。必要时创建恢复候选，经同样验证后按授权发布；不强推共享分支、不重写历史、不用旧版本验收替代新版本确认。
