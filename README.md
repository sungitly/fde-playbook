# FDE Playbook

团队的新项目参考库，收录框架选型、UI 样例、交互动效、图表和公开项目案例。[浏览 Playbook](https://playbook.fdeweekly.com/) · [公开项目案例](https://playbook.fdeweekly.com/#cases)

Cloudflare Pages 关联本仓库的 `main` 分支。构建命令为 `node scripts/build-playbook.mjs --target pages`，输出目录为 `dist/pages`。在构建环境中将 `PLAYBOOK_MEDIA_BASE_URL` 设为公开 R2 素材域名，例如 `https://playbook-media.fdeweekly.com`。

`playbook/content/` 保存公开资料记录。`playbook/media-manifest.json` 把素材路径映射到按内容哈希归档的 R2 对象。首页场景的脚本、静态预览和 Three.js 许可随站点发布。

日常收录与归档从团队完整工作区的 `$playbook-curator` 进行。媒体上传并校验后，同步公网源码至本仓库并推送即可触发部署。
