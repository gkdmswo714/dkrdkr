/* ------------------------------------------------------------
 * 서사 화면들: 랜딩 / 만화 인트로 / 전화 수신 / 납품(Finder)
 * ---------------------------------------------------------- */
(function () {
  'use strict';
  const { esc, pad } = App;

  /* ================= 1. LANDING : 알림 ================= */
  // 흰 화면 → 첫 알림이 "띠롱" → 스크롤할 때마다 다음 알림(메시지/부재중 전화)이 쌓임
  // repeat 가 있는 알림은 스크롤 한 번에 여러 통이 도로로록 연달아 쌓임 → 다 쌓이면 클릭해서 인트로
  const ICON_GRAD = (id) =>
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
      '<stop offset="0" stop-color="#6BF27F"/><stop offset="1" stop-color="#0FC738"/></linearGradient></defs>' +
    `<rect width="100" height="100" rx="23" fill="url(#${id})"/>`;
  const ICONS = {
    message:
      '<svg viewBox="0 0 100 100" aria-hidden="true">' + ICON_GRAD('ntg-m') +
        '<ellipse cx="50" cy="47" rx="33" ry="27.5" fill="#fff"/>' +
        '<path d="M29 62 C 28.5 70, 25 76, 18.5 80.5 C 28 81, 36 77.5, 41.5 72 Z" fill="#fff"/>' +
      '</svg>',
    call:
      '<svg viewBox="0 0 100 100" aria-hidden="true">' + ICON_GRAD('ntg-c') +
        '<g transform="translate(21 21) scale(2.45)">' +
          '<path fill="#fff" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>' +
        '</g>' +
      '</svg>'
  };

  const PERSON_ICON =
    '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs><linearGradient id="dlg-g" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#B4B4B9"/><stop offset="1" stop-color="#6E6E73"/></linearGradient></defs>' +
      '<rect width="100" height="100" rx="23" fill="url(#dlg-g)"/>' +
      '<circle cx="50" cy="38" r="15" fill="#fff"/>' +
      '<path d="M22 80 C 22 63, 35 56, 50 56 C 65 56, 78 63, 78 80 Z" fill="#fff"/>' +
    '</svg>';

  // 짧은 알림음 "띠링" (오프닝 알림 + 오리 이야기의 A사 알림). 오디오 준비·켜기/끄기는 js/sound.js
  // 오른쪽 위 소리 버튼을 끄면 안 남
  function ding(type) {
    try {
      const actx = window.Sound && Sound.ctx();
      if (!actx || actx.state !== 'running' || !Sound.on) return;
      const t = actx.currentTime;
      const notes = type === 'call' ? [[880, 0]] : [[1318.5, 0], [1760, 0.09]];
      const len = type === 'call' ? 0.18 : 0.45;
      notes.forEach(([f, d]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + d);
        g.gain.linearRampToValueAtTime(0.14, t + d + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
        o.connect(g).connect(Sound.out());
        o.start(t + d); o.stop(t + d + len + 0.05);
      });
    } catch (_) {}
  }
  const unlockAudio = () => { if (window.Sound && Sound.on) Sound.unlock(); };

  App.route('landing', (root, _p, data) => {
    const op = data.opening || {};
    const dlg = op.dialog || {};
    const src = (op.notifications || []).filter(Boolean);
    const STEP = 0.3;       // 스크롤 한 단계 길이 (화면 높이 비율)
    const BURST_GAP = 65;   // 도로로록 간격(ms)
    const STEP_GAP = 90;    // 스크롤을 빨리 내렸을 때 단계 사이 간격(ms)
    const HOT_AT = 0.6;     // 알림이 이만큼(0~1) 붉어지면 글자를 흰색으로

    // 알림 → 카드 목록으로 펼치기 (repeat 만큼 복제, 같은 step 번호)
    const items = [];
    const stepEnd = []; // 각 단계까지 누적 카드 수
    src.forEach((n, step) => {
      const k = Math.max(1, Math.min(30, parseInt(n.repeat, 10) || 1));
      for (let j = 0; j < k; j++) items.push({ ...n, step, j, k });
      stepEnd.push(items.length);
    });

    root.innerHTML = `
      <section class="nt-scene" data-hint-off style="height:${100 + Math.max(src.length - 1, 0) * STEP * 100}vh">
        <div class="nt-stage">
          <div class="nt-list">
            ${items.map((n, i) => {
              const type = n.type === 'call' ? 'call' : 'message';
              // 뒤에 오는 알림일수록 붉게 (0 = 원래 회색, 1 = 진한 빨강). 살짝 가속되게 제곱근.
              const r = items.length > 1 ? i / (items.length - 1) : 0;
              return `
              <div class="nt nt--${type}${r >= HOT_AT ? ' is-hot' : ''}" style="--r:${r.toFixed(3)}" role="status" data-step="${n.step}" data-type="${type}" data-j="${n.j}" data-k="${n.k}">
                <div class="nt-icon">${ICONS[type]}</div>
                <div class="nt-txt">
                  <div class="nt-row"><span class="nt-name">${esc(n.sender)}</span><span class="nt-time">${esc(n.time || '지금')}</span></div>
                  <p class="nt-msg">${esc(n.text || (type === 'call' ? '부재중 전화' : ''))}</p>
                </div>
              </div>`;
            }).join('')}
          </div>
          <p class="nt-cue" aria-hidden="true">SCROLL ↓</p>
          <div class="dlg-wrap" aria-hidden="true">
            <div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlgTitle" aria-describedby="dlgBody">
              <!-- (예전: 오른쪽 위 물음표 버튼 <span class="dlg-help" aria-hidden="true">?</span> — 없앰) -->
              <div class="dlg-icon">${PERSON_ICON}</div>
              <p class="dlg-title" id="dlgTitle">${esc(dlg.title || '')}</p>
              <p class="dlg-body" id="dlgBody">${esc(dlg.body || '')}</p>
              <div class="dlg-btns">
                <button type="button" class="dlg-btn dlg-no">${esc(dlg.no || '아니오')}</button>
                <button type="button" class="dlg-btn dlg-yes">${esc(dlg.yes || '네')}</button>
              </div>
            </div>
          </div>
        </div>
      </section>`;

    // '예'를 누르면 이 아래에 대화 + 인물 이야기가 이어 붙음 (한 페이지라 위로 올리면 알림까지 다 보임)
    root.insertAdjacentHTML('beforeend', '<div class="after-yes" hidden></div>');
    const after = root.querySelector('.after-yes');
    let afterCleanup = null;

    const listEl = root.querySelector('.nt-list');
    const cards = [...root.querySelectorAll('.nt')];
    const cue = root.querySelector('.nt-cue');
    const stage = root.querySelector('.nt-stage');
    const wrap = root.querySelector('.dlg-wrap');
    const yesBtn = root.querySelector('.dlg-yes');
    let shown = 0, target = 0, timer = null, askTimer = null;

    // 알림이 다 쌓이면 잠시 뒤 알림이 흐려지고 그 위에 확인창이 뜸
    let answered = false; // '예'를 누른 뒤엔 확인창을 다시 띄우지 않음 (위로 올려도 알림이 또렷하게 보이게)
    function setAsk(on) {
      if (answered && on) return;
      stage.classList.toggle('is-ask', on);
      if (on) window.Sound?.stop();   // 확인창이 뜨면 진동음·떨림 멈춤
      wrap.setAttribute('aria-hidden', on ? 'false' : 'true');
      wrap.inert = !on;
      if (on) setTimeout(() => { if (stage.classList.contains('is-ask')) yesBtn.focus({ preventScroll: true }); }, 900);
    }

    // 가장 최근 알림이 화면 중앙에 오도록 목록을 위로 밀어올림
    function center() {
      const last = cards[shown - 1];
      if (!last) return;
      listEl.style.transform = `translate(-50%, ${-(last.offsetTop + last.offsetHeight / 2)}px)`;
    }
    function apply() {
      cards.forEach((c, i) => c.classList.toggle('on', i < shown));
      // 쌓인 만큼 화면이 검게 (0 → 1)
      stage.style.setProperty('--p', cards.length ? (shown / cards.length).toFixed(3) : 0);
      center();
      const done = shown >= cards.length;
      cue.classList.toggle('off', done);
      clearTimeout(askTimer);
      if (done) askTimer = setTimeout(() => setAsk(true), App.reduceMotion() ? 300 : 1400);
      else setAsk(false);
    }
    // 목표 개수까지 한 장씩 (같은 묶음이면 도로로록 빠르게)
    function pump() {
      if (timer || shown >= target) return;
      shown++;
      apply();
      const c = cards[shown - 1];
      if (!stage.classList.contains('is-ask')) ding(c.dataset.type);   // 알림이 뜨는 순간 "띠링"
      window.Counter && Counter.hit(c);                               // 받은 연락 +1
      if (shown < target) {
        const burst = cards[shown].dataset.step === c.dataset.step;
        timer = setTimeout(() => { timer = null; pump(); }, burst ? BURST_GAP : STEP_GAP);
      }
    }
    function setSteps(n) {
      n = Math.max(0, Math.min(n, stepEnd.length));
      target = n ? stepEnd[n - 1] : 0;
      if (shown > target) {
        clearTimeout(timer); timer = null;
        shown = target; apply();
      } else pump();
    }

    // 자동 진행: 스크롤을 안 하면 1초 → 점점 빨라지며 알림이 저절로 쌓이고,
    // 마지막까지 가면 확인창에서 멈춤 ('예'를 눌러야 넘어감).
    // 스크롤해도 같이 진행되고, 스크롤을 멈추면 1초 뒤 자동 진행이 다시 이어짐.
    const AUTO_START = 800;  // 첫 간격(ms)
    const AUTO_ACCEL = 0.75; // 매번 간격에 곱하는 값 (작을수록 더 빨리 빨라짐)
    const AUTO_MIN = 70;     // 가장 빠를 때 간격(ms)
    const totalSteps = stepEnd.length;
    let started = false;
    let reached = 0;          // 지금까지 도달한 단계 (뒤로 돌아가지 않음)
    let autoDelay = AUTO_START;
    let autoTimer = null;

    function goTo(n) {
      n = Math.min(n, totalSteps);
      if (n <= reached) return;
      reached = n;
      setSteps(n);
    }
    function scheduleAuto(delay) {
      clearTimeout(autoTimer);
      if (reached >= totalSteps) return; // 확인창에서 멈춤
      autoTimer = setTimeout(() => {
        goTo(reached + 1);
        autoDelay = Math.max(AUTO_MIN, autoDelay * AUTO_ACCEL);
        scheduleAuto(autoDelay);
      }, delay);
    }
    function onScroll() {
      if (!started) return;
      const vh = window.innerHeight;
      goTo(1 + Math.floor((window.scrollY + vh * 0.15) / (vh * STEP)));
      scheduleAuto(Math.max(autoDelay, 1000)); // 스크롤 중엔 자동 진행 잠시 쉼
    }

    // 들어오면 바로 알림 시작
    let first = null;
    if (window.Counter) Counter.reset();
    const begin = () => {
      first = setTimeout(() => {
        started = true;
        window.Counter && Counter.show();   // 오프닝이 시작되면 왼쪽 아래 '받은 연락 0통'
        goTo(1);
        scheduleAuto(AUTO_START);
      }, App.reduceMotion() ? 0 : 900);
    };
    begin();
    const onDown = () => unlockAudio();
    const enter = () => {
      clearTimeout(askTimer);
      setAsk(false);
      answered = true;
      if (!afterCleanup) {
        after.hidden = false;
        // 2026-12-10: A사 메시지 대화 대신 '외주 체험'(js/experience.js). 체험이 끝나면 검은 화면 두 문장 → 동물 나열
        // (예전: afterCleanup = mountChat(after, data); — 대화 장면은 #/chat 으로 볼 수 있음)
        afterCleanup = (window.Experience && data.experience) ? Experience.mount(after, data) : mountChat(after, data);
      }
      const top = after.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: App.reduceMotion() ? 'auto' : 'smooth' });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', center);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onDown);
    wrap.inert = true;
    root.querySelector('.dlg-yes').addEventListener('click', enter);
    // '아니오'는 거절할 수 없음: macOS 처럼 창이 좌우로 흔들리기만 함
    const box = root.querySelector('.dlg');
    root.querySelector('.dlg-no').addEventListener('click', () => {
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    });

    return () => {
      clearTimeout(first); clearTimeout(timer); clearTimeout(askTimer); clearTimeout(autoTimer);
      window.Sound?.stop();
      window.Counter && Counter.hide();
      if (afterCleanup) afterCleanup();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', center);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onDown);
    };
  });

  /* ================= 2. CHAT : 을의 시점 메시지 대화 (클릭으로 진행) ================= */
  // 독자 = 디자이너(나). 화면을 누를 때마다(또는 Space/Enter) 메시지가 하나씩.
  //   상대: "…" 입력 중 잠깐 → 도착 / 나: 입력창에 쳤다가(draft 면 썼다 지우고) 전송. 치는 중에 누르면 바로 전송
  //   time(날짜)·system(부재중)은 다음 메시지와 함께 한 번에
  // 다 볼 때까지는 아래로 스크롤해도 다음 장면으로 안 넘어감 (오른쪽 아래 '건너뛰기'는 있음)
  // 다 보면 1.5초 뒤 저절로: 대화가 흐려지며 화면이 검게 → 흰 글씨 chat.outro → 아래 '스크롤해서 계속 보기'
  //   → 스크롤하면 이탤릭 chat.outro2 → 두 문장이 사라짐 (검은 화면 그대로) → 네 동물 나열(js/lineup.js)이 밝아지며 이어짐
  // 위로 스크롤하면 거꾸로 (대화 위쪽까지 올라가면 검은 화면이 걷히고 대화가 다시 보임)
  const CHAT = {
    START_DELAY: 600,        // 대화 화면이 보이고 첫 안내가 깜박이기까지 (ms)
    TYPING_MS: 300,          // 상대 "…" 입력 중 표시 시간 (ms)
    KEY_MS: 42,              // 내가 한 글자 칠 때 간격 (ms) — 예전 85 의 2배 빠르기
    KEY_JITTER: 30,          // 타이핑 간격에 더해지는 랜덤 (ms)
    DEL_MS: 18,              // draft 를 한 글자 지울 때 간격 (ms)
    DRAFT_PAUSE: 450,        // draft 를 다 친 뒤 지우기 전 멈춤 (ms)
    SEND_PAUSE: 160,         // 다 친 뒤 전송 버튼 누르기까지 (ms)
    READ_DELAY: 500,         // 내 메시지 다음 '읽음'이 뜨기까지 (ms)
    NUDGE_MS: 4000,          // 이만큼(ms) 클릭이 없으면 '화면을 클릭해서…' 안내를 한 번 더 강조
    NIGHT_DELAY: 1500,       // 마지막 메시지 후 저절로 검게 바뀌기 시작하기까지 (ms)
    LINE1_DELAY: 2000,       // 검게 바뀌기 시작하고 첫 문장이 떠오르기까지 (ms)
    CUE_DELAY: 1700,         // 첫 문장이 뜨기 시작하고 '스크롤해서 계속 보기'가 뜨기까지 (ms)
    // 그 뒤 스크롤 구간 (CHAT.FADE_VH 화면 분량) 안의 비율 (0~1)
    FADE_VH: 2.4,            // 검은 화면 + 문장 구간 길이 (화면 높이 배수)
    LINE2: [0.06, 0.3],      // 두 번째 문장(이탤릭)이 떠오르는 구간
    OUT: [0.62, 0.86],       // 두 문장이 사라지는 구간 (배경은 검정 그대로)
    CUE_OFF: 0.03,           // 이만큼 스크롤하면 '스크롤해서 계속 보기'가 사라짐
    RESET_ABOVE: 0.15,       // 대화 장면 위쪽으로 화면 높이의 이만큼 올라가면 검은 화면이 걷힘
    RISE: 10,                // 문장이 떠오를 때 아래에서 올라오는 거리(px)
    EXIT_RISE: 50            // 문장이 사라질 때 위로 빠지는 거리(px)
  };
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const seg = (p, [a, b]) => clamp01((p - a) / (b - a));
  const SEND_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function mountChat(root, data, opts = {}) {
    const c = data.chat || {};
    const items = (c.items || []).filter(Boolean);
    const lines = (t) => String(t || '').split('\n').map(esc).join('<br>');

    const itemHTML = (it) => {
      const t = it.type;
      if (t === 'time') return `<p class="ms ms--time">${esc(it.text)}</p>`;
      if (t === 'read') return `<p class="ms ms--read">${esc(it.text || '읽음')}</p>`;
      if (t === 'system') {
        const [head, ...rest] = String(it.text || '').split('\n');
        return `<div class="ms ms--them ms--system"><b>${esc(head)}</b>${rest.map((r) => esc(r)).join('<br>')}</div>`;
      }
      return `<div class="ms ms--${t === 'me' ? 'me' : 'them'}">${esc(it.text)}</div>`;
    };

    // 클릭 한 번 = 한 단계: [앞에 붙는 time·system …] + 메시지 하나 (+ 바로 뒤 '읽음')
    const steps = [];
    let pre = [];
    items.forEach((it, i) => {
      if (it.type === 'time' || it.type === 'system') pre.push(i);
      else if (it.type === 'read') { if (steps.length && !pre.length) steps[steps.length - 1].after.push(i); else pre.push(i); }
      else { steps.push({ pre, i, after: [] }); pre = []; }
    });
    if (pre.length) steps.push({ pre, i: null, after: [] });

    root.innerHTML = `
      <section class="ch-scene${opts.outroOnly ? ' is-outro-only' : ''}" data-hint-off style="height:${100 + CHAT.FADE_VH * 100}vh">
        <div class="ch-stage">
          <div class="ch-app">
            <header class="ch-head">
              <span class="ch-ava" aria-hidden="true">${esc((c.contact || '?').charAt(0))}</span>
              <span class="ch-name">${esc(c.contact || '')} <i aria-hidden="true">›</i></span>
              <p class="ch-tap">${esc(c.tapHint || '화면을 클릭해서 대화를 확인해보세요!')}</p>
            </header>
            <div class="ch-view">
              <div class="ch-list" role="log" aria-live="polite">
                ${items.map(itemHTML).join('')}
                <div class="ms ms--them ms--typing" aria-hidden="true"><i></i><i></i><i></i></div>
              </div>
            </div>
            <div class="ch-input" aria-hidden="true">
              <span class="ch-field"><span class="ch-typed"></span><i class="ch-caret"></i><span class="ch-ph">iMessage</span></span>
              <span class="ch-send">${SEND_ICON}</span>
            </div>
          </div>
          <button type="button" class="ch-skip">건너뛰기 ›</button>
          <div class="ch-words" aria-hidden="true">
            <p class="ch-outro">${lines(c.outro)}</p>
            ${c.outro2 ? `<p class="ch-outro ch-outro--q">${lines(c.outro2)}</p>` : ''}
          </div>
          <div class="ch-cue2" aria-hidden="true">${window.UI ? UI.cue(c.cue || '스크롤해서 계속 보기', '↓', 'is-dark') : ''}</div>
        </div>
      </section>
      <div class="flow"></div>`;

    const scene = root.querySelector('.ch-scene');
    const stage = root.querySelector('.ch-stage');
    const els = [...root.querySelectorAll('.ms:not(.ms--typing)')];
    const typingEl = root.querySelector('.ms--typing');
    const field = root.querySelector('.ch-field');
    const typed = root.querySelector('.ch-typed');
    const sendBtn = root.querySelector('.ch-send');
    const skipBtn = root.querySelector('.ch-skip');
    const tap = root.querySelector('.ch-tap');
    const words = root.querySelector('.ch-words');
    const [line1, line2] = root.querySelectorAll('.ch-outro');

    // 보이는 메시지 (index 집합)
    const vis = new Set();
    function render(animate = new Set()) {
      els.forEach((el, i) => {
        el.classList.toggle('on', vis.has(i));
        el.classList.toggle('pop', animate.has(i));
        if (vis.has(i) && window.Counter && el.classList.contains('ms--them')) Counter.hit(el);   // 상대 메시지·부재중 = 받은 연락
      });
      const shownIdx = els.map((_, i) => i).filter((i) => vis.has(i));
      // 같은 사람이 연달아 보낸 말풍선은 마지막 것만 꼬리
      const side = (el) => el.classList.contains('ms--me') ? 'me' : (el.classList.contains('ms--them') ? 'them' : '');
      shownIdx.forEach((i, k) => {
        const nx = shownIdx[k + 1];
        els[i].classList.toggle('notail', !!side(els[i]) && nx != null && side(els[nx]) === side(els[i]));
      });
      // '읽음'은 마지막 내 메시지 바로 아래 것 하나만
      shownIdx.forEach((i, k) => {
        if (!els[i].classList.contains('ms--read')) return;
        const later = shownIdx.slice(k + 1).map((j) => els[j]);
        els[i].classList.toggle('gone', later.some((x) => x.classList.contains('ms--me') || x.classList.contains('ms--read')));
      });
    }
    function showIdx(list) { const a = new Set(); list.forEach((i) => { if (!vis.has(i)) { vis.add(i); a.add(i); } }); render(a); }

    /* ---- 진행 ---- */
    let alive = true, done = false, busy = false, ff = false, cur = 0, started = false;
    const timers = new Set();
    const wait = (ms) => new Promise((res) => {
      if (ff || ms <= 0) { res(); return; }
      const t = setTimeout(() => { timers.delete(t); res(); }, ms);
      timers.add(t);
    });
    const setTyped = (s) => { typed.textContent = s; field.classList.toggle('has', s.length > 0); };
    async function typeOut(text) {
      const chars = Array.from(text);
      for (let i = 1; i <= chars.length; i++) {
        if (ff) { setTyped(text); return; }
        setTyped(chars.slice(0, i).join(''));
        await wait(CHAT.KEY_MS + Math.random() * CHAT.KEY_JITTER);
      }
    }
    async function erase() {
      let chars = Array.from(typed.textContent);
      while (chars.length) { if (ff) { setTyped(''); return; } chars.pop(); setTyped(chars.join('')); await wait(CHAT.DEL_MS); }
    }
    async function runStep(st) {
      busy = true; ff = false;
      if (st.pre.length) showIdx(st.pre);
      if (st.i != null) {
        const it = items[st.i];
        if (it.type === 'me') {
          field.classList.add('focus');
          if (it.draft) { await typeOut(String(it.draft)); await wait(CHAT.DRAFT_PAUSE); await erase(); await wait(CHAT.DRAFT_PAUSE / 2); }
          await typeOut(String(it.text || ''));
          await wait(CHAT.SEND_PAUSE);
          sendBtn.classList.add('press');
          setTyped(''); field.classList.remove('focus');
          showIdx([st.i]);
          setTimeout(() => sendBtn.classList.remove('press'), 160);
          if (st.after.length) { await wait(CHAT.READ_DELAY); showIdx(st.after); }
        } else {
          typingEl.classList.add('on');
          await wait(CHAT.TYPING_MS);
          typingEl.classList.remove('on');
          showIdx([st.i]);
          if (st.after.length) showIdx(st.after);
        }
      }
      busy = false; ff = false;
      if (!alive) return;
      cur++;
      if (cur >= steps.length) finish();
    }
    let nudgeT = 0;
    function armNudge() {
      clearTimeout(nudgeT);
      tap.classList.remove('nudge');
      if (done) return;
      nudgeT = setTimeout(() => { if (!done) tap.classList.add('nudge'); }, CHAT.NUDGE_MS);
    }
    function advance() {
      if (done || !started) return;
      if (window.Sound && Sound.on) Sound.unlock();
      armNudge();
      tap.classList.add('used');
      if (busy) { ff = true; return; }   // 치는 중이면 바로 완성·전송
      if (cur < steps.length) runStep(steps[cur]);
    }

    /* ---- 다 본 뒤: 검은 화면 + 문장 ---- */
    let nightT = 0, line1T = 0, cueT = 0;
    function setNight(on, instant) {
      clearTimeout(nightT); nightT = 0;
      if (on) {
        const was = stage.classList.contains('is-night');
        if (!was) { stage.classList.toggle('instant', !!instant); stage.classList.add('is-night'); }
        if (instant) {   // 스크롤로 바로 넘어온 경우: 문장·안내도 바로
          clearTimeout(line1T); clearTimeout(cueT);
          stage.classList.add('is-line1', 'is-cue');
          return;
        }
        if (was) return;
        line1T = setTimeout(() => {
          stage.classList.add('is-line1');
          cueT = setTimeout(() => stage.classList.add('is-cue'), CHAT.CUE_DELAY);
        }, CHAT.LINE1_DELAY);
      } else {
        clearTimeout(line1T); clearTimeout(cueT);
        stage.classList.remove('is-night', 'is-line1', 'is-cue', 'instant');
      }
    }
    function finish() {
      done = true;
      clearTimeout(nudgeT);
      typingEl.classList.remove('on');
      setTyped(''); field.classList.remove('focus'); sendBtn.classList.remove('press');
      showIdx(els.map((_, i) => i));
      stage.classList.add('is-done');
      skipBtn.hidden = true;
      unlock();
      // 움직임 줄이기: 저절로 검게 바뀌지 않음 (스크롤하면 바뀜). 대화를 읽을 시간을 주려고
      if (!App.reduceMotion()) nightT = setTimeout(() => { nightT = 0; if (atTop()) setNight(true); }, CHAT.NIGHT_DELAY);
      onScroll();
    }
    skipBtn.addEventListener('click', (e) => { e.stopPropagation(); finish(); });
    const onStageClick = (e) => { if (e.target.closest('.ch-skip')) return; advance(); };
    stage.addEventListener('click', onStageClick);
    const onAdvKey = (e) => {
      if (done || !started || !(e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar')) return;
      if (e.target.closest && e.target.closest('button, input, textarea, a')) return;
      const r = scene.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
      e.preventDefault();
      advance();
    };
    window.addEventListener('keydown', onAdvKey);

    /* ---- 스크롤: 다 보기 전엔 아래로 막음 / 다 본 뒤엔 문장 ---- */
    function setWords(p) {
      const l2 = seg(p, CHAT.LINE2);
      const out = seg(p, CHAT.OUT);
      const exitY = -out * CHAT.EXIT_RISE;
      // 첫 문장: 떠오르는 건 시간(CSS), 사라지는 건 스크롤
      line1.style.opacity = out > 0 ? (1 - out).toFixed(3) : '';
      line1.style.translate = out > 0 ? `0 ${exitY.toFixed(1)}px` : '';
      if (line2) {
        line2.style.opacity = (l2 * (1 - out)).toFixed(3);
        line2.style.transform = `translateY(${((1 - l2) * CHAT.RISE + exitY).toFixed(1)}px)`;
      }
      stage.classList.toggle('cue-off', p > CHAT.CUE_OFF);
      words.setAttribute('aria-hidden', stage.classList.contains('is-line1') && out < 0.5 ? 'false' : 'true');
    }
    let locked = false, touchY = 0;
    const lockTop = () => scene.getBoundingClientRect().top + window.scrollY;
    const atLock = () => window.scrollY >= lockTop() - 2;
    const atTop = () => Math.abs(scene.getBoundingClientRect().top) < window.innerHeight * 0.5;
    const DOWN_KEYS = new Set([' ', 'Spacebar', 'PageDown', 'ArrowDown', 'End']);
    const onWheel = (e) => { if (locked && e.deltaY > 0 && atLock()) e.preventDefault(); };
    const onTouchStart = (e) => { touchY = e.touches[0] ? e.touches[0].clientY : 0; };
    const onTouchMove = (e) => {
      const y = e.touches[0] ? e.touches[0].clientY : touchY;
      if (locked && e.cancelable && touchY - y > 0 && atLock()) e.preventDefault();   // 손가락을 위로 밀면 = 아래로 스크롤
      touchY = y;
    };
    const onKey = (e) => {
      if (!locked || !DOWN_KEYS.has(e.key) || e.target.closest('button, input, textarea')) return;
      if (atLock()) e.preventDefault();
    };
    function lock() {
      if (locked || done) return;
      locked = true;
      if (matchMedia('(pointer: coarse)').matches) document.documentElement.classList.add('ch-locked');
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('keydown', onKey);
    }
    function unlock() {
      if (!locked) return;
      locked = false;
      document.documentElement.classList.remove('ch-locked');
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKey);
    }

    function start() {
      if (started) return;
      started = true;
      setTimeout(() => { if (alive && !done) { tap.classList.add('on'); armNudge(); } }, CHAT.START_DELAY);
    }
    function onScroll() {
      const vh = window.innerHeight;
      const passed = -scene.getBoundingClientRect().top;
      // 메시지 앱이 보이는 동안 왼쪽 아래 카운터를 입력창 위로
      document.documentElement.classList.toggle('in-chat', passed > -vh * 0.5 && passed < vh * 0.5 && !stage.classList.contains('is-night'));
      if (!started && passed > -vh * 0.25) start();
      if (!done) {
        if (started) {
          if (passed > 2) window.scrollTo({ top: lockTop(), behavior: 'instant' });   // 스크롤바를 끌어도 대화 화면에 고정
          if (passed >= -2) lock();
        }
        setWords(0);
        return;
      }
      // 다 본 뒤: 아래로 스크롤하기 시작하면 (아직 안 검어졌으면) 바로 검게
      if (passed > vh * 0.02) setNight(true, true);
      // 대화 위쪽으로 충분히 올라가면 검은 화면이 걷히고 대화가 다시 보임
      else if (passed < -vh * CHAT.RESET_ABOVE) { if (!opts.outroOnly) setNight(false); }
      else if (passed >= -2 && !stage.classList.contains('is-night') && !nightT && !App.reduceMotion()) {
        nightT = setTimeout(() => { nightT = 0; if (atTop()) setNight(true); }, CHAT.NIGHT_DELAY);
      }
      if (passed < -vh * CHAT.RESET_ABOVE) { clearTimeout(nightT); nightT = 0; }
      setWords(clamp01(passed / (vh * CHAT.FADE_VH)));
    }

    render();
    if (opts.outroOnly) { started = true; finish(); clearTimeout(nightT); nightT = 0; setNight(true, true); }   // 체험 뒤: 대화 없이 검은 화면 + 문장만
    else if (App.reduceMotion()) { started = true; finish(); }   // 움직임 줄이기: 대화 전체를 바로 보여줌
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (window.Counter) Counter.show();
    // 대화 다음: 네 동물 나열 → 인물 이야기 → … → 아웃트로 (js/flow.js)
    const stopFlow = window.Flow ? Flow.mount(root.querySelector('.flow'), data, { from: '#000000' }) : () => {};
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      clearTimeout(nudgeT); clearTimeout(nightT); clearTimeout(line1T); clearTimeout(cueT);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('keydown', onAdvKey);
      stage.removeEventListener('click', onStageClick);
      document.documentElement.classList.remove('in-chat');
      unlock();
      stopFlow();
    };
  }
  // 외주 체험 뒤에 붙는 '검은 화면 두 문장 → 동물 나열' (대화 없이)
  window.Scenes = { mountOutro: (root, data) => mountChat(root, data, { outroOnly: true }) };
  // 외주 체험부터 바로 보고 싶을 때: #/experience
  App.route('experience', (root, _p, data) => {
    window.Counter && Counter.reset();
    const stop = Experience.mount(root, data);
    return () => { stop(); window.Counter && Counter.hide(); };
  });
  // (예전) 대화부터 바로 보고 싶을 때: #/chat
  App.route('chat', (root, _p, data) => {
    window.Counter && Counter.reset();
    const stop = mountChat(root, data);
    return () => { stop(); window.Counter && Counter.hide(); };
  });

  // 네 동물 나열 + 인물 이야기만 바로 보고 싶을 때: #/descent
  App.route('descent', (root, _p, data) => {
    if (window.Counter) { Counter.reset(); Counter.show(); }
    root.innerHTML = '<div class="flow"></div>';
    const stop = Flow.mount(root.querySelector('.flow'), data, { from: '' });
    return () => { stop(); window.Counter && Counter.hide(); };
  });

  // (예전) 층별 챕터만 보고 싶을 때: #/floors — 데이터는 _legacy 안에 있음
  App.route('floors', (root, _p, data) => {
    root.innerHTML = Journal.html(data);
    return Journal.mount(root, data);
  });

  // 알림 아이콘·알림음은 descent.js · journal.js 에서도 씀
  App.ICONS = ICONS;
  App.ding = ding;

  /* ---------- (예전) 인물별 이야기 — 지금은 journal.js 의 층별 챕터를 씀. 되돌릴 때를 위해 남겨둠 ---------- */
  // 기울임꼴: 한글 글꼴엔 이탤릭이 없어서 단어마다 따로 기울임 (문단째 기울이면 줄마다 밀림)
  function slant(text) {
    return String(text || '').split(/(\s+)/).filter(Boolean)
      .map((w) => (/^\s+$/.test(w) ? ' ' : `<span class="skw">${esc(w)}</span>`)).join('');
  }

  function storiesHTML(st) {
    const list = (st && st.list) || [];
    const br = (t) => String(t || '').split('\n').map(esc).join('<br>');
    const block = (b, who, prev, next, faces) => {
      switch (b.type) {
        // 질문 = 왼쪽 회색 말풍선(인터뷰어), 답 = 오른쪽 파란 말풍선(판다가 직접 침)
        // 같은 쪽이 이어지면 이름표는 첫 번째에만, 꼬리는 마지막에만
        case 'q': {
          const first = prev?.type !== 'q', last = next?.type !== 'q';
          return `<div class="sb bb-row bb-row--q sr${first ? ' first' : ''}${last ? ' last' : ''}">` +
            (first ? '<span class="bb-who">인터뷰어</span>' : '') +
            `<p class="bb bb--q">${esc(b.text)}</p></div>`;
        }
        case 'a': {
          const first = prev?.type !== 'a', last = next?.type !== 'a';
          return `<div class="sb bb-row bb-row--a sr${first ? ' first' : ''}${last ? ' last' : ''}" aria-label="${esc(b.text)}">` +
            (first ? `<span class="bb-who">${esc(who)}</span>` : '') +
            `<div class="bb-line"><p class="bb bb--a"><span class="sb-txt" data-full="${esc(b.text)}"></span></p>` +
            (faces ? `<span class="bb-face"><img src="${esc(faces + (b.face || 'meh') + '.svg')}" alt=""></span>` : '') +
            '</div></div>';
        }
        case 'note': return `<p class="sb sb--note sr">${esc(b.text)}</p>`;
        case 'profile': return `
          <div class="sb sb--profile sr">
            <div class="pf-photo">${b.photo ? `<img src="${esc(b.photo)}" alt="${esc(b.name || '')} 증명사진">` : ''}</div>
            <div class="pf-text">
              <p class="pf-name">${esc(b.name || who)}</p>
              <p class="pf-desc">${slant(b.text)}</p>
            </div>
          </div>`;
        case 'stat': return `
          <div class="sb sb--stat">
            <div class="stat-row">
              <div class="stat sr"><strong>${esc(b.left?.num)}</strong><span>${esc(b.left?.label)}</span></div>
              <div class="stat stat--hot sr"><strong>${esc(b.right?.num)}</strong><span>${esc(b.right?.label)}</span></div>
            </div>
            ${b.caption ? `<p class="stat-cap sr">${esc(b.caption)}</p>` : ''}
          </div>`;
        case 'files': {
          // Finder 파일 목록처럼 시안 파일이 한 줄씩 쌓임 (hot 묶음은 파랗게, 더 빨리)
          let n = 0;
          const rows = (b.groups || []).map((g) =>
            `<li class="fl-label sr" style="transition-delay:${(n++) * 0.12}s">${esc(g.label)}</li>` +
            (g.items || []).map((f) =>
              `<li class="fl-row sr${g.hot ? ' hot' : ''}" style="transition-delay:${(n++) * (g.hot ? 0.09 : 0.18)}s">` +
              `<span class="fl-ic" aria-hidden="true"></span>${esc(f)}</li>`).join('')).join('');
          return `<div class="sb sb--files"><ul class="fl">${rows}</ul>${b.caption ? `<p class="sb-cap sr">${esc(b.caption)}</p>` : ''}</div>`;
        }
        case 'notis': return `
          <div class="sb sb--notis">
            ${(b.items || []).map((x, i) => `
              <div class="mn sr" style="transition-delay:${i * 0.5}s">
                <div class="mn-ic">${ICONS[x.kind === 'call' ? 'call' : 'message']}</div>
                <div class="mn-txt">
                  <div class="mn-row"><b>${esc(x.sender)}</b><span>${esc(x.time)}</span></div>
                  <p>${esc(x.text)}</p>
                </div>
              </div>`).join('')}
            ${b.caption ? `<p class="sb-cap sr">${esc(b.caption)}</p>` : ''}
          </div>`;
        case 'days': {
          // 달력 30칸 중 앞의 27칸이 하나씩 지워지고, 마지막 3칸만 남음
          const total = b.total || 30, left = b.left || 3;
          const cells = Array.from({ length: total }, (_, i) => {
            const gone = i < total - left;
            return `<i class="dy${gone ? ' gone' : ' left'}" style="--d:${gone ? i * 0.06 : (total - left) * 0.06 + 0.3}s"></i>`;
          }).join('');
          return `
          <div class="sb sb--days sr">
            <div class="dy-grid">${cells}</div>
            <div class="dy-labels"><span>${esc(b.startLabel || '')}</span><span class="hot">${esc(b.endLabel || '')}</span></div>
            ${b.caption ? `<p class="sb-cap">${esc(b.caption)}</p>` : ''}
          </div>`;
        }
        case 'quote': return `
          <figure class="sb--quote">
            <blockquote class="sr">${br(b.text)}</blockquote>
            ${b.caption ? `<figcaption class="sr">— ${esc(b.caption)}</figcaption>` : ''}
          </figure>`;
        default: return '';
      }
    };
    return list.map((p) => `
      <article class="story">
        <header class="story-cover">
          ${p.icon ? `<span class="story-icon sr"><img src="${esc(p.icon)}" alt=""></span>` : ''}
          <p class="story-no sr">${esc(p.no)}</p>
          <h2 class="story-title sr">${esc(p.title)}</h2>
        </header>
        <div class="story-body">${(p.blocks || []).map((b, i, arr) => block(b, p.who || '', arr[i - 1], arr[i + 1], p.faces)).join('')}</div>
      </article>`).join('');
  }

  function observeStories(scope) {
    const els = scope.querySelectorAll('.sr');
    if (App.reduceMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      scope.querySelectorAll('.sb-txt').forEach((t) => { t.innerHTML = slant(t.dataset.full); });
      return () => {};
    }
    // 답변은 화면에 들어오면 한 글자씩 "토독토독" 타이핑 (여러 개가 동시에 보이면 순서대로)
    const queue = [];
    let typing = false, alive = true, tTimer = null;
    function typeNext() {
      if (!alive || typing || !queue.length) return;
      typing = true;
      const el = queue.shift();
      const parts = String(el.dataset.full || '').split(/(\s+)/).filter(Boolean);
      const caret = document.createElement('i');
      caret.className = 'tw-caret';
      el.appendChild(caret);
      let pi = 0, ci = 0, cur = null, chars = [];
      (function tick() {
        if (!alive) return;
        if (pi >= parts.length) {
          setTimeout(() => caret.remove(), 500);
          typing = false; typeNext(); return;
        }
        const part = parts[pi];
        if (/^\s+$/.test(part)) {
          el.insertBefore(document.createTextNode(' '), caret);
          pi++; tTimer = setTimeout(tick, 30); return;
        }
        if (!cur) {
          cur = document.createElement('span'); cur.className = 'skw';
          el.insertBefore(cur, caret);
          chars = Array.from(part); ci = 0;
        }
        const ch = chars[ci++];
        cur.textContent += ch;
        if (ci >= chars.length) { cur = null; pi++; }
        const pause = /[.?!…]/.test(ch) ? 260 : /[,]/.test(ch) ? 140 : 26 + Math.random() * 30;
        tTimer = setTimeout(tick, pause);
      })();
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in'); io.unobserve(en.target);
        const t = en.target.querySelector('.sb-txt');
        if (t && !t.dataset.started) { t.dataset.started = '1'; queue.push(t); typeNext(); }
      });
    }, { rootMargin: '0px 0px -18% 0px', threshold: 0.01 });
    els.forEach((el) => io.observe(el));
    return () => { alive = false; clearTimeout(tTimer); io.disconnect(); };
  }

  /* ================= 3. COMIC INTRO ================= */
  App.route('intro', (root, _p, data) => {
    const intro = data.intro || {};
    const panels = intro.panels || [];
    root.innerHTML = `
      <section class="intro">
        <header class="intro-head">
          <span>${esc(intro.kicker || 'PROLOGUE')}</span>
          <span>${esc(intro.title || '')}</span>
          <span>SCROLL ↓</span>
        </header>
        ${panels.map((pn, i) => `
          <figure class="comic reveal">
            ${App.media(pn, `COMIC ${pad(i + 1)}`, 'comic-media')}
            ${pn.caption ? `<figcaption class="comic-cap">${esc(pn.caption)}</figcaption>` : ''}
          </figure>`).join('')}
        <div class="intro-end reveal">
          <p class="intro-time">${esc(intro.endTime || '02:47')}</p>
          <p class="intro-end-text">${esc(intro.endText || '')}</p>
          <a class="btn" href="#/call" data-go>CONTINUE →</a>
        </div>
      </section>`;
    return App.observeReveal(root);
  });

  /* ================= 4. INCOMING CALL ================= */
  const ICON_PHONE =
    '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>';
  const ICON_ALARM =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 9v4l2.5 2M5 4 2.5 6.5M19 4l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const ICON_MSG =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4C6.8 4 3 7.2 3 11c0 2.2 1.3 4.2 3.4 5.4L6 20l3.6-2.2c.8.1 1.6.2 2.4.2 5.2 0 9-3.2 9-7S17.2 4 12 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const ICON_STATUS =
    '<svg viewBox="0 0 64 14" width="64" height="14" aria-hidden="true" fill="currentColor">' +
      '<rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="7" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="13" rx="1"/>' +
      '<rect x="36" y="1" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="38.5" y="3.5" width="6" height="7" rx="1.5"/><rect x="60.5" y="5" width="2" height="4" rx="1"/></svg>';

  App.route('call', (root, _p, data) => {
    const c = data.call || {};
    const caller = c.caller || 'A사 담당자';
    const label = c.sliderLabel || '밀어서 사연보기';
    root.innerHTML = `
      <section class="call">
        <div class="phone${App.reduceMotion() ? '' : ' is-ringing'}">
          <div class="phone-status"><span>${esc(c.time || '02:47')}</span><span class="phone-island"></span>${ICON_STATUS}</div>
          <div class="caller">
            <div class="caller-avatar"><span>${esc(caller.trim().charAt(0))}</span></div>
            <p class="caller-sub">${esc(c.subtitle || '휴대전화')}</p>
            <h2 class="caller-name">${esc(caller)}</h2>
          </div>
          <div class="call-quick">
            <span>${ICON_ALARM}<em>알림</em></span>
            <span>${ICON_MSG}<em>메시지</em></span>
          </div>
          <div class="slider">
            <span class="slider-fill"></span>
            <span class="slider-label">${esc(label)}</span>
            <button class="slider-knob" type="button" role="slider" aria-label="${esc(label)}"
                    aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${ICON_PHONE}</button>
          </div>
          <span class="phone-home" aria-hidden="true"></span>
        </div>
      </section>`;

    const slider = root.querySelector('.slider');
    const knob = root.querySelector('.slider-knob');
    const fill = root.querySelector('.slider-fill');
    const lab = root.querySelector('.slider-label');
    const INSET = 4;
    let startX = 0, x = 0, max = 0, dragging = false, done = false;

    const measure = () => { max = Math.max(0, slider.clientWidth - knob.offsetWidth - INSET * 2); };
    function set(v) {
      x = v;
      knob.style.transform = `translateX(${v}px)`;
      fill.style.width = `${v + knob.offsetWidth + INSET * 2}px`;
      lab.style.opacity = String(Math.max(0, 1 - v / (max * 0.55 || 1)));
      knob.setAttribute('aria-valuenow', String(Math.round((v / (max || 1)) * 100)));
    }
    function complete() {
      if (done) return;
      done = true;
      measure();
      set(max);
      slider.classList.add('is-done');
      setTimeout(() => App.go('#/archive'), 260);
    }

    knob.addEventListener('pointerdown', (e) => {
      if (done) return;
      dragging = true;
      measure();
      knob.setPointerCapture(e.pointerId);
      startX = e.clientX - x;
      slider.classList.add('is-drag');
    });
    knob.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      set(Math.min(max, Math.max(0, e.clientX - startX)));
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      slider.classList.remove('is-drag');
      if (x >= max * 0.9) complete();
      else set(0); // 스프링백 (CSS transition)
    };
    knob.addEventListener('pointerup', end);
    knob.addEventListener('pointercancel', end);
    knob.addEventListener('keydown', (e) => {
      if (['Enter', ' ', 'ArrowRight', 'End'].includes(e.key)) { e.preventDefault(); complete(); }
    });
  });

  /* ================= 7. DELIVERY (Finder) ================= */
  App.route('delivery', (root, _p, data) => {
    const d = data.delivery || {};
    const files = d.files || [];
    const folder = d.folder || '납품_최종';
    const FOLDER_ICON = '<svg viewBox="0 0 20 16" width="18" height="14" aria-hidden="true"><path d="M1 3a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

    root.innerHTML = `
      <section class="desk">
        <div class="finder">
          <div class="finder-bar">
            <span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="finder-nav" aria-hidden="true">‹ ›</span>
            <span class="finder-title">${FOLDER_ICON}${esc(folder)}</span>
          </div>
          <div class="finder-body">
            <nav class="finder-side" aria-label="Sidebar">
              <p>즐겨찾기</p>
              <span>최근 항목</span><span>데스크탑</span><span>다운로드</span>
              <span class="on">${esc(folder)}</span>
              <p>위치</p>
              <span>iCloud Drive</span><span>외장하드_백업3</span>
            </nav>
            <div class="finder-list">
              <div class="frow frow--head" aria-hidden="true">
                <span>이름</span><span class="fc-date">수정일</span><span class="fc-size">크기</span><span class="fc-kind">종류</span>
              </div>
              <ul class="files"></ul>
            </div>
          </div>
          <div class="finder-status"><span class="fcount">0개 항목</span></div>
        </div>

        <div class="ql" role="dialog" aria-live="polite" hidden>
          <div class="ql-bar"><span class="ql-name"></span><button type="button" class="ql-close">CLOSE</button></div>
          <p class="ql-text"></p>
        </div>

        <div class="desk-foot">
          <a class="link-inv" href="#/archive" data-go>← 외주_사례</a>
          <span>${esc(d.note || '')}</span>
        </div>
      </section>`;

    const list = root.querySelector('.files');
    const countEl = root.querySelector('.fcount');
    const ql = root.querySelector('.ql');
    const qlName = root.querySelector('.ql-name');
    const qlText = root.querySelector('.ql-text');

    function openQL(f) {
      if (!f.testimony) { ql.hidden = true; return; }
      qlName.textContent = f.name;
      qlText.textContent = f.testimony;
      ql.hidden = false;
    }
    root.querySelector('.ql-close').addEventListener('click', () => { ql.hidden = true; });

    function addFile(f, i) {
      const li = document.createElement('li');
      li.innerHTML =
        `<button type="button" class="frow" data-i="${i}">` +
          `<span class="fname"><span class="ficon" aria-hidden="true">Ai</span><em></em>${f.testimony ? '<b class="fdot" aria-hidden="true"></b>' : ''}</span>` +
          `<span class="fc-date">${esc(f.date || '')}</span>` +
          `<span class="fc-size">${esc(f.size || '')}</span>` +
          `<span class="fc-kind">${esc(f.kind || 'Illustrator 문서')}</span>` +
        '</button>';
      li.querySelector('em').textContent = f.name;
      list.appendChild(li);
      list.scrollTop = list.scrollHeight;
      countEl.textContent = `${i + 1}개 항목`;
    }

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.frow');
      if (!btn) return;
      list.querySelectorAll('.frow.sel').forEach((el) => el.classList.remove('sel'));
      btn.classList.add('sel');
      openQL(files[Number(btn.dataset.i)]);
    });

    // 파일이 하나씩 "쌓이는" 연출
    let i = 0;
    let timer = null;
    if (App.reduceMotion()) files.forEach(addFile);
    else {
      timer = setInterval(() => {
        if (i >= files.length) { clearInterval(timer); return; }
        addFile(files[i], i); i++;
      }, 160);
    }

    // 창 드래그 (마우스 기기)
    const finder = root.querySelector('.finder');
    const bar = root.querySelector('.finder-bar');
    let drag = null, ox = 0, oy = 0;
    bar.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      drag = { sx: e.clientX - ox, sy: e.clientY - oy };
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!drag) return;
      ox = e.clientX - drag.sx; oy = e.clientY - drag.sy;
      finder.style.transform = `translate(${ox}px, ${oy}px)`;
    });
    const stop = () => { drag = null; };
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);

    const onKey = (e) => { if (e.key === 'Escape') ql.hidden = true; };
    document.addEventListener('keydown', onKey);
    return () => { clearInterval(timer); document.removeEventListener('keydown', onKey); };
  });
})();
