# Mingyang Yu · Ice Bricks

余明阳的中英双语工程作品集。首页精选 Overcooked-AI、BackToIt、医生端 AI 助手与 GoldenCamp。作品列表收录 12 项，支持分类筛选。每项共用中英文 slug，切换语言会留在同一案例。关于页与可打印的网页简历共享教育、实习和公开联系信息。

[中文入口](https://self-intro-website.pages.dev/zh/) · [English](https://self-intro-website.pages.dev/en/) · [作品事实与公开来源](docs/CONTENT_FACTS.md)

## 本地启动

项目使用 Astro、React、TypeScript 和 npm 锁文件，Node.js 版本要求见 `package.json`。初次克隆后在项目根目录运行：

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview -- --port 4321
```

预览绑定到本机。打开 [中文首页](http://127.0.0.1:4321/zh/) 或 [英文首页](http://127.0.0.1:4321/en/)。使用 `.\start-site.ps1` 也可以构建并寻找可用端口，以脚本输出的实际地址为准。开发时可运行 `npm.cmd run dev`。

## 内容与互动

| 入口 | 内容和维护位置 |
| --- | --- |
| `/en/`、`/zh/` | 首页四项由 `src/data/content.ts` 的 `featuredProjects` 指定。 |
| `/{lang}/work/` | `workProjects` 管理完整作品顺序。六个原项目详情沿用原地址。Play 旧地址返回 404。 |
| `/{lang}/work/{slug}/` | 每项含个人工作或团队分工、结果与范围。`ProjectEvidence.astro` 展示回放、得分表、扩展截图和出处闪卡；媒体位于 `public/media/projects/`。 |
| `/{lang}/about/`、`/{lang}/resume/` | 共用 `education` 和 `experiences`；`resumeProjects` 独立维护打印版精选。简历可打印或另存 PDF。 |
| 联系入口 | `src/data/site-config.ts` 统一管理公开邮箱，支持邮件链接和复制。 |

原蓝发黑衣公仔由五个注册图层组成。点击或触摸人物本体、键盘 Enter / Space 均可触发约 3.4 秒的问候。肩、肘、手腕和头部独立运动，所有关节归零后才接受下一次输入。冰积木的厚度与圆柱凸点由 Three.js 绘制，WebGL 降级时使用 SVG。

全站使用单个固定视口 GradientWaves / OGL 画布。桌面浅色采用指定的波形和颜色，深色和移动端使用同一波形。顶栏控制长期背景动画，网页尊重减少动态偏好，打印时移除背景。

- [人物动作与输入处理](docs/AVATAR-INTERACTION.md)
- [波浪背景设计记录](docs/GRADIENT-WAVES.md)
- [视觉来源与许可](docs/VISUAL-SOURCES.md) · [第三方声明](THIRD_PARTY_NOTICES.md)

## 验证

```powershell
$env:REPORT_DIRECTORY='.verification/portfolio-dec'
New-Item -ItemType Directory -Force $env:REPORT_DIRECTORY | Out-Null
npm.cmd run check
npm.cmd run lint
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

E2E 可通过 `PREVIEW_PORT` 指定生产预览端口。做新旧配对性能测量时，先分别保存对应版本的生产构建并开启两个本机预览，再独立运行：

```powershell
node scripts/audit-portfolio-motion.mjs paired http://127.0.0.1:4441 http://127.0.0.1:4442
```

性能测试应避开并发浏览器任务。旧版截图与录屏归档在 `docs/screenshots/`、`docs/evidence/`，本轮机器级审计单独保存在 `.verification/portfolio-dec/`。

## 发布配置

Cloudflare Pages 项目使用仓库根目录的 `npm run build` 和 `dist`。正式构建使用 `SITE_URL=https://self-intro-website.pages.dev` 生成 canonical、语言替代和 sitemap。本地默认省略该变量，输出禁止索引的预览。Git 分支上的提交与 Pages 当前生产部署分别核对，独立工作分支用于交付与审阅。

公开版本只包含网站源代码、优化衍生素材、可分享的项目证据与署名。原始人物图、私人提示词、环境配置、公司资料和机器报告保留在站外。直接克隆网站仓库即可构建。
