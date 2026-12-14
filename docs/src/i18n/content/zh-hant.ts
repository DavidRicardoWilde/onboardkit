import type { Content } from '../types';

const repo = 'https://github.com/DavidRicardoWilde/onboardkit';

const t: Content = {
  meta: {
    title: 'OnboardKit — SwiftUI 與 Jetpack Compose 的新手引導',
    description: '指向一個控制項，說明它的用途，然後退到一旁。適用於 SwiftUI 與 Jetpack Compose 的新手引導與功能導覽。',
  },
  hero: {
    breadcrumb: ['文件', '使用指南'],
    kicker: 'SWIFTUI · JETPACK COMPOSE · 開源',
    titleStart: '帶使用者認識介面，',
    titleEmphasis: '然後悄悄退場。',
    copy: '新手引導與功能導覽：指向控制項，說明用途，並記住使用者已經看過。iOS 與 Android 共用一套 API。',
    cta: '開始使用',
    art: { eyebrow: '打造你的清單', title: '新增清單', message: '為每週想追蹤的任何事建立一份清單。', button: '完成', caption: '一次一步' },
  },
  overview: {
    label: '專案介紹',
    eyebrow: '專案概覽',
    title: '關於 OnboardKit',
    description: 'OnboardKit 是什麼，能做什麼。',
    blocks: [
      { p: 'OnboardKit 是一個開源的新手引導與功能導覽函式庫，支援 SwiftUI 與 Jetpack Compose。替控制項標上 id、寫好步驟，導覽就會等控制項出現在畫面上後指向它，並記住使用者已經看過。' },
      { p: '導覽邏輯與繪製彼此獨立。每一步都由一個**樣式**繪製：內建四種覆蓋式樣式，另有一種嵌在版面中的內嵌提示。都不合適時，可以自己寫一個。' },
      { p: "除了教練標記，它還提供引導的其餘部分：設定清單、首次使用指引、適時提醒、首次成就頁面、選項列表、坦誠的略過以及會教人的空狀態。詳見**引導模式**。" },
      {
        cards: [
          { pill: '樣式', title: '五種外觀，一套 API', text: '聚光卡片、氣泡、底部面板、鏤空與內嵌提示，一行程式碼即可切換。' },
          { pill: '時間', title: '留出閱讀時間', text: '自動關閉時顯示遞減的進度條或圓環，並可設定「下一步」前的最短停留時間。' },
          { pill: '只顯示一次', title: '看過就不再打擾', text: '依 id 與版本記錄。提高版本號即可再次顯示。' },
          { pill: '雙平台', title: 'iOS 與 Android', text: 'SwiftUI 與 Compose 中的名稱、預設值與行為保持一致。' },
        ],
      },
      { p: '儲存庫為每個平台提供一個示範 App，設定畫面涵蓋所有樣式與時間選項。OnboardKit 支援 iOS 17 以上與 Android 7（API 24）以上，除了 SwiftUI 或 Compose 之外沒有其他相依套件。' },
      { callout: `**在 GitHub 上開源。**在 [OnboardKit 儲存庫](${repo})中查看原始碼、版本發佈與示範 App。`, icon: '↗' },
    ],
  },
  sections: {
    start: {
      label: '快速開始',
      eyebrow: '上手',
      title: '快速開始',
      description: '安裝 OnboardKit，顯示第一個導覽。',
      blocks: [
        { h3: '安裝' },
        { p: 'iOS 上以 Swift Package Manager 加入：在 Xcode 中選擇 **File › Add Package Dependencies**，輸入 `https://github.com/DavidRicardoWilde/onboardkit`。Android 上在儲存庫清單中加入 JitPack，再加入相依項目。' },
        { code: 'install' },
        { p: '1.0 之前，次版本可能修改 API，因此 Swift 中使用 `.upToNextMinor(from:)` 最穩妥。修訂版本只做修正。' },
        { h3: '第一個導覽' },
        { p: '用 `coachMarkTarget` 標記每個控制項，寫好步驟，再把導覽掛到畫面上。Android 上由 `CoachMarkHost` 繪製導覽，請把它放在畫面最後，讓它位於其他內容之上。' },
        { code: 'quickStart' },
        { callout: '**就這麼簡單。**第一步會等控制項出現在畫面上，調暗其餘部分，並在旁邊顯示一張卡片。「下一步」繼續，「略過導覽」結束，導覽會被記為已看過。' },
        { h3: '執行示範 App' },
        { p: '每個示範 App 都有設定畫面，可以試用所有樣式與時間選項，並即時顯示事件。' },
        { code: 'runDemo' },
      ],
    },
    agents: {
      label: "AI 代理",
      eyebrow: "氛圍程式設計",
      title: "搭配 AI 代理使用",
      description: "讓程式設計代理幫你把 OnboardKit 加進 App。",
      blocks: [
        { p: "OnboardKit 附有寫給 AI 程式設計代理的說明，代理會依照本指南的方式在 iOS 與 Android 上加入提示標記與導覽，不必去猜 API。" },
        { h3: "安裝技能（Skill）" },
        { p: "技能是一個裝著說明的資料夾，代理在任務需要時才載入。Agent Skills 是開放格式，Claude Code、Codex、Cursor、GitHub Copilot、Gemini CLI 等許多代理都能讀取。在 App 的資料夾中執行第一個指令，它會詢問要為哪些代理安裝。Claude Code 也能將它安裝為外掛。" },
        { code: 'agentSkill' },
        { h3: "或讓代理直接讀文件" },
        { p: "能存取網頁的代理不需安裝。本站提供 [llms.txt](/llms.txt)（寫給語言模型的索引）與 [llms-full.txt](/llms-full.txt)（將技能、API 參考與 README 合為一個檔案）。" },
        { h3: "可直接使用的提示詞" },
        { p: "將下列內容貼給代理，並填入角括號中的部分。用中文寫也可以。" },
        { code: 'agentPrompt' },
        { h3: "寫進專案的說明檔" },
        { p: "為了讓之後每個工作階段都了解 OnboardKit，在 App 的 `AGENTS.md`（多數代理會讀取的說明檔）中加上幾行。Claude Code 讀取 `CLAUDE.md`，可在其中寫一行 `@AGENTS.md` 共用同一個檔案。" },
        { code: 'agentsMd' },
        { callout: "**在 App 中檢查結果。** 導覽只會顯示一次，每次嘗試之間請用 `tour.reset()` 重設或重新安裝 App。若某一步始終沒出現，代表它的 id 與 `coachMarkTarget` 不符，或控制項不在畫面上。" },
      ],
    },
    steps: {
      label: '步驟',
      eyebrow: '每一步說什麼',
      title: '步驟',
      description: '一步說什麼、指向哪裡、能做什麼。',
      blocks: [
        { p: '每一步指向一個控制項，用一個標題和一兩句話說明它。其餘都是選用的。' },
        { code: 'step' },
        {
          table: {
            head: ['屬性', '預設值', '意義'],
            rows: [
              ['`target`', '—', '控制項上 `coachMarkTarget` 使用的 id。'],
              ['`title`', '—', '標題。'],
              ['`message`', '—', '用一兩句話說明控制項的作用。'],
              ['`eyebrow`', '無', '標題上方的短標籤，例如「新功能」。'],
              ['`shape`', '圓形', '聚光的形狀：圓形、膠囊形或圓角矩形。'],
              ['`accent`', '主題的', '為這一步的標籤、步驟圓點與進度著色。'],
              ['`action`', '無', '這一步自帶的按鈕。點一下後結束導覽，再執行動作。'],
              ['`minimumDwell`', '導覽的', '這一步在「下一步」可用前的最短時間。'],
              ['`prepare`', '無', '先把控制項帶到螢幕上，例如捲動到它。在目前的視圖更新結束後執行；之後導覽會等待該控制項，而不是略過這一步。'],
            ],
          },
        },
        { h3: '單一引導' },
        { p: '只有一步的導覽就是單一引導。它顯示**知道了**而不是「下一步」，也不顯示步驟圓點與「略過導覽」。' },
        { h3: '控制項不在畫面上時' },
        {
          list: [
            '導覽走到某一步時，若它的控制項不在畫面上，這一步會被略過。',
            '「上一步」只會回到顯示過的步驟。',
            '帶有 `prepare` 的步驟不會被略過：導覽會執行它、保持螢幕變暗，並最多等待 `patience` 時間讓控制項出現。',
            '若在 `patience` 時間內沒有任何一步的控制項出現，導覽會以「無法使用」結束，且不記為已看過，下次仍會顯示。',
          ],
        },
        { callout: '**能做事的步驟。**`action` 讓導覽直接完成設定，而不只是指一指：「開啟備份」、「現在就建立一份」。它以 `action` 原因結束導覽。' },
      ],
    },
    styles: {
      label: '樣式',
      eyebrow: '選擇外觀',
      title: '樣式',
      description: '四種覆蓋式樣式與內嵌提示，以及各自適合的情境。',
      blocks: [
        { p: '每一步都由樣式繪製，預設是聚光卡片。用一個修飾器（Android 上是一個參數）就能替整個畫面換成其他樣式。' },
        {
          gallery: [
            { shot: 'spotlight-card', name: '聚光卡片', blocks: true, text: '調暗背景，以圓環圈出控制項，並在旁邊顯示卡片。最適合第一次開啟畫面時的導覽。' },
            { shot: 'popover', name: '氣泡', blocks: false, text: '指向控制項的小氣泡，不調暗背景。輕量提示，使用者可以忽略。' },
            { shot: 'sheet', name: '底部面板', blocks: true, text: '以圓環圈出控制項，文字放在底部面板中；控制項偏下時面板移到頂部。' },
            { shot: 'cutout', name: '鏤空', blocks: true, text: '深色遮罩上挖出柔和邊緣的洞，大字直接放在暗處。適合說明區域、卡片或整列。' },
            { shot: 'inline-tip', name: '內嵌提示', blocks: false, text: '版面中的一張卡片，搭配控制項上閃爍的提示點。適合在熟悉的畫面介紹新功能。' },
          ],
        },
        { code: 'styles' },
        { h3: '點一下引導以外的區域' },
        {
          list: [
            '在遮擋式樣式中，點一下遮罩會略過導覽，或關閉單一引導。',
            'iOS 的返回手勢與 Android 的返回鍵同樣會略過導覽。',
            '使用氣泡樣式時，氣泡顯示期間 App 的其他部分仍可正常操作。',
          ],
        },
        { p: '鏤空樣式的 `feather` 決定洞口邊緣的柔和程度，預設 10 點。' },
      ],
    },
    timing: {
      label: '時間',
      eyebrow: '留出閱讀時間',
      title: '時間',
      description: '自動關閉、「下一步」前的最短時間，以及等待控制項的時長。',
      blocks: [
        { p: '傳入 `CoachMarkTiming` 給導覽。所有選項預設關閉或很短，不設定時導覽的行為符合預期。' },
        { code: 'timing' },
        {
          table: {
            head: ['選項', '預設值', '意義'],
            rows: [
              ['`autoDismiss`', '關閉', '在同一步停留這麼久後，以「逾時」結束導覽。每到新的一步重新計時。'],
              ['`autoDismissIndicator`', '進度條', '剩餘時間的顯示方式：底部的進度條、關閉按鈕外的圓環（樣式支援時），或不顯示。'],
              ['`minimumDwell`', '零', '每一步的「下一步」在這段時間內無法使用，並隨倒數填滿。「略過」永遠可用。'],
              ['`showDelay`', '零', '找到控制項後先等一下，讓仍在動畫中的畫面穩定下來。'],
              ['`patience`', '3 秒', '等待任一步的控制項出現的時長，逾時則以「無法使用」結束。'],
            ],
          },
        },
        { h3: '計時何時暫停' },
        {
          list: [
            '手指按在螢幕上時，自動關閉會暫停計時。',
            'App 在背景時，所有計時都會暫停。',
            'VoiceOver 或 TalkBack 開啟時不會自動關閉，避免朗讀到一半就消失。',
          ],
        },
        { callout: '**給使用者閱讀的時間。**一兩秒的最短停留能避免快速連點略過某一步，按鈕上的倒數也說明了為什麼要等。' },
      ],
    },
    once: {
      label: '只顯示一次',
      eyebrow: '記住已看過',
      title: '只顯示一次',
      description: '導覽如何記住已看過，以及如何再次顯示。',
      blocks: [
        { p: '`startIfNeeded()` 會在導覽尚未看過時啟動它，並回傳是否啟動。`start()` 無論如何都會啟動，適合「帶我看看」這類按鈕。' },
        { code: 'once' },
        { p: '已看過的狀態依 `id` 與 `version` 記錄。功能改變時提高 `version`，所有人都會再次看到導覽。' },
        {
          table: {
            head: ['導覽的結束方式', '是否記為已看過'],
            rows: [
              ['完成、略過、逾時，或透過它的動作按鈕', '是'],
              ['被取消、畫面關閉，或控制項始終沒有出現', '否，下次仍會顯示'],
            ],
          },
        },
        { h3: '儲存在哪裡' },
        { p: 'iOS 上儲存在 `UserDefaults.standard`，鍵以 `coachMarkKit.seen.` 開頭；Android 上儲存在名為 `coachMarkKit` 的 `SharedPreferences` 檔案。要存到其他地方（例如同步的帳號），請傳入你自己的 `store`。' },
        { code: 'store' },
        { p: '`InMemoryCoachMarkStore` 不會跨啟動保存任何內容，適合測試與預覽。' },
      ],
    },
    events: {
      label: '事件',
      eyebrow: '衡量成效',
      title: '事件',
      description: '導覽回報的事件，用於數據分析。',
      blocks: [
        { p: '設定 `onEvent`，就能在每一步顯示時，以及導覽結束時收到通知。結束事件帶有結束時所在的步驟，以及從第一步出現到結束的時長。' },
        { code: 'events' },
        {
          table: {
            head: ['結束原因', '何時發生'],
            rows: [
              ['`finished`', '在最後一步點「完成」，或在單一引導上點「知道了」。'],
              ['`skipped`', '點「略過導覽」、點一下遮罩，或使用返回手勢。'],
              ['`action`', '點了這一步自帶的動作按鈕。'],
              ['`timedOut`', '自動關閉的時間用完。'],
              ['`unavailable`', '控制項沒有及時出現、導覽被取消，或畫面已關閉。不記為已看過。'],
            ],
          },
        },
        { callout: '**一個實用的指標。**以 `finished` 而非 `skipped` 結束的導覽比例，可以看出導覽是否太長。' },
      ],
    },
    inline: {
      label: '內嵌提示',
      eyebrow: '嵌入版面',
      title: '內嵌提示',
      description: '嵌在版面中的提示，以及控制項上的提示點。',
      blocks: [
        { p: '內嵌提示是版面中的一張卡片。它不遮擋任何內容，頁面照常捲動。關閉後會被記住，因此只顯示一次；它的按鈕也可以啟動導覽。' },
        { code: 'inline' },
        { p: '在它介紹的控制項上搭配 `coachMarkBeacon`：一個會閃爍的小圓點，用來吸引目光。開啟「減少動態效果」或在 Android 開發人員選項關閉動畫時，閃爍會停止，圓點仍會保留。' },
        {
          table: {
            head: ['參數', '意義'],
            rows: [
              ['`id`、`version`', '與導覽一樣記錄：關閉一次後就保持關閉，直到版本改變。'],
              ['`eyebrow`', '標題上方的標籤。未填時顯示「新功能」。'],
              ['`actionTitle` / `actionLabel`', '執行動作並關閉提示的按鈕。永遠會顯示「稍後再說」按鈕。'],
              ['`store`', '關閉狀態儲存在哪裡，與導覽相同。'],
            ],
          },
        },
      ],
    },
    patterns: {
      label: "引導模式",
      eyebrow: "不止於教練標記",
      title: "引導模式",
      description: "設定清單、首次使用指引、適時提醒、首次成就、選項列表、坦誠的略過與會教人的空狀態。",
      blocks: [
        { p: "教練標記負責指向控制項。但略過引導的人需要的不只這些：還剩哪些設定要做的清單、恰當時機的提醒、第一次使用功能時的手把手指引，以及一個坦誠的出口。OnboardKit 為每一種都準備了元件，使用與教練標記相同的主題，並且在兩個平台上名稱一致。" },
        { table: { head: ["模式", "SwiftUI", "Compose", "用途"], rows: [["設定清單", "`SetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "`rememberSetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "一張卡片列出尚未完成的設定，順序不限。全部完成後感謝使用者一次。"], ["教練標記與導覽", "`CoachMarkTour`", "`CoachMarkTour`", "指向某個控制項並說明它的作用。"], ["一次只做一件事", "`GuidancePacer`", "`GuidancePacer`", "每次造訪最多一個導覽、提示或提醒；有其他事情進行時一個也不顯示。"], ["邊做邊學", "`FirstUseGuide`, `FirstUseGuideView`", "`rememberFirstUseGuide`, `FirstUseGuideView`", "第一次使用功能時，在真實控制項旁顯示帶編號的步驟。"], ["首次成就", "`MilestoneView`", "`Milestone`", "慶祝第一次真實的成果，並趁熱給出下一步。"], ["適時提醒", "`Nudge`, `NudgeCard`", "`rememberNudge`, `NudgeCard`", "在某件事開始變得重要時提出來，例如備份。"], ["會教人的空狀態", "`TeachingEmptyState`", "`TeachingEmptyState`", "空列表說明這裡會出現什麼，並提供第一步。"], ["大選項問題", "`OnboardingChoiceList`", "`OnboardingChoiceList`", "引導必須問的那一個問題：階段、角色、備份方式、新使用者還是加入。"], ["引導頁面", "`OnboardingPage`", "`OnboardingPage`", "全螢幕步驟：標題、你的內容，以及固定在底部的按鈕。"], ["坦誠的略過", "`SkipConfirmationView`", "`SkipConfirmation`", "說明略過會留下哪些沒做的事、一條快速回來的路，以及略過本身。"]] } },
        { h3: "設定清單" },
        { p: "由你的 App 告訴清單哪些任務已完成，其餘的由清單自己推算。卡片顯示進度和下一個不依賴其他任務的任務，並可在表單中開啟完整列表。關閉按鈕會把它隱藏，直到呼叫 `show()`，例如從「設定」中的一列。" },
        { code: 'checklist' },
        { p: "所有任務完成後，卡片會說一次「全部設定好了」，然後永久消失。可以用 `sections` 把任務分組，例如按階段；出現新任務時提高 `version`，卡片就會回來。" },
        { h3: "邊做邊學" },
        { p: "首次使用指引在第一次使用某個功能時出現在真實控制項旁，使用者每完成一步就打一個勾。步驟只會前進。當使用者完成真正的操作時呼叫 `finish()`，指引就會永久消失。" },
        { code: 'firstUse' },
        { h3: "適時提醒" },
        { p: "提醒會在某件事開始變得重要時出現，例如紀錄多到值得備份時。觸發條件由你決定，提醒會再加上自己的規則：被接受後不再出現；「以後再說」會讓它暫停（預設 7 天）；被拒絕 `maxDeclines`（2）次後不再詢問。若想用自己的介面，可以用 `isDue` 代替卡片。" },
        { code: 'nudge' },
        { h3: "一次只做一件事" },
        { p: "`GuidancePacer.shared` 每個工作階段只允許一則引導。在顯示導覽、提示、提醒或指引之前先詢問它；計時器執行或表單開啟時暫停它；App 回到前景時開始新的工作階段。" },
        { code: 'pacer' },
        { h3: "頁面" },
        { p: "有四個元件本身不保存狀態：按鈕固定在底部的引導頁面、一個問題的大選項列表、首次成就頁面，以及說明哪些事會被擱置的略過確認。`TeachingEmptyState` 則把空列表變成第一步。" },
        { code: 'screens' },
        { callout: "**事實由你的 App 掌握。** 是否已有家庭、備份是否開啟，都來自你的資料，而不是卡片上的一次點按。元件只記住需要記住的內容，存放在可替換的儲存中：測試時可以用 `InMemoryCoachMarkStore` 或 `InMemoryNudgeStore`；在 UI 測試中設定 `CoachMarkTour.isEnabled = false` 即可全部關閉。" },
      ],
    },
    theming: {
      label: '主題',
      eyebrow: '打造你的風格',
      title: '主題',
      description: '所有內建樣式的顏色、圓環與圓角。',
      blocks: [
        { p: '`CoachMarkTheme` 設定所有內建樣式使用的顏色。在 App 根部設定一次即可。' },
        { code: 'theme' },
        {
          table: {
            head: ['權杖', '預設值', '用於'],
            rows: [
              ['`dim`', '深梅紫，66%', '聚光卡片與底部面板後面的遮罩。'],
              ['`deepDim`', '更深的梅紫，93%', '鏤空樣式的遮罩及其文字後的襯底。'],
              ['`ring`、`ringWidth`', '白色，3', '控制項周圍的圓環。'],
              ['`surface`', '系統背景色', '卡片與面板。'],
              ['`accent`', 'App 的強調色', '標籤、步驟圓點與進度。'],
              ['`primaryFill`、`primaryLabel`', '深梅紫配白字', '主要按鈕與氣泡。深色模式下為淺丁香紫。'],
              ['`cornerRadius`', '26', '卡片與面板。'],
            ],
          },
        },
        { p: 'Android 上，保留為 `Color.Unspecified` 的顏色會取自你的 Material 主題。步驟自己的 `accent` 優先於主題。' },
        { callout: '**iOS 上覆蓋層讀不到 `.tint`。**它繪製在 App 上方的獨立視窗中，所以請透過主題傳入強調色。' },
      ],
    },
    custom: {
      label: '自訂樣式',
      eyebrow: '自己繪製',
      title: '自訂樣式',
      description: '內建樣式都不合適時，自己寫一個。',
      blocks: [
        { p: '樣式會拿到繪製一步所需的一切：步驟本身、它在導覽中的位置、控制項的框架、螢幕尺寸與安全區域、停留與自動關閉的進度，以及按鈕要呼叫的動作。其餘交給導覽處理。' },
        { code: 'custom' },
        {
          table: {
            head: ['可用的值', '用途'],
            rows: [
              ['`step`、`index`、`count`、`isTour`、`isLastStep`', '要說的內容與步驟圓點。'],
              ['`target`、`container`、`safeArea`', '控制項在哪裡，哪裡有空間。'],
              ['`canAdvance`、`dwellProgress`、`dwellRemaining`', '「下一步」按鈕的狀態與倒數。'],
              ['`autoDismissProgress`、`autoDismissIndicator`', '自動關閉前的剩餘時間。'],
              ['`next()`、`back()`、`skip()`、`runAction()`', '各個按鈕。'],
            ],
          },
        },
        { h3: '讓觸控穿透' },
        { p: '樣式預設接收所有觸控。若想像氣泡一樣讓 App 繼續可用，讓 `blocksInteraction` 回傳 `false`，並回報樣式繪製的區域：iOS 用 `setInteractiveFrame`，Android 用 `setInteractiveBounds`。其他位置的觸控就會傳給 App。' },
        { p: '內建樣式以 `CoachMarkLayout` 擺放卡片：把卡片放在控制項旁邊，並保持在安全區域內。它是公開的，你的樣式也能使用。' },
      ],
    },
    accessibility: {
      label: '輔助使用',
      eyebrow: '人人可用',
      title: '輔助使用',
      description: '螢幕閱讀器、減少動態效果、文字大小與由右至左版面。',
      blocks: [
        {
          list: [
            '引導是螢幕閱讀器可進入的一個群組：標籤、標題、說明、「第 2 步，共 3 步」這樣的位置，然後是有名稱的按鈕。',
            'iOS 的返回手勢與 Android 的返回鍵會略過導覽。',
            'VoiceOver 或 TalkBack 開啟時不會自動關閉，避免朗讀到一半就消失。',
            '「減少動態效果」會縮短覆蓋層的淡入淡出，移除按鈕的填滿動畫，並停止提示點的閃爍。',
            '文字使用系統文字樣式，隨動態字體與 Android 字型大小放大。卡片在控制項的偏好一側放不下時，會換到另一側。',
            '文字與按鈕遵循 App 的版面方向，包括由右至左。',
          ],
        },
        { h3: '測試你的程式碼' },
        { p: '在 UI 測試與截圖時關閉導覽，這樣就不會出現導覽或內嵌提示；在單元測試中替導覽使用記憶體儲存，讓每個測試都從頭開始。' },
        { code: 'testing' },
      ],
    },
    localization: {
      label: '在地化',
      eyebrow: '使用者的語言',
      title: '在地化',
      description: '內建文字與你自己的步驟文案。',
      blocks: [
        { p: '內建文字已翻譯為英文、簡體中文、繁體中文、日文、韓文與西班牙文，並跟隨 App 的語言。' },
        {
          table: {
            head: ['文字', '顯示位置'],
            rows: [
              ['下一步、完成、知道了', '主要按鈕：最後一步顯示「完成」，單一引導顯示「知道了」。'],
              ['上一步、略過導覽、關閉', '次要按鈕。'],
              ['第 2 步，共 3 步', '目前位置，供螢幕閱讀器朗讀。'],
              ['2 秒後繼續', '最短停留期間的倒數。'],
              ['新功能、稍後再說', '內嵌提示。'],
            ],
          },
        },
        { p: '步驟文案由你自行在地化。iOS 上 `LocalizedStringKey` 初始化方法會像 `Text` 一樣在 App 的字串中查找；Android 上請傳入 `stringResource(…)`。' },
        { callout: '**想新增一種語言？**在 iOS 上新增 `.lproj` 資料夾，在 Android 上新增 `values-<locale>` 資料夾，使用相同的鍵，然後提交 Pull Request。' },
      ],
    },
    project: {
      label: '專案與社群',
      eyebrow: '一起參與',
      title: '專案與社群',
      description: '原始碼、問題回報、版本發佈與參與貢獻。',
      blocks: [
        { p: 'OnboardKit 以 MIT 授權開源。原始碼、兩個示範 App 與這份文件都在同一個儲存庫中。' },
        { links: [
          { label: '開啟儲存庫', href: repo },
          { label: '回報問題', href: `${repo}/issues/new` },
          { label: '版本發佈', href: `${repo}/releases` },
          { label: '變更日誌', href: `${repo}/blob/main/CHANGELOG.md` },
          { label: '貢獻指南', href: `${repo}/blob/main/CONTRIBUTING.md` },
        ] },
        { h3: '回報問題' },
        { p: '請註明平台，並附上最小範例、重現步驟、實際與預期的結果、必要時的截圖，以及系統、裝置、Xcode 或 Android Studio 與 OnboardKit 的版本。' },
        { h3: '參與貢獻' },
        { list: [
          '讓改動保持聚焦，並讓 iOS 與 Android 同步：對導覽或樣式的改動應同時落在兩個平台。',
          '在 iOS 模擬器上執行 Swift 測試，Android 執行 `./gradlew :coachmarkkit:testDebugUnitTest`。',
          '附上你改動的每個平台的截圖或錄影。',
        ] },
      ],
    },
  },
};

export default t;
