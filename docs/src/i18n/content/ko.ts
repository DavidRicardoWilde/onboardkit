import type { Content } from '../types';

const repo = 'https://github.com/DavidRicardoWilde/onboardkit';

const t: Content = {
  meta: {
    title: 'OnboardKit — SwiftUI와 Jetpack Compose용 코치 마크',
    description: '컨트롤을 가리키고, 무엇을 하는지 알려 준 뒤, 조용히 물러납니다. SwiftUI와 Jetpack Compose용 코치 마크와 기능 투어.',
  },
  hero: {
    breadcrumb: ['문서', '가이드'],
    kicker: 'SWIFTUI · JETPACK COMPOSE · 오픈 소스',
    titleStart: '화면을 안내하고,',
    titleEmphasis: '조용히 물러나세요.',
    copy: '컨트롤을 가리키고 역할을 알려 주며, 이미 본 사용자를 기억하는 코치 마크와 기능 투어. iOS와 Android에서 같은 API를 씁니다.',
    cta: '시작하기',
    art: { eyebrow: '나만의 목록', title: '목록 추가', message: '매주 기록하고 싶은 무엇이든 목록으로 만드세요.', button: '완료', caption: '한 번에 한 단계씩' },
  },
  overview: {
    label: 'OnboardKit 소개',
    eyebrow: '프로젝트 개요',
    title: 'OnboardKit 소개',
    description: 'OnboardKit이 무엇이고 무엇을 하는지.',
    blocks: [
      { p: 'OnboardKit은 SwiftUI와 Jetpack Compose를 위한 코치 마크 및 기능 투어 오픈 소스 라이브러리입니다. 컨트롤에 id를 붙이고 단계를 적으면, 투어는 컨트롤이 화면에 나타날 때까지 기다렸다가 가리키고, 사용자가 이미 봤다는 사실을 기억합니다.' },
      { p: '투어 로직과 그리기는 분리되어 있습니다. 각 단계는 **스타일**이 그립니다. 화면을 덮는 스타일 네 가지와 레이아웃 안에 들어가는 인라인 팁이 기본 제공되며, 맞는 것이 없으면 직접 만들 수 있습니다.' },
      { p: "코치 마크뿐 아니라 온보딩의 나머지도 갖추고 있습니다. 설정 체크리스트, 첫 사용 가이드, 적절한 때의 안내, 첫 성취 화면, 선택지 목록, 솔직한 건너뛰기, 알려 주는 빈 화면. 자세한 내용은 **온보딩 패턴**을 보세요." },
      {
        cards: [
          { pill: '스타일', title: '다섯 가지 모양, 하나의 API', text: '스포트라이트 카드, 팝오버, 시트, 컷아웃, 인라인 팁. 한 줄로 바꿀 수 있습니다.' },
          { pill: '타이밍', title: '읽을 시간을 충분히', text: '자동 닫힘까지 남은 시간을 막대나 링으로 보여 주고, 다음 버튼까지의 최소 시간을 정할 수 있습니다.' },
          { pill: '한 번만', title: '본 투어는 다시 띄우지 않기', text: 'id와 버전으로 기록합니다. 버전을 올리면 다시 표시됩니다.' },
          { pill: '두 플랫폼', title: 'iOS와 Android', text: 'SwiftUI와 Compose에서 이름, 기본값, 동작이 같습니다.' },
        ],
      },
      { p: '저장소에는 플랫폼별 데모 앱이 있으며, 설정 화면에서 모든 스타일과 타이밍 옵션을 시험해 볼 수 있습니다. OnboardKit은 iOS 17 이상과 Android 7(API 24) 이상을 지원하며, SwiftUI 또는 Compose 외에는 의존성이 없습니다.' },
      { callout: `**GitHub에서 오픈 소스로 공개되어 있습니다.** [OnboardKit 저장소](${repo})에서 소스, 릴리스, 데모 앱을 확인하세요.`, icon: '↗' },
    ],
  },
  sections: {
    start: {
      label: '시작하기',
      eyebrow: '바로 시작',
      title: '시작하기',
      description: 'OnboardKit을 설치하고 첫 투어를 띄웁니다.',
      blocks: [
        { h3: '설치' },
        { p: 'iOS에서는 Swift Package Manager로 추가합니다. Xcode에서 **File › Add Package Dependencies**를 선택하고 `https://github.com/DavidRicardoWilde/onboardkit`을 입력하세요. Android에서는 저장소 목록에 JitPack을 추가한 뒤 라이브러리 의존성을 추가합니다.' },
        { code: 'install' },
        { p: '1.0 이전에는 마이너 릴리스에서 API가 바뀔 수 있으므로, Swift에서는 `.upToNextMinor(from:)`를 쓰는 것이 안전합니다. 패치 릴리스는 수정만 포함합니다.' },
        { h3: '첫 투어' },
        { p: '각 컨트롤에 `coachMarkTarget`을 붙이고, 단계를 적고, 투어를 화면에 연결하세요. Android에서는 `CoachMarkHost`가 투어를 그립니다. 다른 요소 위에 오도록 화면의 마지막에 두세요.' },
        { code: 'quickStart' },
        { callout: '**이게 전부입니다.** 첫 단계는 컨트롤이 화면에 나타날 때까지 기다렸다가 나머지를 어둡게 하고 옆에 카드를 보여 줍니다. 다음을 누르면 진행하고, 투어 건너뛰기를 누르면 끝나며, 투어는 본 것으로 기록됩니다.' },
        { h3: '데모 실행' },
        { p: '두 데모 모두 설정 화면에서 모든 스타일과 타이밍 옵션을 시험하고, 들어오는 이벤트를 바로 확인할 수 있습니다.' },
        { code: 'runDemo' },
      ],
    },
    agents: {
      label: "AI 에이전트",
      eyebrow: "바이브 코딩",
      title: "AI 에이전트와 함께 사용하기",
      description: "코딩 에이전트가 앱에 OnboardKit을(를) 추가하게 합니다.",
      blocks: [
        { p: "OnboardKit에는 AI 코딩 에이전트를 위한 안내가 들어 있어, 에이전트가 API를 추측하지 않고 이 가이드대로 iOS와 Android에 코치 마크와 투어을(를) 추가합니다." },
        { h3: "스킬 설치" },
        { p: "스킬은 안내를 담은 폴더로, 에이전트는 작업에 필요할 때만 불러옵니다. Agent Skills는 Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI 등 많은 에이전트가 읽는 개방형 형식입니다. 앱 폴더에서 첫 번째 명령을 실행하면 어떤 에이전트에 설치할지 묻습니다. Claude Code에서는 플러그인으로도 설치할 수 있습니다." },
        { code: 'agentSkill' },
        { h3: "또는 에이전트에게 문서를 읽히기" },
        { p: "웹을 읽을 수 있는 에이전트는 설치가 필요 없습니다. 이 사이트는 언어 모델용 색인인 [llms.txt](/llms.txt)와 스킬, API 레퍼런스, README를 한 파일에 담은 [llms-full.txt](/llms-full.txt)를 제공합니다." },
        { h3: "바로 쓸 수 있는 프롬프트" },
        { p: "아래 내용을 에이전트에 붙여 넣고 꺾쇠괄호 부분을 채우세요. 한국어로 써도 됩니다." },
        { code: 'agentPrompt' },
        { h3: "프로젝트 지침 파일에 남기기" },
        { p: "이후 모든 세션이 OnboardKit을(를) 알 수 있도록, 대부분의 에이전트가 읽는 앱의 `AGENTS.md`에 몇 줄을 추가하세요. Claude Code는 `CLAUDE.md`를 읽으므로 그 안에 `@AGENTS.md` 한 줄을 적어 같은 파일을 함께 쓸 수 있습니다." },
        { code: 'agentsMd' },
        { callout: "**앱에서 결과를 확인하세요.** 투어는 한 번만 표시되므로 시도할 때마다 `tour.reset()`으로 초기화하거나 앱을 다시 설치하세요. 어떤 단계가 나타나지 않으면 그 id가 `coachMarkTarget`과 일치하지 않거나 컨트롤이 화면에 없는 것입니다." },
      ],
    },
    steps: {
      label: '단계',
      eyebrow: '각 단계의 내용',
      title: '단계',
      description: '단계가 말하는 것, 가리키는 것, 할 수 있는 것.',
      blocks: [
        { p: '단계는 컨트롤 하나를 가리키고 제목과 한두 문장으로 설명합니다. 나머지는 모두 선택 사항입니다.' },
        { code: 'step' },
        {
          table: {
            head: ['속성', '기본값', '의미'],
            rows: [
              ['`target`', '—', '컨트롤의 `coachMarkTarget`에 지정한 id.'],
              ['`title`', '—', '제목.'],
              ['`message`', '—', '컨트롤이 하는 일을 설명하는 한두 문장.'],
              ['`eyebrow`', '없음', '제목 위의 짧은 레이블(예: “새 기능”).'],
              ['`shape`', '원', '스포트라이트 모양: 원, 캡슐, 둥근 사각형.'],
              ['`accent`', '테마 값', '이 단계의 레이블, 단계 점, 진행 상태 색상.'],
              ['`action`', '없음', '단계 전용 버튼. 누르면 투어를 끝낸 뒤 동작을 실행합니다.'],
              ['`minimumDwell`', '투어 값', '이 단계에서 다음 버튼이 활성화되기까지의 최소 시간.'],
              ['`prepare`', '없음', '먼저 컨트롤을 화면에 가져옵니다(그 위치로 스크롤 등). 현재 뷰 업데이트가 끝난 뒤 실행되며, 투어는 단계를 건너뛰지 않고 컨트롤을 기다립니다.'],
            ],
          },
        },
        { h3: '단일 코치 마크' },
        { p: '단계가 하나뿐인 투어는 단일 코치 마크입니다. 다음 대신 **확인**을 보여 주며, 단계 점과 투어 건너뛰기는 표시하지 않습니다.' },
        { h3: '컨트롤이 화면에 없을 때' },
        {
          list: [
            '투어가 어떤 단계에 도달했을 때 그 컨트롤이 화면에 없으면 해당 단계는 건너뜁니다.',
            '이전은 표시되었던 단계로만 돌아갑니다.',
            '`prepare`가 있는 단계는 건너뛰지 않습니다. 투어가 이를 실행하고, 화면을 어둡게 유지한 채 `patience` 시간까지 컨트롤을 기다립니다.',
            '`patience` 시간 안에 어떤 단계의 컨트롤도 나타나지 않으면 투어는 “사용할 수 없음”으로 끝나고 본 것으로 기록되지 않으므로, 다음에 다시 표시됩니다.',
          ],
        },
        { callout: '**무언가를 하는 단계.** `action`을 쓰면 가리키기만 하는 대신 투어가 직접 설정을 해 줍니다(“백업 켜기”, “지금 하나 만들기” 등). 투어는 `action` 이유로 끝납니다.' },
      ],
    },
    styles: {
      label: '스타일',
      eyebrow: '모양 고르기',
      title: '스타일',
      description: '화면을 덮는 네 가지 스타일과 인라인 팁, 그리고 각각을 쓸 때.',
      blocks: [
        { p: '모든 단계는 스타일이 그립니다. 기본값은 스포트라이트 카드입니다. 수정자 하나(Android에서는 인수 하나)로 화면 전체의 스타일을 바꿀 수 있습니다.' },
        {
          gallery: [
            { shot: 'spotlight-card', name: '스포트라이트 카드', blocks: true, text: '화면을 어둡게 하고 컨트롤을 링으로 감싼 뒤 옆에 카드를 띄웁니다. 화면을 처음 열 때의 투어에 적합합니다.' },
            { shot: 'popover', name: '팝오버', blocks: false, text: '컨트롤을 가리키는 작은 말풍선으로, 화면을 어둡게 하지 않습니다. 무시해도 되는 가벼운 힌트에.' },
            { shot: 'sheet', name: '시트', blocks: true, text: '컨트롤을 링으로 감싸고 설명은 아래쪽 시트에 둡니다. 컨트롤이 아래에 있으면 시트가 위로 갑니다.' },
            { shot: 'cutout', name: '컷아웃', blocks: true, text: '짙은 어둠에 가장자리가 부드러운 구멍을 내고 큰 글씨를 어두운 곳에 둡니다. 영역, 카드, 행을 설명할 때.' },
            { shot: 'inline-tip', name: '인라인 팁', blocks: false, text: '레이아웃 속 카드와 컨트롤 위에서 깜박이는 비컨. 익숙한 화면의 새 기능에.' },
          ],
        },
        { code: 'styles' },
        { h3: '코치 마크 바깥을 탭할 때' },
        {
          list: [
            '화면을 덮는 스타일에서는 어두운 부분을 탭하면 투어를 건너뛰거나 단일 코치 마크를 닫습니다.',
            'iOS의 이스케이프 제스처와 Android의 뒤로 가기도 투어를 건너뜁니다.',
            '팝오버에서는 말풍선이 떠 있는 동안에도 앱의 나머지 부분을 계속 쓸 수 있습니다.',
          ],
        },
        { p: '컷아웃의 `feather`는 구멍 가장자리가 얼마나 부드러운지를 정합니다. 기본값은 10포인트입니다.' },
      ],
    },
    timing: {
      label: '타이밍',
      eyebrow: '읽을 시간을 충분히',
      title: '타이밍',
      description: '자동 닫힘, 다음 버튼까지의 최소 시간, 컨트롤을 기다리는 시간.',
      blocks: [
        { p: '투어에 `CoachMarkTiming`을 전달하세요. 모든 옵션은 기본적으로 꺼져 있거나 짧기 때문에, 지정하지 않아도 예상대로 동작합니다.' },
        { code: 'timing' },
        {
          table: {
            head: ['옵션', '기본값', '의미'],
            rows: [
              ['`autoDismiss`', '꺼짐', '한 단계에서 이만큼 지나면 투어를 “시간 초과”로 끝냅니다. 단계가 바뀔 때마다 다시 잽니다.'],
              ['`autoDismissIndicator`', '막대', '남은 시간을 보여 주는 방식: 아래쪽 막대, 닫기 버튼을 두르는 링(스타일이 지원할 때), 또는 표시 안 함.'],
              ['`minimumDwell`', '0', '각 단계에서 이 시간 동안 다음 버튼이 비활성화되고, 카운트다운과 함께 채워집니다. 건너뛰기는 언제든 가능합니다.'],
              ['`showDelay`', '0', '컨트롤을 찾은 뒤 잠시 기다려, 애니메이션 중인 화면이 자리 잡게 합니다.'],
              ['`patience`', '3초', '어떤 단계의 컨트롤이든 나타나기를 기다리는 시간. 지나면 “사용할 수 없음”으로 끝납니다.'],
            ],
          },
        },
        { h3: '시간이 멈출 때' },
        {
          list: [
            '손가락이 화면에 닿아 있는 동안 자동 닫힘 시간이 멈춥니다.',
            '앱이 백그라운드에 있는 동안 모든 시간이 멈춥니다.',
            'VoiceOver나 TalkBack을 쓰는 동안에는 자동으로 닫히지 않아, 읽는 도중에 사라지지 않습니다.',
          ],
        },
        { callout: '**읽을 시간을 주세요.** 1~2초의 최소 시간은 빠른 연속 탭으로 단계를 건너뛰는 것을 막아 주고, 버튼의 카운트다운이 왜 기다리는지 알려 줍니다.' },
      ],
    },
    once: {
      label: '한 번만 보여 주기',
      eyebrow: '기억합니다',
      title: '한 번만 보여 주기',
      description: '투어가 본 것을 기억하는 방법과 다시 보여 주는 방법.',
      blocks: [
        { p: '`startIfNeeded()`는 아직 보지 않은 경우에만 투어를 시작하고, 시작했는지를 반환합니다. `start()`는 항상 시작하므로 “둘러보기” 버튼에 알맞습니다.' },
        { code: 'once' },
        { p: '본 상태는 `id`와 `version`으로 기록됩니다. 기능이 바뀌면 `version`을 올려 모두에게 다시 보여 주세요.' },
        {
          table: {
            head: ['투어가 끝난 방식', '본 것으로 기록'],
            rows: [
              ['완료, 건너뛰기, 시간 초과, 또는 동작 버튼', '예'],
              ['취소, 화면이 닫힘, 또는 컨트롤이 나타나지 않음', '아니요, 다음에 다시 표시'],
            ],
          },
        },
        { h3: '저장 위치' },
        { p: 'iOS에서는 `UserDefaults.standard`에 `coachMarkKit.seen.`으로 시작하는 키로 저장합니다. Android에서는 `coachMarkKit`이라는 `SharedPreferences` 파일에 저장합니다. 동기화되는 계정처럼 다른 곳에 두려면 직접 만든 `store`를 전달하세요.' },
        { code: 'store' },
        { p: '`InMemoryCoachMarkStore`는 실행 사이에 아무것도 저장하지 않아 테스트와 미리보기에 알맞습니다.' },
      ],
    },
    events: {
      label: '이벤트',
      eyebrow: '측정하기',
      title: '이벤트',
      description: '분석을 위해 투어가 알려 주는 것.',
      blocks: [
        { p: '`onEvent`를 설정하면 각 단계가 표시될 때와 투어가 어떻게 끝났는지를 받을 수 있습니다. 종료 이벤트에는 끝난 단계와 첫 단계가 나타난 뒤 흐른 시간이 담깁니다.' },
        { code: 'events' },
        {
          table: {
            head: ['종료 이유', '발생 시점'],
            rows: [
              ['`finished`', '마지막 단계에서 완료, 또는 단일 코치 마크에서 확인.'],
              ['`skipped`', '투어 건너뛰기, 어두운 부분 탭, 뒤로 가기 또는 이스케이프 제스처.'],
              ['`action`', '단계 전용 동작 버튼.'],
              ['`timedOut`', '자동 닫힘 시간이 다 됨.'],
              ['`unavailable`', '컨트롤이 제때 나타나지 않았거나, 투어가 취소되었거나, 화면이 닫힘. 본 것으로 기록되지 않습니다.'],
            ],
          },
        },
        { callout: '**유용한 지표.** `skipped`가 아니라 `finished`로 끝난 투어의 비율을 보면 투어가 너무 긴지 알 수 있습니다.' },
      ],
    },
    inline: {
      label: '인라인 팁',
      eyebrow: '레이아웃 안에서',
      title: '인라인 팁',
      description: '레이아웃 안에 자리 잡는 팁과 컨트롤 위의 비컨.',
      blocks: [
        { p: '인라인 팁은 레이아웃 안의 카드입니다. 아무것도 가리지 않고 페이지도 그대로 스크롤됩니다. 닫은 것을 기억하므로 한 번만 표시되며, 버튼으로 투어를 시작할 수도 있습니다.' },
        { code: 'inline' },
        { p: '설명하는 컨트롤에는 `coachMarkBeacon`을 함께 쓰세요. 눈길을 끌기 위해 깜박이는 작은 점입니다. 동작 줄이기가 켜져 있거나 Android 개발자 옵션에서 애니메이션을 끄면 깜박임은 멈추고 점은 남습니다.' },
        {
          table: {
            head: ['매개변수', '의미'],
            rows: [
              ['`id`, `version`', '투어처럼 기록됩니다. 한 번 닫으면 버전이 바뀔 때까지 닫힌 상태로 남습니다.'],
              ['`eyebrow`', '제목 위의 레이블. 생략하면 “새 기능”.'],
              ['`actionTitle` / `actionLabel`', '동작을 실행하고 팁을 닫는 버튼. “나중에” 버튼은 항상 표시됩니다.'],
              ['`store`', '닫힌 상태를 저장할 위치. 투어와 같습니다.'],
            ],
          },
        },
      ],
    },
    patterns: {
      label: "온보딩 패턴",
      eyebrow: "코치 마크 너머",
      title: "온보딩 패턴",
      description: "설정 체크리스트, 첫 사용 가이드, 적절한 때의 안내, 첫 성취, 선택지, 솔직한 건너뛰기, 알려 주는 빈 화면.",
      blocks: [
        { p: "코치 마크는 컨트롤을 가리킵니다. 하지만 온보딩을 건너뛴 사람에게는 그 이상이 필요합니다. 남은 설정 목록, 알맞은 순간의 안내, 기능을 처음 쓸 때 곁에서 돕는 손길, 그리고 솔직한 출구. OnboardKit은 각각에 맞는 컴포넌트를 제공합니다. 코치 마크와 같은 테마로 그려지고, 두 플랫폼에서 이름이 같습니다." },
        { table: { head: ["패턴", "SwiftUI", "Compose", "쓰임새"], rows: [["설정 체크리스트", "`SetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "`rememberSetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "남은 설정을 순서 없이 보여 주는 카드. 모두 끝나면 한 번 감사 인사를 합니다."], ["코치 마크와 투어", "`CoachMarkTour`", "`CoachMarkTour`", "컨트롤을 가리키며 무엇을 하는지 알려 줍니다."], ["한 번에 하나씩", "`GuidancePacer`", "`GuidancePacer`", "방문마다 투어, 힌트, 안내는 최대 하나. 다른 일이 진행 중이면 아무것도 띄우지 않습니다."], ["해 보며 배우기", "`FirstUseGuide`, `FirstUseGuideView`", "`rememberFirstUseGuide`, `FirstUseGuideView`", "기능을 처음 쓸 때 실제 컨트롤 옆에 번호 매긴 단계를 보여 줍니다."], ["첫 성취", "`MilestoneView`", "`Milestone`", "첫 실제 결과를 축하하고, 기세가 있을 때 다음 단계를 제안합니다."], ["적절한 때의 안내", "`Nudge`, `NudgeCard`", "`rememberNudge`, `NudgeCard`", "백업처럼 중요해지기 시작할 때 꺼냅니다."], ["알려 주는 빈 화면", "`TeachingEmptyState`", "`TeachingEmptyState`", "빈 목록이 무엇이 들어올지 알려 주고 첫 단계를 제안합니다."], ["큰 선택지 질문", "`OnboardingChoiceList`", "`OnboardingChoiceList`", "온보딩이 꼭 물어야 할 한 가지: 단계, 역할, 백업 방식, 새로 시작인지 합류인지."], ["온보딩 화면", "`OnboardingPage`", "`OnboardingPage`", "제목, 콘텐츠, 아래에 고정된 버튼으로 된 전체 화면 단계."], ["솔직한 건너뛰기", "`SkipConfirmationView`", "`SkipConfirmation`", "건너뛰면 남는 일, 빠르게 돌아오는 길, 그리고 건너뛰기 그 자체."]] } },
        { h3: "설정 체크리스트" },
        { p: "어떤 작업이 끝났는지는 앱이 알려 주고, 나머지는 체크리스트가 계산합니다. 카드는 진행 상황과 다른 작업을 기다리지 않는 다음 작업을 보여 주고, 시트로 전체 목록을 엽니다. 닫기 버튼을 누르면 `show()`를 부를 때까지(예: 설정의 한 행에서) 숨겨집니다." },
        { code: 'checklist' },
        { p: "모든 작업이 끝나면 카드는 “모두 준비됐어요”라고 한 번 말하고 영원히 사라집니다. `sections`로 단계별 등으로 작업을 묶을 수 있고, 새 작업이 생기면 `version`을 올려 카드를 다시 보여 줍니다." },
        { h3: "해 보며 배우기" },
        { p: "첫 사용 가이드는 기능을 처음 쓸 때 실제 컨트롤 옆에 나타나, 사용자가 단계를 마칠 때마다 체크합니다. 단계는 앞으로만 갑니다. 사용자가 실제 동작을 마쳤을 때 `finish()`를 부르면 가이드는 다시 나타나지 않습니다." },
        { code: 'firstUse' },
        { h3: "적절한 때의 안내" },
        { p: "안내는 중요해지기 시작할 때 나타납니다. 예를 들어 잃기 아까운 기록이 쌓이면 백업을 권합니다. 조건은 앱이 정하고, 안내는 자체 규칙을 더합니다. 수락하면 다시 나오지 않고, “나중에”는 잠시 멈추며(기본 7일), `maxDeclines`(2)번 거절하면 더는 묻지 않습니다. 카드 대신 직접 만든 UI를 쓰려면 `isDue`를 사용하세요." },
        { code: 'nudge' },
        { h3: "한 번에 하나씩" },
        { p: "`GuidancePacer.shared`는 세션마다 안내를 하나만 허용합니다. 투어, 힌트, 안내, 가이드를 띄우기 전에 물어보고, 타이머가 돌거나 시트가 열려 있는 동안에는 멈추고, 앱이 포그라운드로 돌아오면 새 세션을 시작하세요." },
        { code: 'pacer' },
        { h3: "화면" },
        { p: "상태를 갖지 않는 네 가지 구성 요소가 있습니다. 버튼이 아래에 고정된 온보딩 화면, 한 질문에 대한 큰 선택지 목록, 첫 성취 화면, 그리고 미뤄지는 일을 알려 주는 건너뛰기 확인입니다. `TeachingEmptyState`는 빈 목록을 첫 단계로 바꿉니다." },
        { code: 'screens' },
        { callout: "**사실은 앱이 가지고 있습니다.** 가족이 있는지, 백업이 켜져 있는지는 앱의 데이터에서 오며 카드를 탭했다고 정해지지 않습니다. 컴포넌트는 기억할 것만 교체 가능한 저장소에 보관합니다. 테스트에서는 `InMemoryCoachMarkStore`나 `InMemoryNudgeStore`를 쓰고, UI 테스트에서는 `CoachMarkTour.isEnabled = false`로 모두 끌 수 있습니다." },
      ],
    },
    theming: {
      label: '테마',
      eyebrow: '나만의 스타일로',
      title: '테마',
      description: '모든 기본 스타일의 색상, 링, 모서리 반경.',
      blocks: [
        { p: '`CoachMarkTheme`은 모든 기본 스타일이 쓰는 색상을 정합니다. 앱 루트 근처에서 한 번 적용하세요.' },
        { code: 'theme' },
        {
          table: {
            head: ['토큰', '기본값', '쓰이는 곳'],
            rows: [
              ['`dim`', '짙은 자두색, 66%', '스포트라이트 카드와 시트 뒤의 어둠.'],
              ['`deepDim`', '더 짙은 자두색, 93%', '컷아웃의 어둠과 글자 뒤 배경.'],
              ['`ring`, `ringWidth`', '흰색, 3', '컨트롤을 두르는 링.'],
              ['`surface`', '시스템 배경', '카드와 시트.'],
              ['`accent`', '앱의 강조 색', '레이블, 단계 점, 진행 상태.'],
              ['`primaryFill`, `primaryLabel`', '짙은 자두색 위 흰 글자', '기본 버튼과 팝오버 말풍선. 다크 모드에서는 연한 라일락.'],
              ['`cornerRadius`', '26', '카드와 시트.'],
            ],
          },
        },
        { p: 'Android에서는 `Color.Unspecified`로 둔 색상을 Material 테마에서 가져옵니다. 단계의 `accent`가 테마보다 우선합니다.' },
        { callout: '**iOS의 오버레이는 `.tint`를 읽지 못합니다.** 앱 위의 별도 창에 그리기 때문에, 강조 색은 테마로 전달하세요.' },
      ],
    },
    custom: {
      label: '사용자 지정 스타일',
      eyebrow: '직접 그리기',
      title: '사용자 지정 스타일',
      description: '기본 스타일이 맞지 않을 때 직접 만드세요.',
      blocks: [
        { p: '스타일은 한 단계를 그리는 데 필요한 모든 것을 받습니다. 단계, 투어 안에서의 위치, 컨트롤의 프레임, 화면 크기와 안전 영역, 최소 시간과 자동 닫힘의 진행 상태, 버튼에 쓸 동작입니다. 나머지는 투어가 처리합니다.' },
        { code: 'custom' },
        {
          table: {
            head: ['받는 값', '용도'],
            rows: [
              ['`step`, `index`, `count`, `isTour`, `isLastStep`', '보여 줄 내용과 단계 점.'],
              ['`target`, `container`, `safeArea`', '컨트롤의 위치와 빈 공간.'],
              ['`canAdvance`, `dwellProgress`, `dwellRemaining`', '다음 버튼의 상태와 카운트다운.'],
              ['`autoDismissProgress`, `autoDismissIndicator`', '자동 닫힘까지 남은 시간.'],
              ['`next()`, `back()`, `skip()`, `runAction()`', '각 버튼.'],
            ],
          },
        },
        { h3: '터치 통과시키기' },
        { p: '스타일은 기본적으로 모든 터치를 받습니다. 팝오버처럼 앱을 계속 쓸 수 있게 하려면 `blocksInteraction`에서 `false`를 반환하고, 스타일이 그리는 영역을 iOS에서는 `setInteractiveFrame`, Android에서는 `setInteractiveBounds`로 알려 주세요. 그 밖의 터치는 앱으로 전달됩니다.' },
        { p: '기본 스타일은 `CoachMarkLayout`으로 카드를 배치합니다. 카드를 컨트롤 옆에 두고 안전 영역 안에 유지합니다. 공개 API이므로 직접 만든 스타일에서도 쓸 수 있습니다.' },
      ],
    },
    accessibility: {
      label: '접근성',
      eyebrow: '모두를 위해',
      title: '접근성',
      description: '화면 읽기, 동작 줄이기, 글자 크기, 오른쪽에서 왼쪽 레이아웃.',
      blocks: [
        {
          list: [
            '코치 마크는 화면 읽기 도구가 들어갈 수 있는 그룹입니다. 레이블, 제목, 설명, “2/3” 같은 위치, 그다음 이름이 있는 버튼 순입니다.',
            'iOS의 이스케이프 제스처와 Android의 뒤로 가기로 투어를 건너뜁니다.',
            'VoiceOver나 TalkBack을 쓰는 동안에는 자동으로 닫히지 않아, 읽는 도중에 사라지지 않습니다.',
            '동작 줄이기를 켜면 오버레이의 페이드가 짧아지고, 버튼의 채우기 애니메이션이 없어지며, 비컨의 깜박임이 멈춥니다.',
            '글자는 시스템 텍스트 스타일을 쓰며 Dynamic Type과 Android 글꼴 크기에 맞춰 커집니다. 카드가 컨트롤의 원래 쪽에 들어가지 않으면 반대쪽에 놓입니다.',
            '글자와 버튼은 오른쪽에서 왼쪽을 포함해 앱의 레이아웃 방향을 따릅니다.',
          ],
        },
        { h3: '코드 테스트하기' },
        { p: 'UI 테스트와 스크린샷 촬영 때는 투어를 꺼서 투어나 인라인 팁이 나타나지 않게 하고, 단위 테스트에서는 투어에 메모리 저장소를 주어 매번 새로 시작하게 하세요.' },
        { code: 'testing' },
      ],
    },
    localization: {
      label: '현지화',
      eyebrow: '사용자의 언어로',
      title: '현지화',
      description: '기본 제공 레이블과 직접 쓴 단계 문구.',
      blocks: [
        { p: '기본 제공 레이블은 영어, 중국어 간체, 중국어 번체, 일본어, 한국어, 스페인어로 번역되어 있으며 앱의 언어를 따릅니다.' },
        {
          table: {
            head: ['레이블', '표시 위치'],
            rows: [
              ['다음, 완료, 확인', '기본 버튼: 마지막 단계에서는 완료, 단일 코치 마크에서는 확인.'],
              ['이전, 투어 건너뛰기, 닫기', '보조 버튼.'],
              ['2/3', '현재 위치. 화면 읽기 도구가 읽어 줍니다.'],
              ['2초 후 다음', '최소 시간 동안의 카운트다운.'],
              ['새 기능, 나중에', '인라인 팁.'],
            ],
          },
        },
        { p: '단계 문구는 직접 현지화하세요. iOS에서는 `LocalizedStringKey` 이니셜라이저가 `Text`처럼 앱의 문자열에서 찾고, Android에서는 `stringResource(…)`를 전달하면 됩니다.' },
        { callout: '**다른 언어를 추가하려면** iOS에는 `.lproj` 폴더를, Android에는 `values-<locale>` 폴더를 같은 키로 추가하고 풀 리퀘스트를 보내 주세요.' },
      ],
    },
    project: {
      label: '프로젝트와 커뮤니티',
      eyebrow: '함께하기',
      title: '프로젝트와 커뮤니티',
      description: '소스, 이슈, 릴리스, 기여.',
      blocks: [
        { p: 'OnboardKit은 MIT 라이선스의 오픈 소스입니다. 소스, 두 데모 앱, 이 문서가 하나의 저장소에 있습니다.' },
        { links: [
          { label: '저장소 열기', href: repo },
          { label: '이슈 보고', href: `${repo}/issues/new` },
          { label: '릴리스', href: `${repo}/releases` },
          { label: '변경 기록', href: `${repo}/blob/main/CHANGELOG.md` },
          { label: '기여 안내', href: `${repo}/blob/main/CONTRIBUTING.md` },
        ] },
        { h3: '버그 보고' },
        { p: '어느 플랫폼인지 밝히고, 최소한의 예제, 재현 단계, 실제 결과와 기대한 결과, 필요하면 스크린샷, 그리고 OS, 기기, Xcode 또는 Android Studio, OnboardKit 버전을 함께 적어 주세요.' },
        { h3: '기여하기' },
        { list: [
          '변경 범위를 좁게 유지하고 iOS와 Android를 함께 맞춰 주세요. 투어나 스타일의 변경은 두 플랫폼 모두에 들어가야 합니다.',
          'iOS 시뮬레이터에서 Swift 테스트를, Android에서는 `./gradlew :coachmarkkit:testDebugUnitTest`를 실행하세요.',
          '변경한 각 플랫폼의 스크린샷이나 녹화를 첨부해 주세요.',
        ] },
      ],
    },
  },
};

export default t;
