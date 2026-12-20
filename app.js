const APP_ID = "talemoa-scenarios";
    const SCHEMA_VERSION = 1;
    const STORAGE_KEY = "talemoa-w5:scenarios:v1";
    const MAX_FILE_BYTES = 102400; // 100 KiB
    const MAX_ITEMS = 200;
    const IS_FILE_MODE = location.protocol === "file:";

    const INITIAL_SCENARIOS = [
      {
        id: "sc-01",
        title: "별빛 등대의 마지막 기록",
        type: "TRPG",
        genre: "판타지",
        minPlayers: 2,
        maxPlayers: 3,
        modes: ["일반 GM"],
        duration: "약 2시간",
        difficulty: "입문",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "2026-11-29 (가상 자료 파일 확인)",
        summary: "불이 꺼진 해안 등대에서 사라진 등대지기의 항해 일지를 추적하며 작은 항구 마을의 비밀을 탐험하는 입문용 단편 시나리오입니다.",
        background: "안개가 잦은 북쪽 해안의 항구 마을 ‘루멘포드’. 30년 동안 꺼지지 않던 별빛 등대가 폭풍우 다음 날 침묵에 빠지며 배들이 항로를 잃기 시작합니다.",
        features: [
          "규칙이 단순해 TRPG 입문자도 짧은 준비 후 시작할 수 있도록 설계된 구조",
          "전투보다 탐험·NPC 대화·단서 조합 중심으로 진행되도록 구상"
        ],
        playStyles: "친구와 비공개 방 플레이(예정) · 공개 파티 모집(예정)",
        modules: ["세계관·배경", "등장인물", "단서·아이템", "능력치·주사위 판정"]
      },
      {
        id: "sc-02",
        title: "붉은 서재의 초대장",
        type: "머더 미스터리",
        genre: "추리·미스터리",
        minPlayers: 4,
        maxPlayers: 6,
        modes: ["일반 GM"],
        duration: "약 2.5시간",
        difficulty: "보통",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "2026-11-29 (가상 자료 파일 확인)",
        summary: "폭우로 고립된 저택의 서재에서 고서 수집가가 쓰러진 채 발견됩니다. 초대받은 손님들은 각자의 비밀을 감춘 채 단서를 조사하고 토론을 통해 진실을 밝힙니다.",
        background: "외딴 산장의 고서 경매 전야. 다리가 끊겨 외부와 연락이 두절된 밤, 서로 이해관계가 얽힌 손님들 사이에서 예기치 못한 사건이 벌어집니다.",
        features: [
          "참가자마다 서로 다른 비밀 배경과 개인 목표를 배정하도록 설계된 구조",
          "1·2차 조사 라운드와 전체 토론, 최종 투표로 이어지는 정통 추리 구상"
        ],
        playStyles: "친구와 비공개 방 플레이(예정) · 공개 파티 모집(예정) · 개인별 비밀 자동 배분(예정)",
        modules: ["세계관·배경", "비밀 정보", "캐릭터별 목표", "단서·아이템", "토론 및 투표", "범인 및 진상 공개"]
      },
      {
        id: "sc-03",
        title: "안개 낀 기차역의 1인 수사관",
        type: "TRPG",
        genre: "호러·오컬트",
        minPlayers: 1,
        maxPlayers: 1,
        modes: ["AI GM", "GM 없음 (자동 진행)"],
        duration: "약 1시간",
        difficulty: "입문",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "",
        summary: "자정이 지나면 노선도에 없는 열차가 도착한다는 낡은 간이역. 혼자서 현장을 조사하고 판정하며 실종 사건의 실마리를 찾아갑니다.",
        background: "폐선이 예정된 시골 간이역 ‘은무역’. 마지막 열차 승객이 흔적 없이 사라진 뒤, 기록에 없는 승차권 한 장이 역무실 책상 위에서 발견됩니다.",
        features: [
          "향후 인원 모집 없이 혼자서 즐길 수 있도록 설계된 솔로 탐험형 구조",
          "향후 AI GM 실시간 서술 또는 선택지 기반 자동 진행 모드로 지원 예정"
        ],
        playStyles: "솔로 플레이(예정) · AI GM(지원 예정) 또는 자동 진행(예정)",
        modules: ["세계관·배경", "장소·사건", "단서·아이템", "능력치·주사위 판정"]
      },
      {
        id: "sc-04",
        title: "궤도 정거장 오리온-7의 침묵",
        type: "머더 미스터리",
        genre: "SF",
        minPlayers: 4,
        maxPlayers: 6,
        modes: ["일반 GM", "AI GM"],
        duration: "약 2시간",
        difficulty: "보통",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "2026-11-29 (가상 자료 파일 확인)",
        summary: "지구와의 통신이 끊긴 우주 정거장에서 핵심 제어 장치가 정지했습니다. 승무원들은 제한 시간 안에 단서를 대조하고 숨겨진 의도를 밝혀내야 합니다.",
        background: "달 궤도 위 연구 정거장 ‘오리온-7’. 산소 순환 예비 전력이 줄어드는 가운데, 사건 당시 제어실에 접근할 수 있었던 인원은 정거장 안 승무원뿐입니다.",
        features: [
          "일반 GM 진행과 향후 AI GM 보조 진행을 모두 고려해 설계된 라운드 구조",
          "로그 기록·접근 권한표 등 SF 테마 단서 조사에 초점을 맞춘 추리 구상"
        ],
        playStyles: "공개 파티 모집(예정) · 친구와 플레이(예정) · 개인별 비밀 자동 배분(예정)",
        modules: ["세계관·배경", "비밀 정보", "캐릭터별 목표", "단서·아이템", "토론 및 투표", "범인 및 진상 공개"]
      },
      {
        id: "sc-05",
        title: "잊혀진 도서관의 작은 마법사",
        type: "TRPG",
        genre: "판타지",
        minPlayers: 1,
        maxPlayers: 1,
        modes: ["GM 없음 (자동 진행)"],
        duration: "약 45분",
        difficulty: "입문",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "2026-11-29 (가상 자료 파일 확인)",
        summary: "고대 도서관의 서고를 탐험하며 잃어버린 주문서 조각을 모으는 1인 탐험형 시나리오입니다. 별도 진행자 없이 선택지와 자동 판정 규칙으로 진행하는 콘셉트입니다.",
        background: "밤마다 서가의 위치가 바뀌는 ‘아르카나 대도서관’. 수습 사서인 주인공은 새벽 종이 울리기 전까지 흩어진 3개의 봉인 조각을 되찾아야 합니다.",
        features: [
          "45분 내외로 가볍게 즐길 수 있도록 구상한 짧은 솔로 단편",
          "향후 별도 진행자 없이 규칙 안내와 자동 판정으로 진행되도록 지원 예정"
        ],
        playStyles: "솔로 플레이(예정) · GM 없음 자동 진행(예정)",
        modules: ["세계관·배경", "등장인물", "캐릭터별 목표", "단서·아이템"]
      },
      {
        id: "sc-06",
        title: "자정의 시계탑과 네 개의 열쇠",
        type: "머더 미스터리",
        genre: "호러·오컬트",
        minPlayers: 4,
        maxPlayers: 6,
        modes: ["일반 GM", "GM 없음 (자동 진행)"],
        duration: "약 2시간",
        difficulty: "어려움",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "",
        summary: "오래된 기숙학교의 시계탑 종이 멈춘 밤, 네 개의 열쇠를 나눠 가진 인물들이 모입니다. 라운드별 단서 공개와 비밀 목표 전달로 긴장감 있는 추리가 이어집니다.",
        background: "개교 100주년을 앞둔 기숙학교. 오래된 전설과 겹치는 사건이 발생하며 학생회·교사·졸업생 각자의 비밀이 드러나기 시작합니다.",
        features: [
          "향후 일반 GM 없이 라운드 타이머와 자동 비밀 배분으로 진행할 수 있도록 설계",
          "숨겨진 개인 목표와 공포 분위기가 결합된 중·상급자용 추리 구상"
        ],
        playStyles: "친구와 비공개 방 플레이(예정) · 일반 GM 또는 GM 없음 자동 진행(예정)",
        modules: ["장소·사건", "비밀 정보", "캐릭터별 목표", "단서·아이템", "토론 및 투표", "범인 및 진상 공개"]
      },
      {
        id: "sc-07",
        title: "네온 골목의 잃어버린 기억칩",
        type: "TRPG",
        genre: "SF",
        minPlayers: 2,
        maxPlayers: 3,
        modes: ["일반 GM", "AI GM"],
        duration: "약 1.5시간",
        difficulty: "보통",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "2026-11-29 (가상 자료 파일 확인)",
        summary: "근미래 도시의 지하 시장을 배경으로 사라진 연구원의 기억칩을 되찾는 협력 작전입니다. NPC 협상과 긴박한 전투 판정을 함께 경험할 수 있습니다.",
        background: "거대 기업과 뒷골목 정보상이 공존하는 네온 시티 하층 구역. 의뢰인이 남긴 암호 좌표 하나를 단서로 소규모 팀이 잠입을 시작합니다.",
        features: [
          "탐문·잠입·전투 등 플레이어 선택에 따라 결말이 달라지도록 구상한 자유도 높은 구조",
          "소규모 팀이 일반 GM 또는 향후 AI GM 진행으로 즐길 수 있도록 지원 예정"
        ],
        playStyles: "친구와 비공개 방 플레이(예정) · 소규모 협력 플레이(예정)",
        modules: ["세계관·배경", "등장인물", "능력치·주사위 판정", "전투 시스템"]
      },
      {
        id: "sc-08",
        title: "비 오는 여관의 거짓말쟁이들",
        type: "머더 미스터리",
        genre: "추리·미스터리",
        minPlayers: 2,
        maxPlayers: 3,
        modes: ["일반 GM"],
        duration: "약 1.5시간",
        difficulty: "입문",
        source: "1주차 프로젝트의 수업용 가상 시나리오",
        checkedAt: "2026-11-29 (가상 자료 파일 확인)",
        summary: "산사태로 발이 묶인 작은 여관에서 귀중한 회중시계가 사라졌습니다. 적은 인원으로도 머더 미스터리의 심리전과 토론을 가볍게 체험할 수 있습니다.",
        background: "장마철 산길 끝의 작은 여관. 손님 세 명과 주인만 남은 저녁, 잠겨 있던 금고에서 주인의 회중시계가 사라지며 서로를 의심하게 됩니다.",
        features: [
          "2~3명의 소규모 인원으로도 부담 없이 입문할 수 있도록 설계한 단편 구조",
          "복잡한 트릭 대신 알리바이 대조와 거짓말 탐지에 집중하도록 구상"
        ],
        playStyles: "소규모 친구 플레이(예정) · 일반 GM 진행(예정)",
        modules: ["등장인물", "비밀 정보", "캐릭터별 목표", "토론 및 투표", "범인 및 진상 공개"]
      },
      {
        id: "sc-09",
        title: "황혼의 길드와 사라진 왕관",
        type: "머더 미스터리",
        genre: "판타지",
        minPlayers: 4,
        maxPlayers: 6,
        modes: ["일반 GM", "AI GM"],
        duration: "약 2.5시간",
        difficulty: "보통",
        source: "4주차 테모아 확장용 수업 가상 시나리오",
        checkedAt: "2026-12-13 (가상 자료 파일 확인)",
        summary: "대관식 전야, 마법 길드 회관의 봉인실에서 고대 왕관이 흔적 없이 사라졌습니다. 각 분파 대표들은 마법 흔적과 알리바이를 대조하며 진범을 추적합니다.",
        background: "하늘 도시 ‘솔라리스’의 황혼 길드 연맹. 왕관 봉인 해제 열쇠를 나눠 보관하던 여섯 분파의 수장들이 밀실에 모인 밤 사건이 벌어집니다.",
        features: [
          "판타지 세계관의 마법 규칙을 단서 카드로 풀어낸 이색 머더 미스터리 구상",
          "일반 GM 진행과 향후 AI GM 보조 진행 모두 지원 예정"
        ],
        playStyles: "친구와 비공개 방 플레이(예정) · 공개 파티 모집(예정) · 개인별 비밀 자동 배분(예정)",
        modules: ["세계관·배경", "비밀 정보", "단서·아이템", "토론 및 투표", "범인 및 진상 공개"]
      },
      {
        id: "sc-10",
        title: "새벽 3시의 탐정 사무소",
        type: "TRPG",
        genre: "추리·미스터리",
        minPlayers: 4,
        maxPlayers: 6,
        modes: ["일반 GM"],
        duration: "약 2시간",
        difficulty: "보통",
        source: "4주차 테모아 확장용 수업 가상 시나리오",
        checkedAt: "2026-12-13 (가상 자료 파일 확인)",
        summary: "비 오는 새벽, 의뢰인이 남긴 암호 편지 한 통에서 시작되는 도시 탐정 팀의 사건 추적극입니다. 탐문·관찰 판정과 팀 추리로 진실에 다가갑니다.",
        background: "1990년대 감성의 항구 도시 구시가지. 골목 끝 작은 탐정 사무소에 익명의 의뢰인이 낡은 열쇠와 사진 한 장을 맡기고 사라집니다.",
        features: [
          "전투보다 현장 감식·증인 심문·단서 보드 조합에 집중하는 수사형 TRPG 구조",
          "4~6인이 역할을 나눠 협력 조사할 수 있도록 설계"
        ],
        playStyles: "친구와 비공개 방 플레이(예정) · 협력 수사 캠페인 확장(예정)",
        modules: ["등장인물", "장소·사건", "단서·아이템", "능력치·주사위 판정"]
      },
      {
        id: "sc-11",
        title: "대연회장의 가면 무도회",
        type: "머더 미스터리",
        genre: "추리·미스터리",
        minPlayers: 7,
        maxPlayers: 10,
        modes: ["일반 GM", "GM 없음 (자동 진행)"],
        duration: "약 3시간",
        difficulty: "어려움",
        source: "4주차 테모아 확장용 수업 가상 시나리오",
        checkedAt: "2026-12-13 (가상 자료 파일 확인)",
        summary: "가면을 쓴 귀족과 외교관들이 모인 대연회장에서 비밀 조약서가 사라지고 정전이 발생합니다. 대규모 참가자가 팀·개인 목표를 동시에 추리합니다.",
        background: "국경 도시의 오페라 궁전. 10명의 인물이 각기 다른 이해관계를 숨긴 채 자정 종소리와 함께 시작되는 가면 무도회에 참석합니다.",
        features: [
          "7~10인 대규모 파티에 맞춰 소그룹 밀담 라운드와 전체 회의가 교차하는 구조",
          "향후 자동 타이머와 역할별 비밀 시트 자동 배분 지원 예정"
        ],
        playStyles: "대규모 파티 플레이(예정) · 일반 GM 또는 자동 진행(예정)",
        modules: ["세계관·배경", "비밀 정보", "캐릭터별 목표", "단서·아이템", "토론 및 투표", "범인 및 진상 공개"]
      },
      {
        id: "sc-12",
        title: "심해 기지 아비스-9의 탈출",
        type: "TRPG",
        genre: "SF",
        minPlayers: 7,
        maxPlayers: 10,
        modes: ["일반 GM", "AI GM"],
        duration: "약 3시간",
        difficulty: "어려움",
        source: "4주차 테모아 확장용 수업 가상 시나리오",
        checkedAt: "",
        summary: "수심 4,000m 해저 연구 기지의 격벽이 손상되었습니다. 엔지니어·의료진·보안팀으로 나뉜 대규모 승무원이 제한된 산소 안에서 탈출선을 가동해야 합니다.",
        background: "태평양 심해 연구 기지 ‘아비스-9’. 지진 직후 통신이 두절되고 구역별 전력이 차단되며 팀 간 실시간 의사결정이 시험대에 오릅니다.",
        features: [
          "7~10인이 분대별로 역할을 맡아 위기 이벤트를 해결하는 대규모 협력 TRPG 구상",
          "자원 관리·긴급 수리 판정·탈출 경로 선택에 따른 멀티 엔딩 설계"
        ],
        playStyles: "대규모 협력 파티(예정) · 일반 GM 또는 AI GM 보조(예정)",
        modules: ["세계관·배경", "장소·사건", "능력치·주사위 판정", "자원·생존 시스템"]
      }
    ];

    const ALLOWED_TYPES = ["TRPG", "머더 미스터리"];
    const ALLOWED_GENRES = ["판타지", "추리·미스터리", "호러·오컬트", "SF"];
    const ALLOWED_MODES = ["일반 GM", "AI GM", "GM 없음 (자동 진행)"];

    const PLAYER_RANGE_LABELS = {
      "1-1": "1인 (솔로)",
      "2-3": "2~3인 (소규모)",
      "4-6": "4~6인 (중규모)",
      "7-10": "7~10인 (대규모)"
    };

    let scenarios = structuredClone(INITIAL_SCENARIOS);
    let addedSeq = 0;
    let lastSavedRaw = null;
    let corruptedRaw = null;
    let importCandidate = null;
    let importToken = 0;
    let undoSnapshot = null;
    let lastDetailTrigger = null;
    let pendingDeleteItem = null;
    let lastDeleteItemTrigger = null;

    const state = {
      query: "",
      type: "전체",
      genre: "전체",
      players: "전체",
      mode: "전체",
      sort: "default",
      lastAddedId: null
    };

    // DOM 참조
    const topStoragePill = document.getElementById("topStoragePill");
    const quickSaveBtn = document.getElementById("quickSaveBtn");
    const openStorageBtn = document.getElementById("openStorageBtn");
    const openAddBtn = document.getElementById("openAddBtn");

    const storageDialog = document.getElementById("storageDialog");
    const closeStorageDialogBtn = document.getElementById("closeStorageDialogBtn");
    const storageModeNote = document.getElementById("storageModeNote");
    const storageStatus = document.getElementById("storageStatus");
    const saveBrowserBtn = document.getElementById("saveBrowserBtn");
    const exportJsonBtn = document.getElementById("exportJsonBtn");
    const downloadCorruptBtn = document.getElementById("downloadCorruptBtn");
    const deleteStorageBtn = document.getElementById("deleteStorageBtn");

    const importFile = document.getElementById("importFile");
    const importMessage = document.getElementById("importMessage");
    const previewBox = document.getElementById("previewBox");
    const previewSummary = document.getElementById("previewSummary");
    const previewList = document.getElementById("previewList");
    const confirmReplace = document.getElementById("confirmReplace");
    const applyImportBtn = document.getElementById("applyImportBtn");
    const cancelImportBtn = document.getElementById("cancelImportBtn");
    const undoRestoreBtn = document.getElementById("undoRestoreBtn");

    const addDialog = document.getElementById("addDialog");
    const closeAddDialogBtn = document.getElementById("closeAddDialogBtn");
    const addScenarioForm = document.getElementById("addScenarioForm");
    const formBanner = document.getElementById("formBanner");
    const inputTitle = document.getElementById("inputTitle");
    const inputType = document.getElementById("inputType");
    const inputGenre = document.getElementById("inputGenre");
    const inputMode = document.getElementById("inputMode");
    const inputMinPlayers = document.getElementById("inputMinPlayers");
    const inputMaxPlayers = document.getElementById("inputMaxPlayers");
    const inputSummary = document.getElementById("inputSummary");
    const addCancelBtn = document.getElementById("addCancelBtn");

    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const filterGenre = document.getElementById("filterGenre");
    const filterPlayers = document.getElementById("filterPlayers");
    const filterMode = document.getElementById("filterMode");
    const typeChips = [...document.querySelectorAll(".chip-btn[data-type]")];
    const resetBtn = document.getElementById("resetBtn");
    const emptyResetBtn = document.getElementById("emptyResetBtn");

    const scenarioGrid = document.getElementById("scenarioGrid");
    const emptyState = document.getElementById("emptyState");
    const emptyHint = document.getElementById("emptyHint");
    const resultCount = document.getElementById("resultCount");
    const activeSummary = document.getElementById("activeSummary");
    const sortSelect = document.getElementById("sortSelect");
    const liveNotice = document.getElementById("liveNotice");

    const errEls = {
      title: document.getElementById("errTitle"),
      type: document.getElementById("errType"),
      genre: document.getElementById("errGenre"),
      mode: document.getElementById("errMode"),
      minPlayers: document.getElementById("errMinPlayers"),
      maxPlayers: document.getElementById("errMaxPlayers"),
      summary: document.getElementById("errSummary")
    };

    const inputEls = {
      title: inputTitle,
      type: inputType,
      genre: inputGenre,
      mode: inputMode,
      minPlayers: inputMinPlayers,
      maxPlayers: inputMaxPlayers,
      summary: inputSummary
    };

    const detailDialog = document.getElementById("detailDialog");
    const dialogTitle = document.getElementById("dialogTitle");
    const dialogBadges = document.getElementById("dialogBadges");
    const dialogSource = document.getElementById("dialogSource");
    const dialogCheckedAt = document.getElementById("dialogCheckedAt");
    const dialogSummary = document.getElementById("dialogSummary");
    const dialogBackground = document.getElementById("dialogBackground");
    const dialogFeatures = document.getElementById("dialogFeatures");
    const dialogPlayStyles = document.getElementById("dialogPlayStyles");
    const dialogModules = document.getElementById("dialogModules");
    const dialogAiNote = document.getElementById("dialogAiNote");
    const closeDialogBtn = document.getElementById("closeDialogBtn");

    const deleteDialog = document.getElementById("deleteDialog");
    const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

    const deleteItemDialog = document.getElementById("deleteItemDialog");
    const deleteItemDesc = document.getElementById("deleteItemDesc");
    const cancelDeleteItemBtn = document.getElementById("cancelDeleteItemBtn");
    const confirmDeleteItemBtn = document.getElementById("confirmDeleteItemBtn");

    function normalizeText(value) {
      return String(value ?? "").normalize("NFC").trim().toLowerCase();
    }

    function el(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function formatPlayerCount(item) {
      if (item.minPlayers === item.maxPlayers) {
        return item.minPlayers === 1 ? "1인 (솔로)" : `${item.minPlayers}인`;
      }
      return `${item.minPlayers}~${item.maxPlayers}인`;
    }

    function formatModeLabel(mode) {
      return mode === "AI GM" ? "AI GM(예정)" : mode;
    }

    function formatModesList(modes) {
      return modes.map(formatModeLabel).join(" · ");
    }

    function syncAddedSeq() {
      let maxSeq = 0;
      scenarios.forEach((item) => {
        const m = /^added-(\d+)$/.exec(item.id);
        if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
      });
      addedSeq = Math.max(addedSeq, maxSeq);
    }

    function bindBackdropClose(dialogEl) {
      dialogEl.addEventListener("click", (e) => {
        if (e.target !== dialogEl) return;
        const rect = dialogEl.getBoundingClientRect();
        const outside =
          e.clientX < rect.left || e.clientX > rect.right ||
          e.clientY < rect.top || e.clientY > rect.bottom;
        if (outside) dialogEl.close();
      });
    }

    // =========================================================
    // 저장 · 백업 · 복구 (4주차 규칙 100% 유지)
    // =========================================================
    function buildEnvelope(list) {
      return {
        app: APP_ID,
        schemaVersion: SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        scenarios: list.map((item) => ({
          id: String(item.id),
          title: String(item.title),
          type: String(item.type),
          genre: String(item.genre),
          minPlayers: Number(item.minPlayers),
          maxPlayers: Number(item.maxPlayers),
          modes: Array.isArray(item.modes) ? [...item.modes] : ["일반 GM"],
          duration: String(item.duration || "사용자 입력"),
          difficulty: String(item.difficulty || "미정"),
          source: String(item.source || "수업용 가상 시나리오"),
          checkedAt: String(item.checkedAt || ""),
          summary: String(item.summary || "설명 없음"),
          background: String(item.background || ""),
          features: Array.isArray(item.features) ? item.features.map(String) : [],
          playStyles: String(item.playStyles || ""),
          modules: Array.isArray(item.modules) ? item.modules.map(String) : [],
          isUserAdded: Boolean(item.isUserAdded)
        }))
      };
    }

    function validateEnvelopeObject(obj) {
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
        throw new Error("최상위 JSON 형식이 객체가 아닙니다.");
      }
      if (obj.app !== APP_ID) {
        throw new Error(`테모아 백업 파일이 아닙니다. (app: "${APP_ID}" 필요)`);
      }
      if (obj.schemaVersion !== SCHEMA_VERSION) {
        throw new Error(`지원하지 않는 형식 버전(${String(obj.schemaVersion)})입니다. 버전 ${SCHEMA_VERSION} 파일을 사용하세요.`);
      }
      if (typeof obj.savedAt !== "string" || Number.isNaN(Date.parse(obj.savedAt))) {
        throw new Error("백업 시각(savedAt)이 올바른 날짜 형식이 아닙니다.");
      }
      if (!Array.isArray(obj.scenarios)) {
        throw new Error("scenarios 항목이 배열이 아닙니다.");
      }
      if (obj.scenarios.length > MAX_ITEMS) {
        throw new Error(`시나리오 개수(${obj.scenarios.length}편)가 상한(${MAX_ITEMS}편)을 넘었습니다.`);
      }

      const idSet = new Set();
      const dupSet = new Set();
      const cleaned = [];

      obj.scenarios.forEach((raw, idx) => {
        const rowLabel = `${idx + 1}번째 항목`;
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          throw new Error(`${rowLabel}이 올바른 객체가 아닙니다.`);
        }
        const id = typeof raw.id === "string" ? raw.id.trim() : "";
        if (!id || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) {
          throw new Error(`${rowLabel}의 ID가 비어 있거나 형식이 잘못되었습니다.`);
        }
        if (idSet.has(id)) {
          throw new Error(`중복된 ID("${id}")가 포함되어 파일 전체를 거절합니다.`);
        }
        idSet.add(id);

        const title = typeof raw.title === "string" ? raw.title.trim() : "";
        if (!title || title.length > 40) {
          throw new Error(`${rowLabel}의 제목이 비어 있거나 40자를 초과했습니다.`);
        }
        if (!ALLOWED_TYPES.includes(raw.type)) {
          throw new Error(`${rowLabel}의 게임 유형("${String(raw.type)}")이 허용 목록에 없습니다.`);
        }
        if (!ALLOWED_GENRES.includes(raw.genre)) {
          throw new Error(`${rowLabel}의 장르("${String(raw.genre)}")가 허용 목록에 없습니다.`);
        }
        if (
          typeof raw.minPlayers !== "number" ||
          typeof raw.maxPlayers !== "number" ||
          !Number.isInteger(raw.minPlayers) ||
          !Number.isInteger(raw.maxPlayers) ||
          raw.minPlayers < 1 ||
          raw.maxPlayers > 10 ||
          raw.minPlayers > raw.maxPlayers
        ) {
          throw new Error(`${rowLabel}의 인원 범위(${raw.minPlayers}~${raw.maxPlayers})가 1~10 정수 규칙을 벗어났습니다.`);
        }
        if (!Array.isArray(raw.modes) || raw.modes.length === 0 || !raw.modes.every((m) => ALLOWED_MODES.includes(m))) {
          throw new Error(`${rowLabel}의 진행 방식(modes)이 올바르지 않습니다.`);
        }

        const summary = typeof raw.summary === "string" ? raw.summary.trim() : "";
        const source = typeof raw.source === "string" ? raw.source.trim() : "";
        if (summary.length > 120) throw new Error(`${rowLabel}의 줄거리가 120자를 초과했습니다.`);
        if (source.length > 120) throw new Error(`${rowLabel}의 출처가 120자를 초과했습니다.`);

        const dupKey = `${normalizeText(title)}::${raw.type}`;
        if (dupSet.has(dupKey)) {
          throw new Error(`같은 제목과 유형("${title}")이 중복되어 파일 전체를 거절합니다.`);
        }
        dupSet.add(dupKey);

        cleaned.push({
          id,
          title,
          type: raw.type,
          genre: raw.genre,
          minPlayers: raw.minPlayers,
          maxPlayers: raw.maxPlayers,
          modes: [...raw.modes],
          duration: typeof raw.duration === "string" && raw.duration.trim() ? raw.duration.trim() : "사용자 입력",
          difficulty: typeof raw.difficulty === "string" && raw.difficulty.trim() ? raw.difficulty.trim() : "미정",
          source: source || "백업에서 복구한 가상 시나리오",
          checkedAt: typeof raw.checkedAt === "string" ? raw.checkedAt.trim() : "",
          summary: summary || "설명 없음",
          background: typeof raw.background === "string" ? raw.background.trim() : "",
          features: Array.isArray(raw.features) ? raw.features.map(String) : [],
          playStyles: typeof raw.playStyles === "string" ? raw.playStyles.trim() : "",
          modules: Array.isArray(raw.modules) && raw.modules.length > 0 ? raw.modules.map(String) : ["가상 시나리오"],
          isUserAdded: Boolean(raw.isUserAdded)
        });
      });

      return {
        app: obj.app,
        schemaVersion: obj.schemaVersion,
        savedAt: obj.savedAt,
        scenarios: cleaned
      };
    }

    function parseRawBackup(rawText) {
      const byteSize = new Blob([rawText]).size;
      if (byteSize > MAX_FILE_BYTES) {
        throw new Error(`자료 크기(${byteSize}바이트)가 상한(100 KiB = 102,400바이트)을 초과했습니다.`);
      }
      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        throw new Error("JSON 문법 오류로 파일을 읽을 수 없습니다. 괄호·따옴표 구조를 확인하세요.");
      }
      return validateEnvelopeObject(parsed);
    }

    function setStorageBanner(kind, fullText, pillText) {
      storageStatus.className = `storage-box ${kind}`;
      storageStatus.textContent = fullText;
      topStoragePill.className = `status-pill ${kind}`;
      topStoragePill.textContent = pillText;
    }

    function syncStorageButtons() {
      if (IS_FILE_MODE) {
        saveBrowserBtn.disabled = true;
        quickSaveBtn.disabled = true;
        deleteStorageBtn.disabled = true;
        storageModeNote.textContent =
          "파일 직접 열기(file://) 모드입니다. 브라우저 저장은 비활성화되며, JSON 백업 내려받기와 파일 복구로 자료를 보관·재사용할 수 있습니다.";
        return;
      }
      const blocked = Boolean(corruptedRaw);
      saveBrowserBtn.disabled = blocked;
      quickSaveBtn.disabled = blocked;
      downloadCorruptBtn.hidden = !blocked;
      try {
        deleteStorageBtn.disabled = localStorage.getItem(STORAGE_KEY) === null;
      } catch {
        deleteStorageBtn.disabled = true;
      }
    }

    function loadInitialFromStorage() {
      if (IS_FILE_MODE) {
        setStorageBanner("is-unsaved", "[파일 모드] 브라우저 저장 비활성화 — JSON 백업 내려받기·복구 경로를 사용하세요.", "[파일 모드]");
        syncStorageButtons();
        return;
      }
      let raw = null;
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch (err) {
        setStorageBanner("is-error", `[저장소 접근 오류] 기본 8편을 임시 표시합니다. (${err.message})`, "[접근 오류]");
        syncStorageButtons();
        return;
      }

      if (raw === null) {
        setStorageBanner("is-unsaved", `[미저장] 아직 브라우저에 저장하지 않았습니다. (기본 가상 시나리오 ${INITIAL_SCENARIOS.length}편 표시 중)`, `[미저장 · ${INITIAL_SCENARIOS.length}편]`);
        syncStorageButtons();
        return;
      }

      try {
        const envelope = parseRawBackup(raw);
        scenarios = envelope.scenarios;
        lastSavedRaw = raw;
        syncAddedSeq();
        setStorageBanner(
          "is-saved",
          `[불러오기 완료] 브라우저 저장 자료(${scenarios.length}편 · 저장 시각 ${envelope.savedAt.slice(0, 19).replace("T", " ")})를 복원했습니다.`,
          `[저장됨 · ${scenarios.length}편]`
        );
      } catch (err) {
        corruptedRaw = raw;
        scenarios = structuredClone(INITIAL_SCENARIOS);
        setStorageBanner(
          "is-error",
          `[불러오기 실패 · 원문 보존] ${err.message} 기본 ${INITIAL_SCENARIOS.length}편을 임시 표시하며 저장을 중지했습니다.`,
          "[손상 원문 보존]"
        );
      }
      syncStorageButtons();
    }

    function saveBrowser() {
      if (IS_FILE_MODE) {
        setStorageBanner("is-error", "[저장 불가] 파일 직접 열기에서는 브라우저 저장을 지원하지 않습니다. JSON 백업을 이용하세요.", "[파일 모드]");
        return;
      }
      if (corruptedRaw) {
        setStorageBanner("is-error", "[저장 중지] 읽지 못한 손상 원문이 남아 있어 덮어쓰기를 막았습니다.", "[손상 원문 보존]");
        return;
      }

      try {
        const currentStored = localStorage.getItem(STORAGE_KEY);
        if (lastSavedRaw !== null && currentStored !== lastSavedRaw) {
          setStorageBanner("is-error", "[충돌 감지 · 미저장] 다른 탭에서 저장 자료가 변경되어 덮어쓰기를 중단했습니다. JSON으로 먼저 백업하세요.", "[충돌 · 미저장]");
          return;
        }

        const envelope = buildEnvelope(scenarios);
        validateEnvelopeObject(envelope);
        const raw = JSON.stringify(envelope, null, 2);
        if (new Blob([raw]).size > MAX_FILE_BYTES) {
          throw new Error("저장 크기가 100 KiB 상한을 초과했습니다.");
        }

        localStorage.setItem(STORAGE_KEY, raw);
        lastSavedRaw = raw;
        setStorageBanner(
          "is-saved",
          `[저장 완료] 현재 목록 ${scenarios.length}편을 브라우저(${STORAGE_KEY})에 저장했습니다. (${envelope.savedAt.slice(0, 19).replace("T", " ")})`,
          `[저장 완료 · ${scenarios.length}편]`
        );
        liveNotice.textContent = `[저장 완료] 현재 시나리오 ${scenarios.length}편을 브라우저에 저장했습니다.`;
      } catch (err) {
        setStorageBanner(
          "is-error",
          `[저장 실패 · 미저장] ${err.name || "Error"}: ${err.message}. 현재 화면 목록(${scenarios.length}편)은 유지했으니 JSON 백업을 내려받으세요.`,
          "[저장 실패]"
        );
      }
      syncStorageButtons();
    }

    function triggerDownload(filename, content) {
      const blob = new Blob([content], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function exportJsonBackup() {
      try {
        const envelope = buildEnvelope(scenarios);
        validateEnvelopeObject(envelope);
        const raw = JSON.stringify(envelope, null, 2);
        triggerDownload("talemoa-scenarios-backup.json", raw);
        liveNotice.textContent = `전체 원본 ${scenarios.length}편을 JSON 백업 파일로 내려받았습니다.`;
      } catch (err) {
        setStorageBanner("is-error", `[백업 오류] ${err.message}`, "[백업 오류]");
      }
    }

    function clearImportPreview() {
      importCandidate = null;
      previewBox.hidden = true;
      confirmReplace.checked = false;
      applyImportBtn.disabled = true;
      importFile.value = "";
    }

    function showImportBanner(kind, text) {
      if (!text) {
        importMessage.className = "banner";
        importMessage.textContent = "";
        return;
      }
      importMessage.className = `banner ${kind} visible`;
      importMessage.textContent = text;
    }

    function inspectBackupFile(file) {
      clearImportPreview();
      showImportBanner("", "");
      if (!file) return;

      if (file.size > MAX_FILE_BYTES) {
        showImportBanner("error", `[복구 거절] 파일 크기(${file.size}바이트)가 100 KiB(102,400바이트)를 초과합니다. 현재 목록과 저장 자료는 변경하지 않았습니다.`);
        return;
      }

      const myToken = ++importToken;
      const reader = new FileReader();
      reader.onload = () => {
        if (myToken !== importToken) return;
        try {
          const validated = parseRawBackup(String(reader.result || ""));
          importCandidate = validated;

          previewSummary.textContent =
            `현재 ${scenarios.length}편 → 파일 ${validated.scenarios.length}편으로 전체 교체 예정 (백업 시각: ${validated.savedAt.slice(0, 19).replace("T", " ")})`;
          previewList.replaceChildren();
          if (validated.scenarios.length === 0) {
            previewList.appendChild(el("li", "", "(정상 빈 목록 · 0편)"));
          } else {
            validated.scenarios.slice(0, 6).forEach((item) => {
              previewList.appendChild(el("li", "", `${item.title} · ${item.type} (${item.genre})`));
            });
            if (validated.scenarios.length > 6) {
              previewList.appendChild(el("li", "", `… 외 ${validated.scenarios.length - 6}편`));
            }
          }
          previewBox.hidden = false;
          showImportBanner("success", "[검사 통과] 아직 적용하지 않았습니다. 아래 미리보기를 확인하고 동의 후 적용하거나 취소하세요.");
        } catch (err) {
          importCandidate = null;
          showImportBanner("error", `[복구 거절] ${err.message} 현재 목록과 브라우저 저장 자료는 바꾸지 않았습니다.`);
        }
      };
      reader.onerror = () => {
        if (myToken !== importToken) return;
        showImportBanner("error", "[복구 거절] 파일을 읽는 중 오류가 발생했습니다. 현재 목록은 유지했습니다.");
      };
      reader.readAsText(file, "utf-8");
    }

    function applyImportCandidate() {
      if (!importCandidate || !confirmReplace.checked) return;
      undoSnapshot = structuredClone(scenarios);
      scenarios = structuredClone(importCandidate.scenarios);
      state.lastAddedId = null;
      syncAddedSeq();
      undoRestoreBtn.disabled = false;

      const count = scenarios.length;
      clearImportPreview();
      showImportBanner("success", `[복구 적용 완료] 현재 화면 목록을 ${count}편으로 교체했습니다. 브라우저 저장은 별도로 실행하세요.`);
      if (!IS_FILE_MODE && !corruptedRaw) {
        setStorageBanner("is-unsaved", `[미저장] 복구 적용으로 현재 목록(${count}편)이 바뀌었습니다. 새로고침 뒤에도 남기려면 ‘브라우저 저장’을 누르세요.`, `[미저장 · ${count}편]`);
      }
      resetFilters(`백업 파일(${count}편)을 적용하고 검색·분류 조건을 초기화했습니다.`);
    }

    function undoLastRestore() {
      if (!undoSnapshot) return;
      scenarios = structuredClone(undoSnapshot);
      undoSnapshot = null;
      undoRestoreBtn.disabled = true;
      showImportBanner("success", `[되돌리기 완료] 복원 직전 목록(${scenarios.length}편)으로 돌아왔습니다.`);
      if (!IS_FILE_MODE && !corruptedRaw) {
        setStorageBanner("is-unsaved", `[미저장] 직전 복원을 되돌렸습니다(${scenarios.length}편). 필요하면 ‘브라우저 저장’을 누르세요.`, `[미저장 · ${scenarios.length}편]`);
      }
      resetFilters(`직전 복원을 되돌려 ${scenarios.length}편으로 복귀했습니다.`);
    }

    // =========================================================
    // 검색 · 분류 · 렌더링 · 개별 삭제
    // =========================================================
    function matchesPlayerRange(item, rangeKey) {
      if (rangeKey === "전체") return true;
      const [rangeMin, rangeMax] = rangeKey.split("-").map(Number);
      return item.minPlayers <= rangeMax && item.maxPlayers >= rangeMin;
    }

    function visibleScenarios() {
      const normalizedQuery = normalizeText(state.query);
      const filtered = scenarios.filter((item) => {
        const typeMatch = state.type === "전체" || item.type === state.type;
        const genreMatch = state.genre === "전체" || item.genre === state.genre;
        const playersMatch = matchesPlayerRange(item, state.players);
        const modeMatch = state.mode === "전체" || item.modes.includes(state.mode);
        const categoryMatch = typeMatch && genreMatch && playersMatch && modeMatch;

        const textMatch =
          normalizedQuery === "" ||
          normalizeText(`${item.title} ${item.summary}`).includes(normalizedQuery);

        return categoryMatch && textMatch;
      });

      if (state.sort === "title") {
        return [...filtered].sort((a, b) => a.title.localeCompare(b.title, "ko"));
      }
      if (state.sort === "playersAsc") {
        return [...filtered].sort((a, b) => a.minPlayers - b.minPlayers || a.maxPlayers - b.maxPlayers);
      }
      if (state.sort === "playersDesc") {
        return [...filtered].sort((a, b) => b.maxPlayers - a.maxPlayers || b.minPlayers - a.minPlayers);
      }
      return filtered;
    }

    function formatActiveSummary() {
      const active = [];
      const trimmedQuery = state.query.trim();
      if (trimmedQuery !== "") active.push(`검색어: "${trimmedQuery}"`);
      if (state.type !== "전체") active.push(`유형: ${state.type}`);
      if (state.genre !== "전체") active.push(`장르: ${state.genre}`);
      if (state.players !== "전체") active.push(`인원: ${PLAYER_RANGE_LABELS[state.players] || state.players}`);
      if (state.mode !== "전체") active.push(`진행: ${formatModeLabel(state.mode)}`);
      return active.length > 0
        ? `적용 조건: ${active.join(" · ")}`
        : "적용 조건: 전체 (모든 시나리오 표시)";
    }

    const GENRE_BADGE_CLASS = {
      "판타지": "badge-genre-fantasy",
      "추리·미스터리": "badge-genre-mystery",
      "호러·오컬트": "badge-genre-horror",
      "SF": "badge-genre-sf"
    };

    function appendBadges(container, item) {
      container.replaceChildren();
      const typeClass = item.type === "TRPG" ? "badge-trpg" : "badge-mm";
      container.appendChild(el("span", `badge ${typeClass}`, item.type));
      const genreCls = GENRE_BADGE_CLASS[item.genre] || "badge-genre-fantasy";
      container.appendChild(el("span", `badge ${genreCls}`, item.genre));
      if (item.modes.includes("AI GM")) {
        container.appendChild(el("span", "badge badge-ai", "AI GM 지원 예정"));
      }
      if (item.type === "머더 미스터리") {
        container.appendChild(el("span", "badge badge-safe", "스포일러 없음"));
      }
      if (item.isUserAdded) {
        container.appendChild(el("span", "badge badge-user", "직접 추가"));
      }
    }

    function appendModuleTags(container, modules, limit) {
      container.replaceChildren();
      const list = limit ? modules.slice(0, limit) : modules;
      list.forEach((mod) => container.appendChild(el("span", "module-tag", mod)));
    }

    function createMetaItem(label, value) {
      const wrap = el("div", "meta-item");
      wrap.appendChild(el("span", "meta-label", label));
      wrap.appendChild(el("span", "meta-value", value));
      return wrap;
    }

    function renderResultCount(matchedCount) {
      resultCount.replaceChildren();
      resultCount.appendChild(document.createTextNode(`전체 ${scenarios.length}건 · 결과 `));
      resultCount.appendChild(el("span", "count-num", `${matchedCount}건`));
    }

    let currentDetailItem = null;
    function openDetail(item, triggerEl) {
      currentDetailItem = item;
      lastDetailTrigger = triggerEl || document.activeElement;
      dialogTitle.textContent = item.title;
      appendBadges(dialogBadges, item);
      dialogSource.textContent = `출처: ${item.source || "미확인"}`;
      dialogCheckedAt.textContent = `자료 확인일: ${item.checkedAt && item.checkedAt.trim() ? item.checkedAt : "미확인"}`;
      dialogSummary.textContent = item.summary && item.summary.trim() ? item.summary : "설명 없음";
      dialogBackground.textContent = item.background || "배경 설정 미입력 (직접 추가한 가상 시나리오)";

      dialogFeatures.replaceChildren();
      (item.features && item.features.length > 0
        ? item.features
        : ["사용자가 직접 추가한 가상 시나리오 항목입니다."]
      ).forEach((feat) => dialogFeatures.appendChild(el("li", "", feat)));

      dialogPlayStyles.textContent =
        `진행 방식: ${formatModesList(item.modes)} / 인원: ${formatPlayerCount(item)} / 형태: ${item.playStyles || "가상 시나리오 입력 항목"}`;
      appendModuleTags(dialogModules, item.modules || ["가상 시나리오"]);
      dialogAiNote.hidden = !item.modes.includes("AI GM");
      detailDialog.showModal();
      closeDialogBtn.focus();
    }

    function openDeleteItemModal(item, triggerEl) {
      pendingDeleteItem = item;
      lastDeleteItemTrigger = triggerEl || document.activeElement;
      deleteItemDesc.textContent =
        `"${item.title}" 시나리오를 현재 목록에서 삭제할까요? 삭제 후 브라우저에 반영하려면 ‘브라우저 저장’을 별도로 누르세요.`;
      deleteItemDialog.showModal();
      cancelDeleteItemBtn.focus();
    }

    function buildScenarioCard(item) {
      const card = el("article", item.id === state.lastAddedId ? "card is-new" : "card");
      card.dataset.genre = item.genre;

      const badgeRow = el("div", "badge-row");
      appendBadges(badgeRow, item);
      card.appendChild(badgeRow);

      card.appendChild(el("h3", "", item.title));
      card.appendChild(el("p", "card-summary", item.summary && item.summary.trim() ? item.summary : "설명 없음"));

      const metaStrip = el("div", "meta-strip");
      metaStrip.appendChild(createMetaItem("선호 장르", item.genre));
      metaStrip.appendChild(createMetaItem("참여 인원", formatPlayerCount(item)));
      metaStrip.appendChild(createMetaItem("지원 진행 방식", formatModesList(item.modes)));

      const diffWrap = el("div", "meta-item");
      diffWrap.appendChild(el("span", "meta-label", "예상 시간 · 난이도"));
      const diffVal = el("span", "meta-value");
      const dotCls = item.difficulty === "입문" ? "diff-easy" : item.difficulty === "어려움" ? "diff-hard" : "diff-mid";
      const dot = el("span", `diff-dot ${dotCls}`);
      dot.setAttribute("aria-hidden", "true");
      diffVal.appendChild(dot);
      diffVal.appendChild(document.createTextNode(`${item.duration} · ${item.difficulty}`));
      diffWrap.appendChild(diffVal);
      metaStrip.appendChild(diffWrap);
      card.appendChild(metaStrip);

      const moduleTags = el("div", "module-tags");
      appendModuleTags(moduleTags, item.modules, 4);
      card.appendChild(moduleTags);

      const footer = el("div", "card-footer");
      footer.appendChild(el("span", "", item.isUserAdded ? "직접 추가 가상 자료" : "가상 예시 시나리오"));

      const actions = el("div", "card-actions");
      if (item.isUserAdded) {
        const delBtn = el("button", "btn btn-danger btn-sm", "삭제");
        delBtn.type = "button";
        delBtn.setAttribute("aria-label", `${item.title} 시나리오 삭제`);
        delBtn.addEventListener("click", () => openDeleteItemModal(item, delBtn));
        actions.appendChild(delBtn);
      }
      const detailBtn = el("button", "btn-detail", "개요 · 출처 보기");
      detailBtn.type = "button";
      detailBtn.addEventListener("click", () => openDetail(item, detailBtn));
      actions.appendChild(detailBtn);

      const playBtn = el("button", "btn-play", "▶ 플레이");
      playBtn.type = "button";
      playBtn.setAttribute("aria-label", `${item.title} 자체 GM 플레이 체험`);
      playBtn.addEventListener("click", () => openPlaySession(item, playBtn));
      actions.appendChild(playBtn);

      footer.appendChild(actions);
      card.appendChild(footer);
      return card;
    }

    function renderScenarios() {
      const shown = visibleScenarios();
      renderResultCount(shown.length);
      activeSummary.textContent = formatActiveSummary();
      typeChips.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.type === state.type));
      });
      scenarioGrid.replaceChildren();

      if (shown.length === 0) {
        emptyState.classList.add("visible");
        const condText = formatActiveSummary().replace("적용 조건: ", "");
        emptyHint.textContent = scenarios.length === 0
          ? "현재 목록이 0편입니다. ‘+ 시나리오 추가’ 또는 ‘백업 · 복구’에서 JSON 파일을 불러와 보세요."
          : `[${condText}] 조건에 맞는 시나리오가 현재 목록에 없습니다. 검색어를 비우거나 조건을 초기화해 보세요.`;
        return;
      }

      emptyState.classList.remove("visible");
      shown.forEach((item) => scenarioGrid.appendChild(buildScenarioCard(item)));
    }

    function resetFilters(noticeText) {
      state.query = "";
      state.type = "전체";
      state.genre = "전체";
      state.players = "전체";
      state.mode = "전체";

      searchInput.value = "";
      filterGenre.value = "전체";
      filterPlayers.value = "전체";
      filterMode.value = "전체";

      liveNotice.textContent = noticeText || `검색어와 분류 조건을 초기화했습니다. (원본 ${scenarios.length}건 유지)`;
      renderScenarios();
    }

    function clearFormErrors() {
      Object.keys(errEls).forEach((key) => {
        errEls[key].textContent = "";
        inputEls[key].classList.remove("is-invalid");
        inputEls[key].removeAttribute("aria-invalid");
      });
      formBanner.className = "banner";
      formBanner.textContent = "";
    }

    function validateScenarioInput(raw) {
      const errors = {};
      const title = raw.title.trim();
      const summary = raw.summary.trim();

      if (title.length === 0 || title.length > 40) errors.title = "제목을 1~40자로 입력하세요. 공백만 입력할 수 없습니다.";
      if (!ALLOWED_TYPES.includes(raw.type)) errors.type = "허용된 게임 유형을 선택하세요.";
      if (!ALLOWED_GENRES.includes(raw.genre)) errors.genre = "허용된 장르를 선택하세요.";
      if (!ALLOWED_MODES.includes(raw.mode)) errors.mode = "허용된 진행 방식을 선택하세요.";

      const minRaw = raw.minPlayers.trim();
      const maxRaw = raw.maxPlayers.trim();
      let minVal = null;
      let maxVal = null;

      if (minRaw === "") {
        errors.minPlayers = "최소 인원을 입력하세요. 빈칸은 허용되지 않습니다.";
      } else if (!/^\d+$/.test(minRaw)) {
        errors.minPlayers = "최소 인원은 1~10 사이의 정수로 입력하세요.";
      } else {
        minVal = Number(minRaw);
        if (!Number.isInteger(minVal) || minVal < 1 || minVal > 10) errors.minPlayers = "최소 인원은 1~10 범위여야 합니다.";
      }

      if (maxRaw === "") {
        errors.maxPlayers = "최대 인원을 입력하세요. 빈칸은 허용되지 않습니다.";
      } else if (!/^\d+$/.test(maxRaw)) {
        errors.maxPlayers = "최대 인원은 1~10 사이의 정수로 입력하세요.";
      } else {
        maxVal = Number(maxRaw);
        if (!Number.isInteger(maxVal) || maxVal < 1 || maxVal > 10) errors.maxPlayers = "최대 인원은 1~10 범위여야 합니다.";
      }

      if (!errors.minPlayers && !errors.maxPlayers && minVal > maxVal) {
        errors.maxPlayers = "최대 인원은 최소 인원보다 크거나 같아야 합니다.";
      }
      if (summary.length > 120) errors.summary = "줄거리는 120자 이내로 입력하세요.";

      if (!errors.title && !errors.type) {
        const normTitle = normalizeText(title);
        const duplicated = scenarios.some(
          (item) => normalizeText(item.title) === normTitle && item.type === raw.type
        );
        if (duplicated) errors.title = "같은 제목과 유형의 시나리오가 전체 목록에 이미 있습니다.";
      }

      return {
        ok: Object.keys(errors).length === 0,
        errors,
        cleaned: { title, type: raw.type, genre: raw.genre, mode: raw.mode, minPlayers: minVal, maxPlayers: maxVal, summary }
      };
    }

    // 이벤트 연결
    quickSaveBtn.addEventListener("click", saveBrowser);
    saveBrowserBtn.addEventListener("click", saveBrowser);
    exportJsonBtn.addEventListener("click", exportJsonBackup);
    downloadCorruptBtn.addEventListener("click", () => {
      if (corruptedRaw !== null) triggerDownload("talemoa_corrupted_raw.txt", corruptedRaw);
    });

    openStorageBtn.addEventListener("click", () => {
      storageDialog.showModal();
      closeStorageDialogBtn.focus();
    });
    closeStorageDialogBtn.addEventListener("click", () => storageDialog.close());
    storageDialog.addEventListener("close", () => openStorageBtn.focus());
    bindBackdropClose(storageDialog);

    openAddBtn.addEventListener("click", () => {
      clearFormErrors();
      addDialog.showModal();
      inputTitle.focus();
    });
    closeAddDialogBtn.addEventListener("click", () => addDialog.close());
    addDialog.addEventListener("close", () => openAddBtn.focus());
    bindBackdropClose(addDialog);

    deleteStorageBtn.addEventListener("click", () => {
      if (IS_FILE_MODE) return;
      deleteDialog.showModal();
      cancelDeleteBtn.focus();
    });
    cancelDeleteBtn.addEventListener("click", () => deleteDialog.close());
    deleteDialog.addEventListener("close", () => deleteStorageBtn.focus());
    confirmDeleteBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
        lastSavedRaw = null;
        corruptedRaw = null;
        setStorageBanner("is-unsaved", "[삭제 완료] 전용 저장 키를 삭제했습니다. 현재 화면 목록과 내려받은 JSON 파일은 유지됩니다.", `[미저장 · ${scenarios.length}편]`);
      } catch (err) {
        setStorageBanner("is-error", `[삭제 실패] ${err.message}`, "[삭제 실패]");
      }
      deleteDialog.close();
      syncStorageButtons();
    });
    bindBackdropClose(deleteDialog);

    cancelDeleteItemBtn.addEventListener("click", () => deleteItemDialog.close());
    deleteItemDialog.addEventListener("close", () => {
      if (lastDeleteItemTrigger && document.contains(lastDeleteItemTrigger)) {
        lastDeleteItemTrigger.focus();
      }
      pendingDeleteItem = null;
    });
    confirmDeleteItemBtn.addEventListener("click", () => {
      if (!pendingDeleteItem) return;
      const targetTitle = pendingDeleteItem.title;
      scenarios = scenarios.filter((item) => item.id !== pendingDeleteItem.id);
      if (state.lastAddedId === pendingDeleteItem.id) state.lastAddedId = null;
      undoSnapshot = null;
      undoRestoreBtn.disabled = true;
      deleteItemDialog.close();
      if (!IS_FILE_MODE && !corruptedRaw) {
        setStorageBanner("is-unsaved", `[미저장] "${targetTitle}" 삭제됨(전체 ${scenarios.length}편). 반영하려면 ‘브라우저 저장’을 누르세요.`, `[미저장 · ${scenarios.length}편]`);
      }
      liveNotice.textContent = `"${targetTitle}" 시나리오를 목록에서 삭제했습니다. (현재 전체 ${scenarios.length}건)`;
      renderScenarios();
    });
    bindBackdropClose(deleteItemDialog);

    importFile.addEventListener("change", () => inspectBackupFile(importFile.files && importFile.files[0]));
    confirmReplace.addEventListener("change", () => {
      applyImportBtn.disabled = !(importCandidate && confirmReplace.checked);
    });
    applyImportBtn.addEventListener("click", applyImportCandidate);
    cancelImportBtn.addEventListener("click", () => {
      clearImportPreview();
      showImportBanner("success", `[미리보기 취소] 복구를 취소했습니다. 현재 목록(${scenarios.length}편)과 브라우저 저장 내용은 변경되지 않았습니다.`);
      importFile.focus();
    });
    undoRestoreBtn.addEventListener("click", undoLastRestore);

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.query = searchInput.value;
      const trimmed = state.query.trim();
      liveNotice.textContent = trimmed === ""
        ? "검색어를 비웠습니다. 현재 분류 조건은 그대로 유지합니다."
        : `검색어 "${trimmed}"를 현재 분류 조건과 함께(AND) 적용했습니다.`;
      renderScenarios();
    });

    typeChips.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.type = btn.dataset.type;
        liveNotice.textContent = `게임 유형을 ‘${state.type}’(으)로 변경했습니다. 기존 검색어는 유지됩니다.`;
        renderScenarios();
      });
    });

    [
      [filterGenre, "genre"],
      [filterPlayers, "players"],
      [filterMode, "mode"]
    ].forEach(([selectEl, key]) => {
      selectEl.addEventListener("change", () => {
        state[key] = selectEl.value;
        liveNotice.textContent = "분류 조건을 변경했습니다. 기존에 적용한 검색어는 유지됩니다.";
        renderScenarios();
      });
    });

    sortSelect.addEventListener("change", () => {
      state.sort = sortSelect.value;
      renderScenarios();
    });

    resetBtn.addEventListener("click", () => resetFilters());
    emptyResetBtn.addEventListener("click", () => resetFilters());

    addScenarioForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearFormErrors();

      const result = validateScenarioInput({
        title: inputTitle.value,
        type: inputType.value,
        genre: inputGenre.value,
        mode: inputMode.value,
        minPlayers: inputMinPlayers.value,
        maxPlayers: inputMaxPlayers.value,
        summary: inputSummary.value
      });

      if (!result.ok) {
        const errorKeys = Object.keys(result.errors);
        errorKeys.forEach((key) => {
          errEls[key].textContent = result.errors[key];
          inputEls[key].classList.add("is-invalid");
          inputEls[key].setAttribute("aria-invalid", "true");
        });
        formBanner.className = "banner error visible";
        formBanner.textContent = `[오류] 입력 오류 ${errorKeys.length}개를 수정해 주세요. 시나리오는 추가되지 않았습니다.`;
        inputEls[errorKeys[0]].focus();
        return;
      }

      syncAddedSeq();
      addedSeq += 1;
      const newId = `added-${addedSeq}`;
      const newScenario = {
        id: newId,
        title: result.cleaned.title,
        type: result.cleaned.type,
        genre: result.cleaned.genre,
        minPlayers: result.cleaned.minPlayers,
        maxPlayers: result.cleaned.maxPlayers,
        modes: [result.cleaned.mode],
        duration: "사용자 입력",
        difficulty: "미정",
        source: "4주차 사용자 직접 입력 가상 시나리오",
        checkedAt: "",
        summary: result.cleaned.summary || "설명 없음",
        background: "사용자가 직접 추가한 테모아 가상 시나리오입니다.",
        features: [
          "입력 검증(필수값·인원 범위·허용 분류·전체 원본 중복 검사)을 통과해 추가된 항목",
          "명시적 브라우저 저장 또는 JSON 백업으로 보존 가능"
        ],
        playStyles: `${formatModeLabel(result.cleaned.mode)} 기반 가상 시나리오`,
        modules: result.cleaned.type === "머더 미스터리"
          ? ["비밀 정보", "단서·아이템", "토론 및 투표"]
          : ["세계관·배경", "등장인물", "능력치·주사위 판정"],
        isUserAdded: true
      };

      scenarios.unshift(newScenario);
      state.lastAddedId = newId;
      undoSnapshot = null;
      undoRestoreBtn.disabled = true;
      if (importCandidate) clearImportPreview();

      addScenarioForm.reset();
      addDialog.close();

      if (!IS_FILE_MODE && !corruptedRaw) {
        setStorageBanner(
          "is-unsaved",
          `[미저장] "${newScenario.title}" 추가됨(전체 ${scenarios.length}편). 새로고침 뒤에도 남기려면 ‘브라우저 저장’을 누르세요.`,
          `[미저장 · ${scenarios.length}편]`
        );
      }
      resetFilters(`새 시나리오 "${newScenario.title}"을(를) 추가했습니다. (전체 ${scenarios.length}건 · 아직 미저장 상태)`);
    });

    addCancelBtn.addEventListener("click", () => {
      addScenarioForm.reset();
      clearFormErrors();
      inputTitle.focus();
    });

    closeDialogBtn.addEventListener("click", () => detailDialog.close());
    detailDialog.addEventListener("close", () => {
      if (lastDetailTrigger && document.contains(lastDetailTrigger)) {
        lastDetailTrigger.focus();
      }
    });
    bindBackdropClose(detailDialog);

    // =========================================================================
    // Week 5.1: 브라우저 자체 규칙 기반 로컬 GM 진행 엔진 (외부 LLM·API 키 미사용)
    // =========================================================================
    const detailPlayBtn = document.getElementById("detailPlayBtn");
    const playDialog = document.getElementById("playDialog");
    const playDialogTitle = document.getElementById("playDialogTitle");
    const playStageText = document.getElementById("playStageText");
    const playVitalLabel = document.getElementById("playVitalLabel");
    const playVitalText = document.getElementById("playVitalText");
    const playClueText = document.getElementById("playClueText");
    const playDiceText = document.getElementById("playDiceText");
    const playClueBar = document.getElementById("playClueBar");
    const playClueTags = document.getElementById("playClueTags");
    const playLog = document.getElementById("playLog");
    const playChoices = document.getElementById("playChoices");
    const playActionForm = document.getElementById("playActionForm");
    const playActionInput = document.getElementById("playActionInput");
    const restartPlayBtn = document.getElementById("restartPlayBtn");
    const closePlayDialogBtn = document.getElementById("closePlayDialogBtn");

    let lastPlayTrigger = null;
    let playSession = null;

    const HANDCRAFTED_STORIES = {
      "sc-01": {
        mode: "TRPG",
        intro: "안개가 자욱한 루멘포드 해안. 30년 만에 불이 꺼진 별빛 등대 문 앞에 섰습니다. 바닷바람 사이로 낡은 종소리가 울립니다.",
        scenes: [
          {
            name: "1층 등대지기 숙소",
            desc: "책상 위에는 펼쳐진 항해 일지가 놓여 있고, 벽면 열쇠고리 하나가 비어 있습니다.",
            clue: "찢겨 나간 항해 일지 (3월 14일 밤 정전 기록)",
            choices: [
              "책상 위의 항해 일지를 자세히 조사한다",
              "항구 주민에게 등대지기의 마지막 행적을 묻는다",
              "나선 계단을 따라 2층 기계실로 올라간다"
            ]
          },
          {
            name: "2층 태엽 기계실",
            desc: "거대한 렌즈 회전 장치가 멈춰 있고, 톱니바퀴 사이에 은빛 회중시계가 끼어 있습니다.",
            clue: "등대지기의 은빛 회중시계 (02:15 정지)",
            choices: [
              "톱니바퀴 사이의 회중시계를 조심스럽게 꺼낸다",
              "기계실 배전판과 비상 레버를 점검한다",
              "등대 꼭대기 발광실로 올라간다"
            ]
          },
          {
            name: "3층 등대 발광실 (클라이맥스)",
            desc: "꺼진 거울 렌즈 앞에 밀수꾼이 남긴 신호등과 잠긴 연료 밸브가 보입니다. 폭풍 속 배가 암초로 향하고 있습니다!",
            clue: "밀수 신호등 암호표 (해안 경비대 우회 경로)",
            choices: [
              "연료 밸브를 열어 별빛 등대를 다시 점화한다",
              "확보한 단서로 마을 경비대에 진실을 알린다",
              "발광실 구석에 숨겨진 암호표를 조사한다"
            ]
          }
        ],
        endingGood: "등대의 황금빛 불빛이 안개를 가르며 되살아났습니다! 항구의 배들이 안전하게 귀항했고, 확보한 단서로 등대지기의 결백도 증명되었습니다. [완벽한 해결]",
        endingNormal: "우여곡절 끝에 비상 등불을 켜 항로를 되찾았습니다. 일부 의문은 남았지만 루멘포드 마을은 무사히 밤을 넘겼습니다. [무사 귀환]"
      },
      "sc-02": {
        mode: "MM",
        role: "초대받은 고서 감정사 (비밀 목표: 진범을 지목하고 누명을 벗기)",
        intro: "폭우로 다리가 끊긴 외딴 산장. 붉은 서재에서 고서 수집가가 쓰러진 채 발견되었습니다. 용의자는 집사, 조카, 고서 상인 3명입니다.",
        clues: [
          "서재 문고리의 진흙 자국 (정원 출입 흔적)",
          "찢어진 경매 계약서 (조카의 막대한 채무 기록)",
          "벽난로 옆 미완성 영수증 (고서 상인의 위작 거래)"
        ],
        suspects: [
          { name: "집사", alibi: "사건 시각에 지하 와인 창고에서 저녁 손님용 잔을 준비하고 있었습니다. 정원에는 나가지 않았습니다.", isCulprit: false },
          { name: "조카", alibi: "2층 객실에서 쉬고 있었다고 주장하지만, 구두 밑창에 젖은 정원 흙이 묻어 있고 경매 수익 배분으로 심하게 다퉜습니다.", isCulprit: true },
          { name: "고서 상인", alibi: "응접실에서 차를 마시며 위작 거래가 들킬까 전전긍긍했지만, 서재 열쇠는 갖고 있지 않았습니다.", isCulprit: false }
        ],
        truth: "진범은 [조카]였습니다! 경매 계약서 파기를 막기 위해 정원 쪽 테라스로 서재에 몰래 들어왔다가 다툼 끝에 사건을 일으켰습니다."
      }
    };

    function buildPlayBlueprint(item) {
      if (HANDCRAFTED_STORIES[item.id]) {
        return HANDCRAFTED_STORIES[item.id];
      }
      if (item.type === "머더 미스터리") {
        return {
          mode: "MM",
          role: `사건 현장 참가자 (비밀 목표: '${item.title}'의 진범을 밝혀내기)`,
          intro: `${item.summary || item.background} 현장에는 세 명의 핵심 인물(관계자 A, 의뢰인 B, 관리인 C)이 남아 있습니다.`,
          clues: [
            `현장 핵심 물증 (${item.genre} 특유의 흔적)`,
            "숨겨진 메모 (사건 30분 전 다툼 기록)",
            "출입 기록부 (알리바이 불일치 단서)"
          ],
          suspects: [
            { name: "관계자 A", alibi: "사건 당시 로비에 머물렀으며 다수의 목격자가 있습니다.", isCulprit: false },
            { name: "의뢰인 B", alibi: "혼자 있었다고 주장하지만 출입 기록부의 시각과 엇갈리며 숨겨진 메모의 당사자입니다.", isCulprit: true },
            { name: "관리인 C", alibi: "시설 점검 중이었으며 열쇠 꾸러미는 분실한 상태였습니다.", isCulprit: false }
          ],
          truth: `진범은 [의뢰인 B]였습니다! '${item.title}'의 핵심 비밀이 드러나는 것을 막으려다 사건을 일으켰습니다.`
        };
      }
      return {
        mode: "TRPG",
        intro: `${item.background || item.summary} 지금부터 '${item.title}'(${item.genre})의 모험을 시작합니다.`,
        scenes: [
          {
            name: "1단계: 사건의 발단",
            desc: `${item.summary || "낯선 단서가 당신을 사건의 중심으로 이끕니다."} 주변을 살피거나 인물의 이야기를 들어 볼 수 있습니다.`,
            clue: `${item.genre} 현장 초동 단서`,
            choices: [
              "주변 현장을 꼼꼼히 조사한다",
              "가까운 인물에게 단서를 묻는다",
              "안쪽 구역으로 이동한다"
            ]
          },
          {
            name: "2단계: 깊어지는 미스터리",
            desc: "숨겨진 장치와 의심스러운 흔적이 눈앞에 나타납니다. 신중한 판정이 필요한 순간입니다.",
            clue: "핵심 비밀이 담긴 기록물",
            choices: [
              "숨겨진 흔적과 기록물을 해독한다",
              "장치를 조심스럽게 작동해 본다",
              "사건의 중심부로 진입한다"
            ]
          },
          {
            name: "3단계: 클라이맥스 결말",
            desc: "모든 실마리가 한곳에 모였습니다. 지금까지 모은 단서와 행동으로 사건을 매듭지으세요!",
            clue: "진실을 증명하는 최종 열쇠",
            choices: [
              "확보한 단서를 바탕으로 사건을 해결한다",
              "마지막 구석을 탐색해 추가 단서를 찾는다",
              "대담하게 정면 돌파를 시도한다"
            ]
          }
        ],
        endingGood: `축하합니다! 충분한 단서와 침착한 판정으로 '${item.title}'의 비밀을 완벽하게 풀어냈습니다. [완벽한 해결]`,
        endingNormal: `'${item.title}'의 위기를 무사히 넘기고 사건을 마무리했습니다. 다시 플레이해 모든 단서를 모아 보세요! [무사 완료]`
      };
    }

    function roll2d6() {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      return { d1, d2, total: d1 + d2 };
    }

    function appendPlayMsg(kind, sender, text) {
      const box = el("div", `play-msg play-msg-${kind}`);
      if (sender) {
        box.appendChild(el("span", "play-msg-sender", sender));
      }
      box.appendChild(document.createTextNode(text));
      playLog.appendChild(box);
      playLog.scrollTop = playLog.scrollHeight;
    }

    function updatePlayHud() {
      if (!playSession) return;
      const s = playSession;
      if (s.bp.mode === "TRPG") {
        playStageText.textContent = s.finished ? "완료" : `장면 ${s.sceneIdx + 1} / ${s.bp.scenes.length}`;
        playVitalLabel.textContent = "체력 (HP)";
        playVitalText.textContent = `${s.hp} / 10`;
        playClueText.textContent = `${s.clues.length} / 3`;
      } else {
        playStageText.textContent = s.finished ? "진상 공개" : (s.phase === "vote" ? "최종 투표" : "단서 조사");
        playVitalLabel.textContent = "남은 조사";
        playVitalText.textContent = `${s.turnsLeft}회`;
        playClueText.textContent = `${s.clues.length} / ${s.bp.clues.length}`;
      }
      playDiceText.textContent = s.lastRollText;

      playClueTags.textContent = "";
      if (s.clues.length > 0) {
        playClueBar.hidden = false;
        s.clues.forEach((c) => playClueTags.appendChild(el("span", "module-tag", c)));
      } else {
        playClueBar.hidden = true;
      }
    }

    function renderPlayChoices() {
      playChoices.textContent = "";
      if (!playSession) return;
      const s = playSession;
      if (s.finished) {
        const btn = el("button", "play-choice-btn", "↻ 처음부터 다시 플레이하기");
        btn.type = "button";
        btn.addEventListener("click", () => startPlaySession(s.item));
        playChoices.appendChild(btn);
        return;
      }

      if (s.bp.mode === "TRPG") {
        const scene = s.bp.scenes[s.sceneIdx];
        scene.choices.forEach((choiceText) => {
          const btn = el("button", "play-choice-btn", choiceText);
          btn.type = "button";
          btn.addEventListener("click", () => handlePlayAction(choiceText));
          playChoices.appendChild(btn);
        });
      } else {
        if (s.phase === "vote") {
          s.bp.suspects.forEach((sp) => {
            const btn = el("button", "play-choice-btn", `⚖️ [${sp.name}]을(를) 진범으로 지목하기`);
            btn.type = "button";
            btn.addEventListener("click", () => resolveMMVote(sp));
            playChoices.appendChild(btn);
          });
        } else {
          const list = [
            "🔍 현장 단서 카드 조사하기",
            ...s.bp.suspects.map((sp) => `💬 ${sp.name}에게 알리바이 묻기`),
            "⚖️ 지금 바로 최종 범인 투표로 이동"
          ];
          list.forEach((txt) => {
            const btn = el("button", "play-choice-btn", txt);
            btn.type = "button";
            btn.addEventListener("click", () => handlePlayAction(txt));
            playChoices.appendChild(btn);
          });
        }
      }
    }

    function resolveMMVote(suspect) {
      const s = playSession;
      appendPlayMsg("player", "플레이어 (최종 투표)", `${suspect.name}을(를) 진범으로 지목합니다!`);
      if (suspect.isCulprit) {
        appendPlayMsg("ending", "로컬 GM · 진상 공개 [추리 성공!]", `${s.bp.truth}\n확보한 단서 ${s.clues.length}개를 바탕으로 완벽하게 진범을 밝혀냈습니다.`);
      } else {
        appendPlayMsg("ending", "로컬 GM · 진상 공개 [추리 빗나감]", `${suspect.name}은(는) 범인이 아니었습니다.\n${s.bp.truth}\n‘다시 시작’으로 단서를 더 조사해 보세요.`);
      }
      s.finished = true;
      s.lastRollText = suspect.isCulprit ? "추리 성공" : "추리 실패";
      updatePlayHud();
      renderPlayChoices();
    }

    function handlePlayAction(rawText) {
      if (!playSession || playSession.finished) return;
      const text = rawText.trim();
      if (!text) return;
      const s = playSession;
      appendPlayMsg("player", "플레이어", text);

      // 힌트 요청 공통 처리
      if (/힌트|도움|어떻게|뭐하/.test(text)) {
        const hint = s.bp.mode === "TRPG"
          ? `현재 '${s.bp.scenes[s.sceneIdx].name}'에 있습니다. 주변을 '조사'해 단서를 모은 뒤 다음 구역으로 '이동'하거나 '해결'을 시도해 보세요.`
          : "단서를 2개 이상 조사하고 용의자 3명의 알리바이를 비교한 뒤 '최종 투표'로 진범을 지목해 보세요.";
        appendPlayMsg("gm", "로컬 GM (힌트)", hint);
        return;
      }

      if (s.bp.mode === "MM") {
        if (s.phase === "vote") {
          const picked = s.bp.suspects.find((sp) => text.includes(sp.name));
          if (picked) {
            resolveMMVote(picked);
          } else {
            appendPlayMsg("gm", "로컬 GM", "아래 버튼에서 지목할 용의자 이름을 선택하거나 입력해 주세요.");
          }
          return;
        }
        if (/투표|지목|범인|결론/.test(text)) {
          s.phase = "vote";
          appendPlayMsg("gm", "로컬 GM", "최종 투표 단계로 넘어갑니다. 지금까지 확보한 단서와 알리바이를 바탕으로 진범을 지목하세요!");
          updatePlayHud();
          renderPlayChoices();
          return;
        }
        const asked = s.bp.suspects.find((sp) => text.includes(sp.name));
        if (asked) {
          s.turnsLeft = Math.max(0, s.turnsLeft - 1);
          s.lastRollText = "심문 완료";
          appendPlayMsg("gm", `로컬 GM (${asked.name}의 증언)`, `"${asked.alibi}"`);
        } else {
          // 단서 조사
          const nextClue = s.bp.clues.find((c) => !s.clues.includes(c));
          s.turnsLeft = Math.max(0, s.turnsLeft - 1);
          if (nextClue) {
            s.clues.push(nextClue);
            s.lastRollText = "단서 확보";
            appendPlayMsg("dice", "단서 카드 확보", `[새 단서] ${nextClue}`);
          } else {
            s.lastRollText = "조사 완료";
            appendPlayMsg("gm", "로컬 GM", "현장의 주요 단서를 모두 확보했습니다! 이제 용의자 알리바이를 확인하고 최종 투표에 참여하세요.");
          }
        }
        if (s.turnsLeft === 0 && !s.finished) {
          s.phase = "vote";
          appendPlayMsg("gm", "로컬 GM", "조사 시간이 모두 종료되었습니다! 지금부터 최종 범인 투표를 진행합니다.");
        }
        updatePlayHud();
        renderPlayChoices();
        return;
      }

      // TRPG 규칙 기반 판정 (2d6)
      const scene = s.bp.scenes[s.sceneIdx];
      const r = roll2d6();
      const grade = r.total >= 10 ? "대성공" : r.total >= 7 ? "성공" : "부분 실패";
      s.lastRollText = `2d6=${r.total} (${grade})`;
      appendPlayMsg("dice", "주사위 판정 (2d6)", `[${r.d1}] + [${r.d2}] = ${r.total} → ${grade}!`);

      const isFinalScene = s.sceneIdx === s.bp.scenes.length - 1;
      const wantsResolve = /해결|점화|알린|돌파|결론|끝/.test(text);
      const wantsMove = /올라|이동|진입|다음|기계실|발광실|구역/.test(text);
      const wantsInvestigate = /조사|살펴|탐색|찾|단서|확인|읽|일지|시계|암호|해독|점검|묻|대화|질문/.test(text);

      if (isFinalScene && wantsResolve) {
        s.finished = true;
        const good = s.clues.length >= 2 || r.total >= 7;
        appendPlayMsg("ending", "로컬 GM · 시나리오 엔딩", good ? s.bp.endingGood : s.bp.endingNormal);
      } else if (wantsMove && !isFinalScene) {
        s.sceneIdx += 1;
        const nextScene = s.bp.scenes[s.sceneIdx];
        appendPlayMsg("gm", `로컬 GM · ${nextScene.name}`, `${nextScene.desc}`);
      } else if (wantsInvestigate || !wantsMove) {
        if (r.total >= 7) {
          if (!s.clues.includes(scene.clue)) {
            s.clues.push(scene.clue);
            appendPlayMsg("gm", "로컬 GM", `예리한 관찰로 핵심 단서를 발견했습니다!\n→ 획득 단서: [${scene.clue}]`);
          } else {
            appendPlayMsg("gm", "로컬 GM", `이미 이 구역의 핵심 단서를 확보했습니다. 이제 다음 구역으로 이동하거나 사건 해결을 시도해 보세요.`);
          }
        } else {
          s.hp = Math.max(1, s.hp - 1);
          appendPlayMsg("gm", "로컬 GM", `긴장된 상황 속에서 작은 실수가 발생해 체력이 1 감소했습니다(현재 HP ${s.hp}/10). 하지만 포기하지 않고 다시 시도하거나 다른 선택지를 고를 수 있습니다.`);
        }
      }

      updatePlayHud();
      renderPlayChoices();
    }

    function startPlaySession(item) {
      const bp = buildPlayBlueprint(item);
      playSession = {
        item,
        bp,
        sceneIdx: 0,
        hp: 10,
        turnsLeft: 5,
        phase: "investigate",
        clues: [],
        lastRollText: "대기 중",
        finished: false
      };
      playDialogTitle.textContent = `${item.title} — 플레이 체험`;
      playLog.textContent = "";
      appendPlayMsg("gm", "로컬 GM · 오프닝", bp.intro);
      if (bp.mode === "TRPG") {
        appendPlayMsg("gm", `로컬 GM · ${bp.scenes[0].name}`, bp.scenes[0].desc);
      } else {
        appendPlayMsg("gm", "로컬 GM · 역할 배정", bp.role);
      }
      updatePlayHud();
      renderPlayChoices();
      playActionInput.value = "";
    }

    function openPlaySession(item, triggerEl) {
      lastPlayTrigger = triggerEl || document.activeElement;
      startPlaySession(item);
      playDialog.showModal();
      playActionInput.focus();
    }

    detailPlayBtn.addEventListener("click", () => {
      if (!currentDetailItem) return;
      const itemToPlay = currentDetailItem;
      detailDialog.close();
      openPlaySession(itemToPlay, lastDetailTrigger);
    });

    playActionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = playActionInput.value;
      playActionInput.value = "";
      handlePlayAction(val);
      playActionInput.focus();
    });

    restartPlayBtn.addEventListener("click", () => {
      if (playSession) startPlaySession(playSession.item);
    });

    closePlayDialogBtn.addEventListener("click", () => playDialog.close());
    playDialog.addEventListener("close", () => {
      if (lastPlayTrigger && document.contains(lastPlayTrigger)) {
        lastPlayTrigger.focus();
      }
    });
    bindBackdropClose(playDialog);

    loadInitialFromStorage();
    renderScenarios();
