import type { Content } from '../types';

const repo = 'https://github.com/DavidRicardoWilde/onboardkit';

const t: Content = {
  meta: {
    title: 'OnboardKit — SwiftUI 与 Jetpack Compose 的新手引导',
    description: '指向一个控件，说明它的用途，然后退到一旁。适用于 SwiftUI 和 Jetpack Compose 的新手引导与功能导览。',
  },
  hero: {
    breadcrumb: ['文档', '使用指南'],
    kicker: 'SWIFTUI · JETPACK COMPOSE · 开源',
    titleStart: '带用户认识界面，',
    titleEmphasis: '然后悄然退场。',
    copy: '新手引导与功能导览：指向控件，说明用途，并记住用户已经看过。iOS 与 Android 共用一套 API。',
    cta: '开始使用',
    art: { eyebrow: '打造你的清单', title: '新建清单', message: '为每周想跟进的任何事建一个清单。', button: '完成', caption: '一次一步' },
  },
  overview: {
    label: '项目介绍',
    eyebrow: '项目概览',
    title: '关于 OnboardKit',
    description: 'OnboardKit 是什么，能做什么。',
    blocks: [
      { p: 'OnboardKit 是一个开源的新手引导与功能导览库，支持 SwiftUI 和 Jetpack Compose。给控件标上 id、写好步骤，导览就会等控件出现在屏幕上后指向它，并记住用户已经看过。' },
      { p: '导览逻辑与绘制相互独立。每一步都由一个**样式**绘制：内置四种覆盖式样式，另有一种嵌在布局中的内联提示。都不合适时，可以自己写一个。' },
      { p: "除了教练标记，它还提供引导的其余部分：设置清单、首次使用指引、适时提醒、首次成就页面、选项列表、坦诚的跳过以及会教人的空状态。详见**引导模式**。" },
      {
        cards: [
          { pill: '样式', title: '五种外观，一套 API', text: '聚光卡片、气泡、底部面板、镂空和内联提示，一行代码即可切换。' },
          { pill: '时间', title: '留出阅读时间', text: '自动关闭时显示递减的进度条或圆环，并可设置“下一步”前的最短停留时间。' },
          { pill: '只显示一次', title: '看过就不再打扰', text: '按 id 和版本记录。提高版本号即可再次显示。' },
          { pill: '双平台', title: 'iOS 与 Android', text: 'SwiftUI 与 Compose 中的名称、默认值和行为保持一致。' },
        ],
      },
      { p: '仓库为每个平台提供一个示例应用，设置页面涵盖所有样式和时间选项。OnboardKit 支持 iOS 17 及以上和 Android 7（API 24）及以上，除 SwiftUI 或 Compose 外没有其他依赖。' },
      { callout: `**在 GitHub 上开源。**在 [OnboardKit 仓库](${repo})中查看源码、版本发布和示例应用。`, icon: '↗' },
    ],
  },
  sections: {
    start: {
      label: '快速开始',
      eyebrow: '上手',
      title: '快速开始',
      description: '安装 OnboardKit，显示第一个导览。',
      blocks: [
        { h3: '安装' },
        { p: 'iOS 上用 Swift Package Manager 添加：在 Xcode 中选择 **File › Add Package Dependencies**，输入 `https://github.com/DavidRicardoWilde/onboardkit`。Android 上在仓库列表中加入 JitPack，再添加依赖。' },
        { code: 'install' },
        { p: '1.0 之前，次版本可能修改 API，因此 Swift 中使用 `.upToNextMinor(from:)` 最稳妥。修订版本只做修复。' },
        { h3: '第一个导览' },
        { p: '用 `coachMarkTarget` 标记每个控件，写好步骤，再把导览挂到页面上。Android 上由 `CoachMarkHost` 绘制导览，请把它放在页面最后，使其位于其他内容之上。' },
        { code: 'quickStart' },
        { callout: '**就这么简单。**第一步会等控件出现在屏幕上，调暗其余部分，并在旁边显示一张卡片。“下一步”继续，“跳过引导”结束，导览会被记为已看过。' },
        { h3: '运行示例' },
        { p: '每个示例都有设置页面，可以试用所有样式和时间选项，并实时显示事件。' },
        { code: 'runDemo' },
      ],
    },
    agents: {
      label: "AI 智能体",
      eyebrow: "氛围编程",
      title: "配合 AI 智能体使用",
      description: "让编程智能体帮你把 OnboardKit 加进应用。",
      blocks: [
        { p: "OnboardKit 自带写给 AI 编程智能体的说明，智能体会按照本指南的方式在 iOS 和 Android 上添加引导提示和导览，而不必去猜 API。" },
        { h3: "安装技能（Skill）" },
        { p: "技能是一个装着说明的文件夹，智能体在任务需要时才加载它。Agent Skills 是开放格式，Claude Code、Codex、Cursor、GitHub Copilot、Gemini CLI 等众多智能体都能读取。在应用的文件夹中运行第一条命令，它会询问要为哪些智能体安装。Claude Code 也可以把它作为插件安装。" },
        { code: 'agentSkill' },
        { h3: "或者让智能体直接读文档" },
        { p: "能访问网页的智能体无需安装。本站提供 [llms.txt](/llms.txt)（写给语言模型的索引）和 [llms-full.txt](/llms-full.txt)（把技能、API 参考和 README 合成一个文件）。" },
        { h3: "可以直接用的提示词" },
        { p: "把下面的内容粘贴给智能体，并填好尖括号中的部分。用中文写也可以。" },
        { code: 'agentPrompt' },
        { h3: "写进项目的说明文件" },
        { p: "为了让之后的每次会话都了解 OnboardKit，在应用的 `AGENTS.md`（大多数智能体会读取的说明文件）中加几行。Claude Code 读取 `CLAUDE.md`，可以在其中写一行 `@AGENTS.md` 来共用同一个文件。" },
        { code: 'agentsMd' },
        { callout: "**在应用中检查结果。** 导览只显示一次，每次尝试之间用 `tour.reset()` 重置或重新安装应用。如果某一步始终不出现，说明它的 id 与 `coachMarkTarget` 不一致，或者控件不在屏幕上。" },
      ],
    },
    steps: {
      label: '步骤',
      eyebrow: '每一步说什么',
      title: '步骤',
      description: '一步说什么、指向哪里、能做什么。',
      blocks: [
        { p: '每一步指向一个控件，用一个标题和一两句话说明它。其余都是可选的。' },
        { code: 'step' },
        {
          table: {
            head: ['属性', '默认值', '含义'],
            rows: [
              ['`target`', '—', '控件上 `coachMarkTarget` 使用的 id。'],
              ['`title`', '—', '标题。'],
              ['`message`', '—', '用一两句话说明控件的作用。'],
              ['`eyebrow`', '无', '标题上方的短标签，例如“新功能”。'],
              ['`shape`', '圆形', '聚光的形状：圆形、胶囊形或圆角矩形。'],
              ['`accent`', '主题的', '为这一步的标签、步骤圆点和进度着色。'],
              ['`action`', '无', '这一步自带的按钮。点按后结束导览，再执行操作。'],
              ['`minimumDwell`', '导览的', '这一步在“下一步”可用前的最短时间。'],
              ['`prepare`', '无', '先把控件带到屏幕上，比如滚动到它。在当前视图更新结束后运行；之后导览会等待该控件，而不是跳过这一步。'],
            ],
          },
        },
        { h3: '单个引导' },
        { p: '只有一步的导览就是单个引导。它显示**知道了**而不是“下一步”，并且不显示步骤圆点和“跳过引导”。' },
        { h3: '控件不在屏幕上时' },
        {
          list: [
            '导览走到某一步时，如果它的控件不在屏幕上，这一步会被跳过。',
            '“上一步”只会回到显示过的步骤。',
            '带 `prepare` 的步骤不会被跳过：导览会运行它，保持屏幕变暗，并最多等待 `patience` 时间让控件出现。',
            '如果在 `patience` 时间内没有任何一步的控件出现，导览会以“不可用”结束，且不记为已看过，下次还会显示。',
          ],
        },
        { callout: '**能做事的步骤。**`action` 让导览直接完成设置，而不只是指一指：“打开备份”“现在就建一个”。它以 `action` 原因结束导览。' },
      ],
    },
    styles: {
      label: '样式',
      eyebrow: '选择外观',
      title: '样式',
      description: '四种覆盖式样式和内联提示，以及各自的适用场景。',
      blocks: [
        { p: '每一步都由样式绘制，默认是聚光卡片。用一个修饰符（Android 上是一个参数）即可为整个页面换成其他样式。' },
        {
          gallery: [
            { shot: 'spotlight-card', name: '聚光卡片', blocks: true, text: '调暗背景，用圆环圈出控件，并在旁边显示卡片。最适合首次打开页面时的导览。' },
            { shot: 'popover', name: '气泡', blocks: false, text: '指向控件的小气泡，不调暗背景。轻量提示，用户可以忽略。' },
            { shot: 'sheet', name: '底部面板', blocks: true, text: '用圆环圈出控件，文字放在底部面板中；控件靠下时面板移到顶部。' },
            { shot: 'cutout', name: '镂空', blocks: true, text: '深色遮罩上挖出柔和边缘的洞，大号文字直接放在暗处。适合说明区域、卡片或整行。' },
            { shot: 'inline-tip', name: '内联提示', blocks: false, text: '布局中的一张卡片，配合控件上闪烁的提示点。适合在熟悉的页面上介绍新功能。' },
          ],
        },
        { code: 'styles' },
        { h3: '点按引导之外的区域' },
        {
          list: [
            '在遮挡式样式中，点按遮罩会跳过引导，或关闭单个引导。',
            'iOS 的返回手势和 Android 的返回键同样会跳过引导。',
            '使用气泡样式时，气泡显示期间应用的其他部分仍可正常操作。',
          ],
        },
        { p: '镂空样式的 `feather` 决定洞口边缘的柔和程度，默认 10 点。' },
      ],
    },
    timing: {
      label: '时间',
      eyebrow: '留出阅读时间',
      title: '时间',
      description: '自动关闭、“下一步”前的最短时间，以及等待控件的时长。',
      blocks: [
        { p: '给导览传入 `CoachMarkTiming`。所有选项默认关闭或很短，不设置时导览的行为符合预期。' },
        { code: 'timing' },
        {
          table: {
            head: ['选项', '默认值', '含义'],
            rows: [
              ['`autoDismiss`', '关闭', '在同一步停留这么久后，以“超时”结束导览。每到新的一步重新计时。'],
              ['`autoDismissIndicator`', '进度条', '剩余时间的显示方式：底部的进度条、关闭按钮外的圆环（样式支持时），或不显示。'],
              ['`minimumDwell`', '零', '每一步的“下一步”在这段时间内不可用，并随倒计时填满。“跳过”始终可用。'],
              ['`showDelay`', '零', '找到控件后先等一会儿，让仍在动画中的页面稳定下来。'],
              ['`patience`', '3 秒', '等待任意一步的控件出现的时长，超时则以“不可用”结束。'],
            ],
          },
        },
        { h3: '计时何时暂停' },
        {
          list: [
            '手指按在屏幕上时，自动关闭暂停计时。',
            '应用在后台时，所有计时都会暂停。',
            'VoiceOver 或 TalkBack 开启时不会自动关闭，避免朗读到一半就消失。',
          ],
        },
        { callout: '**给用户留出阅读时间。**一两秒的最短停留能防止快速连点跳过某一步，按钮上的倒计时也说明了为什么要等。' },
      ],
    },
    once: {
      label: '只显示一次',
      eyebrow: '记住已看过',
      title: '只显示一次',
      description: '导览如何记住已看过，以及如何再次显示。',
      blocks: [
        { p: '`startIfNeeded()` 在导览未看过时启动它，并返回是否启动。`start()` 无论如何都会启动，适合“带我看看”这样的按钮。' },
        { code: 'once' },
        { p: '已看过的状态按 `id` 和 `version` 记录。功能变化时提高 `version`，所有人都会再次看到导览。' },
        {
          table: {
            head: ['导览的结束方式', '是否记为已看过'],
            rows: [
              ['完成、跳过、超时，或通过它的操作按钮', '是'],
              ['被取消、页面关闭，或控件始终没有出现', '否，下次还会显示'],
            ],
          },
        },
        { h3: '保存在哪里' },
        { p: 'iOS 上保存在 `UserDefaults.standard` 中，键以 `coachMarkKit.seen.` 开头；Android 上保存在名为 `coachMarkKit` 的 `SharedPreferences` 文件中。要保存到别处（例如同步的账号），传入你自己的 `store`。' },
        { code: 'store' },
        { p: '`InMemoryCoachMarkStore` 不会跨启动保存任何内容，适合测试和预览。' },
      ],
    },
    events: {
      label: '事件',
      eyebrow: '衡量效果',
      title: '事件',
      description: '导览上报的事件，用于数据分析。',
      blocks: [
        { p: '设置 `onEvent`，即可在每一步显示时以及导览结束时收到通知。结束事件带有结束时所在的步骤，以及从第一步出现到结束的时长。' },
        { code: 'events' },
        {
          table: {
            head: ['结束原因', '何时发生'],
            rows: [
              ['`finished`', '在最后一步点“完成”，或在单个引导上点“知道了”。'],
              ['`skipped`', '点“跳过引导”、点按遮罩，或使用返回手势。'],
              ['`action`', '点了这一步自带的操作按钮。'],
              ['`timedOut`', '自动关闭计时用完。'],
              ['`unavailable`', '控件没有及时出现、导览被取消，或页面已关闭。不记为已看过。'],
            ],
          },
        },
        { callout: '**一个有用的指标。**以 `finished` 而非 `skipped` 结束的导览占比，能告诉你导览是否太长。' },
      ],
    },
    inline: {
      label: '内联提示',
      eyebrow: '嵌入布局',
      title: '内联提示',
      description: '嵌在布局中的提示，以及控件上的提示点。',
      blocks: [
        { p: '内联提示是布局中的一张卡片。它不遮挡任何内容，页面照常滚动。关闭后会被记住，因此只显示一次；它的按钮还可以启动导览。' },
        { code: 'inline' },
        { p: '在它介绍的控件上配合使用 `coachMarkBeacon`：一个闪烁的小圆点，用来吸引注意。开启“减弱动态效果”或在 Android 开发者选项中关闭动画时，闪烁会停止，圆点仍然保留。' },
        {
          table: {
            head: ['参数', '含义'],
            rows: [
              ['`id`、`version`', '与导览一样记录：关闭一次后保持关闭，直到版本变化。'],
              ['`eyebrow`', '标题上方的标签。不填时显示“新功能”。'],
              ['`actionTitle` / `actionLabel`', '执行操作并关闭提示的按钮。始终会显示“以后再说”按钮。'],
              ['`store`', '关闭状态保存在哪里，与导览相同。'],
            ],
          },
        },
      ],
    },
    patterns: {
      label: "引导模式",
      eyebrow: "不止于教练标记",
      title: "引导模式",
      description: "设置清单、首次使用指引、适时提醒、首次成就、选项列表、坦诚的跳过与会教人的空状态。",
      blocks: [
        { p: "教练标记负责指向控件。但跳过引导的人需要的不止这些：还剩哪些设置要做的清单、恰当时机的提醒、第一次使用功能时的手把手指引，以及一个坦诚的出口。OnboardKit 为每一种都准备了组件，使用与教练标记相同的主题，并且在两个平台上名称一致。" },
        { table: { head: ["模式", "SwiftUI", "Compose", "用途"], rows: [["设置清单", "`SetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "`rememberSetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "一张卡片列出还没完成的设置，顺序不限。全部完成后感谢用户一次。"], ["教练标记与导览", "`CoachMarkTour`", "`CoachMarkTour`", "指向某个控件并说明它的作用。"], ["一次只做一件事", "`GuidancePacer`", "`GuidancePacer`", "每次访问最多一个导览、提示或提醒；有其他事情进行时一个也不显示。"], ["边做边学", "`FirstUseGuide`, `FirstUseGuideView`", "`rememberFirstUseGuide`, `FirstUseGuideView`", "第一次使用功能时，在真实控件旁显示带编号的步骤。"], ["首次成就", "`MilestoneView`", "`Milestone`", "庆祝第一次真实的成果，并趁热给出下一步。"], ["适时提醒", "`Nudge`, `NudgeCard`", "`rememberNudge`, `NudgeCard`", "在某件事开始变得重要时提出来，例如备份。"], ["会教人的空状态", "`TeachingEmptyState`", "`TeachingEmptyState`", "空列表说明这里会出现什么，并提供第一步。"], ["大选项问题", "`OnboardingChoiceList`", "`OnboardingChoiceList`", "引导必须问的那一个问题：阶段、角色、备份方式、新用户还是加入。"], ["引导页面", "`OnboardingPage`", "`OnboardingPage`", "全屏步骤：标题、你的内容，以及固定在底部的按钮。"], ["坦诚的跳过", "`SkipConfirmationView`", "`SkipConfirmation`", "说明跳过会留下哪些没做的事、一条快速回来的路，以及跳过本身。"]] } },
        { h3: "设置清单" },
        { p: "由你的应用告诉清单哪些任务已完成，其余的由清单自己推算。卡片显示进度和下一个不依赖其他任务的任务，并可在表单中打开完整列表。关闭按钮会把它隐藏，直到调用 `show()`，例如从“设置”中的一行。" },
        { code: 'checklist' },
        { p: "所有任务完成后，卡片会说一次“全部设置好了”，然后永久消失。可以用 `sections` 把任务分组，例如按阶段；出现新任务时提高 `version`，卡片就会回来。" },
        { h3: "边做边学" },
        { p: "首次使用指引在第一次使用某个功能时出现在真实控件旁，用户每完成一步就打一个勾。步骤只会前进。当用户完成真正的操作时调用 `finish()`，指引就会永久消失。" },
        { code: 'firstUse' },
        { h3: "适时提醒" },
        { p: "提醒会在某件事开始变得重要时出现，例如记录多到值得备份时。触发条件由你决定，提醒会再加上自己的规则：被接受后不再出现；“以后再说”会让它暂停（默认 7 天）；被拒绝 `maxDeclines`（2）次后不再询问。如果想用自己的界面，可以用 `isDue` 代替卡片。" },
        { code: 'nudge' },
        { h3: "一次只做一件事" },
        { p: "`GuidancePacer.shared` 每个会话只允许一条引导。在显示导览、提示、提醒或指引之前先询问它；计时器运行或表单打开时暂停它；应用回到前台时开始新的会话。" },
        { code: 'pacer' },
        { h3: "页面" },
        { p: "有四个组件自身不保存状态：按钮固定在底部的引导页面、一个问题的大选项列表、首次成就页面，以及说明哪些事会被搁置的跳过确认。`TeachingEmptyState` 则把空列表变成第一步。" },
        { code: 'screens' },
        { callout: "**事实由你的应用掌握。** 是否已有家庭、备份是否开启，都来自你的数据，而不是卡片上的一次点击。组件只记住它们需要记住的内容，存放在可替换的存储中：测试时可以用 `InMemoryCoachMarkStore` 或 `InMemoryNudgeStore`；在 UI 测试中设置 `CoachMarkTour.isEnabled = false` 即可全部关闭。" },
      ],
    },
    theming: {
      label: '主题',
      eyebrow: '打造你的风格',
      title: '主题',
      description: '所有内置样式的颜色、圆环和圆角。',
      blocks: [
        { p: '`CoachMarkTheme` 设置所有内置样式使用的颜色。在应用根部设置一次即可。' },
        { code: 'theme' },
        {
          table: {
            head: ['令牌', '默认值', '用于'],
            rows: [
              ['`dim`', '深梅紫，66%', '聚光卡片和底部面板后面的遮罩。'],
              ['`deepDim`', '更深的梅紫，93%', '镂空样式的遮罩及其文字后的衬底。'],
              ['`ring`、`ringWidth`', '白色，3', '控件周围的圆环。'],
              ['`surface`', '系统背景色', '卡片和面板。'],
              ['`accent`', '应用的强调色', '标签、步骤圆点和进度。'],
              ['`primaryFill`、`primaryLabel`', '深梅紫配白字', '主按钮和气泡。深色模式下为浅丁香紫。'],
              ['`cornerRadius`', '26', '卡片和面板。'],
            ],
          },
        },
        { p: 'Android 上，保持为 `Color.Unspecified` 的颜色会取自你的 Material 主题。步骤自己的 `accent` 优先于主题。' },
        { callout: '**iOS 上覆盖层读不到 `.tint`。**它绘制在应用上方的独立窗口中，所以请通过主题传入强调色。' },
      ],
    },
    custom: {
      label: '自定义样式',
      eyebrow: '自己绘制',
      title: '自定义样式',
      description: '内置样式都不合适时，自己写一个。',
      blocks: [
        { p: '样式会拿到绘制一步所需的一切：步骤本身、它在导览中的位置、控件的框架、屏幕尺寸和安全区域、停留与自动关闭的进度，以及按钮要调用的操作。其余由导览负责。' },
        { code: 'custom' },
        {
          table: {
            head: ['可用的值', '用途'],
            rows: [
              ['`step`、`index`、`count`、`isTour`、`isLastStep`', '要说的内容和步骤圆点。'],
              ['`target`、`container`、`safeArea`', '控件在哪里，哪里有空间。'],
              ['`canAdvance`、`dwellProgress`、`dwellRemaining`', '“下一步”按钮的状态和倒计时。'],
              ['`autoDismissProgress`、`autoDismissIndicator`', '自动关闭前的剩余时间。'],
              ['`next()`、`back()`、`skip()`、`runAction()`', '各个按钮。'],
            ],
          },
        },
        { h3: '让触摸穿透' },
        { p: '样式默认接收所有触摸。若想像气泡那样让应用继续可用，让 `blocksInteraction` 返回 `false`，并报告样式绘制的区域：iOS 用 `setInteractiveFrame`，Android 用 `setInteractiveBounds`。其他位置的触摸就会传给应用。' },
        { p: '内置样式用 `CoachMarkLayout` 摆放卡片：把卡片放在控件旁边，并保持在安全区域内。它是公开的，你的样式也可以使用。' },
      ],
    },
    accessibility: {
      label: '辅助功能',
      eyebrow: '人人可用',
      title: '辅助功能',
      description: '读屏、减弱动态效果、文字大小和从右到左布局。',
      blocks: [
        {
          list: [
            '引导是读屏可进入的一个分组：标签、标题、说明、“第 2 步，共 3 步”这样的位置，然后是有名称的按钮。',
            'iOS 的返回手势和 Android 的返回键会跳过引导。',
            'VoiceOver 或 TalkBack 开启时不会自动关闭，避免朗读到一半就消失。',
            '“减弱动态效果”会缩短覆盖层的淡入淡出，去掉按钮的填充动画，并停止提示点的闪烁。',
            '文字使用系统文字样式，随动态字体和 Android 字体大小放大。卡片在控件的首选一侧放不下时，会换到另一侧。',
            '文字和按钮遵循应用的布局方向，包括从右到左。',
          ],
        },
        { h3: '测试你的代码' },
        { p: '在 UI 测试和截图时关闭导览，这样不会出现导览或内联提示；在单元测试中为导览使用内存存储，让每个测试都从头开始。' },
        { code: 'testing' },
      ],
    },
    localization: {
      label: '本地化',
      eyebrow: '用户的语言',
      title: '本地化',
      description: '内置文字和你自己的步骤文案。',
      blocks: [
        { p: '内置文字已翻译为英语、简体中文、繁体中文、日语、韩语和西班牙语，并跟随应用的语言。' },
        {
          table: {
            head: ['文字', '显示位置'],
            rows: [
              ['下一步、完成、知道了', '主按钮：最后一步显示“完成”，单个引导显示“知道了”。'],
              ['上一步、跳过引导、关闭', '次要按钮。'],
              ['第 2 步，共 3 步', '当前位置，供读屏朗读。'],
              ['2 秒后继续', '最短停留期间的倒计时。'],
              ['新功能、以后再说', '内联提示。'],
            ],
          },
        },
        { p: '步骤文案由你自行本地化。iOS 上 `LocalizedStringKey` 初始化方法会像 `Text` 一样在应用的字符串中查找；Android 上请传入 `stringResource(…)`。' },
        { callout: '**想加一种语言？**在 iOS 上添加 `.lproj` 文件夹，在 Android 上添加 `values-<locale>` 文件夹，使用相同的键，然后提交 Pull Request。' },
      ],
    },
    project: {
      label: '项目与社区',
      eyebrow: '参与进来',
      title: '项目与社区',
      description: '源码、问题反馈、版本发布和参与贡献。',
      blocks: [
        { p: 'OnboardKit 以 MIT 许可证开源。源码、两个示例应用和本文档都在同一个仓库中。' },
        { links: [
          { label: '打开仓库', href: repo },
          { label: '报告问题', href: `${repo}/issues/new` },
          { label: '版本发布', href: `${repo}/releases` },
          { label: '更新日志', href: `${repo}/blob/main/CHANGELOG.md` },
          { label: '贡献指南', href: `${repo}/blob/main/CONTRIBUTING.md` },
        ] },
        { h3: '报告问题' },
        { p: '请注明平台，并附上最小示例、复现步骤、实际与期望的结果、必要时的截图，以及系统、设备、Xcode 或 Android Studio 和 OnboardKit 的版本。' },
        { h3: '参与贡献' },
        { list: [
          '保持改动聚焦，并让 iOS 与 Android 同步：对导览或样式的改动应同时落在两个平台。',
          '在 iOS 模拟器上运行 Swift 测试，Android 运行 `./gradlew :coachmarkkit:testDebugUnitTest`。',
          '附上你改动的每个平台的截图或录屏。',
        ] },
      ],
    },
  },
};

export default t;
