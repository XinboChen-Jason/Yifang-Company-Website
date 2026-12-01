# 本地预览、分支与发布边界

## 当前重做版本

重做版本来自 `redesign/20261201-pdf-aibest`，包括独立关于页与团队迁移。2026-12-01 负责人已明确授权合并到 `main` 并发布 GitHub Pages。保留 `website-source` 历史分支，不改变仓库可见性或 Pages 权限。

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm run verify:build
npm run preview -- --host 127.0.0.1 --port 4323
```

本机打开 `http://127.0.0.1:4323/Yifang-Company-Website/`。预览绑定回环地址，手机不能把这台电脑的 `127.0.0.1` 当成外网网址访问。电脑浏览器可检查手机尺寸；真实手机验证需要后续获准的可达地址。

构建输出在 `dist/`，不提交。验收脚本另启随机本地端口并自行关闭；截图与 JSON 证据在 Git 外的 `../runs/validation/`，本轮专用证据可通过 `--evidence-root` 指定在项目 runs 内。

## Pages 发布

仓库已经启用 Pages；公开网址为 `https://xinbochen-jason.github.io/Yifang-Company-Website/`。实际部署证据为与 main 提交一致的成功 Actions 运行及线上页面检查。

`.github/workflows/preview.yml` 保持仅 `workflow_dispatch`。`candidate_sha` 必须等于完整已审查提交，默认 `publish_pages=false` 只构建与上传 artifact；部署还要求显式 true 和 `main` 分支。工作流继续仅手动触发；推送分支不会自动发布。

发布前核对 main 的完整提交，运行 `Manual reviewed Pages preview`，选择 main，填写同一完整 `candidate_sha` 并显式勾选 `publish_pages`。构建、内容、手机/桌面浏览器与资源预算检查全部通过后才会部署。发布完成还需核对运行结果和线上页面。后续新版本仍须负责人明确授权；不自动改变仓库可见性、购买权益或放宽发布条件。

## 真机与回退

后续在 iOS/Android 微信及手机浏览器核对打开、首屏、滚动、菜单、案例筛选、返回和图片加载。记录具体设备、系统与微信版本。本地 Chrome 的视口、UA 或弱网模拟不能替代真实微信内核。

保留当前候选与此前已验证版本的提交。必要时创建恢复候选，经同样验证后按授权发布；不强推共享分支、不重写历史、不用旧版本验收替代新版本确认。
