/* ------------------------------------------------------------
 * 사이트 공통 작은 장치들
 *   Counter : 왼쪽 아래 "받은 연락 0통" (알림·상대 메시지·부재중·inbox 가 뜰 때마다 +1)
 *   Hint    : 4초 동안 스크롤이 없으면 화면 가운데 아래 "스크롤해서 계속 보기 ↓"
 *   UI.scrollTo : 정해진 시간 동안 부드럽게 스크롤 (동물을 골랐을 때 등)
 *   UI.cue  : 안내 알약 모양 HTML (대화 끝, inbox 20개 등에서 같은 모양으로 씀)
 *
 * 안내를 띄우지 않을 곳: 그 요소에 data-hint-off 속성을 붙이면
 * 그 요소가 화면 가운데에 걸쳐 있는 동안은 안내가 안 뜸 (각 장면 js 가 알아서 붙였다 뗌)
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ===== 조절용 상수 ===== */
  const UIC = {
    HINT_IDLE_MS: 4000,                 // 이만큼(ms) 스크롤이 없으면 안내가 뜸
    HINT_TEXT: '스크롤해서 계속 보기',     // 안내 문구 (마우스·키보드)
    HINT_TEXT_TOUCH: '위로 밀어서 계속 보기', // 안내 문구 (휴대폰처럼 손가락으로 쓰는 기기)
    HINT_ARROW: '↓',                    // 안내 화살표
    HINT_ARROW_TOUCH: '↑',              // 안내 화살표 (손가락 기기: 위로 밀기)
    HINT_PROBE: 44,                     // 배경이 어두운지 볼 지점: 화면 아래에서 몇 px 위
    DARK_AT: 0.42,                      // 배경 밝기(0~1)가 이보다 낮으면 흰색 버전
    COUNT_LABEL: '받은 연락',            // 카운터 앞 글
    COUNT_UNIT: '통',                   // 카운터 단위
    TONE_EVERY_MS: 500                  // 카운터·안내가 배경색을 다시 확인하는 간격 (ms)
  };

  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  /* ---------- 배경 밝기: 화면 (x, y) 지점에 실제로 깔린 색 ---------- */
  function parseRGB(s) {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    const v = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
    return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
  }
  function darkAt(x, y, skip) {
    const els = document.elementsFromPoint(x, y);
    for (const el of els) {
      if (skip && skip.contains(el)) continue;
      const cs = getComputedStyle(el);
      if (Number(cs.opacity) < 0.5 || cs.visibility === 'hidden') continue;
      const c = parseRGB(cs.backgroundColor);
      if (!c || c.a < 0.5) continue;
      return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255 < UIC.DARK_AT;
    }
    return false;
  }

  /* ---------- 안내 알약 ---------- */
  const cue = (text, arrow = '↓', cls = '') =>
    `<p class="cue-pill ${cls}"><span class="cue-t">${App.esc(text)}</span><span class="cue-arrow" aria-hidden="true">${App.esc(arrow)}</span></p>`;

  /* ================= Counter ================= */
  const Counter = (() => {
    let n = 0, el = null, num = null, on = false;
    function make() {
      if (el) return;
      el = document.createElement('div');
      el.className = 'cnt';
      el.setAttribute('role', 'status');
      el.innerHTML = `<span>${UIC.COUNT_LABEL}</span> <b class="cnt-n">0</b><span>${UIC.COUNT_UNIT}</span>`;
      num = el.querySelector('.cnt-n');
      document.body.appendChild(el);
    }
    function draw(bump) {
      if (!num) return;
      num.textContent = n;
      if (bump && !reduce()) { num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); }
    }
    return {
      /** 연락 하나가 화면에 떴을 때. 같은 요소는 한 번만 셈 (위로 올려 다시 봐도 중복 없음) */
      hit(target) {
        if (target) { if (target.dataset.cnt) return; target.dataset.cnt = '1'; }
        n++; draw(true);
      },
      value: () => n,
      reset() { n = 0; draw(false); },
      show() { make(); on = true; el.classList.add('on'); tone(); },
      hide() { on = false; if (el) el.classList.remove('on'); },
      el: () => el,
      isOn: () => on
    };
  })();

  /* ================= Hint ================= */
  const Hint = (() => {
    let el = null, timer = null, shown = false;
    function make() {
      if (el) return;
      el = document.createElement('div');
      el.className = 'hint';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    function text() {
      const t = touch();
      el.innerHTML = cue(t ? UIC.HINT_TEXT_TOUCH : UIC.HINT_TEXT, t ? UIC.HINT_ARROW_TOUCH : UIC.HINT_ARROW);
    }
    // 안내를 띄우면 안 되는 상황인지
    function blocked() {
      const route = document.body.dataset.route;
      if (!['landing', 'chat', 'descent'].includes(route)) return true;
      const vh = window.innerHeight;
      // 더 내려갈 곳이 없으면 안 띄움
      if (window.scrollY + vh >= document.documentElement.scrollHeight - 4) return true;
      if (document.documentElement.classList.contains('ch-locked')) return true;
      const mid = vh / 2;
      for (const o of document.querySelectorAll('[data-hint-off]')) {
        const r = o.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid && r.width > 0) return true;
      }
      return false;
    }
    function show() {
      if (blocked()) { arm(); return; }
      make(); text();
      el.classList.toggle('is-dark', darkAt(window.innerWidth / 2, window.innerHeight - UIC.HINT_PROBE, el));
      el.classList.add('on');
      shown = true;
    }
    function hide() { if (el && shown) { el.classList.remove('on'); shown = false; } }
    function arm() { clearTimeout(timer); timer = setTimeout(show, UIC.HINT_IDLE_MS); }
    function poke() { hide(); arm(); }
    function init() {
      ['scroll', 'wheel', 'touchmove', 'keydown'].forEach((ev) => window.addEventListener(ev, poke, { passive: true }));
      window.addEventListener('hashchange', poke);
      arm();
    }
    return { init, poke, hide };
  })();

  /* ---------- 카운터 글자색: 어두운 배경 위면 흰색 ---------- */
  let toneT = 0;
  function tone() {
    const c = Counter.el();
    if (!c || !Counter.isOn()) return;
    const r = c.getBoundingClientRect();
    c.classList.toggle('is-dark', darkAt(r.left + r.width / 2, r.top + r.height / 2, c));
  }
  const onScrollTone = () => { if (toneT) return; toneT = requestAnimationFrame(() => { toneT = 0; tone(); }); };

  /* ---------- 정해진 시간 동안 부드럽게 스크롤 (사용자가 직접 스크롤하면 멈춤) ---------- */
  let tween = null;
  function scrollToY(y, ms) {
    if (tween) tween.stop();
    const y0 = window.scrollY;
    const dy = y - y0;
    if (reduce() || !ms || Math.abs(dy) < 2) { window.scrollTo(0, y); return; }
    const t0 = performance.now();
    let raf = 0, done = false;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const stop = () => {
      if (done) return; done = true; cancelAnimationFrame(raf);
      ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.removeEventListener(ev, stop));
      tween = null;
    };
    ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
    const step = (now) => {
      if (done) return;
      const t = Math.min(1, (now - t0) / ms);
      window.scrollTo(0, y0 + dy * ease(t));
      if (t < 1) raf = requestAnimationFrame(step); else stop();
    };
    raf = requestAnimationFrame(step);
    tween = { stop };
  }

  document.addEventListener('DOMContentLoaded', () => {
    Hint.init();
    window.addEventListener('scroll', onScrollTone, { passive: true });
    setInterval(tone, UIC.TONE_EVERY_MS);
  });

  window.Counter = Counter;
  window.Hint = Hint;
  window.UI = { cue, scrollTo: scrollToY, darkAt, UIC };
})();
