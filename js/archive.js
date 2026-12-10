/* ------------------------------------------------------------
 * 사례 폴더 (Finder) + 사례 창 (메시지 대화)
 *   #/archive   Finder 창: 사람마다 폴더 하나. 폴더를 클릭하면 그 사람 사례가 열림
 *   #/p/:id     Finder 를 띄운 상태에서 해당 사람 사례 창을 바로 연 상태
 * 사례 창: 메시지 앱처럼 기자 질문(오른쪽 파랑) / 인터뷰이 답(왼쪽 회색)이 클릭마다 하나씩 등장
 * (이전 스튜디오 표 버전은 js/archive_old_스튜디오표.js.txt 에 보관)
 * ---------------------------------------------------------- */
(function () {
  'use strict';
  const { esc } = App;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- icons ---------- */
  const FOLDER =
    '<svg viewBox="0 0 120 96" aria-hidden="true">' +
      '<defs><linearGradient id="fd-f" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#93D4F8"/><stop offset="1" stop-color="#63B4EA"/></linearGradient></defs>' +
      '<path d="M6 16a8 8 0 0 1 8-8h30l9 9h53a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z" fill="#5AACE4"/>' +
      '<rect x="6" y="26" width="108" height="64" rx="8" fill="url(#fd-f)"/>' +
      '<rect x="6" y="26" width="108" height="2" rx="1" fill="#fff" opacity=".35"/>' +
    '</svg>';
  const TXT =
    '<svg viewBox="0 0 120 96" aria-hidden="true">' +
      '<path d="M34 4h38l20 20v66a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#fff" stroke="#C9C9CE" stroke-width="1.5"/>' +
      '<path d="M72 4v16a4 4 0 0 0 4 4h16" fill="#EDEDF0" stroke="#C9C9CE" stroke-width="1.5"/>' +
      '<g stroke="#B5B5BA" stroke-width="2.4" stroke-linecap="round"><path d="M40 40h40M40 50h40M40 60h40M40 70h26"/></g>' +
    '</svg>';
  const CHEV_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></g></svg>';

  const folderName = (p) => p.folder || `${p.id}.${String(p.type || '').replace(/\s+/g, '')}`;
  const viewed = new Set(); // 이번 방문에서 열어본 폴더

  function render(root, data, openId) {
    const people = data.people || [];
    const f = data.finder || {};
    const title = f.title || '외주_사례';

    root.innerHTML = `
      <section class="fd-desk">
        <div class="fd-win">
          <nav class="fd-side" aria-label="사이드바">
            <span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span>
            <p>즐겨찾기</p>
            <span>최근 항목</span><span>데스크탑</span><span>다운로드</span>
            <span class="on">${esc(title)}</span>
            <p>위치</p>
            <span>iCloud Drive</span><span>외장하드_백업3</span>
          </nav>
          <div class="fd-main">
            <div class="fd-bar">
              <span class="fd-pill fd-nav" aria-hidden="true"><i>${CHEV_L}</i><i class="dim">${CHEV_R}</i></span>
              <span class="fd-title">${esc(title)}</span>
              <span class="fd-pill fd-view" aria-hidden="true"><i>${GRID}</i></span>
            </div>
            <ul class="fd-grid">
              ${people.map((p, i) => `
                <li><button type="button" class="fd-item${viewed.has(String(p.id)) ? ' seen' : ''}" data-i="${i}">
                  <span class="fd-ic">${FOLDER}</span>
                  <span class="fd-name">${esc(folderName(p))}</span>
                </button></li>`).join('')}
              <li><button type="button" class="fd-item" data-info>
                <span class="fd-ic">${TXT}</span>
                <span class="fd-name">${esc(f.noteFile || '취재노트.txt')}</span>
              </button></li>
              <li><button type="button" class="fd-item" data-delivery>
                <span class="fd-ic">${FOLDER}</span>
                <span class="fd-name">${esc(f.deliveryFolder || '납품_최종')}</span>
              </button></li>
            </ul>
            <p class="fd-status">${people.length + 2}개 항목</p>
          </div>
        </div>

        <div class="cw-scrim" hidden></div>
        <section class="cw" role="dialog" aria-modal="true" aria-labelledby="cwName" hidden>
          <header class="cw-bar">
            <span class="fd-lights" aria-hidden="false"><button type="button" class="cw-close" aria-label="닫기"></button><i></i><i></i></span>
            <div class="cw-who">
              <span class="cw-ava" aria-hidden="true"></span>
              <strong id="cwName"></strong>
              <span class="cw-sub"></span>
            </div>
            <span class="cw-count"></span>
          </header>
          <div class="cw-body" tabindex="0"></div>
          <footer class="cw-foot">
            <span class="cw-hint">클릭해서 다음 대화 보기</span>
            <span class="cw-btns">
              <button type="button" class="cw-btn cw-next-case" hidden></button>
              <button type="button" class="cw-btn cw-done">닫기</button>
            </span>
          </footer>
        </section>
      </section>`;

    const grid = root.querySelector('.fd-grid');
    const scrim = root.querySelector('.cw-scrim');
    const win = root.querySelector('.cw');
    const body = root.querySelector('.cw-body');
    const nameEl = root.querySelector('#cwName');
    const subEl = root.querySelector('.cw-sub');
    const avaEl = root.querySelector('.cw-ava');
    const countEl = root.querySelector('.cw-count');
    const hint = root.querySelector('.cw-hint');
    const nextCase = root.querySelector('.cw-next-case');

    let cur = -1, lines = [], idx = 0, busy = false, session = 0, lastWheel = 0;

    const pad2 = (n) => String(n).padStart(2, '0');
    const scrollEnd = () => body.scrollTo({ top: body.scrollHeight, behavior: App.reduceMotion() ? 'auto' : 'smooth' });

    async function reveal() {
      if (busy || cur < 0 || idx >= lines.length) return;
      busy = true;
      const my = session;
      const line = lines[idx++] || {};
      const kind = ['a', 'q', 'note'].includes(line.from) ? line.from : 'a';

      if (kind === 'a' && !App.reduceMotion()) {
        const t = document.createElement('div');
        t.className = 'cb cb--a cb--typing';
        t.innerHTML = '<i></i><i></i><i></i>';
        body.appendChild(t); scrollEnd();
        await wait(380 + Math.min(String(line.text || '').length * 6, 420));
        t.remove();
        if (my !== session) return;
      }
      const b = document.createElement('div');
      b.className = `cb cb--${kind}`;
      b.textContent = line.text || '';
      body.appendChild(b);
      requestAnimationFrame(() => b.classList.add('in'));
      scrollEnd();
      countEl.textContent = `${pad2(idx)} / ${pad2(lines.length)}`;

      if (idx >= lines.length) {
        const p = people[cur];
        const c = document.createElement('p');
        c.className = 'cb-credit';
        c.textContent = p.credit || `©${p.year} ${p.client} ALL RIGHTS RESERVED. 이 작업을 만든 사람의 이름은 어디에도 없다.`;
        body.appendChild(c);
        requestAnimationFrame(() => c.classList.add('in'));
        scrollEnd();
        hint.textContent = '대화 끝';
        const nx = people[cur + 1];
        if (nx) { nextCase.hidden = false; nextCase.textContent = `다음 폴더: ${folderName(nx)} →`; }
      }
      busy = false;
    }

    function openCase(i) {
      const p = people[i];
      if (!p) return;
      session++; busy = false;
      cur = i; idx = 0;
      lines = Array.isArray(p.testimony) ? p.testimony : [];
      body.textContent = '';
      nameEl.textContent = p.interviewee || folderName(p);
      subEl.textContent = [p.project, p.type, p.client, p.year].filter(Boolean).join(' · ');
      avaEl.textContent = (p.interviewee || '?').replace(/^디자이너\s*/, '').charAt(0);
      countEl.textContent = `00 / ${pad2(lines.length)}`;
      hint.textContent = '클릭해서 다음 대화 보기';
      nextCase.hidden = true;

      viewed.add(String(p.id));
      grid.querySelectorAll('.fd-item').forEach((el) => el.classList.toggle('sel', el.dataset.i === String(i)));
      grid.querySelector(`.fd-item[data-i="${i}"]`)?.classList.add('seen');

      scrim.hidden = false; win.hidden = false;
      requestAnimationFrame(() => { scrim.classList.add('on'); win.classList.add('on'); });
      body.focus({ preventScroll: true });
      setTimeout(() => { if (cur === i) reveal(); }, App.reduceMotion() ? 0 : 380);
    }

    function closeCase() {
      if (cur < 0) return;
      session++; cur = -1;
      scrim.classList.remove('on'); win.classList.remove('on');
      setTimeout(() => { if (cur < 0) { scrim.hidden = true; win.hidden = true; } }, 260);
      grid.querySelector('.fd-item.sel')?.focus({ preventScroll: true });
    }

    grid.addEventListener('click', (e) => {
      const it = e.target.closest('.fd-item');
      if (!it) return;
      if (it.hasAttribute('data-info')) { window.Panel?.openInfo(); return; }
      if (it.hasAttribute('data-delivery')) { App.go('#/delivery'); return; }
      openCase(Number(it.dataset.i));
    });
    body.addEventListener('click', reveal);
    body.addEventListener('wheel', (e) => {
      if (idx >= lines.length || e.deltaY <= 0) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel > 650) { lastWheel = now; reveal(); }
    }, { passive: false });
    root.querySelector('.cw-close').addEventListener('click', closeCase);
    root.querySelector('.cw-done').addEventListener('click', closeCase);
    scrim.addEventListener('click', closeCase);
    nextCase.addEventListener('click', () => openCase(cur + 1));

    const onKey = (e) => {
      if (cur < 0) return;
      if (e.key === 'Escape') { closeCase(); return; }
      if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key) && e.target.tagName !== 'BUTTON') {
        e.preventDefault(); reveal();
      }
    };
    document.addEventListener('keydown', onKey);

    if (openId != null) {
      const i = people.findIndex((p) => String(p.id) === String(openId));
      if (i >= 0) setTimeout(() => openCase(i), App.reduceMotion() ? 0 : 300);
    }

    return () => { session++; document.removeEventListener('keydown', onKey); };
  }

  App.route('archive', (root, _p, data) => render(root, data, null));
  App.route('p', (root, [id], data) => render(root, data, id));
})();
