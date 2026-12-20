// 테모아 (TaleMoa) v2.0 — 실시간 온라인 파티 방 엔진
// 1) Supabase URL + Anon Key 설정 시: Supabase Realtime (전 세계 다중 기기 실시간 동기화)
// 2) 미설정 시: BroadcastChannel + localStorage (같은 브라우저 멀티탭 실시간 GM ↔ 플레이어 데모)

(function () {
  const SUPABASE_CFG_KEY = "talemoa:supabase-cfg:v1";
  const LOCAL_ROOMS_KEY = "talemoa:local-rooms:v1";
  const CLIENT_ID_KEY = "talemoa:client-id:v1";

  let clientId = sessionStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = "u-" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(CLIENT_ID_KEY, clientId);
  }

  let supabaseClient = null;
  let realtimeChannel = null;
  let bcChannel = null;
  let activeRoom = null; // { code, scenarioId, scenarioTitle, scenarioType, role, nickname, mode: 'supabase'|'local', character }

  // DOM refs
  const roomDialog = document.getElementById("roomDialog");
  const closeRoomDialogBtn = document.getElementById("closeRoomDialogBtn");
  const roomTransportBadge = document.getElementById("roomTransportBadge");
  const roomLobbyView = document.getElementById("roomLobbyView");
  const roomActiveView = document.getElementById("roomActiveView");
  const roomScenarioTitle = document.getElementById("roomScenarioTitle");
  const roomNickInput = document.getElementById("roomNickInput");
  const roomRoleSelect = document.getElementById("roomRoleSelect");
  const createRoomBtn = document.getElementById("createRoomBtn");
  const joinCodeInput = document.getElementById("joinCodeInput");
  const joinRoomBtn = document.getElementById("joinRoomBtn");
  const roomLobbyMsg = document.getElementById("roomLobbyMsg");

  const sbUrlInput = document.getElementById("sbUrlInput");
  const sbKeyInput = document.getElementById("sbKeyInput");
  const saveSbCfgBtn = document.getElementById("saveSbCfgBtn");
  const clearSbCfgBtn = document.getElementById("clearSbCfgBtn");
  const sbCfgStatus = document.getElementById("sbCfgStatus");

  // Active room DOM
  const activeRoomCode = document.getElementById("activeRoomCode");
  const activeRoomScenario = document.getElementById("activeRoomScenario");
  const copyInviteBtn = document.getElementById("copyInviteBtn");
  const leaveRoomBtn = document.getElementById("leaveRoomBtn");
  const roomClockValue = document.getElementById("roomClockValue");
  const roomPlayerList = document.getElementById("roomPlayerList");
  const roomGmPanel = document.getElementById("roomGmPanel");
  const roomGmTruthBox = document.getElementById("roomGmTruthBox");
  const gmClockMinusBtn = document.getElementById("gmClockMinusBtn");
  const gmClockPlusBtn = document.getElementById("gmClockPlusBtn");
  const gmReqStatSelect = document.getElementById("gmReqStatSelect");
  const gmReqDieSelect = document.getElementById("gmReqDieSelect");
  const gmReqTargetInput = document.getElementById("gmReqTargetInput");
  const gmSendRollReqBtn = document.getElementById("gmSendRollReqBtn");
  const gmClueInput = document.getElementById("gmClueInput");
  const gmRevealClueBtn = document.getElementById("gmRevealClueBtn");

  const roomPlayerPanel = document.getElementById("roomPlayerPanel");
  const roomRollCharBtn = document.getElementById("roomRollCharBtn");
  const roomMyCharSummary = document.getElementById("roomMyCharSummary");
  const roomPendingRollBox = document.getElementById("roomPendingRollBox");
  const roomPendingRollText = document.getElementById("roomPendingRollText");
  const roomAnswerRollBtn = document.getElementById("roomAnswerRollBtn");

  const roomClueBar = document.getElementById("roomClueBar");
  const roomClueTags = document.getElementById("roomClueTags");
  const roomChatLog = document.getElementById("roomChatLog");
  const roomDiceTray = document.getElementById("roomDiceTray");
  const roomChatForm = document.getElementById("roomChatForm");
  const roomChatInput = document.getElementById("roomChatInput");

  let selectedScenario = { id: "sc-13", title: "수몰지 4번지", type: "TRPG", genre: "호러·오컬트" };

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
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

  // ---- Supabase dynamic loader & config ----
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

    // Cloudflare Pages Function (/api/config) 자동 조회 (GitHub Pages 정적 호스트에서는 404 방지)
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
  }

  // ---- Local multi-tab store fallback (BroadcastChannel + localStorage) ----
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

  function showLobbyMsg(txt, isError) {
    roomLobbyMsg.textContent = txt;
    roomLobbyMsg.style.color = isError ? "#f87171" : "#6ee7b7";
  }

  // ---- Render Active Room State ----
  function renderRoomState(roomData, players, messages) {
    if (!roomData) return;
    activeRoomCode.textContent = roomData.room_code;
    activeRoomScenario.textContent = `${roomData.scenario_title} (${roomData.scenario_type})`;
    roomClockValue.textContent = `${roomData.doom_clock || 1} / 4`;

    // Players
    roomPlayerList.textContent = "";
    (players || []).forEach((pl) => {
      const chip = el("div", "room-player-chip");
      const roleTag = pl.role === "GM" ? "👑 GM" : "🎲 PL";
      const charInfo = pl.character_json
        ? ` · ${pl.character_json.job} (관찰${pl.character_json.stats.investigate >= 0 ? "+" : ""}${pl.character_json.stats.investigate})`
        : "";
      chip.textContent = `${roleTag} ${pl.nickname}${pl.client_id === clientId ? " (나)" : ""}${charInfo}`;
      roomPlayerList.appendChild(chip);
    });

    // GM vs Player view
    const isGm = activeRoom && activeRoom.role === "GM";
    roomGmPanel.hidden = !isGm;
    roomPlayerPanel.hidden = isGm;

    if (isGm) {
      const catalog = window.TALEMOA_STORIES || {};
      const st = catalog[roomData.scenario_id];
      roomGmTruthBox.textContent = st
        ? (st.truth || `오프닝: ${st.intro}`)
        : "GM 권한으로 위기 시계·판정 요청·단서 공개를 자유롭게 진행하세요.";
    }

    // Pending Roll Request
    const pr = roomData.pending_roll;
    if (!isGm && pr && pr.id) {
      roomPendingRollBox.hidden = false;
      const targetTxt = pr.targetDc ? ` · 목표 ${pr.targetDc} 이상` : "";
      roomPendingRollText.textContent = `[GM 판정 요청] ${pr.statLabel} (${pr.dieLabel}${targetTxt}) — 주사위를 굴려 주세요!`;
      roomAnswerRollBtn.textContent = `🎲 ${pr.dieLabel} ${pr.statLabel} 굴리기`;
      roomAnswerRollBtn.dataset.rollJson = JSON.stringify(pr);
    } else {
      roomPendingRollBox.hidden = true;
    }

    // Revealed clues
    const clues = Array.isArray(roomData.revealed_clues) ? roomData.revealed_clues : [];
    roomClueTags.textContent = "";
    if (clues.length > 0) {
      roomClueBar.hidden = false;
      clues.forEach((c) => roomClueTags.appendChild(el("span", "module-tag", c)));
    } else {
      roomClueBar.hidden = true;
    }

    // Messages
    roomChatLog.textContent = "";
    (messages || []).forEach((m) => {
      const kindCls = m.sender_role === "DICE" ? "dice" : (m.sender_role === "GM" ? "gm" : (m.sender_role === "SYSTEM" ? "ending" : "player"));
      const box = el("div", `play-msg play-msg-${kindCls}`);
      const rolePrefix = m.sender_role === "GM" ? "👑 GM · " : (m.sender_role === "DICE" ? "🎲 " : "");
      box.appendChild(el("span", "play-msg-sender", `${rolePrefix}${m.sender_name}`));
      box.appendChild(document.createTextNode(m.content));
      roomChatLog.appendChild(box);
    });
    roomChatLog.scrollTop = roomChatLog.scrollHeight;
  }

  // ---- Refresh & Subscribe ----
  async function refreshActiveRoom() {
    if (!activeRoom) return;
    if (activeRoom.mode === "supabase" && supabaseClient) {
      const code = activeRoom.code;
      const [rRoom, rPlayers, rMsgs] = await Promise.all([
        supabaseClient.from("play_rooms").select("*").eq("room_code", code).single(),
        supabaseClient.from("room_players").select("*").eq("room_code", code).order("joined_at", { ascending: true }),
        supabaseClient.from("room_messages").select("*").eq("room_code", code).order("id", { ascending: true }).limit(80)
      ]);
      if (rRoom.data) {
        renderRoomState(rRoom.data, rPlayers.data || [], rMsgs.data || []);
      }
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[activeRoom.code];
      if (rm) {
        renderRoomState(rm.room, rm.players, rm.messages);
      }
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
  }

  async function enterRoomSession(code, role, nickname, mode) {
    cleanupSubscriptions();
    activeRoom = { code, role, nickname, mode, character: null };
    roomLobbyView.hidden = true;
    roomActiveView.hidden = false;
    roomMyCharSummary.textContent = "아직 캐릭터 주사위를 굴리지 않았습니다.";

    if (mode === "supabase" && supabaseClient) {
      realtimeChannel = supabaseClient
        .channel(`room:${code}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "play_rooms", filter: `room_code=eq.${code}` }, () => refreshActiveRoom())
        .on("postgres_changes", { event: "*", schema: "public", table: "room_players", filter: `room_code=eq.${code}` }, () => refreshActiveRoom())
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "room_messages", filter: `room_code=eq.${code}` }, () => refreshActiveRoom())
        .subscribe();
    } else {
      if (typeof BroadcastChannel !== "undefined") {
        bcChannel = new BroadcastChannel("talemoa-realtime-rooms");
        bcChannel.onmessage = (ev) => {
          if (ev.data && ev.data.code === code) refreshActiveRoom();
        };
      }
    }
    await refreshActiveRoom();
  }

  async function postRoomMessage(senderName, senderRole, content, kind = "chat") {
    if (!activeRoom) return;
    if (activeRoom.mode === "supabase" && supabaseClient) {
      await supabaseClient.from("room_messages").insert({
        room_code: activeRoom.code,
        sender_name: senderName,
        sender_role: senderRole,
        kind,
        content
      });
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[activeRoom.code];
      if (!rm) return;
      rm.messages.push({
        id: Date.now(),
        sender_name: senderName,
        sender_role: senderRole,
        kind,
        content
      });
      writeLocalRooms(rooms);
      broadcastLocal(activeRoom.code);
      refreshActiveRoom();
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
      refreshActiveRoom();
    }
  }

  // ---- Create Room ----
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
      revealed_clues: [],
      pending_roll: null
    };

    if (supabaseClient) {
      const { error } = await supabaseClient.from("play_rooms").insert(roomObj);
      if (error) {
        showLobbyMsg(`방 생성 실패: ${error.message}`, true);
        return;
      }
      await supabaseClient.from("room_players").upsert({
        room_code: code,
        client_id: clientId,
        nickname: nick,
        role
      }, { onConflict: "room_code,client_id" });
      await enterRoomSession(code, role, nick, "supabase");
      await postRoomMessage("시스템", "SYSTEM", `${nick}님이 [${selectedScenario.title}] 실시간 방(${code})을 열었습니다.`);
    } else {
      const rooms = readLocalRooms();
      rooms[code] = {
        room: roomObj,
        players: [{ client_id: clientId, nickname: nick, role, character_json: null }],
        messages: [{ id: Date.now(), sender_name: "시스템", sender_role: "SYSTEM", content: `${nick}님이 [${selectedScenario.title}] 로컬 실시간 방(${code})을 열었습니다. 새 탭에서 코드 ${code}로 참가해 보세요!` }]
      };
      writeLocalRooms(rooms);
      broadcastLocal(code);
      await enterRoomSession(code, role, nick, "local");
    }
  });

  // ---- Join Room ----
  joinRoomBtn.addEventListener("click", async () => {
    const nick = roomNickInput.value.trim() || "플레이어";
    const role = roomRoleSelect.value;
    const code = joinCodeInput.value.trim().toUpperCase();
    if (!code) {
      showLobbyMsg("참가할 6자리 방 코드(예: TM-AB12)를 입력하세요.", true);
      return;
    }

    if (supabaseClient) {
      const { data: rm } = await supabaseClient.from("play_rooms").select("*").eq("room_code", code).single();
      if (!rm) {
        showLobbyMsg(`방 코드 '${code}'를 찾을 수 없습니다.`, true);
        return;
      }
      await supabaseClient.from("room_players").upsert({
        room_code: code,
        client_id: clientId,
        nickname: nick,
        role
      }, { onConflict: "room_code,client_id" });
      await enterRoomSession(code, role, nick, "supabase");
      await postRoomMessage("시스템", "SYSTEM", `${nick}님이 ${role === "GM" ? "GM" : "플레이어"}로 방에 참가했습니다.`);
    } else {
      const rooms = readLocalRooms();
      const rm = rooms[code];
      if (!rm) {
        showLobbyMsg(`로컬 방 '${code}'를 찾을 수 없습니다. 같은 브라우저의 다른 탭에서 만든 코드를 입력하세요.`, true);
        return;
      }
      const existing = rm.players.find((p) => p.client_id === clientId);
      if (existing) {
        existing.nickname = nick;
        existing.role = role;
      } else {
        rm.players.push({ client_id: clientId, nickname: nick, role, character_json: null });
      }
      writeLocalRooms(rooms);
      broadcastLocal(code);
      await enterRoomSession(code, role, nick, "local");
      await postRoomMessage("시스템", "SYSTEM", `${nick}님이 ${role === "GM" ? "GM" : "플레이어"}로 참가했습니다.`);
    }
  });

  // ---- GM Controls ----
  gmClockMinusBtn.addEventListener("click", async () => {
    const cur = parseInt(roomClockValue.textContent, 10) || 1;
    const next = Math.max(1, cur - 1);
    await updateRoomPatch({ doom_clock: next });
    await postRoomMessage(activeRoom.nickname, "GM", `위기 시계를 ${next} / 4로 조정했습니다.`);
  });

  gmClockPlusBtn.addEventListener("click", async () => {
    const cur = parseInt(roomClockValue.textContent, 10) || 1;
    const next = Math.min(4, cur + 1);
    await updateRoomPatch({ doom_clock: next });
    await postRoomMessage(activeRoom.nickname, "GM", `⚠️ 위기 시계가 ${next} / 4로 전진했습니다!`);
  });

  gmSendRollReqBtn.addEventListener("click", async () => {
    const statLabel = gmReqStatSelect.value;
    const dieSides = Number(gmReqDieSelect.value);
    const targetDc = Number(gmReqTargetInput ? gmReqTargetInput.value : 12) || 12;
    const dieLabel = `1d${dieSides}`;
    const pr = { id: Date.now(), statLabel, dieSides, dieLabel, targetDc };
    await updateRoomPatch({ pending_roll: pr });
    await postRoomMessage(activeRoom.nickname, "GM", `🎲 [판정 요청] ${statLabel} (${dieLabel}, 목표 ${targetDc} 이상) 주사위를 굴려 주세요!`);
  });

  gmRevealClueBtn.addEventListener("click", async () => {
    const txt = gmClueInput.value.trim();
    if (!txt) return;
    gmClueInput.value = "";
    let clues = [];
    if (activeRoom.mode === "supabase" && supabaseClient) {
      const { data } = await supabaseClient.from("play_rooms").select("revealed_clues").eq("room_code", activeRoom.code).single();
      clues = Array.isArray(data?.revealed_clues) ? data.revealed_clues : [];
    } else {
      const rooms = readLocalRooms();
      clues = Array.isArray(rooms[activeRoom.code]?.room.revealed_clues) ? rooms[activeRoom.code].room.revealed_clues : [];
    }
    clues = [...clues, txt];
    await updateRoomPatch({ revealed_clues: clues });
    await postRoomMessage(activeRoom.nickname, "GM", `🔍 [단서 공개] ${txt}`);
  });

  // ---- Player Character Roll & Pending Roll Response ----
  roomRollCharBtn.addEventListener("click", async () => {
    if (!activeRoom) return;
    const jobs = ["현장 기록자", "길거리 협상가", "만능 현장공", "강심장 탐험가"];
    const job = jobs[Math.floor(Math.random() * jobs.length)];
    const r = () => Math.floor((rollDie(6) + rollDie(6) + rollDie(6) - 10) / 2);
    const charObj = { job, stats: { investigate: r(), talk: r(), act: r(), will: r() } };
    activeRoom.character = charObj;
    const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
    roomMyCharSummary.textContent = `${job} | 관찰 ${fmt(charObj.stats.investigate)} · 화술 ${fmt(charObj.stats.talk)} · 손재주 ${fmt(charObj.stats.act)} · 배짱 ${fmt(charObj.stats.will)}`;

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
    await postRoomMessage(activeRoom.nickname, "DICE", `캐릭터 주사위 생성 완료 — ${roomMyCharSummary.textContent}`);
  });

  roomAnswerRollBtn.addEventListener("click", async () => {
    const raw = roomAnswerRollBtn.dataset.rollJson;
    if (!raw || !activeRoom) return;
    const pr = JSON.parse(raw);
    const val = rollDie(pr.dieSides);
    const bonus = activeRoom.character ? (activeRoom.character.stats.investigate || 0) : 0;
    const total = val + bonus;
    const targetDc = pr.targetDc || 12;
    const outcome = total >= targetDc ? "성공" : "실패";
    await updateRoomPatch({ pending_roll: null });
    await postRoomMessage(activeRoom.nickname, "DICE", `${pr.statLabel} (${pr.dieLabel}, 기준 ${targetDc}+): [${val}] ${bonus >= 0 ? "+" : ""}${bonus} = ${total} → ${outcome}! (GM이 결과를 서술해 주세요)`);
  });

  // ---- Chat & Free Dice Tray ----
  roomChatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const txt = roomChatInput.value.trim();
    if (!txt || !activeRoom) return;
    roomChatInput.value = "";
    await postRoomMessage(activeRoom.nickname, activeRoom.role, txt);
  });

  roomDiceTray.addEventListener("click", async (e) => {
    const btn = e.target.closest(".dice-btn");
    if (!btn || !activeRoom) return;
    const sides = Number(btn.dataset.die);
    const val = rollDie(sides);
    await postRoomMessage(activeRoom.nickname, "DICE", `자유 주사위 1d${sides} = [${val}]`);
  });

  // ---- Copy Invite & Leave ----
  copyInviteBtn.addEventListener("click", async () => {
    if (!activeRoom) return;
    const inviteUrl = `${location.origin}${location.pathname}?room=${activeRoom.code}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      copyInviteBtn.textContent = "✓ 초대 링크 복사됨!";
      setTimeout(() => { copyInviteBtn.textContent = "초대 링크 복사"; }, 1800);
    } catch {
      copyInviteBtn.textContent = activeRoom.code;
    }
  });

  leaveRoomBtn.addEventListener("click", () => {
    cleanupSubscriptions();
    activeRoom = null;
    roomActiveView.hidden = true;
    roomLobbyView.hidden = false;
  });

  // ---- Supabase Config Save/Clear ----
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

  // Global opener for app.js cards & topbar button
  window.openTaleMoaRoomModal = async function (scenario, presetCode = "") {
    if (scenario) selectedScenario = scenario;
    roomScenarioTitle.textContent = `${selectedScenario.title} (${selectedScenario.type})`;
    roomLobbyMsg.textContent = "";
    if (presetCode) joinCodeInput.value = presetCode;
    await loadSupabaseConfig();
    roomDialog.showModal();
    roomNickInput.focus();
  };

  // Auto-open invite link (?room=TM-XXXX)
  const params = new URLSearchParams(location.search);
  const invitedCode = params.get("room");
  if (invitedCode) {
    setTimeout(() => window.openTaleMoaRoomModal(selectedScenario, invitedCode), 350);
  }
})();
