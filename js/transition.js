/* ------------------------------------------------------------
 * 플래시 전환 (공통 컴포넌트)
 *   Transition.run(swap, { door: true })
 *   1) 검정 오버레이 위에 단어가 100ms 간격으로 8~10번 번쩍임
 *   2) swap() 실행 (다음 화면 렌더)
 *   3) door 옵션이면 중앙 네온그린 세로선이 좌우로 벌어지며 열림
 * prefers-reduced-motion 이면 단순 페이드로 대체.
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  const FRAME_MS = 100;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.getElementById('flash');
  const door = document.getElementById('door');
  let busy = false;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  function makeKakao() {
    const el = document.createElement('div');
    el.className = 'flash-item kakao';
    el.innerHTML =
      '<span class="kakao-ic" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 4C6.5 4 3 7.2 3 11c0 2.4 1.5 4.4 3.8 5.6L6 20l3.7-2.4c.7.1 1.5.2 2.3.2 5.5 0 9-3.2 9-6.8S17.5 4 12 4z" fill="currentColor"/></svg>' +
      '</span>' +
      '<span class="kakao-txt"><b></b><span></span></span>' +
      '<span class="kakao-time">지금</span>';
    el.querySelector('b').textContent = CONFIG.KAKAO_SENDER;
    el.querySelector('.kakao-txt span').textContent = pick(CONFIG.KAKAO_MESSAGES);
    return el;
  }

  function makeItem() {
    const word = pick(CONFIG.FLASH_WORDS);
    const el = word === 'KAKAO' ? makeKakao() : document.createElement('div');
    if (word !== 'KAKAO') {
      el.className = 'flash-item';
      el.textContent = word;
      // 화면 폭을 넘지 않도록 글자 수에 맞춰 크기 제한
      const maxByWidth = (window.innerWidth * 0.82) / Math.max(3, word.length * 0.95);
      el.style.fontSize = Math.round(Math.min(rand(14, 128), maxByWidth)) + 'px';
    }
    if (Math.random() < 0.3) el.classList.add('boxed');
    el.style.left = rand(20, 80) + '%';
    el.style.top = rand(18, 82) + '%';
    return el;
  }

  function drawFrame(i, total) {
    overlay.textContent = '';
    overlay.classList.remove('inv');
    const r = Math.random();
    // 가끔 비어 있는 프레임 → 스트로보 느낌 (첫/마지막 프레임은 제외)
    if (r < 0.15 && i > 0 && i < total - 1) return;
    if (r > 0.88) overlay.classList.add('inv');
    const n = Math.random() < 0.6 ? 1 : 2 + ((Math.random() * 2) | 0);
    for (let k = 0; k < n; k++) overlay.appendChild(makeItem());
  }

  async function openDoor() {
    door.classList.add('on');
    await nextFrame();
    door.classList.add('line');
    await wait(380);
    door.classList.add('open');
    await wait(820);
    door.classList.remove('on', 'line', 'open');
  }

  async function run(swap, opts = {}) {
    if (busy) return;
    busy = true;
    document.documentElement.classList.add('is-transitioning');
    try {
      if (reduce.matches) {
        overlay.classList.add('is-fade');
        await nextFrame();
        overlay.classList.add('on');
        await wait(260);
        await swap();
        overlay.classList.remove('on');
        await wait(260);
        overlay.classList.remove('is-fade');
      } else {
        overlay.classList.add('on');
        const total = 8 + ((Math.random() * 3) | 0); // 8~10회
        for (let i = 0; i < total; i++) {
          drawFrame(i, total);
          await wait(FRAME_MS);
        }
        overlay.textContent = '';
        overlay.classList.remove('inv');
        await swap();
        if (opts.door) {
          door.classList.add('on'); // 오버레이를 걷기 전에 문부터 닫아둠
          overlay.classList.remove('on');
          await openDoor();
        } else {
          overlay.classList.remove('on');
        }
      }
    } finally {
      document.documentElement.classList.remove('is-transitioning');
      busy = false;
    }
  }

  window.Transition = { run, isBusy: () => busy };
})();
