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
  const stageOutcomeTag = document.getElementById("stageOutcomeTag");
  const stageTurnBanner = document.getElementById("stageTurnBanner");
  const stageRoundPill = document.getElementById("stageRoundPill");
  const stageTurnText = document.getElementById("stageTurnText");
  const stageWorldFlags = document.getElementById("stageWorldFlags");
  const stageSceneTitle = document.getElementById("stageSceneTitle");
  const stageActors = document.getElementById("stageActors");
  const stageNarrationBox = document.querySelector(".stage-narration-box");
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

  const doomLabel = document.getElementById("doomLabel");
  const bottomCharName = document.getElementById("bottomCharName");
  const bottomCharMeta = document.getElementById("bottomCharMeta");
  const bottomStatsRow = document.getElementById("bottomStatsRow");
  const bottomInventoryLabel = document.getElementById("bottomInventoryLabel");
  const bottomInventoryTags = document.getElementById("bottomInventoryTags");
  const bottomPaletteLabel = document.getElementById("bottomPaletteLabel");
  const bottomPaletteBtns = document.getElementById("bottomPaletteBtns");

  const gmDrawer = document.getElementById("gmDrawer");
  const closeGmDrawerBtn = document.getElementById("closeGmDrawerBtn");
  const gmRollInitBtn = document.getElementById("gmRollInitBtn");
  const gmNextTurnBtn = document.getElementById("gmNextTurnBtn");
  const gmNarrationInput = document.getElementById("gmNarrationInput");
  const gmNarrationBtn = document.getElementById("gmNarrationBtn");
  const gmRollBlock = document.getElementById("gmRollBlock");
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

  // ---- Shared 3D Polyhedral Dice Animation (d4 · d6 · d8 · d10/d100 · d12 · d20 전부 진짜 3D 회전) + Wooden Dice Roll SFX ----
  function playSharedDiceMotion(who, label, sides, finalVal, outcomeText, tone = "normal") {
    return new Promise((resolve) => {
      sharedDiceSvg.textContent = "";
      sharedDiceCube.hidden = true;
      sharedDiceVisual.dataset.sides = String(sides);
      sharedDiceWho.textContent = `${who} · ${label}`;
      sharedDiceResult.textContent = "주사위 굴리는 중...";
      sharedDiceCard.className = "dice-stage-card";
      sharedDiceOverlay.classList.add("is-active");

      if (window.TaleMoaSFX && window.TaleMoaSFX.playDiceRoll) {
        window.TaleMoaSFX.playDiceRoll(tone);
      }

      const canvas = document.createElement("canvas");
      canvas.className = "dice-3d-canvas";
      sharedDiceSvg.appendChild(canvas);

      const finish = () => {
        sharedDiceResult.textContent = outcomeText;
        if (tone === "crit") sharedDiceCard.classList.add("is-crit");
        if (tone === "fail") sharedDiceCard.classList.add("is-fail");
        setTimeout(() => {
          sharedDiceOverlay.classList.remove("is-active");
          resolve();
        }, 880);
      };

      if (window.TaleMoaDice3D && window.TaleMoaDice3D.roll) {
        window.TaleMoaDice3D.roll(canvas, sides, finalVal, { duration: 720 }).then(finish);
      } else {
        sharedDiceCube.hidden = false;
        sharedDiceCube.textContent = String(finalVal);
        setTimeout(finish, 680);
      }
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
      const soloHeadP = entrySoloFields.querySelector(".entry-solo-head p, .entry-solo-head span");
      if (soloHeadP) soloHeadP.textContent = "배정된 역할과 목표를 확인하고 단서 열람·심문·추궁으로 진범을 밝히세요 (주사위 없음)";
      entrySoloFields.querySelector(".entry-dice-rows").hidden = true;
      entryStatsGrid.hidden = true;
      entryRollAllBtn.hidden = true;
      entryStartSoloBtn.disabled = false;
      entryStartSoloBtn.textContent = "머더 미스터리 추리 시작";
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

  // ---- Turn & Branching Story Engine Helpers ----
  function getSceneList() {
    if (blueprint.mode === "TRPG" && Array.isArray(blueprint.scenes) && blueprint.scenes.length > 0) {
      return blueprint.scenes;
    }
    return [{
      name: currentScenario.title,
      location: currentScenario.genre,
      desc: blueprint.intro || currentScenario.summary,
      choices: []
    }];
  }

  function ensureRoomTurnOrder(rm) {
    const activePlayers = (rm.players || []).filter((p) => p.role !== "GM");
    if (!Array.isArray(rm.room.turn_order)) rm.room.turn_order = [];
    // 퇴장한 유저 제거
    rm.room.turn_order = rm.room.turn_order.filter((t) => activePlayers.some((p) => p.client_id === t.client_id));
    // 새로 합류한 유저 추가 (자동 이니셔티브 부여)
    activePlayers.forEach((p) => {
      if (!rm.room.turn_order.some((t) => t.client_id === p.client_id)) {
        rm.room.turn_order.push({ client_id: p.client_id, nickname: p.nickname, init: rollDie(20) });
      }
    });
    if (rm.room.turn_order.length === 0) {
      rm.room.turn_index = 0;
    } else if ((rm.room.turn_index || 0) >= rm.room.turn_order.length) {
      rm.room.turn_index = 0;
    }
    return rm.room.turn_order;
  }

  function getActiveTurnPlayer(players, turnOrder, turnIndex) {
    if (Array.isArray(turnOrder) && turnOrder.length > 0) {
      const entry = turnOrder[turnIndex % turnOrder.length];
      return entry || null;
    }
    const nonGm = (players || []).find((p) => p.role !== "GM");
    return nonGm ? { client_id: nonGm.client_id, nickname: nonGm.nickname, init: 10 } : null;
  }

  function classifyActionIntent(text, sceneIdx, isFinal) {
    const clean = text.trim();
    const wantsTalk = /묻|대화|말|설득|거래|끼어들|붙여|부탁|호소|추궁|의논|중재|협력|교신|둘러댄|진정|도움/.test(clean);
    const wantsMove = /올라|이동|진입|들어간|옮긴|건넌|골목|광장|피신|달아|우회|향한|뛰어|빠져나|돌파|열어젖|다음|탈출|발사|다리|승강장|신호소|기계실|발광실|도크|발전실/.test(clean);
    const wantsResolve = /해결|건넌|뒤집|탈출|마무리|점화|구출|돌파|발사|봉인|폭로|태우고|건너/.test(clean);
    const wantsWill = /버틴|견딘|정면|억지로|밀쳐|맞선|강행|배짱/.test(clean);

    let intent = "investigate";
    if (wantsTalk && !wantsMove) intent = "talk";
    else if (wantsMove || wantsResolve || wantsWill) intent = "act";
    else if (/조사|살펴|비춰|들춰|확인|흔적|단서|보여|들어 본다|열어 보|찾|읽|엿듣/.test(clean)) intent = "investigate";
    else if (wantsTalk) intent = "talk";

    const statKey = wantsWill ? "will" : intent;
    return { intent, statKey, wantsMove: wantsMove && !isFinal, wantsResolve: isFinal && (wantsResolve || wantsMove) };
  }

  function buildDynamicOutcome(sc, nextSc, pc, ok, tone, isFinal, vitalName, dmg, cluesCount) {
    const branch = (sc.branches && sc.branches[pc.intent]) || null;
    const isCustom = !Array.isArray(sc.choices) || !sc.choices.includes(pc.actionText);
    const actorTag = pc.actorName ? `[${pc.actorName}] ` : "";

    // 1) 최종장 결말 분기
    if (isFinal && (pc.wantsResolve || (session.sceneBeats || 0) >= 2)) {
      if (ok) {
        const isTrue = tone === "crit" || cluesCount >= 2;
        return {
          ended: true,
          endingText: isTrue ? blueprint.endingTrue : blueprint.endingNormal,
          tag: isTrue ? "진엔딩 달성" : "노멀 엔딩",
          toneCls: "success",
          narration: `${actorTag}"${pc.actionText}" — 판정 성공 (${pc.total} / 기준 ${pc.dc}+)!\n\n${isTrue ? blueprint.endingTrue : blueprint.endingNormal}`,
          nextChoices: [],
          advanceScene: false
        };
      }
      if ((session.hp - dmg) <= 1 || (session.doomClock || 1) >= 4 || (session.sceneBeats || 0) >= 3) {
        return {
          ended: true,
          endingText: blueprint.endingBad,
          tag: "배드 엔딩",
          toneCls: "fail",
          narration: `${actorTag}"${pc.actionText}" — 판정 실패 (${pc.total} / 기준 ${pc.dc}+).\n\n${blueprint.endingBad}`,
          nextChoices: [],
          advanceScene: false
        };
      }
      return {
        ended: false,
        tag: "최종 위기 분기",
        toneCls: "fail",
        narration: `${actorTag}"${pc.actionText}" 시도가 빗나갔습니다! (${vitalName} -${dmg}, 위기 시계 +1)\n${branch && branch.fail ? branch.fail : "상황이 급격히 악화되며 마지막 탈출로마저 흔들립니다. 지금 당장 최후의 결단을 내려야 합니다!"}`,
        flag: { label: (branch && branch.flagFail) || "최종 위기 격화", crisis: true },
        nextChoices: (branch && branch.followUpFail) || [
          "남은 힘을 전부 쏟아부어 정면으로 돌파해 상황을 끝낸다",
          "확보한 단서와 주변 인물을 총동원해 판을 뒤집는다"
        ],
        advanceScene: false,
        doomDelta: 1
      };
    }

    // 2) 다음 장면으로 이동하는 행동
    if ((pc.wantsMove || (branch && branch.nextOnSuccess)) && nextSc) {
      if (ok) {
        const lead = (branch && branch.success)
          ? branch.success
          : `"${pc.actionText}" 행동이 깔끔하게 성공했습니다! 길이 열리며 새로운 국면으로 진입합니다.`;
        return {
          ended: false,
          tag: "성공 · 다음 장면 진입",
          toneCls: "success",
          narration: `${actorTag}${lead}\n\n▶ [${nextSc.name}]\n${nextSc.desc}`,
          flag: { label: (branch && branch.flagSuccess) || `${nextSc.location || "다음 구역"} 진입`, crisis: false },
          nextChoices: Array.isArray(nextSc.choices) ? nextSc.choices.slice() : [],
          advanceScene: true,
          grantClue: tone === "crit",
          grantItem: true
        };
      }
      // 실패해도 같은 화면에 머무르지 않고 '위기/우회 분기(Fail Forward)'로 상황 전환!
      const failText = (branch && branch.fail)
        ? branch.fail
        : `"${pc.actionText}" 도중 예기치 못한 장애물과 마주쳤습니다! (${vitalName} -${dmg}, 위기 시계 +1) 앞길이 막힌 채 주변의 시선이 이쪽으로 쏠립니다.`;
      return {
        ended: false,
        tag: "실패 · 위기 발생",
        toneCls: "fail",
        narration: `${actorTag}${failText}`,
        flag: { label: (branch && branch.flagFail) || "이동 중 위기 발생", crisis: true },
        nextChoices: (branch && branch.followUpFail) || [
          `위험을 무릅쓰고 우회로를 뚫어 [${nextSc.name}] 쪽으로 강행 이동한다`,
          "잠시 숨을 고르고 주변 흔적을 살피며 위기를 수습할 방법을 찾는다",
          "가까운 인물에게 말을 걸어 시선을 돌린 뒤 빠져나간다"
        ],
        advanceScene: false,
        doomDelta: 1
      };
    }

    // 3) 조사 / 대화 / 자유 행동 — 성공 vs 대성공 vs 실패
    if (ok) {
      let body = "";
      if (isCustom) {
        body = tone === "crit"
          ? `예상을 뛰어넘는 기발한 수였습니다! "${pc.actionText}" 시도가 완벽하게 먹혀들며 현장 분위기가 단숨에 당신 쪽으로 기울었습니다.${sc.clue ? ` 결정적 단서 [${sc.clue}]까지 손에 넣었습니다!` : ""}`
          : `"${pc.actionText}" 시도가 효과를 발휘했습니다! 상대와 주변 환경이 즉각 반응하며 새로운 실마리가 드러납니다.${sc.clue ? ` [${sc.clue}] 단서를 확인했습니다.` : ""}`;
      } else {
        body = (tone === "crit" && branch && branch.crit)
          ? branch.crit
          : ((branch && branch.success) || `"${pc.actionText}" 행동에 성공했습니다! 새로운 단서와 돌파구가 열렸습니다.`);
      }

      const followUps = (branch && Array.isArray(branch.followUpSuccess) && branch.followUpSuccess.length > 0)
        ? branch.followUpSuccess.slice()
        : (nextSc
          ? [
              `확보한 단서를 바탕으로 [${nextSc.name}] 쪽으로 이동한다`,
              "방금 얻은 실마리를 들고 현장 인물에게 더 깊이 캐묻는다",
              "놓친 흔적이 없는지 주변을 한 번 더 정리한 뒤 다음 구역으로 향한다"
            ]
          : [
              "지금까지의 단서를 모아 최종 결단을 내리고 사건을 해결한다",
              "현장 인물들과 마지막 담판을 지어 판을 뒤집는다"
            ]);

      return {
        ended: false,
        tag: tone === "crit" ? "대성공 · 돌파구 확보" : "성공 · 상황 전개",
        toneCls: "success",
        narration: `${actorTag}${body}`,
        flag: { label: (branch && branch.flagSuccess) || (pc.intent === "talk" ? "협조·증언 확보" : "핵심 단서 확보"), crisis: false },
        nextChoices: followUps,
        advanceScene: false,
        grantClue: true,
        grantItem: true,
        doomDelta: tone === "crit" ? -1 : 0
      };
    }

    // 실패 / 대실패 분기
    let failBody = "";
    if (isCustom) {
      failBody = tone === "fail" && pc.rawVal === 1
        ? `치명적인 실수였습니다! "${pc.actionText}" 시도가 완전히 역효과를 내며 주변 상황이 급격히 얼어붙었습니다. (${vitalName} -${dmg}, 위기 시계 +1)`
        : `"${pc.actionText}" 시도가 뜻대로 풀리지 않았습니다! 예상치 못한 반발과 변수로 상황이 한층 까다로워졌습니다. (${vitalName} -${dmg})`;
    } else {
      failBody = (branch && branch.fail)
        ? `${branch.fail} (${vitalName} -${dmg})`
        : `"${pc.actionText}" 시도에 실패하며 예상치 못한 위기가 닥쳤습니다! (${vitalName} -${dmg}) 현장 분위기가 순식간에 긴장됩니다.`;
    }

    const failChoices = (branch && Array.isArray(branch.followUpFail) && branch.followUpFail.length > 0)
      ? branch.followUpFail.slice()
      : (nextSc
        ? [
            `위기를 빠져나와 [${nextSc.name}] 쪽으로 서둘러 이동한다`,
            "다른 각도에서 차분히 대화를 시도해 얼어붙은 상황을 수습한다",
            "주변 지형과 도구를 활용해 정면으로 돌파한다"
          ]
        : [
            "흔들리는 전열을 가다듬고 최후의 수단으로 정면 돌파한다",
            "주변 인물에게 급히 협조를 요청해 마지막 탈출로를 연다"
          ]);

    return {
      ended: false,
      tag: pc.rawVal === 1 ? "대실패 · 긴급 위기" : "실패 · 상황 악화",
      toneCls: "fail",
      narration: `${actorTag}${failBody}`,
      flag: { label: (branch && branch.flagFail) || (pc.intent === "talk" ? "상대 경계 상승" : "돌발 위기 발생"), crisis: true },
      nextChoices: failChoices,
      advanceScene: false,
      doomDelta: (pc.rawVal === 1 || (session.sceneBeats || 0) >= 1) ? 1 : 0
    };
  }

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

    // 머더 미스터리(MM)에서는 주사위 UI를 완전히 숨기고 추리 전용 도구로 전환!
    const isMm = blueprint.mode === "MM";
    if (doomLabel) doomLabel.textContent = isMm ? "단서 수집" : "위기 시계";
    if (bottomInventoryLabel) bottomInventoryLabel.textContent = isMm ? "역할 · 비밀 목표" : "특기 · 소지품";
    if (gmRollBlock) gmRollBlock.hidden = isMm;
    if (gmRollInitBtn) gmRollInitBtn.hidden = isMm;

    if (isMm) {
      if (bottomPaletteLabel) bottomPaletteLabel.textContent = "추리 · 토론 도구 (주사위 없음)";
      bottomPaletteBtns.textContent = "";
      const mmTools = [
        { act: "share-clues", label: "확보 단서 요약 공유" },
        { act: "open-whisper", label: "1:1 밀담 탭 열기" },
        { act: "show-role", label: "내 역할·목표 확인" }
      ];
      mmTools.forEach((t) => {
        const b = el("button", "palette-btn", t.label);
        b.type = "button";
        b.dataset.mmTool = t.act;
        bottomPaletteBtns.appendChild(b);
      });
    } else {
      if (bottomPaletteLabel) bottomPaletteLabel.textContent = "채팅 팔레트 (전원 공유 주사위)";
    }

    // Build GM scene switcher buttons
    gmSceneBtns.textContent = "";
    const scenes = getSceneList();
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
      ensureRoomTurnOrder(rm);
      roomData = rm.room;
      players = rm.players || [];
      messages = rm.messages || [];
      session.sceneIdx = roomData.scene_idx || 0;
      session.doomClock = roomData.doom_clock || 1;
      session.phaseIdx = roomData.phase_idx || 0;
      session.clues = roomData.revealed_clues || [];
      session.pendingCheck = roomData.pending_roll || null;
      session.actors = roomData.actors || [];
      session.round = roomData.round || 1;
      session.turnOrder = roomData.turn_order || [];
      session.turnIndex = roomData.turn_index || 0;
      session.currentNarration = roomData.current_narration || "";
      session.currentChoices = Array.isArray(roomData.current_choices) ? roomData.current_choices : null;
      session.outcomeTag = roomData.outcome_tag || "";
      session.outcomeTone = roomData.outcome_tone || "normal";
      session.worldFlags = roomData.world_flags || [];
      session.sceneBeats = roomData.scene_beats || 0;
      session.finished = Boolean(roomData.finished);

      const mePlayer = players.find((p) => p.client_id === clientId);
      if (mePlayer && typeof mePlayer.hp === "number") session.hp = mePlayer.hp;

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
      if (!session.turnOrder || session.turnOrder.length === 0) {
        session.turnOrder = [{ client_id: clientId, nickname: session.nickname, init: 15 }];
      }
    }

    const activeTurn = getActiveTurnPlayer(players, session.turnOrder, session.turnIndex || 0);
    const isMyTurn = session.role === "GM" || !activeTurn || activeTurn.client_id === clientId;

    // 1. Doom pips (TRPG: 위기 시계 / MM: 단서 수집 진행도)
    const pips = sessionDoomPips.querySelectorAll(".doom-pip");
    const pipLevel = blueprint.mode === "MM" ? (session.clues ? session.clues.length : 0) : (session.doomClock || 1);
    pips.forEach((pip, idx) => {
      pip.className = "doom-pip";
      if (idx < pipLevel) pip.classList.add(blueprint.mode !== "MM" && pipLevel >= 4 ? "is-danger" : "is-lit");
    });

    // 2. Left panel: Party (with active turn highlight + initiative) & Clues
    partyList.textContent = "";
    const prevTarget = whisperTargetSel.value;
    whisperTargetSel.textContent = "";
    players.forEach((pl) => {
      const turnEntry = (session.turnOrder || []).find((t) => t.client_id === pl.client_id);
      const isTurnOwner = activeTurn && pl.client_id === activeTurn.client_id && pl.role !== "GM";
      const card = el("div", isTurnOwner ? "party-card is-active-turn" : "party-card");
      const av = el("div", pl.role === "GM" ? "party-portrait is-gm" : "party-portrait", pl.role === "GM" ? "GM" : pl.nickname.slice(0, 1));
      card.appendChild(av);
      const info = el("div", "party-info");
      const nameRow = el("span", "party-name", `${pl.nickname}${pl.client_id === clientId ? " (나)" : ""}`);
      if (isTurnOwner && !session.finished) {
        nameRow.appendChild(el("span", "party-turn-badge", "현재 턴"));
      }
      info.appendChild(nameRow);
      const subParts = [];
      if (pl.role === "GM") subParts.push("진행자 (GM)");
      else if (blueprint.mode === "MM") {
        subParts.push("머더 미스터리 참가자");
      } else {
        subParts.push(pl.character_json ? `${pl.character_json.gender} · ${pl.character_json.job}` : "플레이어");
        if (turnEntry && isRoom) subParts.push(`순서 ${turnEntry.init}`);
      }
      info.appendChild(el("span", "party-sub", subParts.join(" · ")));
      if (pl.role !== "GM" && blueprint.mode !== "MM") {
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

    // 3. Center stage: Scene, Turn Banner, World Flags, Actors, Dynamic Narration, Action Area
    const scenes = getSceneList();
    const sc = scenes[session.sceneIdx] || scenes[0];
    stageSceneBadge.textContent = blueprint.mode === "MM" ? `INVESTIGATION` : `SCENE 0${(session.sceneIdx || 0) + 1} / 0${scenes.length}`;
    stageLocationText.textContent = sc.location || `${currentScenario.genre} · ${currentScenario.type}`;
    stageSceneTitle.textContent = sc.name;

    // Outcome badge & narration box accent
    if (session.outcomeTag) {
      stageOutcomeTag.hidden = false;
      stageOutcomeTag.textContent = session.outcomeTag;
      stageOutcomeTag.className = "stage-outcome-tag" + (session.outcomeTone === "success" ? " is-success" : (session.outcomeTone === "fail" ? " is-fail" : ""));
    } else {
      stageOutcomeTag.hidden = true;
    }

    if (stageNarrationBox) {
      stageNarrationBox.className = "stage-narration-box" + (session.finished ? " is-ending" : (session.outcomeTone === "success" ? " is-success" : (session.outcomeTone === "fail" ? " is-fail" : "")));
    }

    // Turn banner
    stageRoundPill.textContent = `ROUND ${session.round || 1}`;
    if (session.finished) {
      stageTurnBanner.className = "stage-turn-banner";
      stageTurnText.textContent = "세션 결말 도달 — 이야기를 마쳤습니다";
    } else if (isRoom) {
      if (!activeTurn) {
        stageTurnBanner.className = "stage-turn-banner is-waiting";
        stageTurnText.textContent = "플레이어 합류 대기 중 — 초대 링크를 공유하세요";
      } else if (session.role === "GM") {
        stageTurnBanner.className = "stage-turn-banner";
        stageTurnText.textContent = `현재 턴: ${activeTurn.nickname} — 행동 판정 후 자동으로 다음 유저로 넘어갑니다`;
      } else if (isMyTurn) {
        stageTurnBanner.className = "stage-turn-banner";
        stageTurnText.textContent = `지금 ${activeTurn.nickname}님의 턴입니다 — 행동을 선택하거나 자유롭게 선언하세요`;
      } else {
        stageTurnBanner.className = "stage-turn-banner is-waiting";
        stageTurnText.textContent = `현재 ${activeTurn.nickname}님의 턴 진행 중 (대기 · 1:1 밀담 가능)`;
      }
    } else {
      stageTurnBanner.className = "stage-turn-banner";
      stageTurnText.textContent = session.pendingCheck
        ? `판정 대기 중 — ${session.pendingCheck.statLabel} 주사위를 굴려 결과를 확인하세요`
        : `${session.nickname}의 차례 — 행동을 선택하거나 채팅창에 자유 행동을 입력하세요`;
    }

    // World state flags
    stageWorldFlags.textContent = "";
    const flags = session.worldFlags || [];
    stageWorldFlags.hidden = flags.length === 0;
    flags.slice(-6).forEach((fl) => {
      const chip = el("span", fl.crisis ? "world-flag-chip is-crisis" : "world-flag-chip", fl.label);
      stageWorldFlags.appendChild(chip);
    });

    // Dynamic narration (updates on EVERY success / failure / crisis / scene change!)
    stageNarration.textContent = session.currentNarration || sc.desc;

    // Scene-specific actors
    stageActors.textContent = "";
    const defaultActors = blueprint.mode === "MM"
      ? (blueprint.suspects || []).map((sp) => ({ name: sp.name, role: "용의자" }))
      : (Array.isArray(sc.actors) && sc.actors.length > 0 ? sc.actors : [{ name: "현장 인물", role: "NPC" }]);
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

    // Action area
    stageActionArea.textContent = "";
    if (session.finished) {
      const replayBox = el("div", "room-pending-roll");
      replayBox.appendChild(el("span", "", blueprint.mode === "MM"
        ? "사건이 종결되었습니다. 다른 조사·심문 순서로 다시 추리해 보세요."
        : "결말에 도달했습니다. 다른 선택과 주사위 결과로 새 분기를 체험해 보세요."));
      const rb = el("button", "btn btn-primary btn-sm", "처음부터 다시 플레이");
      rb.type = "button";
      rb.addEventListener("click", () => location.reload());
      replayBox.appendChild(rb);
      stageActionArea.appendChild(replayBox);
    } else if (session.pendingCheck && session.role !== "GM") {
      const pc = session.pendingCheck;
      const canRoll = !isRoom || !pc.targetClientId || pc.targetClientId === clientId;
      const box = el("div", "room-pending-roll");
      box.appendChild(el("span", "", `[GM 판정 요청${pc.actorName ? ` · ${pc.actorName}` : ""}] ${pc.statLabel} (${pc.dieLabel} · 기준 ${pc.targetDc || 11} 이상${pc.bonus ? ` · 보정 ${fmtMod(pc.bonus)}` : ""})`));
      if (canRoll) {
        const rb = el("button", "btn btn-primary btn-sm", `${pc.dieLabel} 주사위 굴리기`);
        rb.type = "button";
        rb.addEventListener("click", () => executePendingRoll());
        box.appendChild(rb);
      } else {
        box.appendChild(el("span", "muted-small", `${pc.actorName || "해당 플레이어"} 굴림 대기 중...`));
      }
      stageActionArea.appendChild(box);
    } else if (blueprint.mode === "MM" && isMyTurn && session.role !== "GM") {
      renderMmChoices();
    } else if (!session.finished && session.role !== "GM" && isMyTurn) {
      const choices = (Array.isArray(session.currentChoices) && session.currentChoices.length > 0)
        ? session.currentChoices
        : (Array.isArray(sc.choices) ? sc.choices : []);
      if (choices.length > 0) {
        const row = el("div", "play-choices");
        choices.forEach((choiceTxt) => {
          const b = el("button", "play-choice-btn", choiceTxt);
          b.type = "button";
          b.addEventListener("click", () => handlePlayerAction(choiceTxt));
          row.appendChild(b);
        });
        stageActionArea.appendChild(row);
      }
    } else if (isRoom && session.role !== "GM" && !isMyTurn) {
      const waitBox = el("div", "room-pending-roll");
      waitBox.appendChild(el("span", "", `${activeTurn ? activeTurn.nickname : "다른 유저"}님의 턴이 끝나면 변경된 상황과 함께 당신의 차례가 시작됩니다.`));
      stageActionArea.appendChild(waitBox);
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
      bottomCharMeta.textContent = "진행자 (GM) · 우측 상단 GM 컨트롤로 턴·장면·NPC·판정 관리";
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

  // ---- Murder Mystery Interactive Playable Loop (주사위 0개 · 순수 단서 카드·심문·추궁·지목) ----
  function renderMmChoices() {
    const row = el("div", "play-choices");
    const allClues = blueprint.clues || [];
    const found = session.clues || [];
    const nextIdx = allClues.findIndex((c) => !found.includes(c));
    if (nextIdx !== -1) {
      const nextUnfound = allClues[nextIdx];
      const b = el("button", "play-choice-btn", `[단서 카드 #${nextIdx + 1} 열람] 현장 단서 조사하기 (${found.length}/${allClues.length} 확보)`);
      b.type = "button";
      b.addEventListener("click", () => {
        if (window.TaleMoaSFX) window.TaleMoaSFX.playChime();
        applyStoryStateUpdate((st) => {
          if (!st.clues.includes(nextUnfound)) st.clues.push(nextUnfound);
          st.narration = `[현장 단서 #${nextIdx + 1} 확보]\n"${nextUnfound}"\n\n이 단서를 바탕으로 용의자들의 알리바이에서 모순을 찾아 추궁해 보세요.`;
          st.tag = `단서 ${st.clues.length}/${allClues.length} 확보`;
          st.tone = "success";
          st.round += 1;
        });
        addMessage("사건 진행", "GM", `[단서 카드 #${nextIdx + 1} 공개] ${nextUnfound}`);
      });
      row.appendChild(b);
    }

    (blueprint.suspects || []).forEach((sp) => {
      const label = found.length >= 2 ? `[추궁] ${sp.name}에게 확보한 단서로 모순 추궁` : `[심문] ${sp.name}의 알리바이 듣기`;
      const b = el("button", "play-choice-btn", label);
      b.type = "button";
      b.addEventListener("click", () => {
        const text = found.length >= 2 ? sp.confront : sp.alibi;
        applyStoryStateUpdate((st) => {
          st.narration = `[${sp.name}의 반응]\n${text}`;
          st.tag = found.length >= 2 ? `${sp.name} 추궁 완료` : `${sp.name} 알리바이 청취`;
          st.tone = "normal";
          st.round += 1;
        });
        addMessage(sp.name, "NPC", text);
      });
      row.appendChild(b);
    });

    if (found.length >= 2) {
      (blueprint.suspects || []).forEach((sp) => {
        const b = el("button", "play-choice-btn", `[최종 지목] 진범은 '${sp.name}'이다!`);
        b.type = "button";
        b.style.borderColor = "var(--brass)";
        b.addEventListener("click", () => {
          const correct = Boolean(sp.isCulprit);
          applyStoryStateUpdate((st) => {
            st.finished = true;
            st.tag = correct ? "진범 검거 성공" : "추리 실패 · 오판";
            st.tone = correct ? "success" : "fail";
            st.narration = correct
              ? `[진엔딩 · 사건 해결]\n정확히 꿰뚫었습니다! ${blueprint.truth}`
              : `[배드 엔딩 · 진범 놓침]\n'${sp.name}'을(를) 지목했지만 결정적 증거가 어긋났습니다.\n\n실제 진상: ${blueprint.truth}`;
          });
          addMessage("로컬 GM", "SYSTEM", correct ? `진범 검거 성공! ${blueprint.truth}` : `오판! 실제 진상: ${blueprint.truth}`);
        });
        row.appendChild(b);
      });
    }
    stageActionArea.appendChild(row);
  }

  function applyStoryStateUpdate(mutator) {
    if (!session) return;
    if (session.mode === "room") {
      syncLocalRoom((rm) => {
        const st = {
          clues: rm.room.revealed_clues,
          narration: rm.room.current_narration || "",
          choices: rm.room.current_choices,
          tag: rm.room.outcome_tag || "",
          tone: rm.room.outcome_tone || "normal",
          round: rm.room.round || 1,
          finished: Boolean(rm.room.finished)
        };
        mutator(st);
        rm.room.current_narration = st.narration;
        rm.room.current_choices = st.choices;
        rm.room.outcome_tag = st.tag;
        rm.room.outcome_tone = st.tone;
        rm.room.finished = st.finished;
        // 룸 모드에선 행동 완료 시 다음 유저 턴으로 자동 순환
        const order = ensureRoomTurnOrder(rm);
        if (order.length > 1) {
          rm.room.turn_index = ((rm.room.turn_index || 0) + 1) % order.length;
          if (rm.room.turn_index === 0) rm.room.round = (rm.room.round || 1) + 1;
        } else {
          rm.room.round = st.round;
        }
      });
    } else {
      const st = {
        clues: session.clues,
        narration: session.currentNarration || "",
        choices: session.currentChoices,
        tag: session.outcomeTag || "",
        tone: session.outcomeTone || "normal",
        round: session.round || 1,
        finished: Boolean(session.finished)
      };
      mutator(st);
      session.currentNarration = st.narration;
      session.currentChoices = st.choices;
      session.outcomeTag = st.tag;
      session.outcomeTone = st.tone;
      session.round = st.round;
      session.finished = st.finished;
      renderAllPanels();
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
    const msg = { id: Date.now() + Math.random(), sender_name: senderName, sender_role: senderRole, kind, content, meta_json: meta };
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
    const scenes = getSceneList();
    const firstSc = scenes[0];
    enterTabletop({
      mode: "solo",
      code: "SOLO",
      role: "PLAYER",
      nickname: nick,
      character: charObj,
      sceneIdx: 0,
      sceneBeats: 0,
      round: 1,
      turnOrder: [{ client_id: clientId, nickname: nick, init: 15 }],
      turnIndex: 0,
      hp: 10,
      clues: [],
      items: [],
      actors: firstSc.actors || [],
      currentNarration: firstSc.desc,
      currentChoices: Array.isArray(firstSc.choices) ? firstSc.choices.slice() : [],
      outcomeTag: "탐색 개시",
      outcomeTone: "normal",
      worldFlags: [],
      pendingCheck: null,
      doomClock: 1,
      phaseIdx: 1,
      finished: false,
      logs: [{ id: Date.now(), sender_name: "로컬 GM", sender_role: "GM", kind: "chat", content: `${blueprint.intro}\n\n▶ [ROUND 1] 지금 당신은 무엇을 하시겠습니까?` }]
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
    const scenes = getSceneList();
    const firstSc = scenes[0];
    const tbl = getGenreTables(currentScenario.genre);
    const charObj = (role === "PLAYER" && blueprint.mode === "TRPG") ? {
      gender: rollDie(6) <= 3 ? "남성" : "여성",
      job: tbl.jobs[rollDie(6) - 1],
      trait: tbl.traits[rollDie(6) - 1],
      stats: Object.fromEntries(tbl.stats.map((st) => {
        const v = rollDie(20);
        return [st.key, { label: st.label, val: v, mod: Math.floor((v - 10) / 2) }];
      }))
    } : null;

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
        scene_beats: 0,
        round: 1,
        turn_order: role === "PLAYER" ? [{ client_id: clientId, nickname: nick, init: rollDie(20) }] : [],
        turn_index: 0,
        revealed_clues: [],
        pending_roll: null,
        actors: firstSc.actors || [],
        current_narration: firstSc.desc,
        current_choices: Array.isArray(firstSc.choices) ? firstSc.choices.slice() : [],
        outcome_tag: "탐색 개시",
        outcome_tone: "normal",
        world_flags: [],
        finished: false,
        last_dice: null
      },
      players: [{ client_id: clientId, nickname: nick, role, hp: 10, character_json: charObj, lastSeen: Date.now() }],
      messages: [{ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", kind: "chat", content: `${nick}님이 [${currentScenario.title}] 실시간 테이블(${code})을 열었습니다.` }]
    };
    writeLocalRooms(rooms);
    connectBc(code);
    enterTabletop({
      mode: "room", code, role, nickname: nick, character: charObj,
      sceneIdx: 0, sceneBeats: 0, round: 1, turnOrder: [], turnIndex: 0,
      hp: 10, clues: [], items: [], actors: firstSc.actors || [],
      currentNarration: firstSc.desc, currentChoices: firstSc.choices || [],
      outcomeTag: "탐색 개시", outcomeTone: "normal", worldFlags: [],
      pendingCheck: null, doomClock: 1, phaseIdx: 0, finished: false, logs: []
    });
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
    const charObj = (role === "PLAYER" && blueprint.mode === "TRPG") ? {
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
    ensureRoomTurnOrder(rm);
    rm.messages.push({ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", kind: "chat", content: `${nick}님이 ${role === "GM" ? "GM" : "플레이어"}로 테이블에 합류했습니다.` });
    writeLocalRooms(rooms);
    connectBc(code);
    if (bcChannel) bcChannel.postMessage({ type: "sync", code });
    enterTabletop({
      mode: "room", code, role, nickname: nick, character: charObj,
      sceneIdx: rm.room.scene_idx || 0, sceneBeats: rm.room.scene_beats || 0,
      round: rm.room.round || 1, turnOrder: rm.room.turn_order || [], turnIndex: rm.room.turn_index || 0,
      hp: 10, clues: [], items: [], actors: [], pendingCheck: null, doomClock: 1, phaseIdx: 0, finished: false, logs: []
    });
  });

  // ---- Action & Dice Execution (Real Branching + Turn Rotation) ----
  function handlePlayerAction(text) {
    if (!session || !text.trim() || session.finished) return;
    const clean = text.trim();

    if (session.mode === "room" && session.role !== "GM") {
      const rooms = readLocalRooms();
      const rm = rooms[session.code];
      if (rm) {
        const order = ensureRoomTurnOrder(rm);
        const cur = order[(rm.room.turn_index || 0) % Math.max(1, order.length)];
        if (cur && cur.client_id !== clientId) {
          showToast(`지금은 ${cur.nickname}님의 턴입니다. 차례를 기다려 주세요.`);
          return;
        }
      }
    }

    addMessage(session.nickname, session.role, clean);

    if (blueprint.mode === "TRPG" && session.role !== "GM") {
      const scenes = getSceneList();
      const isFinal = (session.sceneIdx || 0) >= scenes.length - 1;
      const cls = classifyActionIntent(clean, session.sceneIdx || 0, isFinal);
      const st = session.character?.stats?.[cls.statKey]
        || session.character?.stats?.[cls.intent]
        || { label: "관찰(PER)", mod: 0 };
      const crisisPenalty = (session.outcomeTone === "fail" ? 1 : 0) + ((session.doomClock || 1) >= 3 ? 1 : 0);
      const clueBonus = (session.clues && session.clues.length >= 2) ? -1 : 0;
      const targetDc = Math.max(9, Math.min(15, 11 + crisisPenalty + clueBonus));

      const pending = {
        actionText: clean,
        actorName: session.nickname,
        targetClientId: clientId,
        intent: cls.intent,
        statLabel: st.label,
        dieSides: 20,
        dieLabel: "1d20",
        targetDc,
        bonus: st.mod || 0,
        wantsMove: cls.wantsMove,
        wantsResolve: cls.wantsResolve
      };

      if (session.mode === "room") {
        syncLocalRoom((rm) => { rm.room.pending_roll = pending; });
      } else {
        session.pendingCheck = pending;
      }
      addMessage(session.mode === "room" ? "시스템 GM" : "로컬 GM", "GM", `[판정 요청 · ${session.nickname}] "${clean}" — ${st.label} 1d20 (기준 ${targetDc} 이상 · 보정 ${fmtMod(pending.bonus)}) 주사위를 굴려 주세요!`);
    }
  }

  async function executePendingRoll() {
    if (!session || !session.pendingCheck) return;
    const pc = session.pendingCheck;
    const val = rollDie(pc.dieSides);
    const bonus = pc.bonus || 0;
    const total = val + bonus;
    const dc = pc.targetDc || 11;
    const ok = total >= dc;
    const tone = (val === pc.dieSides || total >= dc + 5) ? "crit" : (!ok ? "fail" : "normal");
    const outcome = `합계 ${total} (기준 ${dc}+) → ${tone === "crit" ? "대성공!" : (ok ? "성공!" : (val === 1 ? "대실패!" : "실패!"))}`;

    const scenes = getSceneList();
    const curIdx = session.sceneIdx || 0;
    const sc = scenes[curIdx] || scenes[0];
    const nextSc = scenes[curIdx + 1] || null;
    const isFinal = curIdx >= scenes.length - 1;
    const dmg = ok ? 0 : (val === 1 ? rollDie(4) + 1 : Math.max(1, rollDie(3)));
    const vitalName = blueprint.vitalName || "HP";

    if (session.mode === "room") {
      const diceId = Date.now();
      lastAnimatedDiceId = diceId;
      syncLocalRoom((rm) => {
        rm.room.pending_roll = null;
        rm.room.last_dice = { id: diceId, who: session.nickname, label: `${pc.dieLabel} ${pc.statLabel}`, sides: pc.dieSides, val, outcome, tone };
      });
    } else {
      session.pendingCheck = null;
    }

    await playSharedDiceMotion(session.nickname, `${pc.dieLabel} ${pc.statLabel}`, pc.dieSides, val, outcome, tone);
    addMessage(session.nickname, "DICE", `${pc.statLabel} (${pc.dieLabel}, 기준 ${dc}+): [${val}] ${fmtMod(bonus)} = ${total} → ${ok ? "성공" : "실패"}!`);

    // 자유 GM 판정 요청(actionText 없음)이면 단순 결과만 기록 + 턴 넘김
    const resolvedPc = {
      ...pc,
      actionText: pc.actionText || `${pc.statLabel} 판정`,
      actorName: pc.actorName || session.nickname,
      intent: pc.intent || "investigate",
      total,
      dc,
      rawVal: val
    };
    const res = buildDynamicOutcome(sc, nextSc, resolvedPc, ok, tone, isFinal, vitalName, dmg, (session.clues || []).length);

    if (session.mode === "room") {
      let nextTurnWho = "";
      syncLocalRoom((rm) => {
        const me = rm.players.find((p) => p.client_id === clientId);
        if (me && dmg > 0) me.hp = Math.max(0, (me.hp ?? 10) - dmg);

        rm.room.scene_beats = (rm.room.scene_beats || 0) + 1;
        if (res.doomDelta) {
          rm.room.doom_clock = Math.max(1, Math.min(4, (rm.room.doom_clock || 1) + res.doomDelta));
        }
        if (res.grantClue && sc.clue && !rm.room.revealed_clues.includes(sc.clue)) {
          rm.room.revealed_clues.push(sc.clue);
        }
        if (res.flag) {
          rm.room.world_flags = rm.room.world_flags || [];
          if (!rm.room.world_flags.some((f) => f.label === res.flag.label)) rm.room.world_flags.push(res.flag);
        }
        if (res.advanceScene && nextSc) {
          rm.room.scene_idx = curIdx + 1;
          rm.room.scene_beats = 0;
          rm.room.actors = nextSc.actors || [];
        }
        rm.room.current_narration = res.narration;
        rm.room.current_choices = res.nextChoices;
        rm.room.outcome_tag = res.tag;
        rm.room.outcome_tone = res.toneCls;
        rm.room.finished = Boolean(res.ended) || (me && me.hp <= 0);

        // 유저 턴 자동 순환!
        const order = ensureRoomTurnOrder(rm);
        if (!rm.room.finished && order.length > 0) {
          rm.room.turn_index = ((rm.room.turn_index || 0) + 1) % order.length;
          if (rm.room.turn_index === 0) rm.room.round = (rm.room.round || 1) + 1;
          nextTurnWho = order[rm.room.turn_index]?.nickname || "";
        }
      });

      if (res.grantClue && sc.clue && window.TaleMoaSFX) window.TaleMoaSFX.playChime();
      if (!ok && window.TaleMoaSFX) window.TaleMoaSFX.playWarn();
      addMessage("시스템 GM", res.ended ? "SYSTEM" : "GM", res.narration);
      if (nextTurnWho && !res.ended) {
        addMessage("시스템", "SYSTEM", `▶ [턴 전환] 이제 [${nextTurnWho}]님의 차례입니다! 바뀐 상황에서 행동을 선언하세요.`);
      }
      return;
    }

    // 솔로 모드: 매 행동마다 상황·선택지·장면·세계상태·라운드가 실제로 분기 전환!
    if (dmg > 0) session.hp = Math.max(0, session.hp - dmg);
    session.round = (session.round || 1) + 1;
    session.sceneBeats = (session.sceneBeats || 0) + 1;

    if (res.doomDelta) {
      session.doomClock = Math.max(1, Math.min(4, (session.doomClock || 1) + res.doomDelta));
    }
    if (res.grantClue && sc.clue && !session.clues.includes(sc.clue)) {
      session.clues.push(sc.clue);
      if (window.TaleMoaSFX) window.TaleMoaSFX.playChime();
    }
    if (res.grantItem && sc.item && !session.items.includes(sc.item)) {
      session.items.push(sc.item);
    }
    if (res.flag) {
      session.worldFlags = session.worldFlags || [];
      if (!session.worldFlags.some((f) => f.label === res.flag.label)) session.worldFlags.push(res.flag);
    }

    if (session.hp <= 0 && !res.ended) {
      session.finished = true;
      session.outcomeTag = "배드 엔딩";
      session.outcomeTone = "fail";
      session.currentNarration = `${res.narration}\n\n${vitalName}이(가) 바닥나 더 이상 버틸 수 없습니다.\n${blueprint.endingBad}`;
      session.currentChoices = [];
      if (window.TaleMoaSFX) window.TaleMoaSFX.playWarn();
      addMessage("로컬 GM", "SYSTEM", session.currentNarration);
      renderAllPanels();
      return;
    }

    if (res.advanceScene && nextSc) {
      session.sceneIdx = curIdx + 1;
      session.sceneBeats = 0;
      session.actors = nextSc.actors || [];
    }
    session.currentNarration = res.narration;
    session.currentChoices = res.nextChoices;
    session.outcomeTag = res.tag;
    session.outcomeTone = res.toneCls;
    session.finished = Boolean(res.ended);

    if (!ok && window.TaleMoaSFX) window.TaleMoaSFX.playWarn();
    addMessage("로컬 GM", res.ended ? "SYSTEM" : "GM", res.narration);
    renderAllPanels();
  }

  // ---- Chat Palette (TRPG: 3D 공유 주사위 / MM: 추리·토론 도구 — 주사위 없음) ----
  bottomPaletteBtns.addEventListener("click", async (e) => {
    const btn = e.target.closest(".palette-btn");
    if (!btn || !session) return;

    // 머더 미스터리 전용 추리 도구 처리
    if (btn.dataset.mmTool) {
      const act = btn.dataset.mmTool;
      if (act === "share-clues") {
        const list = session.clues || [];
        const txt = list.length > 0
          ? `[단서 요약 공유]\n${list.map((c, i) => `${i + 1}. ${c}`).join("\n")}`
          : "아직 확보한 단서가 없습니다. 현장 단서 카드를 먼저 열람해 보세요.";
        addMessage(session.nickname, session.role, txt);
      } else if (act === "open-whisper") {
        activeLogTab = "whisper";
        logTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.logTab === "whisper"));
        publicLogFeed.hidden = true;
        whisperLogFeed.hidden = false;
        whisperTargetBar.hidden = false;
        showToast("1:1 밀담 탭으로 전환했습니다.");
      } else if (act === "show-role") {
        showToast(blueprint.role || "진범을 밝히고 사건의 진상을 추리하세요.");
      }
      return;
    }

    if (blueprint.mode === "MM") return;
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

  // ---- GM Drawer Controls (Turn Order · Narration · Scene Switch · NPC · Check · Clue · Clock) ----
  if (gmRollInitBtn) {
    gmRollInitBtn.addEventListener("click", async () => {
      if (!session || session.mode !== "room") return;
      let summary = "";
      let topVal = 10;
      syncLocalRoom((rm) => {
        const activePlayers = (rm.players || []).filter((p) => p.role !== "GM");
        const rolled = activePlayers.map((p) => ({
          client_id: p.client_id,
          nickname: p.nickname,
          init: rollDie(20)
        })).sort((a, b) => b.init - a.init);
        rm.room.turn_order = rolled;
        rm.room.turn_index = 0;
        rm.room.round = 1;
        topVal = rolled[0]?.init || 10;
        summary = rolled.length > 0
          ? rolled.map((r, i) => `${i + 1}위 ${r.nickname}(${r.init})`).join(" → ")
          : "참여 중인 플레이어가 없습니다.";
      });
      await playSharedDiceMotion("이니셔티브", "턴 순서 결정 (1d20)", 20, topVal, summary);
      addMessage("시스템", "SYSTEM", `[턴 순서 결정] ${summary}`);
    });
  }

  if (gmNextTurnBtn) {
    gmNextTurnBtn.addEventListener("click", () => {
      if (!session || session.mode !== "room") return;
      let nextName = "";
      let roundNum = 1;
      syncLocalRoom((rm) => {
        const order = ensureRoomTurnOrder(rm);
        if (order.length === 0) return;
        rm.room.turn_index = ((rm.room.turn_index || 0) + 1) % order.length;
        if (rm.room.turn_index === 0) rm.room.round = (rm.room.round || 1) + 1;
        nextName = order[rm.room.turn_index].nickname;
        roundNum = rm.room.round || 1;
      });
      if (nextName) {
        addMessage("시스템", "SYSTEM", `▶ [ROUND ${roundNum}] 이제 [${nextName}]님의 턴입니다!`);
        showToast(`${nextName}님에게 턴을 넘겼습니다.`);
      }
    });
  }

  if (gmNarrationBtn) {
    gmNarrationBtn.addEventListener("click", () => {
      const txt = gmNarrationInput.value.trim();
      if (!txt || !session) return;
      gmNarrationInput.value = "";
      if (session.mode === "room") {
        syncLocalRoom((rm) => {
          rm.room.current_narration = txt;
          rm.room.outcome_tag = "GM 상황 전개";
          rm.room.outcome_tone = "normal";
        });
      } else {
        session.currentNarration = txt;
        renderAllPanels();
      }
      addMessage(session.nickname, "GM", txt);
      showToast("중앙 무대 상황 묘사를 갱신했습니다.");
    });
  }

  function gmSwitchScene(idx) {
    if (!session) return;
    const sc = getSceneList()[idx];
    if (!sc) return;
    if (session.mode === "room") {
      syncLocalRoom((rm) => {
        rm.room.scene_idx = idx;
        rm.room.scene_beats = 0;
        rm.room.current_narration = sc.desc;
        rm.room.current_choices = Array.isArray(sc.choices) ? sc.choices.slice() : [];
        rm.room.actors = sc.actors || [];
        rm.room.outcome_tag = `장면 ${idx + 1} 진입`;
        rm.room.outcome_tone = "normal";
      });
    } else {
      session.sceneIdx = idx;
      session.sceneBeats = 0;
      session.currentNarration = sc.desc;
      session.currentChoices = Array.isArray(sc.choices) ? sc.choices.slice() : [];
      session.actors = sc.actors || [];
      session.outcomeTag = `장면 ${idx + 1} 진입`;
      session.outcomeTone = "normal";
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
    let actorName = "";
    let targetClientId = "";
    syncLocalRoom((rm) => {
      const order = ensureRoomTurnOrder(rm);
      const cur = order[(rm.room.turn_index || 0) % Math.max(1, order.length)];
      actorName = cur?.nickname || "";
      targetClientId = cur?.client_id || "";
      rm.room.pending_roll = {
        id: Date.now(),
        actorName,
        targetClientId,
        actionText: `${actorName ? `${actorName}의 ` : ""}${statLabel} 판정`,
        intent: /화술|설득/.test(statLabel) ? "talk" : (/손재주|배짱|돌파/.test(statLabel) ? "act" : "investigate"),
        statLabel,
        dieSides,
        dieLabel: `1d${dieSides}`,
        targetDc,
        bonus: 0
      };
    });
    addMessage(session.nickname, "GM", `[판정 요청${actorName ? ` · ${actorName}` : ""}] ${statLabel} (1d${dieSides}, 기준 ${targetDc} 이상) 주사위를 굴려 주세요!`);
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
