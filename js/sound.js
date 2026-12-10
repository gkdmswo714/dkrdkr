/* ------------------------------------------------------------
 * 소리: 오디오 준비 (소리는 항상 켜짐, 켜기/끄기 버튼 없음)
 *  ※ 지금 오프닝은 "띠링" 알림음(js/scenes.js 의 ding)을 씀.
 *    아래 진동음(buzz)·화면 떨림은 지금 안 쓰지만 나중에 다시 쓸 수 있게 남겨둠.
 *    다시 쓰려면 FILE 을 'assets/sound/buzz.mp3' 로 되돌리고 scenes.js 에서 Sound.buzz 를 부르면 됨.
 *
 * (예전 설명) 책상 위에서 떠는 휴대폰 진동음 "우우웅—" + 화면 떨림 + 실제 기기 진동
 *
 *  - assets/sound/buzz.mp3 가 있으면 그 파일을 씀 (직접 녹음한 진동 소리)
 *    없으면 아래 상수대로 Web Audio 로 직접 합성
 *  - 오른쪽 위 🔊 버튼으로 소리 켜기/끄기 (브라우저에 기억됨)
 *  - 브라우저 정책상 [시작] 버튼을 누른 다음부터 소리가 남
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  const SND = {
    FILE: '',                // 진동음 파일 (지금은 안 씀. 쓰려면 'assets/sound/buzz.mp3')

    /* --- 볼륨 --- */
    MASTER: 0.8,             // 전체 볼륨 (0 ~ 1)
    PEAK: 0.5,               // 진동 한 번의 기본 크기
    VOL_LIMIT: 0.85,         // 아무리 몰아쳐도 이 이상 커지지 않음

    /* --- 합성음 음색 --- */
    FREQ: 165,               // 기본음 높이 (Hz). 150~180 사이가 휴대폰 진동 느낌
    DETUNE_HZ: 3,            // 두 번째 음을 이만큼 어긋나게 겹쳐 묵직하게 (Hz)
    LOWPASS: 620,            // 이보다 높은 거친 소리를 깎음 (Hz). 낮을수록 먹먹한 '웅'
    RATTLE_HZ: 35,           // 책상에 부딪히는 '드르르' 속도 (Hz). 30~40
    RATTLE_DEPTH: 0.6,       // '드르르' 세기 (0 = 매끈, 1 = 아주 거칠게)
    NOISE: 0.14,             // 책상 울림 잡음 크기 (0 ~ 1)
    NOISE_LOW: 200,          // 잡음 대역 아래 (Hz)
    NOISE_HIGH: 400,         // 잡음 대역 위 (Hz)
    ATTACK: 0.03,            // 진동 시작할 때 커지는 시간 (초)
    RELEASE: 0.08,           // 진동 끝날 때 사라지는 시간 (초)
    JITTER: 0.05,            // 매번 음 높이·길이를 ±이 비율만큼 흔듦 (기계적으로 안 들리게)

    /* --- 패턴 (ms): [진동, 쉼, 진동] --- */
    MESSAGE: [250, 120, 250],     // 메시지: 짧게 "웅웅"
    CALL: [800, 400, 800],        // 부재중 전화: 길게 "우우웅— 우우웅—"

    /* --- repeat 묶음 (대표님 부재중 10통 등): 점점 몰아침 --- */
    REPEAT_GAP_FIRST: 1200,  // 묶음 첫 알림 → 다음 알림 간격 (ms)
    REPEAT_GAP_LAST: 300,    // 묶음 끝쪽 알림 간격 (ms). 진동보다 짧아서 이어져 들림
    REPEAT_MSG_SCALE: 0.55,  // 메시지 묶음은 간격을 이 비율로 줄임
    REPEAT_REST_LAST: 30,    // 묶음 끝쪽 진동 사이 쉼 (ms). 거의 끊김 없이
    REPEAT_VOL_MAX: 1.6,     // 묶음 끝 볼륨 배수 (VOL_LIMIT 을 넘지 않음)

    /* --- 화면 떨림 (px, Hz) --- */
    SHAKE_MESSAGE: 2,        // 메시지: 알림창만 좌우로
    SHAKE_CALL: 2,           // 부재중 전화: 알림창
    SHAKE_STAGE: 1.2,        // 부재중 전화: 화면 전체
    SHAKE_MAX: 4,            // repeat 묶음 끝쪽 최대 떨림
    SHAKE_HZ: 26,            // 떨림 속도
    SHAKE_HZ_MAX: 44,        // repeat 묶음 끝쪽 떨림 속도

    LOOKAHEAD: 0.012         // 화면에 뜨는 순간과 맞추기 위한 아주 짧은 여유 (초)
  };

  const on = true;   // 소리는 항상 켜짐 (켜기/끄기 버튼 없음)

  /* ---------- 오디오 ---------- */
  let ctx = null, master = null, noiseBuf = null, fileBuf = null, fileTried = false;
  const live = new Set();   // 지금 울리는 소리 (멈출 때 씀)

  function unlock() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ctx.createDynamicsCompressor();     // 여러 진동이 겹쳐도 찢어지지 않게
        comp.threshold.value = -14; comp.ratio.value = 6;
        master = ctx.createGain();
        master.gain.value = SND.MASTER;
        master.connect(comp).connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      loadFile();
    } catch (_) {}
  }
  function loadFile() {
    if (fileTried || !SND.FILE || !ctx) return;
    fileTried = true;
    fetch(SND.FILE)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
      .then((buf) => { fileBuf = buf; })
      .catch(() => {});   // 파일이 없으면 합성음 사용
  }

  const rnd = () => (Math.random() * 2 - 1) * SND.JITTER;
  const track = (src) => { live.add(src); src.onended = () => live.delete(src); return src; };

  // 진동 한 번 (T 초에 시작, L 초 동안, 크기 v)
  function pulse(T, L, v) {
    L = Math.max(0.12, L * (1 + rnd()));
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, T);
    env.gain.linearRampToValueAtTime(v, T + SND.ATTACK);
    env.gain.setValueAtTime(v, Math.max(T + SND.ATTACK, T + L - SND.RELEASE));
    env.gain.linearRampToValueAtTime(0, T + L);
    env.connect(master);
    const end = T + L + 0.03;

    if (fileBuf) {
      const s = track(ctx.createBufferSource());
      s.buffer = fileBuf;
      s.loop = fileBuf.duration < L;
      s.playbackRate.value = 1 + rnd();
      s.connect(env); s.start(T); s.stop(end);
      return;
    }

    const f = SND.FREQ * (1 + rnd());
    // 덜덜거림: 사각파로 볼륨을 빠르게 흔듦
    const am = ctx.createGain();
    am.gain.value = 1 - SND.RATTLE_DEPTH / 2;
    const lfo = track(ctx.createOscillator());
    lfo.type = 'square'; lfo.frequency.value = SND.RATTLE_HZ * (1 + rnd());
    const lfoAmt = ctx.createGain(); lfoAmt.gain.value = SND.RATTLE_DEPTH / 2;
    lfo.connect(lfoAmt).connect(am.gain);
    am.connect(env);

    // 기본음: 톱니파 두 개를 살짝 어긋나게 → 로우패스로 '웅'
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = SND.LOWPASS; lp.Q.value = 0.8;
    const mix = ctx.createGain(); mix.gain.value = 0.5;
    mix.connect(lp).connect(am);
    [f, f + SND.DETUNE_HZ].forEach((hz) => {
      const o = track(ctx.createOscillator());
      o.type = 'sawtooth'; o.frequency.value = hz;
      o.connect(mix); o.start(T); o.stop(end);
    });

    // 책상 울림 잡음
    const n = track(ctx.createBufferSource());
    n.buffer = noiseBuf; n.loop = true;
    const bp = ctx.createBiquadFilter();
    const center = Math.sqrt(SND.NOISE_LOW * SND.NOISE_HIGH);
    bp.type = 'bandpass'; bp.frequency.value = center; bp.Q.value = center / (SND.NOISE_HIGH - SND.NOISE_LOW);
    const ng = ctx.createGain(); ng.gain.value = SND.NOISE;
    n.connect(bp).connect(ng).connect(am);
    n.start(T, Math.random() * 0.5); n.stop(end);
    lfo.start(T); lfo.stop(end);
  }

  /* ---------- 패턴 계획 ----------
   * type: 'message' | 'call', j: 묶음 안 순서(0부터), k: 묶음 크기
   * → { pulses: [[시작ms, 길이ms], …], level, t(몰아침 0~1), gapNext(같은 묶음 다음 알림까지 ms) } */
  function plan(type, j = 0, k = 1) {
    const base = type === 'call' ? SND.CALL : SND.MESSAGE;
    const t = k > 1 ? j / (k - 1) : 0;
    const rest = k > 1 ? base[1] + (SND.REPEAT_REST_LAST - base[1]) * t : base[1];
    const pulses = [];
    let at = 0;
    base.forEach((ms, i) => {
      if (i % 2 === 0) { pulses.push([at, ms]); at += ms; } else at += rest;
    });
    let gapNext = null;
    if (k > 1 && j < k - 1) {
      const r = j / Math.max(1, k - 2);  // 0 → 1
      gapNext = SND.REPEAT_GAP_FIRST * Math.pow(SND.REPEAT_GAP_LAST / SND.REPEAT_GAP_FIRST, r);
      if (type !== 'call') gapNext *= SND.REPEAT_MSG_SCALE;
    }
    return { type, pulses, t, level: 1 + (SND.REPEAT_VOL_MAX - 1) * t, gapNext };
  }

  /* ---------- 화면 떨림 (transform 과 따로 노는 translate 속성만 씀 → 레이아웃 안 밀림) ---------- */
  const shaking = new Map();   // el → [[시작, 끝, px, Hz], …]
  let raf = 0;
  function frame(now) {
    raf = 0;
    shaking.forEach((segs, el) => {
      const act = segs.filter((s) => s[0] <= now && now < s[1]);
      const rest = segs.filter((s) => now < s[1]);
      if (!rest.length) { el.style.translate = ''; shaking.delete(el); return; }
      shaking.set(el, rest);
      if (!act.length) { el.style.translate = ''; return; }
      const amp = Math.max(...act.map((s) => s[2])), hz = Math.max(...act.map((s) => s[3]));
      const side = Math.sin(now / 1000 * hz * Math.PI * 2) >= 0 ? 1 : -1;
      const x = side * amp * (0.65 + Math.random() * 0.35);
      const y = el.dataset.shakeY ? (Math.random() * 2 - 1) * amp * 0.5 : 0;
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    });
    if (shaking.size) raf = requestAnimationFrame(frame);
  }
  function shake(el, p, amp, hz) {
    if (!el || reduce()) return;
    const now = performance.now();
    const segs = shaking.get(el) || [];
    p.pulses.forEach(([s, l]) => segs.push([now + s, now + s + l, amp, hz]));
    shaking.set(el, segs);
    if (!raf) raf = requestAnimationFrame(frame);
  }
  const reduce = () => (window.App && App.reduceMotion ? App.reduceMotion() : matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 한 번 울리기: 소리 + 화면 떨림 + 기기 진동 ---------- */
  function buzz(p, card, stage) {
    // 화면 떨림 (소리를 꺼도 떨림은 남김)
    const lerp = (a, b) => a + (b - a) * p.t;
    const hz = lerp(SND.SHAKE_HZ, SND.SHAKE_HZ_MAX);
    const cardAmp = Math.min(SND.SHAKE_MAX, lerp(p.type === 'call' ? SND.SHAKE_CALL : SND.SHAKE_MESSAGE, SND.SHAKE_MAX));
    shake(card, p, cardAmp, hz);
    if (p.type === 'call' && stage) {
      stage.dataset.shakeY = '1';
      shake(stage, p, Math.min(SND.SHAKE_MAX, lerp(SND.SHAKE_STAGE, SND.SHAKE_MAX * 0.75)), hz);
    }
    if (!on) return;
    // 기기 진동 (안드로이드 크롬만, 나머지는 조용히 건너뜀)
    try {
      if (navigator.vibrate) {
        const v = [];
        p.pulses.forEach(([s, l], i) => { if (i) v.push(s - (p.pulses[i - 1][0] + p.pulses[i - 1][1])); v.push(l); });
        navigator.vibrate(v);
      }
    } catch (_) {}
    // 소리
    try {
      if (!ctx || ctx.state !== 'running') return;
      const T0 = ctx.currentTime + SND.LOOKAHEAD;
      const v = Math.min(SND.VOL_LIMIT, SND.PEAK * p.level);
      p.pulses.forEach(([s, l]) => pulse(T0 + s / 1000, l / 1000, v));
    } catch (_) {}
  }

  // 전부 멈춤 (확인창이 뜰 때 등)
  function stop() {
    live.forEach((s) => { try { s.onended = null; s.stop(); } catch (_) {} });
    live.clear();
    shaking.forEach((_, el) => { el.style.translate = ''; });
    shaking.clear();
    try { navigator.vibrate && navigator.vibrate(0); } catch (_) {}
  }

  /* ---------- 오디오 준비 ----------
   * 브라우저는 사용자가 화면을 한 번 클릭·터치·키 입력하기 전엔 소리를 막음.
   * 그래서 첫 클릭·터치·키 입력 때 오디오를 켜고, 그 뒤부터 알림음이 남. */
  const ACTIVATE = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  const firstTouch = () => {
    unlock();
    if (ctx && ctx.state === 'running') ACTIVATE.forEach((e) => window.removeEventListener(e, firstTouch, true));
  };
  ACTIVATE.forEach((e) => window.addEventListener(e, firstTouch, { capture: true, passive: true }));
  unlock();   // 이미 허용된 브라우저(전에 이 사이트에서 소리를 냈던 경우 등)는 바로 켜짐

  window.Sound = {
    SND, unlock, plan, buzz, stop,
    get on() { return on; },
    ctx: () => ctx,
    out: () => master
  };
})();
