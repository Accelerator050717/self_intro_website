# 作品内容与来源

2026-12-04 更新。作品集包含 12 项，中英文使用相同 slug。内容和筛选类别在 `src/data/content.ts`；`workProjects`、`featuredProjects` 和 `resumeProjects` 分别控制作品列表、首页、网页简历。联系方式由 `src/data/site-config.ts` 提供。

## 教育与经历

- Mingyang Yu / 余明阳就读于 University of California, Irvine 计算机科学本科，预计 2027 年 3 月毕业。
- 2025 年 7–9 月在百度小度策略算法组担任 Software Engineer Intern，用 Python / MCP 对接 Unity VirtualHome，按场景状态验证指令并导出动作轨迹。
- 2026 年 7–9 月在百洋软件部担任 AI Engineer Intern。下表四项公司工作分别保留原有详情 URL。
- 公开邮箱为 `yumin050717@gmail.com`。本轮教育、职位、月份、课程和团队归属由本人确认。网页简历与关于页共享这些内容。

## 重点作品的证据

### Overcooked-AI

UCI CS 175 三人项目。12 月 1 日 Mingyang Yu 的提交包含训练、状态编码、奖励处理、冻结策略、评估器、测试及回放。既有环境封装与固定队友模块的提交历史包含其他组员的实现，作品集写为复用。PPO 和早期三网络 DQN 分别由组员实现。11 月展示稿早于本页展示的新模型。

[训练与冻结评估提交](https://github.com/Accelerator050717/overcooked-ppo-dqn/commit/d7b393bf7d6599944cc16d25221dca6105d7875c) · [实验报告](https://github.com/Accelerator050717/overcooked-ppo-dqn/blob/d7b393bf7d6599944cc16d25221dca6105d7875c/docs/experiments/dqn/coordination.md)

在 `cramped_room`，蓝方使用同一策略，每局 400 步，每份正确送达的汤计 20 分。下表为团队平均分，列顺序固定。

| 条件 | Greedy | Stay | Random |
| --- | ---: | ---: | ---: |
| 旧 DQN，按历史开局配对，各 20 局 | 30 | 120 | 18 |
| 新 Double DQN，相同开局与种子，各 20 局 | 218 | 180 | 171 |
| 新 Double DQN，选定权重后从标准位置另测，各 50 个种子 | 218.0 | 180.0 | 170.8 |

本轮按分组从提交中的 CSV 重算了这三行。历史开局也用于开发，独立种子另算。旧模型得分来自归档。贪心队友回放 seed 10000 得 220 分；慢队友 seed 20023 的四份汤展示仍会堵住取盘位的局限。站点制作期间未重新训练策略。

[配对逐局 CSV](https://github.com/Accelerator050717/overcooked-ppo-dqn/blob/d7b393bf7d6599944cc16d25221dca6105d7875c/docs/experiments/dqn/coordination_paired.csv) · [冻结评估 CSV](https://github.com/Accelerator050717/overcooked-ppo-dqn/blob/d7b393bf7d6599944cc16d25221dca6105d7875c/docs/experiments/dqn/coordination_episodes.csv)

### BackToIt / 接着来

本人独立开发的本地优先 MV3 扩展。main 的 v0.1 可构建，使用 IndexedDB 保存用户主动选择的页面、摘录、进度和下一步。恢复卡默认只打开首要资料。v0.2b 的任务启动与重新进入实验位于独立分支。公开案例演示产品操作，不涉及浏览器历史或临床效果。

[v0.1 源码与构建说明](https://github.com/Accelerator050717/BackToIt/tree/main) · [v0.2b 研究原型](https://github.com/Accelerator050717/BackToIt/tree/research/adhd-first-v02b)

### GoldenCamp

v0.3 是 Unity / C# 的合作淘金游戏原型。原项目记录了原生 Windows 构建、本机多进程加入、运货、保存、重连与重开后的状态核对。公开实机画面与概念示意分开标注。单机多进程验证范围与异地四人真人会话分别说明。

[原型状态](https://github.com/Accelerator050717/GoldenCamp/blob/9791112010da8e39c52df66c468ae48e0b716672/docs/STATUS.md) · [v0.3 实际验证记录](https://github.com/Accelerator050717/GoldenCamp/blob/9791112010da8e39c52df66c468ae48e0b716672/docs/VALIDATION_v0.3.md)

### 量化研究

`ml-pipeline` 保留原地址。v17 按时间训练与回测并在 LEAN 核对。2022–2023 动态股票池的五个主动候选均亏损，完整回撤都超过 30%，最浅为 32.68%。作者据此结束迭代。记录属于历史研究；个人账户与实盘资料留在站外。

[v17 报告与选模决定](https://github.com/Accelerator050717/-/blob/bfcd2f19c92d0089f7c91079210300708711d992/data/experiments/adaptive_strategy_research_v17/REPORT.md)

## 课程项目

| 案例 | 依据与公开范围 |
| --- | --- |
| Course Survival Pack | 本人 Next.js / TypeScript / Supabase 全栈项目。只读核对本地 README、Zod schemas 与闪卡界面。Ollama / Qwen 处理文本与题目，Gemini 是无可用文本层的教学大纲 PDF 的可选视觉回退。闪卡与练习题均有 `source_reference`。网站使用原创示例讲义，不附私人课程文件，也不猜测源码地址。 |
| Competitive Checkers AI | CS 171 三人组，128 队中第 4，名次与本人评价函数、搜索调整、败局分析的分工由本人确认。公开 Python 版本含 minimax、alpha–beta、试走/撤销、棋子价值与位置加分。未找到把实际参赛二进制绑定到这个公开 Git SHA 的清单；技术说明指向具体源文件，排名归给团队。 |
| 校园检索 | 本地 CS 121 双人组 M3 报告记录 55,393 份文档、磁盘倒排、BM25 和 20 项查询比较。第 17 项 `software engineering` 的布尔匹配按文档编号，将归档数据集排在前面；BM25 加小幅 URL 词项加权使相关学位、研究页排名上升。按团队署名，未把人为选定的 20 项查询用作通用准确率。 |
| Canvas 提交研究 | IN4MATX 131 小组工作。本人确认与一位组员共同完成三份用户画像，D3 已提交。案例围绕文件名、时间、重交后的当前版本展开，用原创示意回执说明。原型实现、访谈与测试没有追加个人署名。 |

[Checkers 的公开搜索与评价实现](https://github.com/Accelerator050717/Checkers_Student_AI/blob/a65131abe3b683b3dd7dca3bc040c710fb7ad6c8/src/checkers-python/StudentAI.py)

CS 177 的 PageRank 和 CS 175 的 PixelCopter 策略梯度练习只列在课程简介。公开案例的素材与署名见 [视觉来源](VISUAL-SOURCES.md)。

## 公司案例

四个详情沿用旧地址。公司项目只采用本人确认的工作事实，以及原创流程图。网站与公开 Git 提交均不需要公司源码、接口地址、问诊资料、患者数据或后台截图。

| Slug | 本人贡献与表达范围 |
| --- | --- |
| `context-ai` | 在 DoctorAppDemo 连接 Coze Workflow 摘要和后续问答，限定患者与问诊，处理切换问诊与刷新恢复。描述应用集成，临床质量不在案例证据范围内。 |
| `yunxinyi` | 本人开发与迭代整个微信小程序客户端。V1 的 BLE 测量与断连恢复和 V2 患者只读查本人记录、报告分别描述。 |
| `admin-modernization` | Vue 3 / Vben Admin 前端适配旧 Java 接口，涉及旧后端构建启动、登录、菜单权限、只读联调与部分失败重试。 |
| `registry-integrity` | 阜外登记的病案号唯一性、编辑排除自身、软删除的一致性。未加入内部接口、病案号、真实记录或未提供的删除后复用规则。 |
