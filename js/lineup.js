/* ------------------------------------------------------------
 * 네 동물 나열 (대화가 검게 끝난 다음 / 한 동물 이야기가 끝날 때마다)
 *
 *  intro (처음 나열)
 *   1) 검은 화면이 서서히 흰색으로 밝아지는 동안 lineup.order 순서대로 동물이 하나씩 철퍼덕 놓이고,
 *      그 아래 가운데에 이탤릭 lineup.title("이들은 모두 피해자입니다.")이 함께 떠오름
 *   2) 동물에 마우스를 올리면 그 동물 위에 말풍선 (lineup.says). 휴대폰은 처음부터 모두 보임
 *   3) 동물을 누르면 아래 문장이 "○○의 이야기부터 들어보겠습니다."로 바뀌고 그 동물로 진행
 *      아무것도 안 누르고 스크롤만 하면 기본 순서 중 아직 안 본 첫 동물로
 *   4) 고른 동물만 남고 나머지는 흐려짐 → 가운데로 오며 커짐 → 화면을 채우며 그 이야기 1F 로
 *
 *  hub (이야기 하나가 끝나고 돌아온 나열)
 *   본 동물은 흐려지고 작은 체크 (다시 눌러서 재감상 가능), 문장은 lineup.hubTitle
 *   나머지는 intro 와 같음 (아래 문장은 lineup.hubNext)
 *
 * 전부 스크롤 위치에 연동 (위로 올리면 거꾸로). 어떤 동물로 갈지는 js/flow.js 가 정함.
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ===== 조절용 상수 (p = 장면 안에서 스크롤한 비율 0~1) ===== */
  const LU = {
    VH: 3.6,                 // 장면 길이: 스크롤 몇 화면 분량인지 (3.6 = 360vh)
    FROM: [0.0, 0.3],        // 앞 장면의 검은 배경이 흰색으로 밝아지는 구간
    DROP: [0.06, 0.4],       // 동물이 하나씩 놓이는 구간 (왼쪽부터 순서대로)
    TITLE: [0.1, 0.4],       // "이들은 모두 피해자입니다." 가 함께 떠오르는 구간
    TITLE_OUT: [0.58, 0.64], // 그 문장이 사라지는 구간
    // 0.4 ~ 0.58 : 다 놓인 채로 잠시 머묾 (이때 마우스를 올리거나 눌러서 고름)
    FOCUS: [0.58, 0.74],     // 나머지는 흐려지고 고른 동물이 가운데로 오며 커지는 구간
    CHECK: 0,                // (hub) 본 동물이 회색 + 체크로 보이기 시작하는 지점
    DIM: 0.15,               // 흐려진 동물 진하기
    FOCUS_SCALE: 1.45,       // 가운데로 왔을 때 크기 (모바일은 FOCUS_SCALE_M)
    FOCUS_SCALE_M: 1.7,
    NEXT: [0.68, 0.78],      // "판다의 이야기부터 들어보겠습니다." 떠오르는 구간
    NEXT_OUT: [0.86, 0.91],  // 그 문장이 사라지는 구간
    FILL: [0.84, 1.0],       // 고른 동물이 화면을 채우며 커지는 구간
    FILL_SCALE: 9,           // 화면을 채울 때 최종 크기
    FILL_FADE: [0.9, 0.99],  // 커지면서 사라지는 구간
    RISE: 10                 // 문장이 떠오를 때 아래에서 올라오는 거리(px)
  };
  // 이야기가 끝나고 돌아온 나열 (hub). 이름이 같은 값은 LU 와 같은 뜻
  const LH = {
    VH: 3.0,
    FROM: [0.0, 0.14],       // 앞 이야기의 끝 색(검정 등)이 걷히는 구간
    DROP: [-1, -1],          // (hub 는 처음부터 다 놓여 있음)
    TITLE: [0.1, 0.2],       // "다음은 누구의 이야기를 들어볼까요?"
    TITLE_OUT: [0.56, 0.62],
    FOCUS: [0.56, 0.72],
    CHECK: 0,
    DIM: 0.15,
    FOCUS_SCALE: 1.45,
    FOCUS_SCALE_M: 1.7,
    NEXT: [0.66, 0.76],
    NEXT_OUT: [0.86, 0.91],
    FILL: [0.82, 1.0],
    FILL_SCALE: 9,
    FILL_FADE: [0.9, 0.99],
    RISE: 10
  };
  // (예전) 인물 사이 짧은 전환 장면 — 지금은 hub 가 대신. Lineup.handoff 로 아직 부를 수는 있음
  const LH_OLD = {
    VH: 1.8, FROM: [0.0, 0.12], CHECK: 0.12, DROP: [-1, -1], TITLE: [2, 3], TITLE_OUT: [2, 3],
    FOCUS: [0.22, 0.5], DIM: 0.15, FOCUS_SCALE: 1.45, FOCUS_SCALE_M: 1.7,
    NEXT: [0.4, 0.55], NEXT_OUT: [0.8, 0.88], FILL: [0.74, 1.0], FILL_SCALE: 9, FILL_FADE: [0.86, 0.99], RISE: 10
  };
  const PICK_PAST = 1;       // (사용 안 함) 예전: 장면 끝을 지나 이야기 안으로 이만큼 스크롤
  const PICK_HOLD = 1100;    // 동물을 누르면: 고른 동물이 가운데로 오고 '○○의 이야기를 들어보겠습니다.'를 보여주는 시간 (ms)
  const PICK_MS = 1600;      // 그 다음 그 동물 이야기 맨 위(층 막대)까지 부드럽게 내려가는 시간 (ms)
  // (예전: 누르자마자 스크롤로 확대 구간을 지나가서 확 줌인되며 끊겨 보였음 → 지금은 확대 없이 시간으로 움직임)

  const esc = (s) => App.esc(s);
  const br = (t) => String(t ?? '').split('\n').map(esc).join('<br>');
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const seg = (p, [a, b]) => clamp01((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const reduce = () => App.reduceMotion();
  const hex = (c) => {
    let s = String(c || '#ffffff').replace('#', '');
    if (s.length === 3) s = s.split('').map((x) => x + x).join('');
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) || 0);
  };
  const mixRGB = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

  function list(data) {
    const lu = data.lineup || {};
    const all = data.animals || {};
    const order = (lu.order && lu.order.length ? lu.order : Object.keys(all).filter((k) => k[0] !== '_'));
    return order.filter((k) => all[k]).map((k) => ({ key: k, ...all[k], name: all[k].name || k }));
  }
  const nameOf = (data, k) => ((data.animals || {})[k] || {}).name || k;
  const fill = (tpl, data, k) => String(tpl || '').replaceAll('{name}', nameOf(data, k));

  // 장면 하나 그리기 (mode: intro = 처음 나열, hub = 이야기 끝나고 돌아온 나열, handoff = 예전 전환)
  function scene(data, { mode, first, title, next, nextTpl = '', done = [], from = '' }) {
    const an = list(data);
    if (!an.length) return '';
    first = first || an[0].key;
    const T = mode === 'handoff' ? LH_OLD : (mode === 'hub' ? LH : LU);
    const says = (data.lineup || {}).says || {};
    const side = (data.lineup || {}).sideLabel || '';   // 외전 동물 이름 위 작은 글 ('★ 외전')
    const pickable = mode !== 'handoff';
    const tag = pickable ? 'button' : 'div';
    return `
      <section class="lu-scene lu-scene--${mode}" data-mode="${mode}" data-first="${esc(first)}" data-done="${esc(done.join('|'))}"
               data-tpl="${esc(nextTpl)}" data-from="${esc(from)}" data-hint-off style="height:${100 + T.VH * 100}vh" aria-label="${esc(title || next || '')}">
        <div class="lu-stage">
          <div class="lu-row" style="--n:${an.length}">
            ${an.map((a, i) => `
              <div class="lu-slot${a.key === first ? ' is-first' : ''}${done.includes(a.key) ? ' is-done' : ''}${a.epilogue ? ' is-epilogue' : ''}" data-k="${esc(a.key)}" style="--i:${i}">
                <${tag} class="lu-move"${pickable ? ` type="button" aria-label="${esc(a.name)}의 이야기 듣기${done.includes(a.key) ? ' (다시 보기)' : ''}"` : ''}>
                  ${says[a.key] ? `<span class="lu-say" aria-hidden="true">${esc(says[a.key])}</span>` : ''}
                  <span class="lu-fig">${a.icon ? `<img src="${esc(a.icon)}" alt="" data-ph>` : ''}${done.includes(a.key) ? '<span class="lu-check" aria-hidden="true">✓</span>' : ''}</span>
                  <span class="lu-name">${a.epilogue && side ? `<em class="lu-side">${esc(side)}</em>` : ''}${esc(a.name)}</span>
                </${tag}>
              </div>`).join('')}
          </div>
          ${title ? `<p class="lu-title">${br(title)}</p>` : '<p class="lu-title" aria-hidden="true"></p>'}
          <p class="lu-next" aria-live="polite">${br(next)}</p>
          ${from && mode === 'handoff' ? `<div class="lu-from" style="background:${esc(from)}" aria-hidden="true"></div>` : ''}
        </div>
      </section>`;
  }
  /** 처음 나열. first = 기본으로 갈 동물, from = 앞 장면 끝 색(대화 다음이면 검정) */
  function intro(data, { first, from = '' } = {}) {
    const lu = data.lineup || {};
    const tpl = lu.next || '{name}의 이야기부터 들어보겠습니다.';
    // 마우스가 없는 기기(휴대폰)는 '커서' 대신 titleTouch 문장
    const touch = window.matchMedia && matchMedia('(hover: none)').matches;
    const title = (touch && lu.titleTouch) || lu.title;
    return scene(data, { mode: 'intro', first, title, next: fill(tpl, data, first), nextTpl: tpl, from });
  }
  /** 이야기가 끝나고 돌아온 나열. done = 지금까지 본 동물들 */
  function hub(data, { first, done = [], from = '' } = {}) {
    const lu = data.lineup || {};
    const tpl = lu.hubNext || '{name}의 이야기를 들어보겠습니다.';
    return scene(data, { mode: 'hub', first, title: lu.hubTitle || '다음은 누구의 이야기를 들어볼까요?', next: fill(tpl, data, first), nextTpl: tpl, done, from });
  }
  // 예전 함수 이름 그대로 (데이터의 lineup 하나로 처음 나열)
  function html(data) {
    const lu = data.lineup;
    if (!lu) return '';
    return intro(data, { first: (lu.order || [])[0] });
  }
  function handoff(data, { done, next, text, from }) {
    return scene(data, { mode: 'handoff', first: next, next: text, done, from });
  }

  /** 고른 동물 바꾸기 (아래 문장도 같이). js/flow.js 가 부름 */
  function setFirst(sceneEl, key, data) {
    sceneEl.dataset.first = key;
    sceneEl.querySelectorAll('.lu-slot').forEach((s) => s.classList.toggle('is-first', s.dataset.k === key));
    const tpl = sceneEl.dataset.tpl;
    if (tpl) sceneEl.querySelector('.lu-next').innerHTML = br(fill(tpl, data, key));
    sceneEl.querySelectorAll('.lu-move').forEach((m) => { m.style.transform = ''; });
  }
  /** 고른 뒤: 잠깐(PICK_HOLD) 고른 동물과 문장을 보여주고 → 그 동물 이야기 맨 위까지 부드럽게 스크롤 */
  function glide(sceneEl) {
    sceneEl.classList.add('is-picked');
    sceneEl.dispatchEvent(new Event('lu:picked'));
    clearTimeout(sceneEl._glideT);
    const go = () => {
      const story = sceneEl.nextElementSibling;
      const y = (story ? story.getBoundingClientRect().top : sceneEl.getBoundingClientRect().bottom) + window.scrollY;
      window.UI ? UI.scrollTo(y, reduce() ? 0 : PICK_MS) : window.scrollTo(0, y);
    };
    sceneEl._glideT = setTimeout(go, reduce() ? 0 : PICK_HOLD);
  }

  /** opts.onPick(sceneEl, key) : 동물을 눌렀을 때 (없으면 누를 수 없음) */
  function mount(root, opts = {}) {
    const stops = [...root.querySelectorAll('.lu-scene')].map((s) => mountOne(s, opts));
    return () => stops.forEach((f) => f());
  }
  function mountOne(scene, opts) {
    const mode = scene.dataset.mode;
    const T = mode === 'handoff' ? LH_OLD : (mode === 'hub' ? LH : LU);
    const settled = mode !== 'intro';   // hub·handoff 는 처음부터 다 놓여 있음
    const fromOverlay = scene.querySelector('.lu-from');
    const fromC = scene.dataset.from && !fromOverlay ? hex(scene.dataset.from) : null;
    const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
    const stage = scene.querySelector('.lu-stage');
    const slots = [...scene.querySelectorAll('.lu-slot')];
    const moves = slots.map((s) => s.querySelector('.lu-move'));
    const title = scene.querySelector('.lu-title');
    const next = scene.querySelector('.lu-next');
    const n = slots.length;
    let ticking = false;

    function update() {
      ticking = false;
      const vh = window.innerHeight;
      const r = scene.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const p = clamp01(-r.top / Math.max(1, r.height - vh));
      const rm = reduce();
      const fi = Math.max(0, slots.findIndex((s) => s.classList.contains('is-first')));

      // 0) 앞 장면의 끝 색 → 흰색 (글자는 흰색 → 검정)
      const lit = seg(p, T.FROM);
      if (fromC) {
        stage.style.backgroundColor = mixRGB(fromC, WHITE, lit);
        stage.style.color = mixRGB(WHITE, BLACK, lit);
        scene.classList.toggle('is-night', lit < 0.5);
      }
      if (fromOverlay) fromOverlay.style.opacity = (1 - lit).toFixed(3);

      // 1) 하나씩 놓임 (놓이는 순간의 철퍼덕은 CSS 애니메이션). hub 는 처음부터 다 놓여 있음
      if (settled) {
        slots.forEach((s) => s.classList.add('on'));
        scene.classList.toggle('is-checked', p >= T.CHECK);
      } else {
        const step = (T.DROP[1] - T.DROP[0]) / n;
        slots.forEach((s, i) => s.classList.toggle('on', p >= T.DROP[0] + i * step));
      }

      // 2) 문장 (아래 가운데)
      const t = seg(p, T.TITLE) * (1 - seg(p, T.TITLE_OUT));
      title.style.opacity = t.toFixed(3);
      title.style.transform = `translateY(${((1 - seg(p, T.TITLE)) * T.RISE).toFixed(1)}px)`;

      // 누른 뒤(is-picked): 스크롤과 상관없이 '고른 동물 가운데 + 문장' 상태로 고정 (CSS transition 으로 부드럽게)
      // 장면 위로 완전히 다시 올라가면 풀림
      if (p <= 0 && r.top > 0) scene.classList.remove('is-picked');
      const picked = scene.classList.contains('is-picked');
      if (picked) { title.style.opacity = '0'; }

      // 3) 고른 동물만 남기기
      const f = picked ? 1 : ease(seg(p, T.FOCUS));
      const fillK = picked ? 0 : ease(seg(p, T.FILL));
      const gone = picked ? 0 : seg(p, T.FILL_FADE);
      scene.classList.toggle('is-focus', f > 0.04);   // 가운데로 오기 시작하면 이름·말풍선은 숨김
      scene.classList.toggle('can-pick', p < T.FOCUS[1] && !!opts.onPick);
      const st = stage.getBoundingClientRect();
      const mobile = window.matchMedia('(max-width: 600px)').matches;
      const S = rm ? 1 : 1 + ((mobile ? T.FOCUS_SCALE_M : T.FOCUS_SCALE) - 1) * f;
      const scale = rm ? 1 : S + (T.FILL_SCALE - S) * fillK * fillK;
      moves.forEach((m, i) => {
        if (i === fi) {
          const sr = slots[i].getBoundingClientRect();
          const dx = rm ? 0 : (st.left + st.width / 2 - (sr.left + sr.width / 2)) * f;
          const dy = rm ? 0 : (st.top + st.height / 2 - (sr.top + sr.height / 2)) * f;
          m.style.transform = (dx || dy || scale !== 1) ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(3)})` : '';
          m.style.opacity = (1 - gone).toFixed(3);
        } else {
          m.style.transform = '';
          m.style.opacity = ((1 - (1 - T.DIM) * f) * (picked ? 1 : 1 - seg(p, T.FILL))).toFixed(3);
        }
      });

      // 4) 아래 문장: 가운데 온 동물 바로 밑
      const fh = slots[fi] ? slots[fi].offsetHeight : 0;
      next.style.top = `${Math.round(st.height / 2 + (fh * S) / 2 + 18)}px`;
      const nx = picked ? 1 : seg(p, T.NEXT) * (1 - seg(p, T.NEXT_OUT));
      next.style.opacity = nx.toFixed(3);
      next.style.transform = `translate(-50%, ${(picked ? 0 : (1 - seg(p, T.NEXT)) * T.RISE).toFixed(1)}px)`;
    }

    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    const onClick = (e) => {
      const m = e.target.closest('.lu-move');
      if (!m || !opts.onPick || scene.classList.contains('is-picked') || !scene.classList.contains('can-pick')) return;
      opts.onPick(scene, m.closest('.lu-slot').dataset.k);
    };
    scene.addEventListener('click', onClick);
    scene.addEventListener('lu:picked', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      scene.removeEventListener('click', onClick);
      scene.removeEventListener('lu:picked', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }

  window.Lineup = { html, intro, hub, handoff, mount, setFirst, glide, LU, LH };
})();
