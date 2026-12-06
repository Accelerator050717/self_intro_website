# 个人网站 · 项目指引

本仓库交付余明阳的中英双语静态作品集。只在本项目内工作。原始 brief 和 2026 年 9 月人物修订确定内容与形象基线，后续交付的改动见下表。新任务开始时用 `git status -sb`、`git log -1` 核对实际分支、基线和已有改动。

## 按任务找入口

| 任务 | 实现与依据 | 定向验证 |
| --- | --- | --- |
| 双语案例、经历、简历、联系方式 | [事实与出处](docs/CONTENT_FACTS.md)、`src/data/content.ts`、`src/data/site-config.ts`；页面在 `src/pages/`，路由和翻译在 `src/i18n/ui.ts` | `tests/content.test.ts`、`tests/routes.test.ts`、`tests/portfolio.spec.ts` |
| 首页人物、手势、冰台 | `src/components/Avatar.tsx`、`src/lib/avatar-motion.ts`、`src/components/ice/`；[动作设计与实测](docs/reports/avatar-polish/review.md) | `tests/avatar.spec.ts`、`tests/avatar-landing.spec.ts` |
| 全站背景、导航、渐进增强 | `src/layouts/Layout.astro`、`src/components/waves/`、`src/scripts/`；[波形与参数](docs/GRADIENT-WAVES.md) | `tests/gradient-waves.spec.ts`、`tests/site-motion.spec.ts`、`tests/visual-upgrade.spec.ts` |
| 启动、构建、浏览器验收 | [README](README.md)、`package.json`、`playwright.config.ts`；静态路由、键盘、打印与无 JS 场景见 `tests/site.spec.ts` | `npm run verify` |

## 必须保留的行为

- Astro 静态输出、TypeScript、本地化数据，React islands 用于交互场景。保留 SSR 与原生导航。英语 `/en/` 和中文 `/zh/` 切换后停留在对应页面。Play 已退役，保留 GoldenCamp 和 Experiments 类别。
- 公开内容须有出处。区分云心仪 V1 与 V2；个人经历、指标、日期、仓库、医疗或投资结论不得臆造。联系信息取自 site-config。原图留在 `assets/originals/`，仅发布优化衍生素材。
- 保留原角色和对齐的身体、头、上臂、前臂、手图层，使用独立原生关节时间线和有厚度、圆柱凸点的冰积木。十张参考图约束姿态，回落时序由实现编排；张掌和袖面使用已配准的局部衍生素材。
- 仅人物按钮的点击、触控、Enter 或 Space 启动问候。保持 `idle → preparing → raising → waving → recovering → idle`，关节全部复位后解锁。取消、隐藏、打印和离开页面时释放动作与锁。全局暂停仍允许主动有限问候，保留减少动态的短回应。避免自动欢迎、额外问候按钮和局部暂停开关。
- 全站每页一个固定视口的 OGL / React Bits GradientWaves 画布；桌面浅色保留指定 GLSL 和示例参数。暂停停止渲染循环和模拟时间，主题或尺寸更新可静态重绘一次。保留减少动态、粗指针、后台、打印、失败降级和清理逻辑。新增效果使用格式化普通 CSS 和渐进 DOM 增强。维护[来源](docs/VISUAL-SOURCES.md)与[许可](THIRD_PARTY_NOTICES.md)。

## 执行与交付

1. 调查先查负责该行为的代码、测试和最近的相关证据。研究任务交付可复核的来源、结论和未知项；开发任务先确定能观察到的成功条件。只读请求保持只读。
2. 在当前任务分支进行最小改动。历史基线依次有视觉升级 `5938334`、GradientWaves `119a819`、人物交互 `f470aa7`、作品集 `eca2020` 和人物精修 `6ff2031`。从当前授权基线继续，保留旧交付分支。交接文档 `docs/HANDOFF*`、`docs/ACCEPTANCE.md` 中的阶段性数据仅供追溯。
3. 先跑最相关的用例；涉及源码、依赖、构建或测试配置的交付运行 `npm run verify`。本机服务绑定 `127.0.0.1`。纯文档变更核对链接及涉及的行为。视觉改动检查截图或录像。性能变更用生产预览在桌面、移动各取三次样本，连续动画另测；模拟 TBT 不代表实机 INP。
4. 新一轮日志、截图和失败 trace 使用独立的 `.verification/<任务>/`；历史公开证据按轮次保留。失败时保留首次证据、定位最小失败用例、修复后重测。重复失败又无新线索时，报告阻塞、最后成功步骤和复现命令。重复出现的人工纠正，优先补到现有测试、脚本或对应文档。
5. 核对差异与暂存范围，只提交有意改动和审阅过的公开证据。排除原始素材、私人提示词、密钥、机器日志与快照。源码远端仅限 [self_intro_website](https://github.com/Accelerator050717/self_intro_website)。本地提交前检查暂存差异。外部推送需有覆盖本轮及目标分支的授权。保护 main 和历史交付分支，禁止强推、公开部署、付费 API、购买、跟踪和开设后端账户。
