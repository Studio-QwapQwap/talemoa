// 테모아 (TaleMoa) v3.1 — 통합 Web Audio API 사운드 & 엠비언트 엔진 (외부 파일 0개)
window.TaleMoaSFX = (function () {
  let ctx = null;
  let enabled = true;
  let rainNode = null;
  let rainGain = null;
  let rainActive = false;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function playClick() {
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, c.currentTime + 0.035);
    g.gain.setValueAtTime(0.035, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.045);
  }

  function playChime() {
    const c = ensureCtx();
    if (!c) return;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, c.currentTime + i * 0.07);
      g.gain.setValueAtTime(0.06, c.currentTime + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.07 + 0.28);
      osc.connect(g); g.connect(c.destination);
      osc.start(c.currentTime + i * 0.07);
      osc.stop(c.currentTime + i * 0.07 + 0.3);
    });
  }

  function playWarn() {
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(92, c.currentTime + 0.28);
    g.gain.setValueAtTime(0.06, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.32);
  }

  function toggleRain() {
    const c = ensureCtx();
    if (!c) return false;
    if (rainActive) {
      if (rainGain) rainGain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.25);
      setTimeout(() => {
        try { if (rainNode) rainNode.stop(); } catch {}
        rainNode = null; rainGain = null;
      }, 280);
      rainActive = false;
      return false;
    }
    // 부드러운 빗소리 핑크/브라운 노이즈 필터 합성
    const bufSize = c.sampleRate * 2;
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.2;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 950;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, c.currentTime);
    g.gain.linearRampToValueAtTime(0.045, c.currentTime + 0.4);
    src.connect(filter); filter.connect(g); g.connect(c.destination);
    src.start();
    rainNode = src;
    rainGain = g;
    rainActive = true;
    return true;
  }

  // 모든 버튼/칩 클릭에 은은한 UI 클릭음 자동 연결
  document.addEventListener("click", (e) => {
    if (e.target.closest("button, a.btn, summary")) {
      playClick();
    }
  });

  return {
    playClick,
    playChime,
    playWarn,
    toggleRain,
    setEnabled(val) {
      enabled = Boolean(val);
      if (!enabled && rainActive) toggleRain();
    },
    isEnabled() { return enabled; },
    isRainActive() { return rainActive; }
  };
})();
