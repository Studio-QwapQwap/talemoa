// 테모아 (TaleMoa) v3.0 — 풀스크린 VTT 플레이룸 엔진
// 3D 주사위 굴림 모션 + Web Audio 주사위 효과음 + 채팅 팔레트 + 1:1 밀담 + 페이즈 타이머 + 비밀 투표
// Supabase Realtime(글로벌) & BroadcastChannel(로컬 멀티탭) 자동 지원

(function () {
  const SUPABASE_CFG_KEY = "talemoa:supabase-cfg:v1";
  const LOCAL_ROOMS_KEY = "talemoa:local-rooms:v1";
  const CLIENT_ID_KEY = "talemoa:client-id:v1";
  const PHASES = ["대기", "캐릭터·숙지", "조사·탐색", "1:1 밀담", "전체 토론", "비밀 투표", "결말 공개"];

  let clientId = sessionStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = "u-" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(CLIENT_ID_KEY, clientId);
  }

  let supabaseClient = null;
  let realtimeChannel = null;
  let bcChannel = null;
  let activeRoom = null; // { code, role, nickname, mode, character, tab }
  let soundEnabled = true;
  let timerInterval = null;
  let heartbeatInterval = null;
  let timerSeconds = 0;

  // Lobby DOM
  const roomDialog = document.getElementById("roomDialog");
  const closeRoomDialogBtn = document.getElementById("closeRoomDialogBtn");
  const roomTransportBadge = document.getElementById("roomTransportBadge");
  const roomScenarioTitle = document.getElementById("roomScenarioTitle");
  const roomNickInput = document.getElementById("roomNickInput");
  const roomRoleSelect = document.getElementById("roomRoleSelect");
  const createRoomBtn = document.getElementById("createRoomBtn");
  const joinCodeInput = document.getElementById("joinCodeInput");
  const joinRoomBtn = document.getElementById("joinRoomBtn");
  const roomLobbyMsg = document.getElementById("roomLobbyMsg");
  const openRoomsList = document.getElementById("openRoomsList");

  const sbUrlInput = document.getElementById("sbUrlInput");
  const sbKeyInput = document.getElementById("sbKeyInput");
  const saveSbCfgBtn = document.getElementById("saveSbCfgBtn");
  const clearSbCfgBtn = document.getElementById("clearSbCfgBtn");
  const sbCfgStatus = document.getElementById("sbCfgStatus");

  // Full-screen VTT DOM
  const vttOverlay = document.getElementById("vttOverlay");
  const vttRoomCodePill = document.getElementById("vttRoomCodePill");
  const vttScenarioTitle = document.getElementById("vttScenarioTitle");
  const vttModeBadge = document.getElementById("vttModeBadge");
  const vttRainToggleBtn = document.getElementById("vttRainToggleBtn");
  const vttSoundToggleBtn = document.getElementById("vttSoundToggleBtn");
  const vttCopyInviteBtn = document.getElementById("vttCopyInviteBtn");
  const vttExitBtn = document.getElementById("vttExitBtn");

  const vttMemberList = document.getElementById("vttMemberList");
  const vttMySheetText = document.getElementById("vttMySheetText");
  const vttRollCharSheetBtn = document.getElementById("vttRollCharSheetBtn");
  const vttSecretBookBox = document.getElementById("vttSecretBookBox");
  const vttSecretBookText = document.getElementById("vttSecretBookText");

  const vttStageBanner = document.getElementById("vttStageBanner");
  const vttSceneHeading = document.getElementById("vttSceneHeading");
  const vttSceneSub = document.getElementById("vttSceneSub");
  const vttDoomPips = document.getElementById("vttDoomPips");
  const vttTimerPill = document.getElementById("vttTimerPill");

  const vttDiceFx = document.getElementById("vttDiceFx");
  const vttDiceFxCard = document.getElementById("vttDiceFxCard");
  const vttDiceFxLabel = document.getElementById("vttDiceFxLabel");
  const vttDicePoly = document.getElementById("vttDicePoly");
  const vttDiceFxOutcome = document.getElementById("vttDiceFxOutcome");

  const vttTabBtns = Array.from(document.querySelectorAll("[data-vtt-tab]"));
  const vttPublicLog = document.getElementById("vttPublicLog");
  const vttWhisperLog = document.getElementById("vttWhisperLog");
  const vttPendingRollBanner = document.getElementById("vttPendingRollBanner");
  const vttPendingRollText = document.getElementById("vttPendingRollText");
  const vttAnswerRollBtn = document.getElementById("vttAnswerRollBtn");
  const vttWhisperTargetRow = document.getElementById("vttWhisperTargetRow");
  const vttWhisperTarget = document.getElementById("vttWhisperTarget");
  const vttChatForm = document.getElementById("vttChatForm");
  const vttChatInput = document.getElementById("vttChatInput");

  const vttPaletteGrid = document.getElementById("vttPaletteGrid");
  const vttGmControls = document.getElementById("vttGmControls");
  const vttGmSecretNote = document.getElementById("vttGmSecretNote");
  const vttClockDownBtn = document.getElementById("vttClockDownBtn");
  const vttClockUpBtn = document.getElementById("vttClockUpBtn");
  const vttPhaseNextBtn = document.getElementById("vttPhaseNextBtn");
  const vttGmStatSel = document.getElementById("vttGmStatSel");
  const vttGmDieSel = document.getElementById("vttGmDieSel");
  const vttGmDcInput = document.getElementById("vttGmDcInput");
  const vttGmReqBtn = document.getElementById("vttGmReqBtn");
  const vttGmClueInput = document.getElementById("vttGmClueInput");
  const vttGmClueBtn = document.getElementById("vttGmClueBtn");

  const vttClueBoard = document.getElementById("vttClueBoard");
  const vttVoteInput = document.getElementById("vttVoteInput");
  const vttVoteSubmitBtn = document.getElementById("vttVoteSubmitBtn");
  const vttVoteStatus = document.getElementById("vttVoteStatus");
  const vttToast = document.getElementById("vttToast");

  let selectedScenario = { id: "sc-13", title: "수몰지 4번지", type: "TRPG", genre: "호러·오컬트" };
  let toastTimer = null;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showToast(msg) {
    if (!vttToast) return;
    vttToast.textContent = msg;
    vttToast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => vttToast.classList.remove("is-show"), 2400);
  }

  function genCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "TM-";
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1;
  }

  // ---- Web Audio API 주사위 굴림 효과음 (외부 파일 0개) ----
  function playDiceSound(isCrit, isFail) {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      // 짧은 나무 테이블 주사위 딸깍 3연타
      [0, 0.08, 0.17].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240 + i * 75, ctx.currentTime + offset);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.07);
      });
      // 착지 톤
      const land = ctx.createOscillator();
      const lg = ctx.createGain();
      land.type = "sine";
      land.frequency.setValueAtTime(isCrit ? 660 : (isFail ? 160 : 440), ctx.currentTime + 0.42);
      lg.gain.setValueAtTime(0.11, ctx.currentTime + 0.42);
      lg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
      land.connect(lg);
      lg.connect(ctx.destination);
      land.start(ctx.currentTime + 0.42);
      land.stop(ctx.currentTime + 0.68);
    } catch {}
  }

  // ---- 3D 회전 주사위 굴림 모션 오버레이 ----
  function playDiceAnimation(label, sides, finalVal, outcomeText, tone = "normal") {
    return new Promise((resolve) => {
      vttDiceFxLabel.textContent = label;
      vttDiceFxOutcome.textContent = "주사위 굴리는 중...";
      vttDiceFxCard.className = "dice-fx-card";
      vttDicePoly.classList.add("is-rolling");
      vttDiceFx.classList.add("is-active");
      playDiceSound(tone === "crit", tone === "fail");

      let ticks = 0;
      const spin = setInterval(() => {
        vttDicePoly.textContent = String(rollDie(sides));
        ticks += 1;
        if (ticks >= 7) {
          clearInterval(spin);
          vttDicePoly.classList.remove("is-rolling");
          vttDicePoly.textContent = String(finalVal);
          vttDiceFxOutcome.textContent = outcomeText;
          if (tone === "crit") vttDiceFxCard.classList.add("is-crit");
          if (tone === "fail") vttDiceFxCard.classList.add("is-fail");
          setTimeout(() => {
            vttDiceFx.classList.remove("is-active");
            resolve();
          }, 900);
        }
      }, 65);
    });
  }

  // ---- Supabase Config & Open Rooms List ----
  async function loadSupabaseConfig() {
    let url = "";
    let key = "";
    try {
      const saved = JSON.parse(localStorage.getItem(SUPABASE_CFG_KEY) || "null");
      if (saved && saved.url && saved.key) {
        url = saved.url;
        key = saved.key;
      }
    } catch {}

    if (!url && location.protocol.startsWith("http") && !location.hostname.endsWith(".github.io")) {
      try {
        const res = await fetch("./api/config");
        if (res.ok) {
          const cfg = await res.json();
          if (cfg && cfg.configured && cfg.supabaseUrl && cfg.supabaseAnonKey) {
            url = cfg.supabaseUrl;
            key = cfg.supabaseAnonKey;
          }
        }
      } catch {}
    }

    sbUrlInput.value = url;
    sbKeyInput.value = key;

    if (url && key && window.supabase && typeof window.supabase.createClient === "function") {
      supabaseClient = window.supabase.createClient(url, key);
      roomTransportBadge.textContent = "🟢 Supabase 글로벌 실시간 연결됨";
      roomTransportBadge.className = "status-pill is-saved";
      sbCfgStatus.textContent = "Supabase Realtime이 활성화되어 다른 기기와 실시간 동기화됩니다.";
    } else {
      supabaseClient = null;
      roomTransportBadge.textContent = "🔵 로컬 실시간 모드 (멀티탭 즉시 테스트)";
      roomTransportBadge.className = "status-pill is-unsaved";
      sbCfgStatus.textContent = "Supabase 키를 입력하면 전 세계 기기 간 실시간 멀티플레이로 자동 전환됩니다.";
    }
    await renderOpenRoomsList();
  }

  function readLocalRooms() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_ROOMS_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function writeLocalRooms(rooms) {
    try {
      localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms));
    } catch {}
  }

  function broadcastLocal(code) {
    if (bcChannel) bcChannel.postMessage({ type: "sync", code });
  }

  function pruneStaleLocalRooms() {
    const rooms = readLocalRooms();
    const now = Date.now();
    let changed = false;
    Object.keys(rooms).forEach((code) => {
      const rm = rooms[code];
      if (!rm || !Array.isArray(rm.players)) {
        delete rooms[code];
        changed = true;
        return;
      }
      const alive = rm.players.filter((p) => !p.lastSeen || (now - p.lastSeen) < 35000);
      if (alive.length !== rm.players.length) {
        rm.players = alive;
        changed = true;
      }
      if (rm.players.length === 0) {
        delete rooms[code];
        changed = true;
      }
    });
    if (changed) writeLocalRooms(rooms);
    return rooms;
  }

  async function renderOpenRoomsList() {
    openRoomsList.textContent = "";
    let list = [];
    if (supabaseClient) {
      const { data } = await supabaseClient.from("play_rooms").select("*").order("created_at", { ascending: false }).limit(8);
      list = (data || []).map((r) => ({ code: r.room_code, title: r.scenario_title, type: r.scenario_type, host: r.host_name }));
    } else {
      const rooms = pruneStaleLocalRooms();
      list = Object.values(rooms).map((rm) => ({
        code: rm.room.room_code,
        title: rm.room.scenario_title,
        type: rm.room.scenario_type,
        host: rm.room.host_name,
        count: (rm.players || []).length
      }));
    }

    if (list.length === 0) {
      openRoomsList.appendChild(el("p", "", "현재 열려 있는 방이 없습니다. 위에서 새 VTT 플레이룸을 열어 보세요!"));
      openRoomsList.firstChild.style.cssText = "margin:0; font-size:0.8rem; color:var(--text-muted);";
      return;
    }

    list.forEach((rm) => {
      const card = el("div", "open-room-card");
      const info = el("div");
      const b = el("strong", "", `${rm.code} · ${rm.title}`);
      b.style.color = "var(--gold-bright)";
      info.appendChild(b);
      const sub = el("div", "", `${rm.type} · 호스트: ${rm.host}${rm.count ? ` · 현재 ${rm.count}명` : ""}`);
      sub.style.cssText = "font-size:0.76rem; color:var(--text-muted); margin-top:2px;";
      info.appendChild(sub);
      card.appendChild(info);

      const joinBtn = el("button", "btn btn-sm btn-primary", "바로 입장 ▶");
      joinBtn.type = "button";
      joinBtn.addEventListener("click", () => {
        joinCodeInput.value = rm.code;
        joinRoomBtn.click();
      });
      card.appendChild(joinBtn);
      openRoomsList.appendChild(card);
    });
  }

  function showLobbyMsg(txt, isError) {
    roomLobbyMsg.textContent = txt;
    roomLobbyMsg.style.color = isError ? "#f87171" : "#6ee7b7";
  }

  // ---- VTT State Rendering ----
  function renderVttState(roomData, players, messages) {
    if (!roomData || !activeRoom) return;
    vttRoomCodePill.textContent = roomData.room_code;
    vttScenarioTitle.textContent = `${roomData.scenario_title} (${roomData.scenario_type})`;
    vttModeBadge.textContent = activeRoom.mode === "supabase" ? "🟢 글로벌 실시간" : "🔵 멀티탭 실시간";

    const catalog = window.TALEMOA_STORIES || {};
    const st = catalog[roomData.scenario_id];
    const genre = (st && st.mode === "MM") ? "추리·미스터리" : (selectedScenario.genre || "호러·오컬트");
    vttStageBanner.dataset.genre = genre;

    const phaseIdx = typeof roomData.phase_idx === "number" ? roomData.phase_idx : 0;
    const phaseName = PHASES[phaseIdx % PHASES.length];
    vttSceneHeading.textContent = `${roomData.scenario_title} · ${phaseName}`;
    vttSceneSub.textContent = st ? st.intro.slice(0, 88) + "..." : "실시간 VTT 세션이 진행 중입니다.";

    // Doom Clock pips
    const clockVal = roomData.doom_clock || 1;
    const pips = vttDoomPips.querySelectorAll(".doom-pip");
    pips.forEach((pip, idx) => {
      pip.className = "doom-pip";
      if (idx < clockVal) pip.classList.add(clockVal >= 4 ? "is-danger" : "is-lit");
    });

    // Timer text
    const mm = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const ss = String(timerSeconds % 60).padStart(2, "0");
    vttTimerPill.textContent = `페이즈: ${phaseName} · ${mm}:${ss}`;

    // Members + Whisper targets
    vttMemberList.textContent = "";
    const prevTarget = vttWhisperTarget.value;
    vttWhisperTarget.textContent = "";
    (players || []).forEach((pl) => {
      const row = el("div", "vtt-member-row");
      const av = el("div", pl.role === "GM" ? "vtt-avatar is-gm" : "vtt-avatar", pl.role === "GM" ? "GM" : pl.nickname.slice(0, 1));
      row.appendChild(av);
      const meta = el("div", "vtt-member-meta");
      meta.appendChild(el("span", "vtt-member-name", `${pl.nickname}${pl.client_id === clientId ? " (나)" : ""}`));
      const subTxt = pl.role === "GM"
        ? "👑 진행자 (GM)"
        : (pl.character_json ? `${pl.character_json.gender}·${pl.character_json.job}` : "🎲 캐릭터 대기 중");
      meta.appendChild(el("span", "vtt-member-sub", subTxt));
      row.appendChild(meta);
      vttMemberList.appendChild(row);

      if (pl.client_id !== clientId) {
        const opt = document.createElement("option");
        opt.value = pl.nickname;
        opt.textContent = `${pl.role === "GM" ? "👑 " : ""}${pl.nickname}`;
        vttWhisperTarget.appendChild(opt);
      }
    });
    if (prevTarget) vttWhisperTarget.value = prevTarget;

    // GM vs Player panels
    const isGm = activeRoom.role === "GM";
    vttGmControls.hidden = !isGm;
    if (isGm) {
      vttGmSecretNote.textContent = st
        ? (st.truth ? `[GM 비공개 진상] ${st.truth}` : `[GM 비공개] 1장 단서: ${st.scenes?.[0]?.clue || "자유 진행"}`)
        : "GM 권한으로 위기 시계·페이즈·판정 요청·단서 공개를 제어합니다.";
    }

    // Murder Mystery Secret Character Book (only for players in MM)
    if (!isGm && st && st.mode === "MM") {
      vttSecretBookBox.hidden = false;
      vttSecretBookText.textContent = `${st.role}\n※ 캐릭터 북은 그대로 읽지 말고 구어체로 대화하며 밀담과 토론을 이끌어 보세요!`;
    } else {
      vttSecretBookBox.hidden = true;
    }

    // Pending Roll Request
    const pr = roomData.pending_roll;
    if (!isGm && pr && pr.id) {
      vttPendingRollBanner.hidden = false;
      vttPendingRollText.textContent = `[GM 판정 요청] ${pr.statLabel} (${pr.dieLabel} · 목표 ${pr.targetDc || 12} 이상)`;
      vttAnswerRollBtn.textContent = `🎲 ${pr.dieLabel} ${pr.statLabel} 굴리기`;
      vttAnswerRollBtn.dataset.rollJson = JSON.stringify(pr);
    } else {
      vttPendingRollBanner.hidden = true;
    }

    // Clue Board
    const clues = Array.isArray(roomData.revealed_clues) ? roomData.revealed_clues : [];
    vttClueBoard.textContent = "";
    if (clues.length === 0) {
      const p = el("p", "", "아직 공개된 단서가 없습니다.");
      p.style.cssText = "margin:0; font-size:0.78rem; color:var(--text-muted);";
      vttClueBoard.appendChild(p);
    } else {
      clues.forEach((c, idx) => {
        vttClueBoard.appendChild(el("div", "clue-card-item", `#${idx + 1}  ${c}`));
      });
    }

    // Secret Votes
    const votes = roomData.votes || {};
    const voteCount = Object.keys(votes).length;
    vttVoteStatus.textContent = voteCount > 0 ? `현재 ${voteCount}명 비밀 투표 완료` : "아직 투표한 참가자가 없습니다.";

    // Public Log & 1:1 Whisper Log
    vttPublicLog.textContent = "";
    vttWhisperLog.textContent = "";
    (messages || []).forEach((m) => {
      const isWhisper = m.kind === "whisper";
      if (isWhisper) {
        const toName = m.meta_json?.to || "";
        if (m.sender_name !== activeRoom.nickname && toName !== activeRoom.nickname && !isGm) {
          return; // 남의 밀담은 비공개!
        }
        const box = el("div", "play-msg play-msg-gm");
        box.appendChild(el("span", "play-msg-sender", `🤫 ${m.sender_name} → ${toName}`));
        box.appendChild(document.createTextNode(m.content));
        vttWhisperLog.appendChild(box);
      } else {
        const kindCls = m.sender_role === "DICE" ? "dice" : (m.sender_role === "GM" ? "gm" : (m.sender_role === "SYSTEM" ? "ending" : "player"));
        const box = el("div", `play-msg play-msg-${kindCls}`);
        const prefix = m.sender_role === "GM" ? "👑 GM · " : (m.sender_role === "DICE" ? "🎲 " : "");
        box.appendChild(el("span", "play-msg-sender", `${prefix}${m.sender_name}`));
        box.appendChild(document.createTextNode(m.content));
        vttPublicLog.appendChild(box);
      }
    });
    vttPublicLog.scrollTop = vttPublicLog.scrollHeight;
    vttWhisperLog.scrollTop = vttWhisperLog.scrollHeight;
  }

  // ---- Refresh & Subscriptions ----
  async function refreshVttRoom() {
    if (!activeRoom) return;
    if (activeRoom.mode === "supabase" && supabaseClient) {
      const code = activeRoom.code;
      const [rRoom, rPlayers, rMsgs] = await Promise.all([
        supabaseClient.from("play_rooms").select("*").eq("room_code", code).single(),
        supabaseClient.from("room_players").select("*").eq("room_code", code).order("joined_at", { ascending: true }),
        supabaseClient.from("room_messages").select("*").eq("room_code", code).order("id", { ascending: true }).limit(100)
      ]);
      if (rRoom.data) renderVttState(rRoom.data, rPlayers.data || [], rMsgs.data || []);
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[activeRoom.code];
      if (rm) renderVttState(rm.room, rm.players, rm.messages);
    }
  }

  function cleanupSubscriptions() {
    if (realtimeChannel && supabaseClient) {
      supabaseClient.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
    if (bcChannel) {
      bcChannel.close();
      bcChannel = null;
    }
    clearInterval(timerInterval);
    clearInterval(heartbeatInterval);
  }

  function touchLocalHeartbeat() {
    if (!activeRoom || activeRoom.mode !== "local") return;
    const rooms = readLocalRooms();
    const rm = rooms[activeRoom.code];
    if (!rm) return;
    const me = rm.players.find((p) => p.client_id === clientId);
    if (me) {
      me.lastSeen = Date.now();
      writeLocalRooms(rooms);
    }
  }

  async function leaveActiveRoom(isUnloading = false) {
    if (!activeRoom) return;
    const { code, mode, nickname } = activeRoom;
    cleanupSubscriptions();
    activeRoom = null;

    if (mode === "supabase" && supabaseClient) {
      if (!isUnloading) {
        await supabaseClient.from("room_players").delete().eq("room_code", code).eq("client_id", clientId);
        const { data: rem } = await supabaseClient.from("room_players").select("id").eq("room_code", code);
        if (!rem || rem.length === 0) {
          await supabaseClient.from("play_rooms").delete().eq("room_code", code);
        }
      }
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[code];
      if (rm) {
        rm.players = (rm.players || []).filter((p) => p.client_id !== clientId);
        if (rm.players.length === 0) {
          delete rooms[code];
        } else {
          rm.messages.push({ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", kind: "chat", content: `${nickname}님이 방을 나갔습니다.` });
        }
        writeLocalRooms(rooms);
        if (typeof BroadcastChannel !== "undefined") {
          const tmp = new BroadcastChannel("talemoa-vtt-rooms");
          tmp.postMessage({ type: "sync", code });
          tmp.close();
        }
      }
    }

    if (!isUnloading) {
      vttOverlay.hidden = true;
      document.body.style.overflow = "";
    }
  }

  async function launchVttRoom(code, role, nickname, mode) {
    cleanupSubscriptions();
    activeRoom = { code, role, nickname, mode, character: null, tab: "public" };
    timerSeconds = 0;
    timerInterval = setInterval(() => {
      timerSeconds += 1;
      const mm = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
      const ss = String(timerSeconds % 60).padStart(2, "0");
      const curLabel = vttTimerPill.textContent.split(" · ")[0] || "페이즈: 대기";
      vttTimerPill.textContent = `${curLabel} · ${mm}:${ss}`;
    }, 1000);

    roomDialog.close();
    vttOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    vttMySheetText.textContent = role === "GM"
      ? "👑 GM으로 입장했습니다. 우측 패널에서 판정 요청·단서 공개·시계를 제어하세요."
      : "아직 캐릭터 주사위를 굴리지 않았습니다. 아래 버튼을 눌러 주사위를 굴려 주세요!";
    vttRollCharSheetBtn.hidden = role === "GM";

    if (mode === "supabase" && supabaseClient) {
      realtimeChannel = supabaseClient
        .channel(`vtt:${code}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "play_rooms", filter: `room_code=eq.${code}` }, () => refreshVttRoom())
        .on("postgres_changes", { event: "*", schema: "public", table: "room_players", filter: `room_code=eq.${code}` }, () => refreshVttRoom())
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "room_messages", filter: `room_code=eq.${code}` }, () => refreshVttRoom())
        .subscribe();
    } else if (typeof BroadcastChannel !== "undefined") {
      bcChannel = new BroadcastChannel("talemoa-vtt-rooms");
      bcChannel.onmessage = (ev) => {
        if (ev.data && ev.data.code === code) refreshVttRoom();
      };
      touchLocalHeartbeat();
      heartbeatInterval = setInterval(touchLocalHeartbeat, 10000);
    }

    await refreshVttRoom();
    showToast(`방 ${code}에 입장했습니다!`);
  }

  async function postRoomMessage(senderName, senderRole, content, kind = "chat", meta = null) {
    if (!activeRoom) return;
    if (activeRoom.mode === "supabase" && supabaseClient) {
      await supabaseClient.from("room_messages").insert({
        room_code: activeRoom.code,
        sender_name: senderName,
        sender_role: senderRole,
        kind,
        content,
        meta_json: meta
      });
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[activeRoom.code];
      if (!rm) return;
      rm.messages.push({ id: Date.now(), sender_name: senderName, sender_role: senderRole, kind, content, meta_json: meta });
      writeLocalRooms(rooms);
      broadcastLocal(activeRoom.code);
      refreshVttRoom();
    }
  }

  async function updateRoomPatch(patch) {
    if (!activeRoom) return;
    if (activeRoom.mode === "supabase" && supabaseClient) {
      await supabaseClient.from("play_rooms").update(patch).eq("room_code", activeRoom.code);
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[activeRoom.code];
      if (!rm) return;
      Object.assign(rm.room, patch);
      writeLocalRooms(rooms);
      broadcastLocal(activeRoom.code);
      refreshVttRoom();
    }
  }

  // ---- Create / Join Room ----
  createRoomBtn.addEventListener("click", async () => {
    const nick = roomNickInput.value.trim() || "호스트";
    const role = roomRoleSelect.value;
    const code = genCode();
    const roomObj = {
      room_code: code,
      scenario_id: selectedScenario.id,
      scenario_title: selectedScenario.title,
      scenario_type: selectedScenario.type,
      host_name: nick,
      status: "waiting",
      doom_clock: 1,
      phase_idx: 0,
      revealed_clues: [],
      pending_roll: null,
      votes: {}
    };

    if (supabaseClient) {
      const { error } = await supabaseClient.from("play_rooms").insert({
        room_code: code,
        scenario_id: selectedScenario.id,
        scenario_title: selectedScenario.title,
        scenario_type: selectedScenario.type,
        host_name: nick,
        status: "waiting",
        doom_clock: 1,
        revealed_clues: [],
        pending_roll: null
      });
      if (error) {
        showLobbyMsg(`방 생성 실패: ${error.message}`, true);
        return;
      }
      await supabaseClient.from("room_players").upsert({ room_code: code, client_id: clientId, nickname: nick, role }, { onConflict: "room_code,client_id" });
      await launchVttRoom(code, role, nick, "supabase");
      await postRoomMessage("시스템", "SYSTEM", `${nick}님이 [${selectedScenario.title}] VTT 방(${code})을 열었습니다.`);
    } else {
      const rooms = readLocalRooms();
      rooms[code] = {
        room: roomObj,
        players: [{ client_id: clientId, nickname: nick, role, character_json: null, lastSeen: Date.now() }],
        messages: [{ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", kind: "chat", content: `${nick}님이 [${selectedScenario.title}] 실시간 방(${code})을 열었습니다. 다른 탭에서 열린 방 목록을 클릭해 바로 입장해 보세요!` }]
      };
      writeLocalRooms(rooms);
      broadcastLocal(code);
      await launchVttRoom(code, role, nick, "local");
    }
  });

  joinRoomBtn.addEventListener("click", async () => {
    const nick = roomNickInput.value.trim() || "플레이어";
    const role = roomRoleSelect.value;
    const code = joinCodeInput.value.trim().toUpperCase();
    if (!code) {
      showLobbyMsg("참가할 방 코드(예: TM-AB12)를 입력하거나 아래 열린 방을 클릭하세요.", true);
      return;
    }

    if (supabaseClient) {
      const { data: rm } = await supabaseClient.from("play_rooms").select("*").eq("room_code", code).single();
      if (!rm) {
        showLobbyMsg(`방 코드 '${code}'를 찾을 수 없습니다.`, true);
        return;
      }
      await supabaseClient.from("room_players").upsert({ room_code: code, client_id: clientId, nickname: nick, role }, { onConflict: "room_code,client_id" });
      await launchVttRoom(code, role, nick, "supabase");
      await postRoomMessage("시스템", "SYSTEM", `${nick}님이 ${role === "GM" ? "GM" : "플레이어"}로 입장했습니다.`);
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[code];
      if (!rm) {
        showLobbyMsg(`방 '${code}'를 찾을 수 없습니다.`, true);
        return;
      }
      const existing = rm.players.find((p) => p.client_id === clientId);
      if (existing) {
        existing.nickname = nick;
        existing.role = role;
        existing.lastSeen = Date.now();
      } else {
        rm.players.push({ client_id: clientId, nickname: nick, role, character_json: null, lastSeen: Date.now() });
      }
      writeLocalRooms(rooms);
      broadcastLocal(code);
      await launchVttRoom(code, role, nick, "local");
      await postRoomMessage("시스템", "SYSTEM", `${nick}님이 ${role === "GM" ? "GM" : "플레이어"}로 입장했습니다.`);
    }
  });

  // ---- Chat / Whisper Tabs ----
  vttTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.vttTab;
      if (activeRoom) activeRoom.tab = tab;
      vttTabBtns.forEach((b) => {
        const active = b.dataset.vttTab === tab;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      vttPublicLog.hidden = tab !== "public";
      vttWhisperLog.hidden = tab !== "whisper";
      vttWhisperTargetRow.style.display = tab === "whisper" ? "flex" : "none";
      vttChatInput.placeholder = tab === "whisper"
        ? "선택한 상대에게만 보이는 1:1 밀담을 입력하세요..."
        : "행동 선언, 캐릭터 대사, 또는 GM 서술을 입력하세요...";
    });
  });

  // ---- Chat Palette (3D Dice Animation + Broadcast) ----
  vttPaletteGrid.addEventListener("click", async (e) => {
    const btn = e.target.closest(".palette-btn");
    if (!btn || !activeRoom) return;
    const sides = Number(btn.dataset.die);
    const statName = btn.dataset.stat;
    const val = rollDie(sides);
    const tone = (sides === 20 && val === 20) ? "crit" : ((sides === 20 && val === 1) ? "fail" : "normal");
    await playDiceAnimation(`1d${sides} ${statName}`, sides, val, `결과: [${val}]`, tone);
    await postRoomMessage(activeRoom.nickname, "DICE", `[팔레트] ${statName} (1d${sides}) → [${val}]`);
  });

  // ---- Player Character Dice Roll (GM-private table result) ----
  vttRollCharSheetBtn.addEventListener("click", async () => {
    if (!activeRoom) return;
    const gDie = rollDie(6);
    const jDie = rollDie(6);
    const gender = gDie <= 3 ? "남성" : "여성";
    const jobs = ["프리랜서 기자", "중고차 브로커", "배관·이삿짐 정비사", "전직 구조대원", "민속학 대학원생", "편의점 점주"];
    const job = jobs[jDie - 1];
    const per = rollDie(20), cha = rollDie(20), dex = rollDie(20), wil = rollDie(20);
    await playDiceAnimation("캐릭터 생성 주사위", 20, per, `${gender} · ${job}`, "crit");
    const charObj = { gender, job, stats: { investigate: Math.floor((per - 10) / 2), talk: Math.floor((cha - 10) / 2), act: Math.floor((dex - 10) / 2), will: Math.floor((wil - 10) / 2) } };
    activeRoom.character = charObj;
    vttMySheetText.textContent = `${gender} · ${job} | 관찰 ${per} · 화술 ${cha} · 손재주 ${dex} · 배짱 ${wil}`;

    if (activeRoom.mode === "supabase" && supabaseClient) {
      await supabaseClient.from("room_players").update({ character_json: charObj }).eq("room_code", activeRoom.code).eq("client_id", clientId);
    } else {
      const rooms = readLocalRooms();
      const pl = rooms[activeRoom.code]?.players.find((p) => p.client_id === clientId);
      if (pl) {
        pl.character_json = charObj;
        writeLocalRooms(rooms);
        broadcastLocal(activeRoom.code);
      }
    }
    await postRoomMessage(activeRoom.nickname, "DICE", `캐릭터 주사위 확정 — ${vttMySheetText.textContent}`);
  });

  // ---- GM Controls ----
  vttClockDownBtn.addEventListener("click", async () => {
    const rooms = readLocalRooms();
    const cur = rooms[activeRoom.code]?.room.doom_clock || 1;
    const next = Math.max(1, cur - 1);
    await updateRoomPatch({ doom_clock: next });
    await postRoomMessage(activeRoom.nickname, "GM", `위기 시계를 ${next} / 4로 낮췄습니다.`);
  });

  vttClockUpBtn.addEventListener("click", async () => {
    const rooms = readLocalRooms();
    const cur = rooms[activeRoom.code]?.room.doom_clock || 1;
    const next = Math.min(4, cur + 1);
    await updateRoomPatch({ doom_clock: next });
    if (window.TaleMoaSFX) window.TaleMoaSFX.playWarn();
    await postRoomMessage(activeRoom.nickname, "GM", `⚠️ 위기 시계가 ${next} / 4로 전진했습니다!`);
  });

  vttPhaseNextBtn.addEventListener("click", async () => {
    const rooms = readLocalRooms();
    const cur = rooms[activeRoom.code]?.room.phase_idx || 0;
    const next = (cur + 1) % PHASES.length;
    timerSeconds = 0;
    await updateRoomPatch({ phase_idx: next });
    await postRoomMessage(activeRoom.nickname, "SYSTEM", `⏱ 페이즈가 [${PHASES[next]}] 단계로 전환되었습니다!`);
  });

  vttGmReqBtn.addEventListener("click", async () => {
    const statLabel = vttGmStatSel.value;
    const dieSides = Number(vttGmDieSel.value);
    const targetDc = Number(vttGmDcInput.value) || 12;
    const dieLabel = `1d${dieSides}`;
    await updateRoomPatch({ pending_roll: { id: Date.now(), statLabel, dieSides, dieLabel, targetDc } });
    await postRoomMessage(activeRoom.nickname, "GM", `🎲 [판정 요청] ${statLabel} (${dieLabel}, 목표 ${targetDc} 이상) 주사위를 굴려 주세요!`);
    showToast("플레이어에게 판정 요청을 보냈습니다!");
  });

  vttGmClueBtn.addEventListener("click", async () => {
    const txt = vttGmClueInput.value.trim();
    if (!txt) return;
    vttGmClueInput.value = "";
    const rooms = readLocalRooms();
    const clues = [...(rooms[activeRoom.code]?.room.revealed_clues || []), txt];
    await updateRoomPatch({ revealed_clues: clues });
    if (window.TaleMoaSFX) window.TaleMoaSFX.playChime();
    await postRoomMessage(activeRoom.nickname, "GM", `🔍 [새 단서 공개] ${txt}`);
    showToast("단서 보드에 공개되었습니다!");
  });

  // ---- Player Answer Roll Request (with 3D Dice Motion!) ----
  vttAnswerRollBtn.addEventListener("click", async () => {
    const raw = vttAnswerRollBtn.dataset.rollJson;
    if (!raw || !activeRoom) return;
    const pr = JSON.parse(raw);
    const val = rollDie(pr.dieSides);
    const bonus = activeRoom.character ? (activeRoom.character.stats.investigate || 0) : 0;
    const total = val + bonus;
    const targetDc = pr.targetDc || 12;
    const success = total >= targetDc;
    await playDiceAnimation(
      `${pr.dieLabel} ${pr.statLabel} (목표 ${targetDc}+)`,
      pr.dieSides,
      val,
      `합계 ${total} → ${success ? "성공!" : "실패!"}`,
      success ? "crit" : "fail"
    );
    await updateRoomPatch({ pending_roll: null });
    await postRoomMessage(
      activeRoom.nickname,
      "DICE",
      `${pr.statLabel} (${pr.dieLabel}, 기준 ${targetDc}+): [${val}] ${bonus >= 0 ? "+" : ""}${bonus} = ${total} → ${success ? "성공" : "실패"}!`
    );
  });

  // ---- Secret Vote ----
  vttVoteSubmitBtn.addEventListener("click", async () => {
    const target = vttVoteInput.value.trim();
    if (!target || !activeRoom) return;
    vttVoteInput.value = "";
    const rooms = readLocalRooms();
    const votes = { ...(rooms[activeRoom.code]?.room.votes || {}), [activeRoom.nickname]: target };
    await updateRoomPatch({ votes });
    await postRoomMessage("시스템", "SYSTEM", `⚖️ ${activeRoom.nickname}님이 비밀 투표를 제출했습니다.`);
    showToast(`'${target}'에게 비밀 투표 완료!`);
  });

  // ---- Chat / Whisper Submit ----
  vttChatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const txt = vttChatInput.value.trim();
    if (!txt || !activeRoom) return;
    vttChatInput.value = "";
    if (activeRoom.tab === "whisper") {
      const to = vttWhisperTarget.value;
      if (!to) {
        showToast("밀담할 상대가 방에 없습니다.");
        return;
      }
      await postRoomMessage(activeRoom.nickname, activeRoom.role, txt, "whisper", { to });
    } else {
      await postRoomMessage(activeRoom.nickname, activeRoom.role, txt, "chat");
    }
  });

  // ---- Topbar Buttons ----
  if (vttRainToggleBtn) {
    vttRainToggleBtn.addEventListener("click", () => {
      if (!window.TaleMoaSFX) return;
      const on = window.TaleMoaSFX.toggleRain();
      vttRainToggleBtn.textContent = on ? "🌧 빗소리 켜짐" : "🌧 빗소리 BGM";
      vttRainToggleBtn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  vttSoundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    if (window.TaleMoaSFX) window.TaleMoaSFX.setEnabled(soundEnabled);
    vttSoundToggleBtn.textContent = soundEnabled ? "🔊 효과음 켜짐" : "🔇 효과음 꺼짐";
    vttSoundToggleBtn.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
  });

  vttCopyInviteBtn.addEventListener("click", async () => {
    if (!activeRoom) return;
    const inviteUrl = `${location.origin}${location.pathname}?room=${activeRoom.code}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      showToast(`초대 링크 복사 완료! (${activeRoom.code})`);
    } catch {
      showToast(`초대 코드: ${activeRoom.code}`);
    }
  });

  vttExitBtn.addEventListener("click", () => {
    leaveActiveRoom(false);
  });

  window.addEventListener("pagehide", () => leaveActiveRoom(true));
  window.addEventListener("beforeunload", () => leaveActiveRoom(true));

  saveSbCfgBtn.addEventListener("click", async () => {
    const url = sbUrlInput.value.trim();
    const key = sbKeyInput.value.trim();
    if (!url || !key) {
      sbCfgStatus.textContent = "SUPABASE_URL과 SUPABASE_ANON_KEY를 모두 입력하세요.";
      return;
    }
    localStorage.setItem(SUPABASE_CFG_KEY, JSON.stringify({ url, key }));
    await loadSupabaseConfig();
  });

  clearSbCfgBtn.addEventListener("click", async () => {
    localStorage.removeItem(SUPABASE_CFG_KEY);
    await loadSupabaseConfig();
  });

  closeRoomDialogBtn.addEventListener("click", () => roomDialog.close());

  window.openTaleMoaRoomModal = async function (scenario, presetCode = "") {
    if (scenario) selectedScenario = scenario;
    roomScenarioTitle.textContent = `${selectedScenario.title} (${selectedScenario.type})`;
    roomLobbyMsg.textContent = "";
    if (presetCode) joinCodeInput.value = presetCode;
    await loadSupabaseConfig();
    roomDialog.showModal();
    roomNickInput.focus();
  };

  const params = new URLSearchParams(location.search);
  const invitedCode = params.get("room");
  if (invitedCode) {
    setTimeout(() => window.openTaleMoaRoomModal(selectedScenario, invitedCode), 350);
  }
})();
