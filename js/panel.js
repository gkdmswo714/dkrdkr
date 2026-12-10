/* ------------------------------------------------------------
 * 패널
 *   1) OPEN 패널: 상세 페이지 오른쪽에서 밀려나오는 증언 패널 (모바일은 아래에서)
 *      말풍선은 클릭 / 스크롤(휠) / ↓·Space 마다 하나씩 등장
 *   2) INFO 패널: 아래에서 올라오는 검정 패널, 상단 30%는 뒤 화면이 비침
 * ---------------------------------------------------------- */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const app = $('app');
  const scrim = $('scrim');
  const side = $('sidePanel');
  const body = $('spBody');
  const nextBtn = $('spNext');
  const closeBtn = $('spClose');
  const credit = $('spCredit');
  const countEl = $('spCount');
  const titleEl = $('spTitle');
  const whoEl = $('spWho');
  const info = $('infoPanel');
  const infoCatcher = $('infoCatcher');
  const infoBtn = $('infoToggle');

  let lines = [];
  let idx = 0;
  let busy = false;
  let session = 0;   // 패널을 닫았다 열면 진행 중인 타이핑 애니메이션 무효화
  let lastWheel = 0;
  let lastFocus = null;

  const isOpen = (el) => el.classList.contains('on');
  function syncLock() {
    const locked = isOpen(side) || isOpen(info);
    document.documentElement.classList.toggle('is-locked', locked);
    app.inert = isOpen(side);
  }

  /* ================= OPEN (증언) 패널 ================= */
  function updateCount() {
    countEl.textContent = `${App.pad(idx)} / ${App.pad(lines.length)}`;
  }

  function scrollToEnd() {
    body.scrollTo({ top: body.scrollHeight, behavior: App.reduceMotion() ? 'auto' : 'smooth' });
  }

  async function reveal() {
    if (busy || idx >= lines.length) return;
    busy = true;
    const mySession = session;
    const line = lines[idx++] || {};
    const kind = ['a', 'q', 'note'].includes(line.from) ? line.from : 'a';

    // 인터뷰이 말풍선은 "입력 중…" 점 3개 뒤에 등장
    if (kind === 'a' && !App.reduceMotion()) {
      const typing = document.createElement('div');
      typing.className = 'bubble bubble--a bubble--typing in';
      typing.innerHTML = '<i></i><i></i><i></i>';
      body.appendChild(typing);
      scrollToEnd();
      await wait(380 + Math.min(String(line.text || '').length * 6, 420));
      typing.remove();
      if (mySession !== session) return;
    }

    const b = document.createElement('div');
    b.className = `bubble bubble--${kind}`;
    b.textContent = line.text || '';
    body.appendChild(b);
    requestAnimationFrame(() => b.classList.add('in'));
    scrollToEnd();
    updateCount();

    if (idx >= lines.length) {
      nextBtn.disabled = true;
      nextBtn.textContent = 'END';
      credit.classList.add('is-end');
    }
    busy = false;
  }

  function openTestimony(p) {
    closeInfo();
    session++;
    busy = false;
    lines = Array.isArray(p.testimony) ? p.testimony : [];
    idx = 0;
    body.textContent = '';
    titleEl.textContent = p.project || '';
    whoEl.textContent = p.interviewee || '';
    credit.textContent = p.credit ||
      `©${p.year} ${p.client} ALL RIGHTS RESERVED. 이 작업을 만든 사람의 이름은 어디에도 없다.`;
    credit.classList.remove('is-end');
    nextBtn.disabled = false;
    nextBtn.textContent = 'NEXT ↓';
    updateCount();

    lastFocus = document.activeElement;
    side.classList.add('on');
    side.setAttribute('aria-hidden', 'false');
    scrim.classList.add('on');
    syncLock();
    setTimeout(() => {
      if (!isOpen(side)) return;
      nextBtn.focus({ preventScroll: true });
      reveal();
    }, App.reduceMotion() ? 0 : 320);
  }

  function closeTestimony() {
    if (!isOpen(side)) return;
    session++;
    busy = false;
    side.classList.remove('on');
    side.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('on');
    syncLock();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  nextBtn.addEventListener('click', (e) => { e.stopPropagation(); reveal(); });
  closeBtn.addEventListener('click', closeTestimony);
  scrim.addEventListener('click', closeTestimony);
  body.addEventListener('click', () => reveal());
  body.addEventListener('wheel', (e) => {
    if (idx >= lines.length || e.deltaY <= 0) return; // 다 나오면 일반 스크롤
    e.preventDefault();
    const now = Date.now();
    if (now - lastWheel > 650) { lastWheel = now; reveal(); }
  }, { passive: false });

  /* ================= INFO 패널 ================= */
  function buildInfo(data) {
    const d = data.info || {};
    const [first, ...rest] = CONFIG.STUDIO_NAME.split(' ');
    const paras = (s) => App.fmt(s).split(/\n{2,}/).map((t) => `<p>${App.esc(t)}</p>`).join('');
    const list = (arr) => `<ul>${(arr || []).map((t) => `<li>${App.esc(App.fmt(t))}</li>`).join('')}</ul>`;

    info.innerHTML = `
      <div class="info-inner">
        <h2 class="info-title">${App.esc(first)}${rest.length ? ' /<br>' + App.esc(rest.join(' ')) : ''}</h2>
        <div class="info-grid">
          <section><h3>ABOUT</h3>${paras(d.about)}</section>
          <section><h3>METHOD</h3>${Array.isArray(d.method) ? list(d.method) : paras(d.method)}</section>
          <section>
            <h3>REPORTER</h3>
            ${(d.reporter || []).map((r) => `<p>${App.esc(r.name)}<br>${App.esc(r.dept)}</p>`).join('')}
            <h3 class="info-sub">CONTACT</h3>
            ${(d.contact || []).map((c) =>
              `<p><span class="info-k">${App.esc(c.label)}</span> <a class="link-inv" href="${App.esc(c.href)}" target="_blank" rel="noopener">${App.esc(c.text)}</a></p>`
            ).join('')}
          </section>
        </div>
        <p class="info-foot">©${new Date().getFullYear()} ${App.esc(CONFIG.STUDIO_NAME)} — THIS STUDIO DOES NOT EXIST.</p>
      </div>`;
  }

  function openInfo() {
    closeTestimony();
    info.classList.add('on');
    info.setAttribute('aria-hidden', 'false');
    infoCatcher.classList.add('on');
    infoBtn.textContent = 'CLOSE';
    infoBtn.setAttribute('aria-expanded', 'true');
    syncLock();
  }
  function closeInfo() {
    if (!isOpen(info)) return;
    info.classList.remove('on');
    info.setAttribute('aria-hidden', 'true');
    infoCatcher.classList.remove('on');
    infoBtn.textContent = 'INFO';
    infoBtn.setAttribute('aria-expanded', 'false');
    syncLock();
  }
  const toggleInfo = () => (isOpen(info) ? closeInfo() : openInfo());

  infoBtn.addEventListener('click', toggleInfo);
  infoCatcher.addEventListener('click', closeInfo);

  /* ================= keyboard ================= */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeTestimony(); closeInfo(); return; }
    if (isOpen(side) && ['ArrowDown', 'PageDown', ' '].includes(e.key) && idx < lines.length) {
      if (e.target.tagName === 'BUTTON' && e.key === ' ') return; // 버튼의 기본 Space 동작 유지
      e.preventDefault();
      reveal();
    }
  });

  window.Panel = {
    init: buildInfo,
    openTestimony, closeTestimony,
    toggleInfo, openInfo, closeInfo,
    closeAll() { closeTestimony(); closeInfo(); }
  };
})();
