// 테모아 (TaleMoa) v5.0 — 전용 5영역 세션 엔진 (play.js)
// 솔로 플레이 & 실시간 멀티플레이 방(BroadcastChannel / Supabase Realtime)
// 전원 동기화 3D 주사위 연출 · GM 장면 전환 · NPC 대사 조작 · 1:1 밀담 · 자동 빈 방 정리

(function () {
  const LOCAL_ROOMS_KEY = "talemoa:local-rooms:v1";
  const STORAGE_KEY = "talemoa-w5:scenarios:v1";
  const CLIENT_ID_KEY = "talemoa:client-id:v1";
  const PHASES = ["대기", "캐릭터·숙지", "조사·탐색", "1:1 밀담", "전체 토론", "비밀 투표", "결말 공개"];

  let clientId = sessionStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = "u-" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(CLIENT_ID_KEY, clientId);
  }

  const params = new URLSearchParams(location.search);
  const scenarioIdParam = params.get("scenario") || "sc-13";
  const modeParam = params.get("mode") || "solo";
  const roomParam = (params.get("room") || "").trim().toUpperCase();

  // Load scenario metadata from localStorage or built-in catalog
  const DEFAULT_TITLES = {
    "sc-01": { title: "별빛 등대의 마지막 기록", type: "TRPG", genre: "판타지" },
    "sc-02": { title: "붉은 서재의 초대장", type: "머더 미스터리", genre: "추리·미스터리" },
    "sc-03": { title: "안개 낀 기차역의 1인 수사관", type: "TRPG", genre: "호러·오컬트" },
    "sc-04": { title: "궤도 정거장 오리온-7의 침묵", type: "머더 미스터리", genre: "SF" },
    "sc-05": { title: "잊혀진 도서관의 작은 마법사", type: "TRPG", genre: "판타지" },
    "sc-06": { title: "자정의 시계탑과 네 개의 열쇠", type: "머더 미스터리", genre: "호러·오컬트" },
    "sc-07": { title: "네온 골목의 잃어버린 기억칩", type: "TRPG", genre: "SF" },
    "sc-08": { title: "비 오는 여관의 거짓말쟁이들", type: "머더 미스터리", genre: "추리·미스터리" },
    "sc-09": { title: "황혼의 길드와 사라진 왕관", type: "머더 미스터리", genre: "판타지" },
    "sc-10": { title: "새벽 3시의 탐정 사무소", type: "TRPG", genre: "추리·미스터리" },
    "sc-11": { title: "대연회장의 가면 무도회", type: "머더 미스터리", genre: "추리·미스터리" },
    "sc-12": { title: "심해 기지 아비스-9의 탈출", type: "TRPG", genre: "SF" },
    "sc-13": { title: "수몰지 4번지", type: "TRPG", genre: "호러·오컬트" }
  };

  function resolveScenario(id) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && Array.isArray(saved.scenarios)) {
        const hit = saved.scenarios.find((s) => s.id === id);
        if (hit) return hit;
      }
    } catch {}
    const base = DEFAULT_TITLES[id] || DEFAULT_TITLES["sc-13"];
    return { id, ...base, summary: "" };
  }

  let currentScenario = resolveScenario(scenarioIdParam);
  let blueprint = (window.TALEMOA_STORIES && window.TALEMOA_STORIES[currentScenario.id]) || buildFallbackStory(currentScenario);

  function buildFallbackStory(sc) {
    if (sc.type === "머더 미스터리") {
      return {
        mode: "MM",
        role: `참가자 (목표: '${sc.title}' 사건의 진범을 밝혀내기)`,
        intro: sc.summary || `'${sc.title}' 사건 현장에 모인 참가자들. 서로의 알리바이와 단서를 대조해 진실을 밝히세요.`,
        clues: ["현장의 핵심 물증", "숨겨진 메모", "출입 기록부", "결정적 유류품"],
        suspects: [
          { name: "용의자 A", alibi: "사건 당시 로비에 있었습니다.", confront: "목격담과 일치합니다.", isCulprit: false },
          { name: "용의자 B", alibi: "혼자 있었다고 주장합니다.", confront: "결정적 모순에 크게 동요합니다!", isCulprit: true },
          { name: "용의자 C", alibi: "시설 점검 중이었습니다.", confront: "열쇠를 B에게 맡겼다고 실토합니다.", isCulprit: false }
        ],
        truth: `진범은 [용의자 B]였습니다.`
      };
    }
    return {
      mode: "TRPG",
      vitalName: "체력 (HP)",
      intro: sc.summary || `'${sc.title}'의 이야기가 지금 시작됩니다.`,
      scenes: [
        { name: "1장 · 도입", desc: sc.summary || "낯선 현장에 발을 들였습니다. 무엇을 하시겠습니까?", clue: "초동 단서", item: "현장 수첩", choices: ["주변을 천천히 살펴본다", "가까운 인물에게 말을 건다", "안쪽으로 걸음을 옮긴다"] },
        { name: "2장 · 전개", desc: "상황이 점점 깊어지고 수상한 흔적이 드러납니다.", clue: "핵심 기록", item: "열쇠", choices: ["흔적을 면밀히 조사한다", "인물의 속내를 떠본다", "중심부로 향한다"] },
        { name: "3장 · 전환", desc: "긴장감이 최고조에 달했습니다. 지금의 선택이 결말을 가릅니다.", clue: "결정적 증거", item: "비상 도구", choices: ["결정적 단서를 확인한다", "세력이나 인물을 설득한다", "정면으로 돌파한다"] },
        { name: "4장 · 결말", desc: "모든 실마리가 모였습니다. 당신의 선택으로 매듭지으세요!", clue: "최종 열쇠", item: "진실의 증표", choices: ["확보한 단서로 사건을 해결한다", "대담한 거래로 판을 뒤집는다", "마지막 흔적을 확인한다"] }
      ],
      endingTrue: `'${sc.title}'의 진실을 밝혀내고 무사히 여정을 마쳤습니다. [진엔딩]`,
      endingNormal: `우여곡절 끝에 위기를 넘기고 살아남았습니다. [노멀 엔딩]`,
      endingBad: `한계에 다다라 밤은 미궁 속에 남았습니다. [배드 엔딩]`
    };
  }

  // Genre-specific hidden GM tables
  function getGenreTables(genre) {
    if (genre === "판타지") {
      return {
        jobKind: "종족 · 직업",
        jobs: ["인간 모험가", "엘프 마도사", "드워프 대장장이", "뱀파이어 대학생", "하플링 도적", "반인 음유시인"],
        traits: ["매혹적 말빨", "즉흥 제작·분해", "어둠 은신술", "야매 치유", "눈치 100단 도주", "엉뚱한 기지"],
        stats: [
          { key: "investigate", label: "지능(INT)" },
          { key: "talk", label: "매력(CHA)" },
          { key: "act", label: "힘(STR)" },
          { key: "will", label: "민첩(DEX)" }
        ]
      };
    }
    if (genre === "SF") {
      return {
        jobKind: "보직 · 배경",
        jobs: ["수석 엔지니어", "넷러너 해커", "우주 항법사", "전술 보안요원", "외교 통신관", "밀수 화물선장"],
        traits: ["우회 해킹", "즉석 회로 개조", "포커페이스 협상", "무중력 곡예", "EMP 장치", "미친 생존 본능"],
        stats: [
          { key: "investigate", label: "공학(TEC)" },
          { key: "talk", label: "화술(CHA)" },
          { key: "act", label: "돌파(STR)" },
          { key: "will", label: "침착(WIL)" }
        ]
      };
    }
    return {
      jobKind: "직업 · 배경",
      jobs: ["프리랜서 기자", "중고차 브로커", "배관·이삿짐 정비사", "전직 구조대원", "민속학 대학원생", "밤샘 편의점 점주"],
      traits: ["매혹적 말빨", "야매 현장 수리", "사진·녹음 집착", "눈치 100단 도주", "엉뚱한 기지", "뻔뻔한 사칭 연기"],
      stats: [
        { key: "investigate", label: "관찰(PER)" },
        { key: "talk", label: "화술(CHA)" },
        { key: "act", label: "손재주(DEX)" },
        { key: "will", label: "배짱(WIL)" }
      ]
    };
  }

  // DOM refs
  const sessionCodePill = document.getElementById("sessionCodePill");
  const sessionTitle = document.getElementById("sessionTitle");
  const sessionModePill = document.getElementById("sessionModePill");
  const sessionDoomPips = document.getElementById("sessionDoomPips");
  const sessionTimerPill = document.getElementById("sessionTimerPill");
  const rainBgmBtn = document.getElementById("rainBgmBtn");
  const sfxToggleBtn = document.getElementById("sfxToggleBtn");
  const copyRoomLinkBtn = document.getElementById("copyRoomLinkBtn");
  const toggleGmDrawerBtn = document.getElementById("toggleGmDrawerBtn");

  const entryGate = document.getElementById("entryGate");
  const entryTitle = document.getElementById("entryTitle");
  const entrySummary = document.getElementById("entrySummary");
  const entryTabs = Array.from(document.querySelectorAll("[data-entry-mode]"));
  const entryRoomFields = document.getElementById("entryRoomFields");
  const entrySoloFields = document.getElementById("entrySoloFields");
  const entryNickInput = document.getElementById("entryNickInput");
  const entryRoleSelect = document.getElementById("entryRoleSelect");
  const entryCreateRoomBtn = document.getElementById("entryCreateRoomBtn");
  const entryJoinCodeInput = document.getElementById("entryJoinCodeInput");
  const entryJoinRoomBtn = document.getElementById("entryJoinRoomBtn");
  const entryRoomMsg = document.getElementById("entryRoomMsg");
  const entryOpenRooms = document.getElementById("entryOpenRooms");

  const entryCharName = document.getElementById("entryCharName");
  const entryJobKind = document.getElementById("entryJobKind");
  const entryGenderVal = document.getElementById("entryGenderVal");
  const entryJobVal = document.getElementById("entryJobVal");
  const entryTraitVal = document.getElementById("entryTraitVal");
  const entryStatsGrid = document.getElementById("entryStatsGrid");
  const entryRollAllBtn = document.getElementById("entryRollAllBtn");
  const entryRollGenderBtn = document.getElementById("entryRollGenderBtn");
  const entryRollJobBtn = document.getElementById("entryRollJobBtn");
  const entryRollTraitBtn = document.getElementById("entryRollTraitBtn");
  const entryRollStatsBtn = document.getElementById("entryRollStatsBtn");
  const entryStartSoloBtn = document.getElementById("entryStartSoloBtn");

  // 5-zone tabletop DOM
  const stageMain = document.getElementById("stageMain");
  const partyList = document.getElementById("partyList");
  const stageClueList = document.getElementById("stageClueList");
  const centerStage = document.getElementById("centerStage");
  const stageSceneBadge = document.getElementById("stageSceneBadge");
  const stageLocationText = document.getElementById("stageLocationText");
  const stageSceneTitle = document.getElementById("stageSceneTitle");
  const stageActors = document.getElementById("stageActors");
  const stageNarration = document.getElementById("stageNarration");
  const stageActionArea = document.getElementById("stageActionArea");

  const sharedDiceOverlay = document.getElementById("sharedDiceOverlay");
  const sharedDiceCard = document.getElementById("sharedDiceCard");
  const sharedDiceWho = document.getElementById("sharedDiceWho");
  const sharedDiceVisual = document.getElementById("sharedDiceVisual");
  const sharedDiceSvg = document.getElementById("sharedDiceSvg");
  const sharedDiceCube = document.getElementById("sharedDiceCube");
  const sharedDiceResult = document.getElementById("sharedDiceResult");

  const logTabs = Array.from(document.querySelectorAll("[data-log-tab]"));
  const publicLogFeed = document.getElementById("publicLogFeed");
  const whisperLogFeed = document.getElementById("whisperLogFeed");
  const whisperTargetBar = document.getElementById("whisperTargetBar");
  const whisperTargetSel = document.getElementById("whisperTargetSel");
  const sessionChatForm = document.getElementById("sessionChatForm");
  const sessionChatInput = document.getElementById("sessionChatInput");

  const bottomCharName = document.getElementById("bottomCharName");
  const bottomCharMeta = document.getElementById("bottomCharMeta");
  const bottomStatsRow = document.getElementById("bottomStatsRow");
  const bottomInventoryTags = document.getElementById("bottomInventoryTags");
  const bottomPaletteBtns = document.getElementById("bottomPaletteBtns");

  const gmDrawer = document.getElementById("gmDrawer");
  const closeGmDrawerBtn = document.getElementById("closeGmDrawerBtn");
  const gmSceneBtns = document.getElementById("gmSceneBtns");
  const gmNpcNameInput = document.getElementById("gmNpcNameInput");
  const gmNpcLineInput = document.getElementById("gmNpcLineInput");
  const gmNpcSpeakBtn = document.getElementById("gmNpcSpeakBtn");
  const gmStatSel = document.getElementById("gmStatSel");
  const gmDieSel = document.getElementById("gmDieSel");
  const gmDcInput = document.getElementById("gmDcInput");
  const gmSendCheckBtn = document.getElementById("gmSendCheckBtn");
  const gmClockMinus = document.getElementById("gmClockMinus");
  const gmClockPlus = document.getElementById("gmClockPlus");
  const gmNextPhase = document.getElementById("gmNextPhase");
  const gmClueInput = document.getElementById("gmClueInput");
  const gmClueBtn = document.getElementById("gmClueBtn");
  const gmPrivateNote = document.getElementById("gmPrivateNote");
  const playToast = document.getElementById("playToast");

  let bcChannel = null;
  let timerId = null;
  let hbId = null;
  let elapsedSec = 0;
  let lastAnimatedDiceId = 0;
  let activeLogTab = "public";
  let draftChar = { gender: null, job: null, trait: null, stats: null };
  let session = null; // { mode: 'solo'|'room', code, role, nickname, character, sceneIdx, hp, clues, items, actors, pendingCheck, doomClock, phaseIdx, finished }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1;
  }

  function fmtMod(m) {
    return m >= 0 ? `+${m}` : `${m}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    playToast.textContent = msg;
    playToast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => playToast.classList.remove("is-show"), 2200);
  }

  // 실제 정20면체 인접면 번호표 (테이블탑 표준 d20 기준)
  const D20_ADJ = {
    1: [7, 13, 19], 2: [12, 18, 20], 3: [16, 17, 19], 4: [11, 14, 18],
    5: [13, 15, 18], 6: [9, 14, 16], 7: [1, 15, 17], 8: [10, 16, 20],
    9: [6, 11, 19], 10: [8, 12, 17], 11: [4, 9, 13], 12: [2, 10, 15],
    13: [1, 5, 11], 14: [4, 6, 20], 15: [5, 7, 12], 16: [3, 6, 8],
    17: [3, 7, 10], 18: [2, 4, 5], 19: [1, 3, 9], 20: [2, 8, 14]
  };

  // d6 정육면체 각 면(1~6)이 정면을 향하게 하는 3D 회전 각도 (마주보는 면 합 = 7)
  const D6_FACE_ROT = {
    1: { x: 0, y: 0 },
    2: { x: -90, y: 0 },
    3: { x: 0, y: -90 },
    4: { x: 0, y: 90 },
    5: { x: 90, y: 0 },
    6: { x: 0, y: 180 }
  };

  function getNeighborVals(sides, val, count) {
    if (sides === 20 && D20_ADJ[val]) return D20_ADJ[val];
    const out = [];
    const step = Math.max(1, Math.floor(sides / (count + 1)));
    for (let i = 1; i <= count; i++) {
      let n = ((val - 1 + i * step) % sides) + 1;
      if (n === val) n = (n % sides) + 1;
      out.push(n);
    }
    return out;
  }

  // 진짜 6면 3D d6 정육면체 DOM 생성 (6개 면 전체에 숫자 각인)
  function build3dCubeD6() {
    const tilt = el("div", "dice-3d-tilt");
    const cube = el("div", "dice-3d-cube");
    [1, 2, 3, 4, 5, 6].forEach((n) => {
      const face = el("div", `dice-3d-face face-${n}`, String(n));
      face.dataset.face = String(n);
      cube.appendChild(face);
    });
    tilt.appendChild(cube);
    return { tilt, cube };
  }

  // 다면체 주사위 SVG 생성기 (정면 + 인접면 모두 숫자 각인: d4 · d8 · d10/d100 · d12 · d20)
  function buildPolyDieSvg(sides, centerVal) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    const add = (tag, attrs, textContent) => {
      const node = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      if (textContent !== undefined) node.textContent = String(textContent);
      svg.appendChild(node);
      return node;
    };
    const addNum = (x, y, txt, size, opts = {}) => {
      const attrs = {
        x: String(x),
        y: String(y),
        "text-anchor": "middle",
        "dominant-baseline": "central",
        "font-family": "'Noto Serif KR', Georgia, serif",
        "font-weight": "700",
        "font-size": String(size),
        fill: opts.fill || "#0c0d10",
        opacity: opts.opacity !== undefined ? String(opts.opacity) : "1"
      };
      if (opts.transform) attrs.transform = opts.transform;
      add("text", attrs, txt);
      if (opts.underline && (txt === 6 || txt === 9)) {
        add("line", {
          x1: String(x - 5), y1: String(y + size * 0.44),
          x2: String(x + 5), y2: String(y + size * 0.44),
          stroke: "#0c0d10", "stroke-width": "1.6", "stroke-linecap": "round"
        });
      }
    };

    const val = Math.max(1, Math.min(sides, Number(centerVal) || sides));
    const nb = getNeighborVals(sides, val, 5);

    if (sides === 4) {
      // d4 삼각뿔: 정면 삼각형 + 오른쪽 입체 측면 + 인접 숫자
      add("polygon", { points: "46,8 84,86 8,86", fill: "#e4c278", stroke: "#f2efe9", "stroke-width": "2.2", "stroke-linejoin": "round" });
      add("polygon", { points: "46,8 94,72 84,86", fill: "#a68036", stroke: "#f2efe9", "stroke-width": "2.2", "stroke-linejoin": "round" });
      add("line", { x1: "46", y1: "8", x2: "84", y2: "86", stroke: "rgba(12,13,16,0.4)", "stroke-width": "1.6" });
      addNum(46, 56, val, 26, { fill: "#0c0d10" });
      addNum(23, 78, nb[0], 10, { fill: "#0c0d10", opacity: 0.46, transform: "rotate(-28 23 78)" });
      addNum(69, 78, nb[1], 10, { fill: "#0c0d10", opacity: 0.46, transform: "rotate(28 69 78)" });
      addNum(79, 58, nb[2], 10, { fill: "#0c0d10", opacity: 0.56, transform: "translate(79 58) rotate(56) scale(0.72, 1) translate(-79 -58)" });
    } else if (sides === 8) {
      // d8 팔면체: 정면 정삼각형 + 좌/우/하단 인접 삼각형 모두 숫자 각인
      add("polygon", { points: "50,6 93,50 50,95 7,50", fill: "#c8a252", stroke: "#f2efe9", "stroke-width": "2.2", "stroke-linejoin": "round" });
      add("polygon", { points: "50,6 18,65 7,50", fill: "#d5b061", stroke: "rgba(12,13,16,0.36)", "stroke-width": "1.4" });
      add("polygon", { points: "50,6 93,50 82,65", fill: "#ae883b", stroke: "rgba(12,13,16,0.36)", "stroke-width": "1.4" });
      add("polygon", { points: "18,65 82,65 50,95", fill: "#95722d", stroke: "rgba(12,13,16,0.36)", "stroke-width": "1.4" });
      add("polygon", { points: "50,6 82,65 18,65", fill: "#e6c67e", stroke: "rgba(12,13,16,0.42)", "stroke-width": "1.6" });
      addNum(50, 48, val, 24, { underline: true });
      addNum(24, 44, nb[0], 10.5, { opacity: 0.56, transform: "rotate(-34 24 44)" });
      addNum(76, 44, nb[1], 10.5, { opacity: 0.56, transform: "rotate(34 76 44)" });
      addNum(50, 79, nb[2], 10.5, { opacity: 0.52, transform: "rotate(180 50 79)" });
    } else if (sides === 10 || sides === 100) {
      // d10 / d100 십면체: 정면 연꼴 면 + 좌우/하단 인접면 숫자
      add("polygon", { points: "50,5 92,43 75,85 50,95 25,85 8,43", fill: "#c8a252", stroke: "#f2efe9", "stroke-width": "2.2", "stroke-linejoin": "round" });
      add("polygon", { points: "50,5 27,47 8,43", fill: "#d9b669", stroke: "rgba(12,13,16,0.34)", "stroke-width": "1.4" });
      add("polygon", { points: "50,5 92,43 73,47", fill: "#b28c3f", stroke: "rgba(12,13,16,0.34)", "stroke-width": "1.4" });
      add("polygon", { points: "27,47 50,76 25,85 8,43", fill: "#bd9647", stroke: "rgba(12,13,16,0.34)", "stroke-width": "1.4" });
      add("polygon", { points: "73,47 92,43 75,85 50,76", fill: "#9b7831", stroke: "rgba(12,13,16,0.34)", "stroke-width": "1.4" });
      add("polygon", { points: "50,5 73,47 50,76 27,47", fill: "#e6c67e", stroke: "rgba(12,13,16,0.42)", "stroke-width": "1.6" });
      const fs = sides === 100 ? 17 : 22;
      addNum(50, 45, val, fs, { underline: true });
      addNum(26, 36, nb[0], 9.5, { opacity: 0.54, transform: "rotate(-28 26 36)" });
      addNum(74, 36, nb[1], 9.5, { opacity: 0.54, transform: "rotate(28 74 36)" });
      addNum(28, 67, nb[2], 9.5, { opacity: 0.5, transform: "rotate(22 28 67)" });
      addNum(72, 67, nb[3], 9.5, { opacity: 0.5, transform: "rotate(-22 72 67)" });
    } else if (sides === 12) {
      // d12 십이면체: 정면 정오각형 + 둘러싼 5개 인접 오각형 면 숫자
      add("polygon", { points: "50,4 78,13 95,37 95,63 78,87 50,96 22,87 5,63 5,37 22,13", fill: "#c8a252", stroke: "#f2efe9", "stroke-width": "2.2", "stroke-linejoin": "round" });
      add("polygon", { points: "50,4 78,13 76,41 50,22", fill: "#d9b76a", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "50,4 50,22 24,41 22,13", fill: "#e0be72", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "95,37 95,63 78,87 66,72 76,41", fill: "#a88338", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "5,37 24,41 34,72 22,87 5,63", fill: "#c19a4b", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "34,72 66,72 78,87 50,96 22,87", fill: "#96722c", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "50,22 76,41 66,72 34,72 24,41", fill: "#e7c780", stroke: "rgba(12,13,16,0.44)", "stroke-width": "1.7" });
      addNum(50, 50, val, 23, { underline: true });
      addNum(34, 21, nb[0], 9.5, { opacity: 0.54, transform: "rotate(-26 34 21)" });
      addNum(66, 21, nb[1], 9.5, { opacity: 0.54, transform: "rotate(26 66 21)" });
      addNum(15, 57, nb[2], 9.5, { opacity: 0.52, transform: "rotate(-62 15 57)" });
      addNum(85, 57, nb[3], 9.5, { opacity: 0.52, transform: "rotate(62 85 57)" });
      addNum(50, 84, nb[4], 9.5, { opacity: 0.52 });
    } else {
      // d20 정20면체: 정면 정삼각형 + 인접 3개 삼각형(실제 d20 인접 번호) + 입체 음영
      add("polygon", { points: "50,4 91,27 91,73 50,96 9,73 9,27", fill: "#c8a252", stroke: "#f2efe9", "stroke-width": "2.2", "stroke-linejoin": "round" });
      add("polygon", { points: "50,4 50,18 9,27", fill: "#e2c177", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "50,4 91,27 50,18", fill: "#d0ab5d", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "50,18 20,69 9,27", fill: "#d6b264", stroke: "rgba(12,13,16,0.36)", "stroke-width": "1.4" });
      add("polygon", { points: "50,18 91,27 80,69", fill: "#b38d3f", stroke: "rgba(12,13,16,0.36)", "stroke-width": "1.4" });
      add("polygon", { points: "9,27 20,69 9,73", fill: "#be9849", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "91,27 91,73 80,69", fill: "#9e7a31", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "9,73 20,69 50,96", fill: "#aa8439", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "91,73 50,96 80,69", fill: "#8f6c28", stroke: "rgba(12,13,16,0.32)", "stroke-width": "1.3" });
      add("polygon", { points: "20,69 80,69 50,96", fill: "#a27d34", stroke: "rgba(12,13,16,0.36)", "stroke-width": "1.4" });
      add("polygon", { points: "50,18 80,69 20,69", fill: "#e8c881", stroke: "rgba(12,13,16,0.45)", "stroke-width": "1.7" });
      addNum(50, 52, val, 21.5, { underline: true });
      addNum(26, 40, nb[0], 10.5, { opacity: 0.58, transform: "rotate(-32 26 40)" });
      addNum(74, 40, nb[1], 10.5, { opacity: 0.58, transform: "rotate(32 74 40)" });
      addNum(50, 80, nb[2], 10.5, { opacity: 0.56, transform: "rotate(180 50 80)" });
    }
    return svg;
  }

  // ---- Shared 3D Polyhedral Dice Animation + Wooden Dice Roll SFX ----
  function playSharedDiceMotion(who, label, sides, finalVal, outcomeText, tone = "normal") {
    return new Promise((resolve) => {
      sharedDiceSvg.textContent = "";
      sharedDiceCube.hidden = true;
      sharedDiceVisual.dataset.sides = String(sides);
      sharedDiceWho.textContent = `${who} · ${label}`;
      sharedDiceResult.textContent = "주사위 굴리는 중...";
      sharedDiceCard.className = "dice-stage-card";
      sharedDiceVisual.classList.remove("is-landed", "is-rolling", "is-cube-3d");
      sharedDiceOverlay.classList.add("is-active");

      if (window.TaleMoaSFX && window.TaleMoaSFX.playDiceRoll) {
        window.TaleMoaSFX.playDiceRoll(tone);
      }

      // d6는 진짜 6면 3D 정육면체 큐브가 실제로 굴러 목표 면에 착지!
      if (sides === 6) {
        sharedDiceVisual.classList.add("is-cube-3d");
        const { tilt, cube } = build3dCubeD6();
        sharedDiceSvg.appendChild(tilt);
        const faceIdx = Math.max(1, Math.min(6, Number(finalVal) || 1));
        const target = D6_FACE_ROT[faceIdx] || { x: 0, y: 0 };
        const startX = target.x + 720 + (Math.random() > 0.5 ? 115 : -115);
        const startY = target.y + 720 + (Math.random() > 0.5 ? 140 : -140);
        cube.style.transition = "none";
        cube.style.transform = `rotateX(${startX}deg) rotateY(${startY}deg)`;
        void cube.offsetWidth; // reflow 강제 후 실제 3D 회전 시작
        sharedDiceVisual.classList.add("is-rolling");
        cube.style.transition = "transform 0.66s cubic-bezier(0.16, 0.88, 0.24, 1.03)";
        cube.style.transform = `rotateX(${target.x}deg) rotateY(${target.y}deg)`;

        setTimeout(() => {
          sharedDiceVisual.classList.remove("is-rolling");
          sharedDiceVisual.classList.add("is-landed");
          sharedDiceResult.textContent = outcomeText;
          if (tone === "crit") sharedDiceCard.classList.add("is-crit");
          if (tone === "fail") sharedDiceCard.classList.add("is-fail");
          setTimeout(() => {
            sharedDiceOverlay.classList.remove("is-active");
            resolve();
          }, 860);
        }, 680);
        return;
      }

      // d4 · d8 · d10 · d12 · d20 · d100: 정면 + 인접면 숫자 모두 회전 갱신 후 착지
      sharedDiceSvg.appendChild(buildPolyDieSvg(sides, rollDie(sides)));
      sharedDiceVisual.classList.add("is-rolling");

      let t = 0;
      const iv = setInterval(() => {
        t += 1;
        sharedDiceSvg.textContent = "";
        if (t >= 9) {
          clearInterval(iv);
          sharedDiceSvg.appendChild(buildPolyDieSvg(sides, finalVal));
          sharedDiceVisual.classList.remove("is-rolling");
          sharedDiceVisual.classList.add("is-landed");
          sharedDiceResult.textContent = outcomeText;
          if (tone === "crit") sharedDiceCard.classList.add("is-crit");
          if (tone === "fail") sharedDiceCard.classList.add("is-fail");
          setTimeout(() => {
            sharedDiceOverlay.classList.remove("is-active");
            resolve();
          }, 860);
        } else {
          sharedDiceSvg.appendChild(buildPolyDieSvg(sides, rollDie(sides)));
        }
      }, 65);
    });
  }

  // ---- Local multi-tab room storage + stale cleanup ----
  function readLocalRooms() {
    try { return JSON.parse(localStorage.getItem(LOCAL_ROOMS_KEY) || "{}"); } catch { return {}; }
  }
  function writeLocalRooms(r) {
    try { localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(r)); } catch {}
  }
  function pruneStaleRooms() {
    const rooms = readLocalRooms();
    const now = Date.now();
    let changed = false;
    Object.keys(rooms).forEach((code) => {
      const rm = rooms[code];
      if (!rm || !Array.isArray(rm.players)) { delete rooms[code]; changed = true; return; }
      const alive = rm.players.filter((p) => !p.lastSeen || now - p.lastSeen < 35000);
      if (alive.length !== rm.players.length) { rm.players = alive; changed = true; }
      if (rm.players.length === 0) { delete rooms[code]; changed = true; }
    });
    if (changed) writeLocalRooms(rooms);
    return rooms;
  }

  function renderEntryOpenRooms() {
    const rooms = pruneStaleRooms();
    entryOpenRooms.textContent = "";
    const list = Object.values(rooms);
    if (list.length === 0) {
      entryOpenRooms.appendChild(el("p", "muted-small", "현재 열려 있는 방이 없습니다. 새 실시간 방을 열어 보세요."));
      return;
    }
    list.forEach((rm) => {
      const card = el("div", "open-room-card");
      const info = el("div");
      info.appendChild(el("strong", "", `${rm.room.room_code} · ${rm.room.scenario_title}`));
      info.appendChild(el("div", "muted-small", `호스트: ${rm.room.host_name} · 현재 ${rm.players.length}명`));
      card.appendChild(info);
      const btn = el("button", "btn btn-primary btn-sm", "바로 입장");
      btn.type = "button";
      btn.addEventListener("click", () => {
        entryJoinCodeInput.value = rm.room.room_code;
        entryJoinRoomBtn.click();
      });
      card.appendChild(btn);
      entryOpenRooms.appendChild(card);
    });
  }

  // ---- Entry Gate Init ----
  function initEntryGate() {
    sessionTitle.textContent = currentScenario.title;
    entryTitle.textContent = currentScenario.title;
    entrySummary.textContent = blueprint.intro || currentScenario.summary || "";
    const tbl = getGenreTables(currentScenario.genre);
    entryJobKind.textContent = tbl.jobKind;
    entryStatsGrid.textContent = "";
    tbl.stats.forEach((st) => {
      const c = el("div", "rolled-stat-card");
      c.appendChild(el("span", "rs-name", st.label));
      c.appendChild(el("span", "rs-val", "?"));
      c.appendChild(el("span", "rs-mod", "1d20 대기"));
      entryStatsGrid.appendChild(c);
    });

    if (blueprint.mode === "MM") {
      entrySoloFields.querySelector(".entry-dice-rows").hidden = true;
      entryStatsGrid.hidden = true;
      entryRollAllBtn.hidden = true;
      entryStartSoloBtn.disabled = false;
      entryStartSoloBtn.textContent = "머더 미스터리 솔로 세션 시작";
    }

    if (roomParam) {
      switchEntryMode("room");
      entryJoinCodeInput.value = roomParam;
    } else if (modeParam === "room") {
      switchEntryMode("room");
    } else {
      switchEntryMode("solo");
    }
    renderEntryOpenRooms();
  }

  function switchEntryMode(m) {
    entryTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.entryMode === m));
    entrySoloFields.hidden = m !== "solo";
    entryRoomFields.hidden = m !== "room";
    if (m === "room") renderEntryOpenRooms();
  }
  entryTabs.forEach((t) => t.addEventListener("click", () => switchEntryMode(t.dataset.entryMode)));

  function updateSoloStartBtn() {
    if (blueprint.mode === "MM") return;
    const ok = Boolean(draftChar.gender && draftChar.job && draftChar.trait && draftChar.stats);
    entryStartSoloBtn.disabled = !ok;
    entryStartSoloBtn.textContent = ok ? "이 캐릭터로 테이블 입장" : "4개 주사위를 모두 굴려주세요";
  }

  async function rollSoloGender(animate = true) {
    const d = rollDie(6);
    const g = d <= 3 ? "남성" : "여성";
    if (animate) await playSharedDiceMotion("캐릭터 생성", "성별 (1d6)", 6, d, `GM 선언: ${g}`);
    draftChar.gender = g;
    entryGenderVal.textContent = `[1d6=${d}] → ${draftChar.gender}`;
    updateSoloStartBtn();
  }
  async function rollSoloJob(animate = true) {
    const tbl = getGenreTables(currentScenario.genre);
    const d = rollDie(6);
    const j = tbl.jobs[d - 1];
    if (animate) await playSharedDiceMotion("캐릭터 생성", `${tbl.jobKind} (1d6)`, 6, d, `GM 선언: ${j}`);
    draftChar.job = j;
    entryJobVal.textContent = `[1d6=${d}] → ${draftChar.job}`;
    updateSoloStartBtn();
  }
  async function rollSoloTrait(animate = true) {
    const tbl = getGenreTables(currentScenario.genre);
    const d = rollDie(6);
    const tr = tbl.traits[d - 1];
    if (animate) await playSharedDiceMotion("캐릭터 생성", "보유 특기 (1d6)", 6, d, `GM 선언: ${tr}`);
    draftChar.trait = tr;
    entryTraitVal.textContent = `[1d6=${d}] → ${draftChar.trait}`;
    updateSoloStartBtn();
  }
  async function rollSoloStats(animate = true) {
    const tbl = getGenreTables(currentScenario.genre);
    const rolled = tbl.stats.map((st) => {
      const val = rollDie(20);
      return { ...st, val, mod: Math.floor((val - 10) / 2) };
    });
    const best = rolled.reduce((a, b) => (b.val > a.val ? b : a), rolled[0]);
    if (animate) {
      await playSharedDiceMotion(
        "캐릭터 생성",
        "능력치 4종 (1d20 × 4)",
        20,
        best.val,
        rolled.map((r) => `${r.label.split("(")[0]} ${r.val}`).join(" · "),
        best.val >= 18 ? "crit" : "normal"
      );
    }
    draftChar.stats = {};
    entryStatsGrid.textContent = "";
    rolled.forEach((r) => {
      draftChar.stats[r.key] = { label: r.label, val: r.val, mod: r.mod };
      const c = el("div", "rolled-stat-card");
      c.appendChild(el("span", "rs-name", r.label));
      c.appendChild(el("span", "rs-val", String(r.val)));
      c.appendChild(el("span", "rs-mod", `보정 ${fmtMod(r.mod)}`));
      entryStatsGrid.appendChild(c);
    });
    updateSoloStartBtn();
  }

  entryRollGenderBtn.addEventListener("click", () => rollSoloGender(true));
  entryRollJobBtn.addEventListener("click", () => rollSoloJob(true));
  entryRollTraitBtn.addEventListener("click", () => rollSoloTrait(true));
  entryRollStatsBtn.addEventListener("click", () => rollSoloStats(true));
  entryRollAllBtn.addEventListener("click", async () => {
    await rollSoloGender(false);
    await rollSoloJob(false);
    await rollSoloTrait(false);
    await rollSoloStats(true);
  });

  // ---- Start Tabletop Workspace ----
  function enterTabletop(sess) {
    session = sess;
    entryGate.hidden = true;
    stageMain.hidden = false;
    centerStage.dataset.genre = currentScenario.genre;

    sessionCodePill.textContent = sess.mode === "room" ? sess.code : "SOLO";
    sessionModePill.textContent = sess.mode === "room" ? (sess.role === "GM" ? "실시간 방 · GM" : "실시간 방 · 플레이어") : "솔로 테이블";
    copyRoomLinkBtn.hidden = sess.mode !== "room";
    toggleGmDrawerBtn.hidden = sess.role !== "GM";

    // Build GM scene switcher buttons
    gmSceneBtns.textContent = "";
    const scenes = blueprint.scenes || [{ name: "1장 · 사건 현장", desc: blueprint.intro }];
    scenes.forEach((sc, idx) => {
      const b = el("button", "btn btn-sm", `${idx + 1}. ${sc.name}`);
      b.type = "button";
      b.style.justifyContent = "flex-start";
      b.addEventListener("click", () => gmSwitchScene(idx));
      gmSceneBtns.appendChild(b);
    });
    gmPrivateNote.textContent = blueprint.truth || `오프닝: ${blueprint.intro}`;

    // Start elapsed timer
    elapsedSec = 0;
    clearInterval(timerId);
    timerId = setInterval(() => {
      elapsedSec += 1;
      const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
      const ss = String(elapsedSec % 60).padStart(2, "0");
      const pName = PHASES[(session.phaseIdx || 0) % PHASES.length];
      sessionTimerPill.textContent = `${pName} · ${mm}:${ss}`;
    }, 1000);

    renderAllPanels();
  }

  function renderAllPanels() {
    if (!session) return;
    const isRoom = session.mode === "room";
    let roomData = null;
    let players = [];
    let messages = [];

    if (isRoom) {
      const rooms = readLocalRooms();
      const rm = rooms[session.code];
      if (!rm) return;
      roomData = rm.room;
      players = rm.players || [];
      messages = rm.messages || [];
      session.sceneIdx = roomData.scene_idx || 0;
      session.doomClock = roomData.doom_clock || 1;
      session.phaseIdx = roomData.phase_idx || 0;
      session.clues = roomData.revealed_clues || [];
      session.pendingCheck = roomData.pending_roll || null;
      session.actors = roomData.actors || [];

      // Trigger shared 3D dice animation if a new dice event arrived from ANY participant!
      if (roomData.last_dice && roomData.last_dice.id > lastAnimatedDiceId) {
        lastAnimatedDiceId = roomData.last_dice.id;
        const d = roomData.last_dice;
        playSharedDiceMotion(d.who, d.label, d.sides, d.val, d.outcome, d.tone);
      }
    } else {
      players = [
        { client_id: "gm", nickname: "로컬 GM", role: "GM", hp: 10 },
        { client_id: clientId, nickname: session.nickname, role: "PLAYER", hp: session.hp, character_json: session.character }
      ];
      messages = session.logs;
    }

    // 1. Doom pips
    const pips = sessionDoomPips.querySelectorAll(".doom-pip");
    pips.forEach((pip, idx) => {
      pip.className = "doom-pip";
      if (idx < (session.doomClock || 1)) pip.classList.add(session.doomClock >= 4 ? "is-danger" : "is-lit");
    });

    // 2. Left panel: Party & Clues
    partyList.textContent = "";
    const prevTarget = whisperTargetSel.value;
    whisperTargetSel.textContent = "";
    players.forEach((pl) => {
      const card = el("div", "party-card");
      const av = el("div", pl.role === "GM" ? "party-portrait is-gm" : "party-portrait", pl.role === "GM" ? "GM" : pl.nickname.slice(0, 1));
      card.appendChild(av);
      const info = el("div", "party-info");
      info.appendChild(el("span", "party-name", `${pl.nickname}${pl.client_id === clientId ? " (나)" : ""}`));
      const sub = pl.role === "GM"
        ? "진행자 (GM)"
        : (pl.character_json ? `${pl.character_json.gender} · ${pl.character_json.job}` : "플레이어");
      info.appendChild(el("span", "party-sub", sub));
      if (pl.role !== "GM") {
        const bar = el("div", "vital-bar");
        const fill = el("div", "vital-bar-fill");
        const hpVal = typeof pl.hp === "number" ? pl.hp : session.hp;
        fill.style.width = `${Math.max(0, Math.min(100, hpVal * 10))}%`;
        bar.appendChild(fill);
        info.appendChild(bar);
      }
      card.appendChild(info);
      partyList.appendChild(card);

      if (pl.client_id !== clientId) {
        const opt = document.createElement("option");
        opt.value = pl.nickname;
        opt.textContent = pl.nickname;
        whisperTargetSel.appendChild(opt);
      }
    });
    if (prevTarget) whisperTargetSel.value = prevTarget;

    stageClueList.textContent = "";
    if (!session.clues || session.clues.length === 0) {
      stageClueList.appendChild(el("p", "muted-small", "아직 공개된 단서가 없습니다."));
    } else {
      session.clues.forEach((c, idx) => stageClueList.appendChild(el("div", "clue-card-item", `#${idx + 1}  ${c}`)));
    }

    // 3. Center stage: Scene, Actors, Narration, Action Area
    const scenes = blueprint.scenes || [{ name: currentScenario.title, desc: blueprint.intro, choices: [] }];
    const sc = scenes[session.sceneIdx] || scenes[0];
    stageSceneBadge.textContent = `SCENE 0${(session.sceneIdx || 0) + 1}`;
    stageLocationText.textContent = `${currentScenario.genre} · ${currentScenario.type}`;
    stageSceneTitle.textContent = sc.name;
    stageNarration.textContent = sc.desc;

    stageActors.textContent = "";
    const defaultActors = blueprint.mode === "MM"
      ? (blueprint.suspects || []).map((sp) => ({ name: sp.name, role: "용의자" }))
      : [{ name: "현장 인물", role: "NPC" }];
    const actorList = (session.actors && session.actors.length > 0) ? session.actors : defaultActors;
    actorList.forEach((ac) => {
      const card = el("div", "actor-card");
      card.appendChild(el("div", "actor-sigil", ac.name.slice(0, 1)));
      const meta = el("div");
      meta.appendChild(el("span", "actor-name", ac.name));
      meta.appendChild(el("span", "actor-role", ac.role || "등장인물"));
      card.appendChild(meta);
      stageActors.appendChild(card);
    });

    stageActionArea.textContent = "";
    if (session.pendingCheck && session.role !== "GM") {
      const pc = session.pendingCheck;
      const box = el("div", "room-pending-roll");
      box.appendChild(el("span", "", `[GM 판정 요청] ${pc.statLabel} (${pc.dieLabel} · 기준 ${pc.targetDc || 12} 이상)`));
      const rb = el("button", "btn btn-primary btn-sm", `${pc.dieLabel} 주사위 굴리기`);
      rb.type = "button";
      rb.addEventListener("click", () => executePendingRoll());
      box.appendChild(rb);
      stageActionArea.appendChild(box);
    } else if (session.mode === "solo" && !session.finished && Array.isArray(sc.choices)) {
      const row = el("div", "play-choices");
      sc.choices.forEach((choiceTxt) => {
        const b = el("button", "play-choice-btn", choiceTxt);
        b.type = "button";
        b.addEventListener("click", () => handlePlayerAction(choiceTxt));
        row.appendChild(b);
      });
      stageActionArea.appendChild(row);
    }

    // 4. Right panel: Logs & Whispers
    publicLogFeed.textContent = "";
    whisperLogFeed.textContent = "";
    messages.forEach((m) => {
      if (m.kind === "whisper") {
        const toName = m.meta_json?.to || "";
        if (m.sender_name !== session.nickname && toName !== session.nickname && session.role !== "GM") return;
        const box = el("div", "play-msg play-msg-gm");
        box.appendChild(el("span", "play-msg-sender", `밀담 · ${m.sender_name} → ${toName}`));
        box.appendChild(document.createTextNode(m.content));
        whisperLogFeed.appendChild(box);
      } else {
        const cls = m.sender_role === "DICE" ? "dice" : (m.sender_role === "GM" || m.sender_role === "NPC" ? "gm" : (m.sender_role === "SYSTEM" ? "ending" : "player"));
        const box = el("div", `play-msg play-msg-${cls}`);
        box.appendChild(el("span", "play-msg-sender", m.sender_role === "NPC" ? `NPC · ${m.sender_name}` : m.sender_name));
        box.appendChild(document.createTextNode(m.content));
        publicLogFeed.appendChild(box);
      }
    });
    publicLogFeed.scrollTop = publicLogFeed.scrollHeight;
    whisperLogFeed.scrollTop = whisperLogFeed.scrollHeight;

    // 5. Bottom Dock: My Character Sheet & Inventory
    bottomCharName.textContent = session.nickname;
    if (session.role === "GM") {
      bottomCharMeta.textContent = "진행자 (GM) · 우측 상단 GM 컨트롤로 장면 전환과 NPC 조작";
      bottomStatsRow.textContent = "";
      bottomInventoryTags.textContent = "";
      bottomInventoryTags.appendChild(el("span", "module-tag", "GM 권한 활성"));
    } else if (session.character) {
      bottomCharMeta.textContent = `${session.character.gender} · ${session.character.job} · ${blueprint.vitalName || "HP"} ${session.hp}/10`;
      bottomStatsRow.textContent = "";
      Object.values(session.character.stats || {}).forEach((st) => {
        bottomStatsRow.appendChild(el("span", "stat-chip", `${st.label} ${st.val}(${fmtMod(st.mod)})`));
      });
      bottomInventoryTags.textContent = "";
      if (session.character.trait) bottomInventoryTags.appendChild(el("span", "module-tag", `특기: ${session.character.trait}`));
      (session.items || []).forEach((it) => bottomInventoryTags.appendChild(el("span", "module-tag", it)));
    } else {
      bottomCharMeta.textContent = "머더 미스터리 참가자";
      bottomStatsRow.textContent = "";
      bottomInventoryTags.textContent = "";
      if (blueprint.role) bottomInventoryTags.appendChild(el("span", "module-tag", blueprint.role.slice(0, 36)));
    }
  }

  // ---- Room helpers ----
  function syncLocalRoom(mutator) {
    if (!session || session.mode !== "room") return;
    const rooms = readLocalRooms();
    const rm = rooms[session.code];
    if (!rm) return;
    mutator(rm);
    writeLocalRooms(rooms);
    if (bcChannel) bcChannel.postMessage({ type: "sync", code: session.code });
    renderAllPanels();
  }

  function addMessage(senderName, senderRole, content, kind = "chat", meta = null) {
    const msg = { id: Date.now(), sender_name: senderName, sender_role: senderRole, kind, content, meta_json: meta };
    if (session.mode === "room") {
      syncLocalRoom((rm) => rm.messages.push(msg));
    } else {
      session.logs.push(msg);
      renderAllPanels();
    }
  }

  // ---- Solo Start ----
  entryStartSoloBtn.addEventListener("click", () => {
    const nick = entryCharName.value.trim() || "모험가";
    const charObj = blueprint.mode === "TRPG" ? { ...draftChar } : null;
    enterTabletop({
      mode: "solo",
      code: "SOLO",
      role: "PLAYER",
      nickname: nick,
      character: charObj,
      sceneIdx: 0,
      hp: 10,
      clues: [],
      items: [],
      actors: [],
      pendingCheck: null,
      doomClock: 1,
      phaseIdx: 1,
      finished: false,
      logs: [{ id: Date.now(), sender_name: "로컬 GM", sender_role: "GM", kind: "chat", content: `${blueprint.intro}\n\n▶ 지금 당신은 무엇을 하시겠습니까?` }]
    });
  });

  // ---- Room Create & Join ----
  function connectBc(code) {
    if (bcChannel) bcChannel.close();
    if (typeof BroadcastChannel !== "undefined") {
      bcChannel = new BroadcastChannel("talemoa-vtt-rooms");
      bcChannel.onmessage = (ev) => { if (ev.data && ev.data.code === code) renderAllPanels(); };
    }
    clearInterval(hbId);
    hbId = setInterval(() => {
      if (!session || session.mode !== "room") return;
      const rooms = readLocalRooms();
      const me = rooms[session.code]?.players.find((p) => p.client_id === clientId);
      if (me) { me.lastSeen = Date.now(); writeLocalRooms(rooms); }
    }, 10000);
  }

  entryCreateRoomBtn.addEventListener("click", () => {
    const nick = entryNickInput.value.trim() || "호스트";
    const role = entryRoleSelect.value;
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "TM-";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    const rooms = readLocalRooms();
    rooms[code] = {
      room: {
        room_code: code,
        scenario_id: currentScenario.id,
        scenario_title: currentScenario.title,
        scenario_type: currentScenario.type,
        host_name: nick,
        doom_clock: 1,
        phase_idx: 0,
        scene_idx: 0,
        revealed_clues: [],
        pending_roll: null,
        actors: [],
        last_dice: null
      },
      players: [{ client_id: clientId, nickname: nick, role, hp: 10, character_json: null, lastSeen: Date.now() }],
      messages: [{ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", kind: "chat", content: `${nick}님이 [${currentScenario.title}] 실시간 테이블(${code})을 열었습니다.` }]
    };
    writeLocalRooms(rooms);
    connectBc(code);
    enterTabletop({ mode: "room", code, role, nickname: nick, character: null, sceneIdx: 0, hp: 10, clues: [], items: [], actors: [], pendingCheck: null, doomClock: 1, phaseIdx: 0, finished: false, logs: [] });
    if (role === "GM") gmDrawer.hidden = false;
  });

  entryJoinRoomBtn.addEventListener("click", () => {
    const nick = entryNickInput.value.trim() || "플레이어";
    const role = entryRoleSelect.value;
    const code = entryJoinCodeInput.value.trim().toUpperCase();
    const rooms = pruneStaleRooms();
    const rm = rooms[code];
    if (!rm) {
      entryRoomMsg.textContent = `방 코드 '${code}'를 찾을 수 없습니다.`;
      entryRoomMsg.style.color = "#f87171";
      return;
    }
    currentScenario = resolveScenario(rm.room.scenario_id);
    blueprint = (window.TALEMOA_STORIES && window.TALEMOA_STORIES[currentScenario.id]) || buildFallbackStory(currentScenario);
    sessionTitle.textContent = currentScenario.title;

    // Auto-roll hidden table character if joining as PLAYER
    const tbl = getGenreTables(currentScenario.genre);
    const charObj = role === "PLAYER" ? {
      gender: rollDie(6) <= 3 ? "남성" : "여성",
      job: tbl.jobs[rollDie(6) - 1],
      trait: tbl.traits[rollDie(6) - 1],
      stats: Object.fromEntries(tbl.stats.map((st) => {
        const v = rollDie(20);
        return [st.key, { label: st.label, val: v, mod: Math.floor((v - 10) / 2) }];
      }))
    } : null;

    const existing = rm.players.find((p) => p.client_id === clientId);
    if (existing) { existing.nickname = nick; existing.role = role; existing.character_json = charObj; existing.lastSeen = Date.now(); }
    else rm.players.push({ client_id: clientId, nickname: nick, role, hp: 10, character_json: charObj, lastSeen: Date.now() });
    rm.messages.push({ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", kind: "chat", content: `${nick}님이 ${role === "GM" ? "GM" : "플레이어"}로 테이블에 합류했습니다.` });
    writeLocalRooms(rooms);
    connectBc(code);
    if (bcChannel) bcChannel.postMessage({ type: "sync", code });
    enterTabletop({ mode: "room", code, role, nickname: nick, character: charObj, sceneIdx: rm.room.scene_idx || 0, hp: 10, clues: [], items: [], actors: [], pendingCheck: null, doomClock: 1, phaseIdx: 0, finished: false, logs: [] });
  });

  // ---- Action & Dice Execution ----
  function handlePlayerAction(text) {
    if (!session || !text.trim()) return;
    addMessage(session.nickname, session.role, text.trim());

    if (session.mode === "solo" && blueprint.mode === "TRPG" && !session.finished) {
      const wantsTalk = /묻|대화|말|설득|거래|끼어들|붙여/.test(text);
      const wantsMove = /올라|이동|진입|들어간|옮긴|건넌|골목|광장/.test(text);
      const wantsResolve = /해결|건넌|뒤집|탈출|마무리/.test(text);
      const key = wantsTalk ? "talk" : (wantsMove || wantsResolve ? "act" : "investigate");
      const st = session.character?.stats?.[key] || { label: "관찰(PER)", mod: 0 };
      session.pendingCheck = { statLabel: st.label, dieSides: 20, dieLabel: "1d20", targetDc: 11, bonus: st.mod, wantsMove, wantsResolve };
      addMessage("로컬 GM", "GM", `[판정 요청] "${text.trim()}" — ${st.label} 1d20 (기준 11 이상 · 보정 ${fmtMod(st.mod)}) 주사위를 굴려 주세요!`);
    }
  }

  async function executePendingRoll() {
    if (!session || !session.pendingCheck) return;
    const pc = session.pendingCheck;
    const val = rollDie(pc.dieSides);
    const bonus = pc.bonus || 0;
    const total = val + bonus;
    const dc = pc.targetDc || 12;
    const ok = total >= dc;
    const tone = (val === 20 || total >= dc + 5) ? "crit" : (!ok ? "fail" : "normal");
    const outcome = `합계 ${total} (기준 ${dc}+) → ${ok ? "성공!" : "실패!"}`;

    if (session.mode === "room") {
      const diceId = Date.now();
      lastAnimatedDiceId = diceId;
      syncLocalRoom((rm) => {
        rm.room.pending_roll = null;
        rm.room.last_dice = { id: diceId, who: session.nickname, label: `${pc.dieLabel} ${pc.statLabel}`, sides: pc.dieSides, val, outcome, tone };
      });
      await playSharedDiceMotion(session.nickname, `${pc.dieLabel} ${pc.statLabel}`, pc.dieSides, val, outcome, tone);
      addMessage(session.nickname, "DICE", `${pc.statLabel} (${pc.dieLabel}, 기준 ${dc}+): [${val}] ${fmtMod(bonus)} = ${total} → ${ok ? "성공" : "실패"}!`);
      return;
    }

    session.pendingCheck = null;
    await playSharedDiceMotion(session.nickname, `${pc.dieLabel} ${pc.statLabel}`, pc.dieSides, val, outcome, tone);
    addMessage(session.nickname, "DICE", `${pc.statLabel} (${pc.dieLabel}, 기준 ${dc}+): [${val}] ${fmtMod(bonus)} = ${total} → ${ok ? "성공" : "실패"}!`);

    const sc = blueprint.scenes[session.sceneIdx];
    const isFinal = session.sceneIdx === blueprint.scenes.length - 1;
    if (isFinal && pc.wantsResolve) {
      session.finished = true;
      addMessage("로컬 GM", "SYSTEM", ok ? blueprint.endingTrue : blueprint.endingNormal);
    } else if (pc.wantsMove && !isFinal) {
      session.sceneIdx += 1;
      addMessage("로컬 GM", "GM", `[장면 전환] ${blueprint.scenes[session.sceneIdx].name}\n${blueprint.scenes[session.sceneIdx].desc}`);
    } else if (ok) {
      if (sc.clue && !session.clues.includes(sc.clue)) {
        session.clues.push(sc.clue);
        if (window.TaleMoaSFX) window.TaleMoaSFX.playChime();
        addMessage("로컬 GM", "GM", `단서 확보: [${sc.clue}]`);
      }
      if (sc.item && !session.items.includes(sc.item)) session.items.push(sc.item);
    } else {
      const dmg = rollDie(4);
      session.hp = Math.max(1, session.hp - dmg);
      addMessage("로컬 GM", "GM", `예상치 못한 변수로 ${blueprint.vitalName || "HP"} -${dmg} (현재 ${session.hp}/10). 하지만 이야기는 계속됩니다.`);
    }
    renderAllPanels();
  }

  // ---- Chat Palette (Broadcasts 3D Dice Motion to ALL participants!) ----
  bottomPaletteBtns.addEventListener("click", async (e) => {
    const btn = e.target.closest(".palette-btn");
    if (!btn || !session) return;
    const sides = Number(btn.dataset.die);
    const stat = btn.dataset.stat;
    const val = rollDie(sides);
    const tone = (sides === 20 && val === 20) ? "crit" : ((sides === 20 && val === 1) ? "fail" : "normal");
    const outcome = `결과: [${val}]`;
    if (session.mode === "room") {
      const diceId = Date.now();
      lastAnimatedDiceId = diceId;
      syncLocalRoom((rm) => {
        rm.room.last_dice = { id: diceId, who: session.nickname, label: `1d${sides} ${stat}`, sides, val, outcome, tone };
      });
    }
    await playSharedDiceMotion(session.nickname, `1d${sides} ${stat}`, sides, val, outcome, tone);
    addMessage(session.nickname, "DICE", `[팔레트] ${stat} (1d${sides}) → [${val}]`);
  });

  // ---- GM Drawer Controls (Scene Switch · NPC Speech · Check Request · Clue · Clock) ----
  function gmSwitchScene(idx) {
    if (!session) return;
    const sc = (blueprint.scenes || [])[idx];
    if (!sc) return;
    if (session.mode === "room") {
      syncLocalRoom((rm) => { rm.room.scene_idx = idx; });
    } else {
      session.sceneIdx = idx;
      renderAllPanels();
    }
    addMessage(session.nickname, "GM", `[장면 전환] ${sc.name}\n${sc.desc}`);
    showToast(`장면 ${idx + 1}로 전환했습니다.`);
  }

  gmNpcSpeakBtn.addEventListener("click", () => {
    const npc = gmNpcNameInput.value.trim();
    const line = gmNpcLineInput.value.trim();
    if (!npc || !line || !session) return;
    gmNpcLineInput.value = "";
    if (session.mode === "room") {
      syncLocalRoom((rm) => {
        if (!rm.room.actors.some((a) => a.name === npc)) rm.room.actors.push({ name: npc, role: "등장 NPC" });
      });
    }
    addMessage(npc, "NPC", line);
  });

  gmSendCheckBtn.addEventListener("click", () => {
    if (!session || session.mode !== "room") return;
    const statLabel = gmStatSel.value;
    const dieSides = Number(gmDieSel.value);
    const targetDc = Number(gmDcInput.value) || 12;
    const pr = { id: Date.now(), statLabel, dieSides, dieLabel: `1d${dieSides}`, targetDc };
    syncLocalRoom((rm) => { rm.room.pending_roll = pr; });
    addMessage(session.nickname, "GM", `[판정 요청] ${statLabel} (1d${dieSides}, 기준 ${targetDc} 이상) 주사위를 굴려 주세요!`);
  });

  gmClockMinus.addEventListener("click", () => syncLocalRoom((rm) => { rm.room.doom_clock = Math.max(1, (rm.room.doom_clock || 1) - 1); }));
  gmClockPlus.addEventListener("click", () => {
    syncLocalRoom((rm) => { rm.room.doom_clock = Math.min(4, (rm.room.doom_clock || 1) + 1); });
    if (window.TaleMoaSFX) window.TaleMoaSFX.playWarn();
  });
  gmNextPhase.addEventListener("click", () => {
    elapsedSec = 0;
    syncLocalRoom((rm) => { rm.room.phase_idx = ((rm.room.phase_idx || 0) + 1) % PHASES.length; });
  });
  gmClueBtn.addEventListener("click", () => {
    const txt = gmClueInput.value.trim();
    if (!txt) return;
    gmClueInput.value = "";
    syncLocalRoom((rm) => { rm.room.revealed_clues.push(txt); });
    if (window.TaleMoaSFX) window.TaleMoaSFX.playChime();
    addMessage(session.nickname, "GM", `[단서 공개] ${txt}`);
  });

  // ---- Chat & Whisper Tabs ----
  logTabs.forEach((b) => b.addEventListener("click", () => {
    activeLogTab = b.dataset.logTab;
    logTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.logTab === activeLogTab));
    publicLogFeed.hidden = activeLogTab !== "public";
    whisperLogFeed.hidden = activeLogTab !== "whisper";
    whisperTargetBar.hidden = activeLogTab !== "whisper";
  }));

  sessionChatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const txt = sessionChatInput.value.trim();
    if (!txt || !session) return;
    sessionChatInput.value = "";
    if (activeLogTab === "whisper") {
      const to = whisperTargetSel.value;
      if (!to) { showToast("밀담할 상대가 없습니다."); return; }
      addMessage(session.nickname, session.role, txt, "whisper", { to });
    } else {
      handlePlayerAction(txt);
    }
  });

  // ---- Topbar controls & cleanup on leave ----
  toggleGmDrawerBtn.addEventListener("click", () => { gmDrawer.hidden = !gmDrawer.hidden; });
  closeGmDrawerBtn.addEventListener("click", () => { gmDrawer.hidden = true; });
  rainBgmBtn.addEventListener("click", () => {
    if (!window.TaleMoaSFX) return;
    const on = window.TaleMoaSFX.toggleRain();
    rainBgmBtn.textContent = on ? "빗소리 켜짐" : "빗소리";
    rainBgmBtn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  sfxToggleBtn.addEventListener("click", () => {
    if (!window.TaleMoaSFX) return;
    const next = !window.TaleMoaSFX.isEnabled();
    window.TaleMoaSFX.setEnabled(next);
    sfxToggleBtn.textContent = next ? "효과음 켜짐" : "효과음 꺼짐";
  });
  copyRoomLinkBtn.addEventListener("click", async () => {
    if (!session || session.mode !== "room") return;
    const url = `${location.origin}${location.pathname}?scenario=${currentScenario.id}&mode=room&room=${session.code}`;
    try { await navigator.clipboard.writeText(url); showToast(`초대 링크 복사됨 (${session.code})`); } catch { showToast(session.code); }
  });

  function cleanupRoomOnExit() {
    if (!session || session.mode !== "room") return;
    const rooms = readLocalRooms();
    const rm = rooms[session.code];
    if (rm) {
      rm.players = rm.players.filter((p) => p.client_id !== clientId);
      if (rm.players.length === 0) delete rooms[session.code];
      writeLocalRooms(rooms);
      if (typeof BroadcastChannel !== "undefined") {
        const tmp = new BroadcastChannel("talemoa-vtt-rooms");
        tmp.postMessage({ type: "sync", code: session.code });
        tmp.close();
      }
    }
  }
  window.addEventListener("pagehide", cleanupRoomOnExit);
  window.addEventListener("beforeunload", cleanupRoomOnExit);

  initEntryGate();
})();
