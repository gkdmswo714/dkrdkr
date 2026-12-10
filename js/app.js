/* ------------------------------------------------------------
 * 라우터 + 공용 유틸
 *   #/            랜딩
 *   #/intro       만화 인트로
 *   #/call        전화 수신
 *   #/archive     ARCHIVE
 *   #/p/:id       인물 상세
 *   #/delivery    납품(Finder)
 * 모든 내부 이동은 App.go() → Transition.run() 을 거침.
 * <a href="#/..." data-go> 는 자동으로 플래시 전환, data-door 를 붙이면 문 열림 연출.
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  const root = document.getElementById('app');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const routes = {};
  let cleanup = null;
  let suppressHash = false;

  /* ---------- utils ---------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (s) => String(s ?? '').replaceAll('{STUDIO}', CONFIG.STUDIO_NAME);

  /** 이미지 + placeholder. 이미지가 없거나 로드 실패하면 ✕ 박스와 라벨이 보임 */
  function media(item = {}, fallbackLabel = '', extraClass = '') {
    const style = item.ratio ? ` style="--ratio:${esc(item.ratio)}"` : '';
    const label = item.label || fallbackLabel;
    return (
      `<div class="media ${extraClass}"${style}>` +
        '<svg class="media-x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
          '<line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg>' +
        `<span class="media-label">${esc(label)}</span>` +
        (item.src
          ? `<img src="${esc(item.src)}" alt="${esc(item.alt || item.caption || label)}" loading="lazy" decoding="async" data-ph>`
          : '') +
      '</div>'
    );
  }
  // 깨진 이미지는 지워서 placeholder 가 보이게
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-ph')) t.remove();
  }, true);

  /** .reveal 요소가 화면에 들어오면 .in 추가. cleanup 함수 반환 */
  function observeReveal(scope) {
    const els = scope.querySelectorAll('.reveal');
    if (reduce.matches || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return () => {};
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }

  /* ---------- router ---------- */
  const norm = (h) => String(h || '').replace(/^#\/?/, '').replace(/\/$/, '');

  function parse() {
    const [name, ...params] = norm(location.hash).split('/');
    return { name: name || 'landing', params };
  }

  function render() {
    if (cleanup) { try { cleanup(); } catch (err) { console.error(err); } cleanup = null; }
    window.Panel?.closeAll();

    const { name, params } = parse();
    const key = routes[name] ? name : 'landing';
    document.body.dataset.route = key;
    root.innerHTML = '';
    window.scrollTo(0, 0);
    cleanup = routes[key](root, params, App.data) || null;

    document.querySelectorAll('.site-header [data-go]').forEach((a) => {
      a.classList.toggle('is-active', norm(a.getAttribute('href')) === norm(location.hash) && key !== 'landing');
    });
  }

  function go(path, opts = {}) {
    if (!App.data || Transition.isBusy()) return;
    const target = '#/' + norm(path);
    if (norm(target) === norm(location.hash)) return;
    Transition.run(() => {
      suppressHash = true;
      location.hash = target;
      render();
    }, opts);
  }

  // 브라우저 뒤로/앞으로 가기도 플래시 전환
  window.addEventListener('hashchange', () => {
    if (suppressHash) { suppressHash = false; return; }
    if (!App.data) return;
    if (Transition.isBusy()) render();
    else Transition.run(render);
  });

  // data-go 링크 가로채기
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-go]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(a.getAttribute('href'), { door: a.hasAttribute('data-door') });
  });

  /* ---------- boot ---------- */
  async function boot() {
    document.title = CONFIG.PAGE_TITLE;   // 탭 제목 (스튜디오 이름은 아래 data-studio-name 에만)
    document.querySelectorAll('[data-studio-name]').forEach((el) => { el.textContent = CONFIG.STUDIO_NAME; });

    // data/people.js 가 <script> 로 먼저 읽혀서 window.PEOPLE_DATA 에 들어 있음
    // (fetch 가 아니라서 index.html 을 더블클릭(file://)해도 동작)
    App.data = window.PEOPLE_DATA;
    if (!App.data || typeof App.data !== 'object') {
      root.innerHTML =
        '<div class="boot-msg">' +
          '<p>DATA LOAD FAILED — data/people.js</p>' +
          '<p>data/people.js 를 읽지 못했어요. 최근에 고친 부분에서 따옴표 " 나 쉼표 , 가 빠졌는지 확인해주세요.<br>' +
          '크롬에서 ⌥⌘J (개발자 콘솔)를 열면 몇 번째 줄이 틀렸는지 빨간 글씨로 나옵니다.</p>' +
        '</div>';
      return;
    }

    // 예전 화면(#/archive, #/intro, #/call, #/delivery)은 _legacy 안의 데이터를 씀
    const legacy = App.data._legacy || {};
    Object.keys(legacy).forEach((k) => { if (k[0] !== '_' && !(k in App.data)) App.data[k] = legacy[k]; });

    window.Panel?.init(App.data);
    render();
  }

  window.App = {
    data: null,
    route: (name, fn) => { routes[name] = fn; },
    go, esc, pad, fmt, media, observeReveal,
    reduceMotion: () => reduce.matches
  };

  document.addEventListener('DOMContentLoaded', boot);
})();
