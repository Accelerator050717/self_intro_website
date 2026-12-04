import { siteContact } from './site-config';

export type Lang = 'en' | 'zh';
type Localized<T = string> = Record<Lang, T>;
type Section = { title: string; paragraphs: string[] };

export type Project = {
  slug: string;
  categories: ('ai' | 'software' | 'experiments')[];
  tech: string[];
  color: string;
  title: Localized;
  shortTitle: Localized;
  description: Localized;
  resumeLine?: Localized;
  status: Localized;
  kind: Localized;
  coverAlt: Localized;
  sections: Localized<Section[]>;
  workflow: Localized<string[]>;
  links: { href: string; label: Localized }[];
};

const copy = (en: string, zh: string): Localized => ({ en, zh });
const steps = (en: string[], zh: string[]): Localized<string[]> => ({ en, zh });
const link = (href: string, en: string, zh: string) => ({ href, label: copy(en, zh) });

function sections(...entries: { heading: Localized; text: Localized }[]): Localized<Section[]> {
  const translate = (lang: Lang) => entries.map(({ heading, text }) => ({
    title: heading[lang], paragraphs: [text[lang]],
  }));
  return { en: translate('en'), zh: translate('zh') };
}

const github = 'https://github.com/Accelerator050717';
const dqn = `${github}/overcooked-ppo-dqn/blob/d7b393bf7d6599944cc16d25221dca6105d7875c`;
const camp = `${github}/GoldenCamp/blob/9791112010da8e39c52df66c468ae48e0b716672`;
const internship = copy('Internship project', '实习项目');

export const profile = {
  name: copy('Mingyang Yu', '余明阳'),
  email: siteContact.email,
  github: siteContact.github,
};

export const education = {
  school: copy('University of California, Irvine', '加州大学欧文分校'),
  degree: copy('B.S. in Computer Science', '计算机科学学士在读'),
  expected: copy('Expected March 2027', '预计 2027 年 3 月毕业'),
  coursework: copy(
    'Alongside the projects here, I studied PageRank in CS 177 and trained a policy-gradient agent for PixelCopter in CS 175.',
    '在这些课程项目之外，我还在 CS 177 学习了 PageRank，在 CS 175 的 PixelCopter 练习中用策略梯度训练智能体。',
  ),
};

export const experiences = [
  {
    year: '2026',
    period: copy('Jul–Sep 2026', '2026 年 7–9 月'),
    company: copy('Baheal Pharma Group', '百洋医药集团'),
    role: copy('AI Engineer Intern · Software Department', 'AI 工程师实习生 · 软件部'),
    description: copy(
      'Developed the Yunxinyi mini-program client, connected consultation summaries to follow-up questions, and worked on admin permissions and registry validation.',
      '开发云心医小程序客户端，把问诊摘要接入后续问答，并参与后台权限适配与登记系统校验。',
    ),
  },
  {
    year: '2025',
    period: copy('Jul–Sep 2025', '2025 年 7–9 月'),
    company: copy('Baidu / Xiaodu', '百度小度'),
    role: copy('Software Engineer Intern · Strategy Algorithms', '软件工程实习生 · 策略算法组'),
    description: copy(
      'Connected Python tools to Unity VirtualHome through MCP. Checked commands against the current scene and exported the resulting action trajectories for inspection.',
      '用 Python 和 MCP 连接 Unity VirtualHome，根据场景当下的状态验证指令，导出动作轨迹供复查。',
    ),
  },
];

export const aboutCopy: Localized<string[]> = {
  en: [
    'I’m Mingyang Yu, a computer science undergraduate at the University of California, Irvine. In one of my favorite experiments, I gave the same virtual chef three very different partners and watched where dinner got stuck.',
    'I look for moments like that in software, too. At Baidu I checked commands against what was actually in a virtual room. At Baheal I worked on what a doctor sees after switching consultations. In my own Chrome extension, the question was simply what I would need to see tomorrow to pick up a task again.',
  ],
  zh: [
    '我是余明阳，加州大学欧文分校计算机科学本科生。我很喜欢的一次实验，是把同一个虚拟厨师依次交给三种搭档，看一锅汤究竟卡在哪一步。',
    '做软件时我也关心这样的细节。在小度，我检查虚拟房间里的物体能否执行给定指令；在百洋，我处理医生切换问诊后应该看到哪份摘要。做自己的 Chrome 扩展时，问题更简单：明天回来，看到什么才能把今天的事接下去？',
  ],
};

const overcooked: Project = {
  slug: 'overcooked-ai',
  resumeLine: copy('Trained and froze a single-network Double DQN. On cramped_room, mean team scores across 50 fresh seeds per partner were 218.0 (Greedy), 180.0 (Stay) and 170.8 (Random).', '训练并冻结单网络 Double DQN；在 cramped_room 上为三种队友各测 50 个新种子，团队均分分别为 218.0（Greedy）、180.0（Stay）和 170.8（Random）。'),
  categories: ['ai', 'experiments'],
  tech: ['Python', 'PyTorch', 'Double DQN'],
  color: '#EFBE87',
  title: copy('Overcooked-AI', 'Overcooked-AI 协作实验'),
  shortTitle: copy('Overcooked-AI', 'Overcooked-AI'),
  description: copy(
    'How many soups can the same cook serve with a different partner? I trained one Double DQN. In paired starts its mean team score with a random partner rose from 18 to 171.',
    '换个搭档，这个厨师还能端出几碗汤？我训练了一个 Double DQN。在配对开局中，搭配随机队友的团队均分从 18 提到 171。',
  ),
  kind: copy('UCI CS 175 · Team of three', 'UCI CS 175 · 三人合作'),
  status: copy('Frozen evaluation', '冻结评估'),
  coverAlt: copy('Two cooks sharing a cramped Overcooked kitchen during a recorded episode.', '一次真实回放中，两名厨师在狭小的厨房里合作做汤。'),
  sections: sections(
    { heading: copy('One policy, three partners', '同一个策略，三种搭档'), text: copy(
      'Our CS 175 team compared PPO (Proximal Policy Optimization) and DQN (Deep Q-Network) after switching partners. My teammates developed the PPO policies and the earlier three-network DQN. On December 1, I contributed the single-network Double DQN, its training and frozen evaluation. I reused the team’s kitchen and fixed partner policies.',
      '我们三人在 CS 175 比较更换队友后 PPO（近端策略优化）和 DQN（深度 Q 网络）的表现。组员负责 PPO 和早期三网络 DQN。我在 12 月 1 日提交单网络 Double DQN、训练代码和冻结评估，沿用了团队的厨房环境与固定队友策略。',
    ) },
    { heading: copy('What the cook could see', '厨师能看到什么'), text: copy(
      'I encoded both cooks’ positions, facing directions and inventory, together with the pot and counters. The network chose among six primitive actions without a partner-type label. I trained it with demonstrations and Double DQN updates, then froze the selected weights. Each episode lasted 400 steps on cramped_room, with 20 team points per soup delivered.',
      '我把两名厨师的位置、朝向、手持物，以及锅和台面的状态编成输入。网络在六种基本动作中做选择，输入里没有队友类型。我结合示范动作和 Double DQN 更新训练，选定权重后冻结。每局都在 cramped_room 运行 400 步，每送达一份汤，全队得 20 分。',
    ) },
    { heading: copy('Where the result holds', '哪些结论经得起复查'), text: copy(
      'The 20 paired starts per partner came from the earlier evaluation and were also used in development. After selecting weights, I ran 50 fresh seeds per partner from the standard start. Both sets cover the blue cook on this one map. In a separate slow-partner replay, it held a spare onion and blocked the dish pickup for the last 231 steps. The team delivered four soups.',
      '每种队友的 20 个配对开局来自旧评估，也用在了开发阶段。定下权重后，我从标准位置为每种队友另跑 50 个新种子。两组结果都只覆盖这张地图上的蓝方。在另一段慢队友回放里，蓝方拿着多余的洋葱，最后 231 步一直挡住取盘位，全队只送出四份汤。',
    ) },
  ),
  workflow: steps(['Encode the kitchen', 'Choose an action', 'Switch partners', 'Score a frozen policy'], ['编码厨房状态', '选择动作', '更换队友', '评估冻结策略']),
  links: [
    link(`${dqn}/docs/experiments/dqn/coordination.md`, 'Experiment report', '阅读实验报告'),
    link(`${dqn}/docs/experiments/dqn/coordination_paired.csv`, 'Paired-start scores (CSV)', '配对开局逐局数据（CSV）'),
    link(`${dqn}/docs/experiments/dqn/coordination_episodes.csv`, 'Frozen evaluation episodes (CSV)', '冻结评估逐局数据（CSV）'),
    link(`${dqn}/frozen/dqn-coordination/replays/greedy_wait50_20023.mp4`, 'Watch the slow-partner failure', '查看慢队友卡死回放'),
  ],
};

const backtoit: Project = {
  slug: 'backtoit',
  resumeLine: copy('Built a local-first Chrome MV3 extension that saves a selected passage, its page and the next action in IndexedDB for recovery after an interruption.', '独立开发 Chrome MV3 扩展，用 IndexedDB 在本机保存选中段落、原网页和下一步，中断后可从恢复卡接续任务。'),
  categories: ['software'],
  tech: ['TypeScript', 'Chrome MV3', 'IndexedDB'],
  color: '#DCD2A9',
  title: copy('BackToIt', '接着来 / BackToIt'),
  shortTitle: copy('BackToIt', '接着来'),
  description: copy(
    'I built a local-first Chrome extension for the moment after an interruption. Save a passage and your next step, then reopen the task from one recovery card.',
    '我独立开发了一个本地优先的 Chrome 扩展。中断前留下看到的段落和下一步，隔天从一张恢复卡回到原来的任务。',
  ),
  kind: copy('Independent product', '独立产品'),
  status: copy('Buildable v0.1 extension', '可构建的 v0.1 扩展'),
  coverAlt: copy('BackToIt v0.1 recovery card for a parametric-equation exercise, with a next step to calculate dx/dt and dy/dt.', '接着来 v0.1 的参数方程恢复卡，下一步是分别计算 dx/dt 和 dy/dt。'),
  sections: sections(
    { heading: copy('The sentence a bookmark loses', '书签里少了哪一句话'), text: copy(
      'A bookmark remembers the page. I wanted it to remember the sentence I had reached and the question I was chasing. I built BackToIt so I could deliberately save a page, a selected passage and a next step before I had to leave.',
      '收藏夹能记住网址，我还想记住读到了哪一段、下一步要弄清哪件事。因此我做了接着来，在离开前主动保存网页、选中的段落和下一步。',
    ) },
    { heading: copy('Coming back the next day', '第二天怎么接上'), text: copy(
      'Opening the extension brings back a recovery card with the context I left. Resume opens the primary resource by default, so I can decide which other tabs I need. The v0.1 Chrome extension stores these entries locally in IndexedDB and can be built from the main branch.',
      '下次打开扩展，恢复卡会显示上次留下的现场。点击「接着做」默认只打开最重要的资料，其他标签由我自己挑。v0.1 扩展把记录保存在本机 IndexedDB，可以从 main 分支构建。',
    ) },
    { heading: copy('A separate question about getting started', '另一次关于启动任务的研究'), text: copy(
      'In a separate v0.2b research prototype, I explored smaller first steps and returning from a detour. The research branch keeps these experiments separate from the extension people can build today.',
      '我另开 v0.2b 研究原型，尝试把启动动作做得更小，也探索分心后怎样回到原任务。这些试验单独保存在研究分支，供人构建使用的扩展仍是 v0.1。',
    ) },
  ),
  workflow: steps(['Select a passage', 'Save the next step', 'Pause', 'Resume from the card'], ['选中段落', '写下下一步', '暂停任务', '从恢复卡继续']),
  links: [
    link(`${github}/BackToIt/tree/main`, 'Build the v0.1 extension', '构建 v0.1 扩展'),
    link(`${github}/BackToIt/tree/research/adhd-first-v02b`, 'Explore the v0.2b research prototype', '查看 v0.2b 研究原型'),
  ],
};

const coursePack: Project = {
  slug: 'course-survival-pack',
  resumeLine: copy('Built the PDF/text upload and study flow with Next.js, TypeScript and Supabase. Generated flashcards and quizzes carry source references and pass Zod schema validation.', '用 Next.js、TypeScript 和 Supabase 实现 PDF／文本上传与复习流程，对生成的闪卡和测验进行 Zod 结构校验，保留原文出处。'),
  categories: ['software', 'ai'],
  tech: ['Next.js', 'TypeScript', 'Supabase', 'Ollama', 'Zod'],
  color: '#DBDBF0',
  title: copy('Course Survival Pack', 'Course Survival Pack 课程复习工具'),
  shortTitle: copy('Course Survival Pack', 'Course Survival Pack'),
  description: copy(
    'I built a full-stack study tool that turns PDFs and text into flashcards and quizzes. Each question carries a source reference, so a student can check the answer against the material.',
    '我用 Next.js 和 Supabase 做了一套复习工具，把 PDF 与文本整理成闪卡和测验。题目保留来源，复习时可以回到原材料核对答案。',
  ),
  kind: copy('Independent software project', '个人全栈项目'),
  status: copy('Full-stack application', '全栈应用'),
  coverAlt: copy('Illustration of two lines of lecture notes becoming a flashcard with a source reference.', '原创示意图，两行讲义内容生成一张注明出处的闪卡。'),
  sections: sections(
    { heading: copy('From a handout to a question', '从一份讲义到一个问题'), text: copy(
      'A plausible answer is hard to study from if you cannot find the passage behind it. I built the upload, extraction, generation and review flow in one Next.js application backed by Supabase. A student chooses course materials and reads each generated answer alongside its source reference.',
      '一道看起来合理的题，如果找不到出处，就很难用来复习。我在 Next.js 和 Supabase 上接通上传、抽取、生成与复习流程。学生选择课程材料后，可以把每个答案和它的出处一起查看。',
    ) },
    { heading: copy('Give each input the right path', '给不同材料选择处理路径'), text: copy(
      'Text extraction comes first. Local Ollama runs Qwen for text-based materials, flashcards and practice questions. A syllabus PDF with an unusable text layer can take an optional Gemini vision path. Zod validates the structure of the responses, including the source-reference field on a card or quiz question.',
      '系统先尝试提取文本。本机 Ollama 运行 Qwen，负责文本材料、闪卡和练习题；教学大纲 PDF 的文本层不可用时，可以转到可选的 Gemini 视觉处理。Zod 校验返回结构，包括闪卡和测验题中的出处字段。',
    ) },
    { heading: copy('The check a reader still makes', '把最后的核对留给读者'), text: copy(
      'A valid response shape tells the app how to display a card. The reader still checks whether the answer follows from the source. The worked example uses an original handout excerpt to make that check visible.',
      '返回结构通过校验，应用就知道如何呈现一张卡。答案能否由原文推出，还需要读者对照。这里用一段原创示例讲义来展示这个核对过程。',
    ) },
  ),
  workflow: steps(['Choose materials', 'Extract text', 'Validate study items', 'Read the source reference'], ['选择资料', '提取文本', '校验题目结构', '按出处核对']),
  links: [],
};

const checkers: Project = {
  slug: 'checkers-ai',
  resumeLine: copy('Developed evaluation features, tuned search and reviewed losses for a three-person CS 171 team that placed fourth out of 128 teams.', '在 CS 171 三人团队中负责评价函数、搜索调参与败局分析，团队在 128 支参赛队伍中排名第 4。'),
  categories: ['ai', 'experiments'],
  tech: ['Python', 'Minimax', 'Alpha–beta pruning'],
  color: '#A9CFCB',
  title: copy('Competitive Checkers AI', '竞技西洋跳棋 AI'),
  shortTitle: copy('Checkers AI', '西洋跳棋 AI'),
  description: copy(
    'Our three-person CS 171 team placed fourth out of 128. I worked on how the agent valued a position, adjusted its search and traced losing games back to the decisions that mattered.',
    '我们在 CS 171 的 128 支队伍中取得第 4 名。我的重点是评价函数和搜索调整，并从败局中回看影响走向的那几步。',
  ),
  kind: copy('UCI CS 171 · Team of three', 'UCI CS 171 · 三人合作'),
  status: copy('Tournament project', '课程竞赛项目'),
  coverAlt: copy('An illustrated checkers position with a diagonal capture path across alternating squares.', '深浅相间的跳棋棋盘上标出斜向跳吃路径，为示意局面。'),
  sections: sections(
    { heading: copy('The move at the end of the search', '搜索走到尽头，怎样评价局面'), text: copy(
      'A checkers agent has to choose before it knows how the game ends. My part of our team’s work was evaluating the positions left at the edge of the search, tuning how it searched, and reviewing losses. One useful question in a loss was whether a tempting capture left the opponent a stronger reply.',
      '走子时无法看到终局。我在组里重点处理搜索边界上的局面评价、搜索调整和败局分析。复盘时很值得问的一件事，是眼前这一步吃子会不会把更好的反击留给对手。',
    ) },
    { heading: copy('A public implementation to inspect', '可以查看的一份实现'), text: copy(
      'The linked Python implementation tries legal moves, makes and undoes each candidate, and looks ahead with minimax and alpha–beta pruning. Its evaluation combines piece values with promotion progress and central position. These details describe the linked revision. The fourth-place finish belongs to the team’s tournament entry.',
      '下方链接中的 Python 实现会枚举合法走法，每次试走后撤销，用 minimax 和 alpha–beta 剪枝向前搜索。评价综合普通棋子与王棋的价值、升变进度和中央位置。这些细节对应可查看的代码版本；竞赛第 4 名是三人组的成绩。',
    ) },
  ),
  workflow: steps(['Enumerate legal moves', 'Search replies', 'Evaluate the position', 'Review a loss'], ['枚举合法走法', '搜索对手应手', '评价局面', '复盘败局']),
  links: [link(`${github}/Checkers_Student_AI/blob/a65131abe3b683b3dd7dca3bc040c710fb7ad6c8/src/checkers-python/StudentAI.py`, 'Read the search and evaluation code', '查看搜索与评价代码')],
};

const retrieval: Project = {
  slug: 'search-engine',
  categories: ['software'],
  tech: ['Python', 'Inverted index', 'BM25'],
  color: '#B2C8DE',
  title: copy('Ranking a campus search engine', '校园搜索引擎的相关性排序'),
  shortTitle: copy('Campus search', '校园检索'),
  description: copy(
    'Our two-person team indexed 55,393 documents. We compared Boolean search and BM25 on 20 queries to see whether the pages a student wanted would reach the top.',
    '我们两人把 55,393 份文档编入磁盘倒排索引，用 20 个查询对比布尔检索与 BM25 排序，看真正相关的网页能否排上来。',
  ),
  kind: copy('UCI CS 121 · Team of two', 'UCI CS 121 · 双人合作'),
  status: copy('M3 report', 'M3 课程报告'),
  coverAlt: copy('Illustration of results for “software engineering” being reordered by relevance.', '示意图展示 software engineering 的搜索结果按相关性重新排序。'),
  sections: sections(
    { heading: copy('When matching both words is not enough', '两个词都命中，为什么还是找不到'), text: copy(
      'In our M3 report, the query “software engineering” matched both terms on pages in the dataset archive. Boolean AND returned those pages early because their crawl IDs came first. Students looking for a degree or a research group had little reason to care which page the crawler had found first.',
      '在我们的 M3 报告里，查询 software engineering 时，数据集归档页也会同时命中这两个词。旧版布尔 AND 按抓取分配的文档编号返回，那些页面便挤到前面。想找专业或研究组的学生，并不关心爬虫先到了哪里。',
    ) },
    { heading: copy('Rank the postings we already have', '在已有倒排表上做排序'), text: copy(
      'We kept the postings on disk and scored candidates with BM25, taking term rarity, frequency and document length into account. A small boost for matching URL terms helped relevant degree and research pages rise for this query. We compared 20 queries in the M3 report, including difficult cases we had deliberately selected. That set is a qualitative comparison of rankings.',
      '我们把倒排表存在磁盘，用 BM25 综合词的稀有程度、出现次数和文档长度给候选页排序，再给网址中命中查询词的页面小幅加权。这个查询里，UCI 软件工程的学位与研究页面因此排得更靠前。M3 报告对照了 20 个查询，其中有刻意挑出的难例，结果反映这组查询的排序表现。',
    ) },
  ),
  workflow: steps(['Tokenize the query', 'Read disk postings', 'Score with BM25', 'Inspect the top results'], ['切分查询', '读取磁盘倒排表', '计算 BM25 得分', '查看前列结果']),
  links: [],
};

const canvas: Project = {
  slug: 'canvas-submission',
  categories: ['experiments'],
  tech: ['Personas', 'Interaction design'],
  color: '#E4CCAF',
  title: copy('Did Canvas get the right file?', 'Canvas 收到的是哪一版作业？'),
  shortTitle: copy('Canvas submission study', 'Canvas 提交界面研究'),
  description: copy(
    'I co-authored three personas for our IN4MATX 131 group. We examined the moments after upload when a student needs to confirm the filename, submission time and current version.',
    '在 IN4MATX 131，我与一位组员共同完成三份用户画像。我们关注上传之后的三个问题：文件名对吗、几点提交的、重交后哪一版算数？',
  ),
  kind: copy('UCI IN4MATX 131 · Group work', 'UCI IN4MATX 131 · 小组研究'),
  status: copy('D3 submitted', 'D3 已提交'),
  coverAlt: copy('An illustrated submission receipt compares the filenames, times and versions of two attempts.', '原创提交回执示意图，对照两次尝试的文件名、时间和版本。'),
  sections: sections(
    { heading: copy('The minute after upload', '点完提交之后'), text: copy(
      'An upload confirmation can be perfectly legible and still leave a student checking the same screen again. We examined how a student could tell which file Canvas received, when it arrived, and which attempt counts after a resubmission.',
      '页面清楚地写了「上传成功」，学生仍可能再回来看一次。我们研究的是学生如何确认 Canvas 收到的文件、实际提交时间，以及重新提交后，哪一次才是当前版本。',
    ) },
    { heading: copy('Three personas, one shared task', '用三份画像追问同一个任务'), text: copy(
      'I co-authored three personas with one teammate. We used the submission task to ask what information someone would need at each decision, especially when two filenames look nearly identical. Our group submitted D3. The receipt illustrated here uses invented filenames and times to explain the design question.',
      '我和一位组员共同完成三份用户画像，围绕提交任务梳理每个决定需要的信息，尤其是两次提交的文件名看起来几乎一样时。小组已提交 D3。这里用自拟文件名和时间画了一张回执，说明我们讨论的设计问题。',
    ) },
  ),
  workflow: steps(['Select a file', 'Check the filename', 'Read the timestamp', 'Identify the current attempt'], ['选择文件', '核对文件名', '查看提交时间', '确认当前版本']),
  links: [],
};

const doctor: Project = {
  slug: 'context-ai',
  categories: ['ai'],
  tech: ['Coze Workflow', 'Agent', 'TypeScript'],
  color: '#C8D6F0',
  title: copy('A consultation-aware AI assistant', '医生端问诊 AI 助手'),
  shortTitle: copy('Consultation AI assistant', '医生端 AI 助手'),
  description: copy(
    'I connected a history summary to follow-up questions in DoctorAppDemo. A doctor can switch consultations or refresh the page and return to the context for the selected visit.',
    '我在 DoctorAppDemo 把病史摘要接进后续问答。医生切换问诊或刷新页面后，可以回到所选问诊对应的上下文。',
  ),
  kind: copy('Baheal · Application engineering', '百洋 · 应用工程'),
  status: internship,
  coverAlt: copy('Illustration of structured consultation information feeding a shared context, a summary and a follow-up.', '问诊结构化资料进入共享上下文，再接到摘要和后续问答的示意图。'),
  sections: sections(
    { heading: copy('The question after the summary', '摘要生成后，医生还有一个问题'), text: copy(
      'A doctor who has just read a history summary may have a follow-up about one detail. I integrated the Coze Workflow summary and the follow-up agent around the same structured information, so that question could use the material already gathered for this consultation.',
      '医生看完病史摘要，往往还想追问其中一个细节。我把 Coze Workflow 的摘要流程和后续问答 Agent 接到同一份结构化资料上，让追问沿用这次问诊已经收集的信息。',
    ) },
    { heading: copy('Switch away, then come back', '切走再回来，恢复哪次问诊'), text: copy(
      'The important part was deciding which context to restore. I scoped the flow to the patient and visit, including when the doctor switched visits or refreshed the page. A field absent from the source stayed missing in the workflow. The public diagram explains those application boundaries using no patient records.',
      '恢复时，关键是认清当前的患者和问诊。我处理了问诊切换与页面刷新后的上下文恢复，让摘要与追问保留各自归属。来源里没有的字段继续标作缺失。这里用流程示意图说明应用层的边界。',
    ) },
  ),
  workflow: steps(['Select a visit', 'Build its summary', 'Ask a follow-up', 'Restore the selected visit'], ['选定问诊', '生成本次摘要', '继续追问', '恢复所选问诊']),
  links: [],
};

const goldencamp: Project = {
  slug: 'goldencamp',
  categories: ['experiments'],
  tech: ['Unity', 'C#'],
  color: '#B5DBE9',
  title: copy('GoldenCamp', '四人淘金营地 GoldenCamp'),
  shortTitle: copy('GoldenCamp', '四人淘金营地'),
  description: copy(
    'I built a cooperative mining game prototype in Unity. In the Windows build, separate local players can join the same camp, haul cargo, save and return to what they left behind.',
    '我用 Unity 开发了合作淘金游戏原型。在 Windows 构建里，本机不同进程可以加入同一个营地、运送货物，存档后再次进入。',
  ),
  kind: copy('Independent game prototype', '独立游戏原型'),
  status: copy('In development', '开发中原型'),
  coverAlt: copy('Native GoldenCamp Windows capture from the player’s view, pickaxe in hand, facing a timber cabin and a personal locker.', 'GoldenCamp 原生 Windows 实机画面，玩家手持矿镐，面向木屋和私人储物柜。'),
  sections: sections(
    { heading: copy('What belongs to the camp?', '哪些东西属于营地？'), text: copy(
      'I wanted a shared camp where players still have their own finds and possessions. A gold haul makes the question concrete. The mine belongs to the world, a truck can carry the haul, and a player expects to find their things when they reconnect. I built the prototype in Unity and C#.',
      '我想做一个共享营地，让玩家一起挖矿，也能保留自己的发现与物品。一车矿石正好把问题串在一起：矿区是共享的，货物要随车走，而重新连接的人还想找到自己的东西。我用 Unity 和 C# 实现了这套原型。',
    ) },
    { heading: copy('Close the build and reopen the camp', '关掉游戏，再打开同一营地'), text: copy(
      'The v0.3 record follows multiple native Windows processes through joining, hauling, saving and reopening a camp. The reopened save retained the excavated cells, personal storage and vehicle cargo. The image is from the running Windows build. Those checks exercised local processes on one computer; remote four-player sessions remain a separate test.',
      'v0.3 的验证记录追踪了本机多个 Windows 原生进程加入、运货、保存和重开营地的过程。重开后，已开挖的矿格、私人储物柜和车载货物仍在。配图取自运行中的 Windows 构建。此处验证的是单机多进程联机，跨设备四人联机仍需另测。',
    ) },
  ),
  workflow: steps(['Join the camp', 'Mine and haul', 'Save the world', 'Reconnect and inspect cargo'], ['加入营地', '采矿运货', '保存世界', '重连核对货物']),
  links: [
    link(`${camp}/docs/STATUS.md`, 'Read the prototype status', '查看原型进度'),
    link(`${camp}/docs/VALIDATION_v0.3.md`, 'Read the Windows validation record', '查看 Windows 验证记录'),
  ],
};

const yunxinyi: Project = {
  slug: 'yunxinyi',
  categories: ['software'],
  tech: ['TypeScript', 'WeChat Mini Program', 'BLE'],
  color: '#C2E2DF',
  title: copy('Yunxinyi WeChat mini-program', '云心医微信小程序'),
  shortTitle: copy('Yunxinyi', '云心医'),
  description: copy(
    'I developed and iterated the whole mini-program client. V1 managed BLE measurements and disconnect recovery. V2 gives patients read-only access to their own records and reports.',
    '我开发并迭代了整个微信小程序客户端。V1 处理 BLE 测量与断连恢复，V2 让患者只读查看自己的记录和报告。',
  ),
  kind: copy('Baheal · Client engineering', '百洋 · 客户端工程'),
  status: internship,
  coverAlt: copy('Illustration of the V2 patient record list beside a report.', 'V2 患者记录列表与报告页面的示意图。'),
  sections: sections(
    { heading: copy('V1 · Recover a measurement flow', 'V1 · 测量遇到断连'), text: copy(
      'I developed and iterated the whole mini-program client. In V1, measurement depended on a Bluetooth Low Energy connection. My client work covered connecting to the device, showing the measurement state and handling recovery after disconnection so the interface could reflect what the device was doing.',
      '我开发并迭代了整个微信小程序客户端。V1 的测量依赖低功耗蓝牙（BLE）。我的客户端工作包括连接设备、显示测量状态，以及处理断连后的恢复，让界面跟上设备实际所处的阶段。',
    ) },
    { heading: copy('V2 · Find a record and open its report', 'V2 · 找到一条记录，打开对应报告'), text: copy(
      'V2 is a patient-facing, read-only client. I worked from authentication through the paginated list of the patient’s own records to opening an available report. The client needs to distinguish an unavailable report from a failed request, because those states call for different feedback.',
      'V2 是面向患者本人的只读查看端。我处理了从身份认证、分页查看个人记录，到打开可用报告的完整路径。报告还不可查看，与请求本身失败，需要在客户端给出不同的反馈。',
    ) },
  ),
  workflow: steps(['Sign in to V2', 'Find a record', 'Check report status', 'Open the available report'], ['登录 V2', '查找本人记录', '确认报告状态', '打开可用报告']),
  links: [],
};

const quant: Project = {
  slug: 'ml-pipeline',
  categories: ['ai', 'experiments'],
  tech: ['Python', 'Walk-forward testing', 'LEAN'],
  color: '#B9CBE7',
  title: copy('When to stop a strategy experiment', '一次停在回撤预算前的量化实验'),
  shortTitle: copy('Quant research · v17', '量化研究 · v17'),
  description: copy(
    'I tested five active candidates on a changing 2022–2023 stock universe. All five lost money and breached the 30% drawdown budget, so I stopped the v17 iteration.',
    '我用 2022–2023 年的动态股票池回测五个主动候选。五个都亏损，也都突破 30% 回撤预算，因此我停在 v17，没有升级策略。',
  ),
  kind: copy('Historical quantitative research', '历史量化研究'),
  status: copy('Research prototype', '研究原型'),
  coverAlt: copy('Illustration of historical data moving through time splits, models and evaluation.', '数据按时间划分，再进入模型与评估的研究流程示意图。'),
  sections: sections(
    { heading: copy('A model only gets to see its past', '模型在每个时点能看到什么'), text: copy(
      'I organized the pipeline around time. An annual fit could only use examples whose outcomes were already known at the cutoff. I compared candidates over later historical periods with costs, then checked execution assumptions and replay results in LEAN. Changing the eligible stock universe over time mattered because a fixed list of surviving companies answers a different question.',
      '我按时间组织训练与回测。每年的拟合只用在截止时点已经知道结果的样本，再在之后的历史区间计入成本做比较，并用 LEAN 核对执行假设和回放结果。股票池也随历史变化；固定选择今天仍存在的公司，会改变研究的问题。',
    ) },
    { heading: copy('The decision after five losses', '五个候选都没过线之后'), text: copy(
      'On the 2022–2023 dynamic universe, all five active candidates had negative returns. Even the one with the shallowest drawdown fell 32.68% from its peak, past my preset 30% budget. I kept the report and stopped this iteration. These figures describe historical simulations.',
      '在 2022–2023 年的动态股票池上，五个主动候选的收益均为负。即使是回撤最浅的一个，从峰值算起也跌了 32.68%，超过我预设的 30% 预算。我保留这份失败报告，结束本轮迭代。这些数字来自历史模拟。',
    ) },
  ),
  workflow: steps(['Split by time', 'Train on known outcomes', 'Replay with costs', 'Compare with the risk budget'], ['按时间切分', '用已知结果训练', '计入成本回放', '对照风险预算']),
  links: [link(`${github}/-/blob/bfcd2f19c92d0089f7c91079210300708711d992/data/experiments/adaptive_strategy_research_v17/REPORT.md`, 'Read the v17 experiment report', '阅读 v17 历史研究报告')],
};

const admin: Project = {
  slug: 'admin-modernization',
  categories: ['software'],
  tech: ['Vue 3', 'TypeScript', 'Vben Admin', 'Java / Spring'],
  color: '#C9D4EB',
  title: copy('Jiajiankang admin modernization', '家健康管理后台改造'),
  shortTitle: copy('Jiajiankang admin', '家健康管理后台'),
  description: copy(
    'I connected a new Vue 3 admin frontend to the existing Java API. I worked on login, permission-aware menus and retrying failed requests when only part of a page had loaded.',
    '我把新的 Vue 3 后台接到旧 Java API，处理登录、菜单权限，以及页面只有部分请求成功时怎样重试。',
  ),
  kind: copy('Baheal · Frontend integration', '百洋 · 前端集成'),
  status: internship,
  coverAlt: copy('Illustration of an API adapter between a new frontend and an existing backend.', '新前端通过适配层连接既有后端的示意图。'),
  sections: sections(
    { heading: copy('A new interface with existing permissions', '换前端时，沿用已有权限'), text: copy(
      'I worked on the Vue 3 and Vben Admin frontend and on getting the older Java backend built and running for integration. The existing service defined login and menu access. The new frontend had to interpret those responses consistently before it could show people the right screens.',
      '我参与 Vue 3 与 Vben Admin 前端迁移，也处理旧 Java 后端的构建启动以便联调。登录与菜单权限由原服务定义，新界面需要正确解释这些响应，才能让不同角色看到对应页面。',
    ) },
    { heading: copy('When part of a page fails', '同一页有成功，也有失败'), text: copy(
      'A successful login only exercises one request. I also worked on read-only API integration and partial failures. When one request failed, the interface needed to show which part needed a retry while keeping the successful part understandable.',
      '能登录只说明一条请求走通。我还处理了只读接口联调和部分失败的情况：同一页上的请求有成有败时，要让人看清哪些内容已经加载，哪一处需要重试。',
    ) },
  ),
  workflow: steps(['Sign in', 'Resolve menu permissions', 'Read existing APIs', 'Retry a failed request'], ['登录后台', '读取菜单权限', '调用既有接口', '重试失败请求']),
  links: [],
};

const registry: Project = {
  slug: 'registry-integrity',
  categories: ['software'],
  tech: ['FastAPI', 'MySQL', 'Vue'],
  color: '#B8D8E4',
  title: copy('Fuwai registry integrity', '阜外登记系统的数据一致性'),
  shortTitle: copy('Fuwai registry', '阜外登记系统'),
  description: copy(
    'I aligned medical record number validation across a registry frontend and backend. Editing a record had to exclude itself from the duplicate check and apply the same soft-delete rules.',
    '我在登记系统里对齐病案号校验：新增时检查唯一性，编辑时排除当前记录，并让前后端按同一规则处理软删除。',
  ),
  kind: copy('Baheal · Data integrity', '百洋 · 数据一致性'),
  status: internship,
  coverAlt: copy('An illustrative registry workflow connects input to validation and a unique record.', '登记输入经校验得到唯一记录的原创流程示意图。'),
  sections: sections(
    { heading: copy('The record that matches itself', '一条记录为什么会和自己重复'), text: copy(
      'When someone edits a field while keeping the medical record number, a simple lookup finds an exact match: the current record. I worked on the FastAPI and Vue validation paths so that edit checks excluded the record being edited and still caught conflicts with another record.',
      '编辑其他字段但保留病案号时，简单查询一定会找到一条相同记录：正在编辑的这条。我处理 FastAPI 与 Vue 两端的校验，让编辑操作排除自身，同时仍能发现与另一条记录的冲突。',
    ) },
    { heading: copy('Carry the rule through soft deletion', '把规则延伸到软删除'), text: copy(
      'A soft-deleted record can still be present in MySQL after it disappears from the interface. I worked on keeping the deletion-state rules consistent between the user-facing check and the backend save. That way the same proposed change is judged against the same set of records on both sides.',
      '记录从界面消失后，软删除的数据仍可能留在 MySQL 中。我处理了删除状态在界面预检与后端保存之间的一致性，让同一次修改在两端都针对同一范围的记录校验。',
    ) },
  ),
  workflow: steps(['Propose a record number', 'Identify the edited record', 'Apply the deletion rule', 'Check for a conflict'], ['填写病案号', '识别当前记录', '应用删除状态规则', '检查是否冲突']),
  links: [],
};

// The catalogue, homepage and print résumé have independent editorial orders.
export const workProjects: Project[] = [
  overcooked, backtoit, coursePack, checkers, doctor, goldencamp,
  retrieval, canvas, quant, yunxinyi, admin, registry,
];
export const featuredProjects: Project[] = [overcooked, backtoit, doctor, goldencamp];
export const resumeProjects: Project[] = [overcooked, backtoit, coursePack, checkers];
export const projects = workProjects;
