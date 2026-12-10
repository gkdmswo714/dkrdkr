/* ------------------------------------------------------------
 * 본편 (검은 화면 문장 다음부터 끝까지)
 *   ④ 반전: 알림이 다시 쌓이고 받은 동물이 붙음 → 동물 소개 창(정보 가져오기)
 *   ⑤ 층별 챕터 B1~B5 (+ 오른쪽 위 층 표시)
 *   ⑥ 바닥: 그래도 왜 받나요?
 *   ⑦ 아웃트로: 새 알림 하나 + 동물별 말 모아보기 + INFO
 * 글은 전부 data/people.js 에 있음. 이 파일은 그리는 방법만.
 * 모든 내용은 스크롤만으로 다 보이고, 클릭(모아보기·확인창 버튼)은 덤.
 * ---------------------------------------------------------- */
(function () {
  'use strict';
  const esc = (s) => App.esc(s);
  const br = (t) => String(t ?? '').split('\n').map(esc).join('<br>');
  const reduce = () => App.reduceMotion();

  const RV_STEP = 0.45;   // 반전 장면: 동물 하나 붙는 데 필요한 스크롤 (화면 높이 비율)
  const GI_STEP = 0.7;    // 소개 창 하나 열리는 데 필요한 스크롤

  /* ---------- 동물 ---------- */
  const animalsOf = (data) => {
    const all = data.animals || {};
    const old = data.animalInfo || {};   // 예전 소개 창 내용은 _legacy.animalInfo 로 옮김 (#/floors 용)
    return Object.keys(all).filter((k) => k[0] !== '_').map((k) => ({ key: k, info: old[k], ...all[k], name: all[k].name || k }));
  };
  const animal = (data, who) => {
    const a = (data.animals || {})[who];
    return a ? { key: who, ...a, name: a.name || who } : { key: who || '', name: who || '' };
  };
  // 얼굴 동그라미: faces(표정 세트)가 있으면 표정, 없으면 avatar → icon
  function avatar(an, face, extra = '') {
    const src = an.faces ? an.faces + (face || 'meh') + '.svg' : (an.avatar || an.icon || '');
    return `<span class="av${an.faces || an.avatar ? ' av--face' : ''} ${extra}" aria-hidden="true">` +
      `<i>${esc((an.name || '?').charAt(0))}</i>` +
      (src ? `<img src="${esc(src)}" alt="" data-ph>` : '') + '</span>';
  }
  const bodyImg = (an, cls) => an.icon
    ? `<img class="${cls}" src="${esc(an.icon)}" alt="${esc(an.name)} 그림" data-ph>` : '';

  const noteIcon = (kind) => (App.ICONS || {})[kind === 'call' ? 'call' : 'message'] || '';

  /* ================= ④ 반전 ================= */
  function revealHTML(data) {
    const rv = data.reveal || {};
    const list = ((data.opening || {}).notifications || []).filter((n) => n && n.who);
    if (!list.length) return '';
    const n = list.length;
    return `
      <section class="rv-scene" data-scene="rv" data-steps="${n}" style="height:${100 + (n + 1.2) * RV_STEP * 100}vh">
        <div class="rv-stage">
          <p class="rv-title">${br(rv.title)}</p>
          <div class="rv-list">
            ${list.map((x, i) => {
              const an = animal(data, x.who);
              const call = x.type === 'call';
              const k = parseInt(x.repeat, 10) || 1;
              const text = call && k > 1 ? `부재중 전화 ${k}통` : (x.text || (call ? '부재중 전화' : ''));
              return `
              <div class="rv-row" style="--i:${i}">
                <div class="mn rv-card">
                  <div class="mn-ic">${noteIcon(x.type)}</div>
                  <div class="mn-txt">
                    <div class="mn-row"><b>${esc(x.sender)}</b><span>${esc(x.time || '지금')}</span></div>
                    <p>${esc(text)}</p>
                  </div>
                </div>
                <div class="rv-who">${avatar(an)}<span>${esc(an.name)}</span></div>
              </div>`;
            }).join('')}
          </div>
          <p class="rv-sub">${br(rv.sub)}</p>
        </div>
      </section>`;
  }

  /* ---------- 동물 소개 창 (macOS 정보 가져오기) ---------- */
  const GI_ICONS = {
    get call() { return (App.ICONS || {}).call || ''; },
    get message() { return (App.ICONS || {}).message || ''; },
    sleep: '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="gi-sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E5CE6"/><stop offset="1" stop-color="#3634A3"/></linearGradient></defs>' +
      '<rect width="100" height="100" rx="23" fill="url(#gi-sl)"/><path d="M60 22 A 30 30 0 1 0 78 66 A 24 24 0 1 1 60 22 Z" fill="#fff"/></svg>'
  };
  function rows(list) {
    // "big": true 인 항목은 크게 (판다의 '최악의 말' 등)
    // 글자만 적으면("무한 수정") 이름 칸 없이 한 줄로
    // { icon: "call" | "message" | "sleep", text, sub } 이면 앞에 아이콘 + 굵은 글씨 + 빨간 작은 글씨
    return (list || []).map((r) => typeof r === 'string'
      ? `<div class="gi-r gi-r--plain"><dd>${br(r)}</dd></div>`
      : r.icon
      ? `<div class="gi-r gi-r--plain gi-r--ic"><dd><span class="gi-ic">${GI_ICONS[r.icon] || ''}</span><span class="gi-ic-t"><b>${esc(r.text)}</b>${r.sub ? `<em>${esc(r.sub)}</em>` : ''}</span></dd></div>`
      : `<div class="gi-r${r.big ? ' gi-r--big' : ''}"><dt>${esc(r.k)}</dt><dd>${br(r.v)}</dd></div>`).join('');
  }
  function infoWin(an, i) {
    const f = an.info || {};
    const title = f.title || `${an.name} 정보`;
    const body = an.pending
      ? `<div class="gi-pending"><p>인터뷰 준비 중</p><span>이 창은 아직 비어 있습니다.</span></div>`
      : `
        <section class="gi-sec"><p class="gi-h">일반 정보</p><dl>${rows(f.general)}</dl></section>
        ${f.quote ? `<section class="gi-sec"><p class="gi-h">${esc(f.quoteLabel || '대표 한 줄')}</p><blockquote class="gi-q${f.quoteItalic ? ' gi-q--i' : ''}">“${br(f.quote)}”</blockquote></section>` : ''}
        ${(f.status || []).length ? `<section class="gi-sec"><p class="gi-h">${esc(f.statusLabel || '최근 상태')}</p><dl>${rows(f.status)}</dl></section>` : ''}`;
    return `
      <div class="gi${an.pending ? ' gi--pending' : ''}" style="--i:${i}" role="group" aria-label="${esc(title)}">
        ${bodyImg(an, 'gi-animal')}
        <div class="gi-win">
          <div class="gi-bar"><span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="gi-title">${esc(title)}</span></div>
          <div class="gi-top">
            ${avatar(an, 'meh', 'av--lg')}
            <div class="gi-name"><b>${esc(an.name)}</b><span>${esc(f.kind || '')}</span><em>${esc(f.meta || '')}</em></div>
          </div>
          ${body}
        </div>
      </div>`;
  }
  function infoHTML(data, title) {
    const list = animalsOf(data);
    if (!list.length) return '';
    const head = title != null ? title : (data.reveal || {}).infoTitle;
    const n = list.length;
    return `
      <section class="gi-scene" data-scene="gi" data-steps="${n}" style="height:${100 + (n + 0.4) * GI_STEP * 100}vh">
        <div class="gi-stage">
          <p class="gi-head">${esc(head || '')}</p>
          <div class="gi-desk" style="--mid:${(n - 1) / 2}">${list.map(infoWin).join('')}</div>
        </div>
      </section>`;
  }

  /* ================= ⑤ 층별 챕터 ================= */
  function talk(b, an, { first, side, live }) {
    return `
      <div class="tk tk--${side}${first ? ' first' : ''}${live ? ' sr' : ' said'}" data-who="${esc(an.key)}">
        ${avatar(an, b.face)}
        <div class="tk-col">
          ${first ? `<span class="tk-name">${esc(an.name)}</span>` : ''}
          <p class="tk-bub"><span class="tk-txt">${br(b.text)}</span></p>
        </div>
      </div>`;
  }

  const BALL = '<span class="ball" aria-hidden="true"></span>';
  const ALERT_ICON =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="23" fill="#8E8E93"/>' +
    '<circle cx="50" cy="38" r="15" fill="#fff"/><path d="M22 80 C 22 63, 35 56, 50 56 C 65 56, 78 63, 78 80 Z" fill="#fff"/></svg>';

  function block(data, b, ctx) {
    switch (b.type) {
      case 'a': {
        const an = animal(data, b.who);
        const first = !(ctx.prev && ctx.prev.type === 'a' && ctx.prev.who === b.who);
        const side = Math.max(0, ctx.cast.indexOf(b.who)) % 2 ? 'r' : 'l';
        return talk(b, an, { first, side, live: true });
      }
      case 'q': return `<p class="tq sr"><span>Q.</span> ${esc(b.text)}</p>`;
      case 'note': return `<p class="sb sb--note tn sr${b.big ? ' tn--big' : ''}">${br(b.text)}</p>`;
      case 'notis': return `
        <div class="sb sb--notis">
          ${(b.items || []).map((x, i) => `
            <div class="mn sr" style="transition-delay:${i * 0.5}s">
              <div class="mn-ic">${noteIcon(x.kind)}</div>
              <div class="mn-txt">
                <div class="mn-row"><b>${esc(x.sender)}</b><span>${esc(x.time)}</span></div>
                <p>${esc(x.text)}</p>
              </div>
            </div>`).join('')}
          ${b.caption ? `<p class="sb-cap sr">${esc(b.caption)}</p>` : ''}
        </div>`;
      case 'missed': {
        const count = Math.max(1, parseInt(b.count, 10) || 1);
        return `
        <div class="sb mi sr" data-count="${count}">
          ${b.label ? `<p class="mi-label">${esc(b.label)}</p>` : ''}
          <div class="mi-stack">
            <i class="mi-layer"></i><i class="mi-layer"></i>
            <div class="mn mi-card">
              <div class="mn-ic">${noteIcon('call')}</div>
              <div class="mn-txt">
                <div class="mn-row"><b>${esc(b.sender)}</b><span>${esc(b.time || '')}</span></div>
                <p>부재중 전화 <b class="mi-n">${count}</b>통</p>
              </div>
              <span class="mi-badge mi-n">${count}</span>
            </div>
          </div>
          ${b.caption ? `<p class="sb-cap">${esc(b.caption)}</p>` : ''}
        </div>`;
      }
      case 'files': {
        let n = 0;
        const rowsHTML = (b.groups || []).map((g) =>
          `<li class="fl-label sr" style="transition-delay:${(n++) * 0.12}s">${esc(g.label)}</li>` +
          (g.items || []).map((f) =>
            `<li class="fl-row sr${g.hot ? ' hot' : ''}" style="transition-delay:${(n++) * (g.hot ? 0.09 : 0.18)}s">` +
            `<span class="fl-ic" aria-hidden="true"></span>${esc(f)}</li>`).join('')).join('');
        return `<div class="sb sb--files"><ul class="fl">${rowsHTML}</ul>${b.caption ? `<p class="sb-cap sr">${esc(b.caption)}</p>` : ''}</div>`;
      }
      case 'days': {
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
      case 'stat': return `
        <div class="sb sb--stat">
          <div class="stat-row">
            <div class="stat sr"><strong>${esc(b.left?.num)}</strong><span>${esc(b.left?.label)}</span></div>
            <div class="stat stat--hot sr"><strong>${esc(b.right?.num)}</strong><span>${esc(b.right?.label)}</span></div>
          </div>
          ${b.caption ? `<p class="stat-cap sr">${esc(b.caption)}</p>` : ''}
        </div>`;
      case 'dialog': {
        const btns = (Array.isArray(b.buttons) && b.buttons.length ? b.buttons : ['네', '알겠습니다']).map(String);
        return `
        <div class="sb ia-wrap sr">
          <div class="ia" role="alertdialog" aria-label="${esc(b.title)}">
            <div class="ia-icon">${ALERT_ICON}</div>
            <p class="ia-title">${br(b.title)}</p>
            ${b.body ? `<p class="ia-body">${br(b.body)}</p>` : ''}
            <div class="ia-btns" style="--n:${btns.length}">
              ${btns.map((t, i) => `<button type="button" class="ia-btn${i === btns.length - 1 ? ' ia-btn--main' : ''}">${esc(t)}</button>`).join('')}
            </div>
          </div>
          ${b.caption ? `<p class="sb-cap">${esc(b.caption)}</p>` : ''}
        </div>`;
      }
      case 'progress': {
        const stop = Math.max(0, Math.min(100, Number(b.stop ?? 99)));
        return `
        <div class="sb pg-wrap sr" data-stop="${stop}">
          <div class="pg">
            <div class="pg-bar"><span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(b.label || '')}</span></div>
            <div class="pg-body">
              <span class="pg-doc" aria-hidden="true">PDF</span>
              <div class="pg-main">
                <p class="pg-file">${esc(b.file || '')}</p>
                <div class="pg-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stop}" aria-label="${esc(b.label || '')}">
                  <span class="pg-fill" style="--stop:${stop}%"></span>
                </div>
                <p class="pg-sub"><span class="pg-n">${stop}</span>% · ${esc(b.sub || '')}</p>
              </div>
              ${BALL}
            </div>
          </div>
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
  }

  function castHTML(data, who) {
    return `<ul class="flr-cast">${(who || []).map((w) => {
      const an = animal(data, w);
      return `<li>${avatar(an)}<span>${esc(an.name)}</span></li>`;
    }).join('')}</ul>`;
  }

  function chapterHTML(data, c, idx) {
    const blocks = (c.blocks || []).filter(Boolean);
    const cast = c.who && c.who.length ? c.who
      : [...new Set(blocks.filter((b) => b.type === 'a').map((b) => b.who))];
    return `
      <article class="flr story" data-floor="${esc(c.floor)}" id="floor-${idx + 1}">
        <header class="flr-cover">
          <p class="flr-no sr">${esc(c.floor)}</p>
          <h2 class="flr-title sr">“${esc(c.title)}”</h2>
          ${c.subtitle ? `<p class="flr-sub sr">${esc(c.subtitle)}</p>` : ''}
          <div class="sr">${castHTML(data, cast)}</div>
        </header>
        <div class="flr-body">
          ${blocks.map((b, i) => block(data, b, { prev: blocks[i - 1], cast })).join('')}
        </div>
      </article>`;
  }

  /* ================= ⑥ 바닥 ================= */
  function bottomHTML(data) {
    const bt = data.bottom;
    if (!bt) return '';
    return `
      <section class="flr flr--bottom story" data-floor="${esc(bt.floor || '바닥')}">
        <header class="flr-cover flr-cover--bottom">
          <p class="flr-no flr-no--word sr">${esc(bt.floor || '바닥')}</p>
          <h2 class="flr-title sr">${esc(bt.title || '')}</h2>
          ${bt.subtitle ? `<p class="flr-sub sr">${esc(bt.subtitle)}</p>` : ''}
        </header>
        <div class="bt-grid">
          ${(bt.columns || []).map((c, i) => {
            const an = animal(data, c.who);
            return `
            <div class="bt sr" style="transition-delay:${i * 0.15}s">
              <div class="bt-pic">${bodyImg(an, 'bt-animal')}</div>
              <p class="bt-name">${esc(an.name)}</p>
              <p class="bt-status">${br(c.status)}</p>
              ${c.quote ? `<blockquote class="bt-q">“${br(c.quote)}”</blockquote>` : ''}
              ${c.text ? `<p class="bt-text">${br(c.text)}</p>` : ''}
            </div>`;
          }).join('')}
        </div>
      </section>`;
  }

  /* ================= ⑦ 아웃트로 ================= */
  function outroHTML(data) {
    const o = data.outro;
    if (!o) return '';
    const nt = o.notification || {};
    return `
      <section class="ot" data-floor="${esc((data.bottom || {}).floor || '바닥')}">
        <div class="ot-quiet sr">
          <div class="mn ot-noti" role="status">
            <div class="mn-ic">${noteIcon(nt.type)}</div>
            <div class="mn-txt">
              <div class="mn-row"><b>${esc(nt.sender)}</b><span>${esc(nt.time || '지금')}</span></div>
              <p>${esc(nt.text)}</p>
            </div>
          </div>
          ${o.line ? `<p class="ot-line">${br(o.line)}</p>` : ''}
        </div>
        <div class="ot-menu">
          <p class="ot-h">${esc(o.menuTitle || '')}</p>
          ${o.menuHint ? `<p class="ot-hint">${esc(o.menuHint)}</p>` : ''}
          <div class="ot-animals">
            ${animalsOf(data).map((an) => `
              <button type="button" class="ot-an" data-who="${esc(an.key)}"${an.pending ? ' disabled' : ''}>
                <span class="ot-pic">${bodyImg(an, '')}</span>
                <b>${esc(an.name)}</b>
                <em>${esc(an.pending ? (o.pendingLabel || '준비 중') : (o.openLabel || '말 모아보기'))}</em>
              </button>`).join('')}
          </div>
          <div class="ot-foot">
            <button type="button" class="ot-link" data-act="info">INFO</button>
            <button type="button" class="ot-link" data-act="top">처음으로 ↑</button>
          </div>
        </div>
      </section>`;
  }

  /* ---------- 동물별 말 모아보기 창 ---------- */
  function viewerBody(data, who) {
    const an = animal(data, who);
    const parts = [];
    (data.chapters || []).forEach((c) => {
      const bs = (c.blocks || []).filter((b) => b && b.who === who && (b.type === 'a' || b.type === 'quote'));
      if (!bs.length) return;
      parts.push(`<p class="vw-floor"><b>${esc(c.floor)}</b> “${esc(c.title)}”</p>` +
        bs.map((b, i) => b.type === 'quote'
          ? `<blockquote class="vw-q">${br(b.text)}</blockquote>`
          : talk(b, an, { first: i === 0 || bs[i - 1].type !== 'a', side: 'l', live: false })).join(''));
    });
    const col = ((data.bottom || {}).columns || []).find((c) => c.who === who);
    if (col) {
      parts.push(`<p class="vw-floor"><b>${esc((data.bottom || {}).floor || '바닥')}</b> ${esc(col.status || '')}</p>` +
        (col.quote ? `<blockquote class="vw-q">“${br(col.quote)}”</blockquote>` : ''));
    }
    return parts.join('') || '<p class="vw-empty">아직 모인 말이 없습니다.</p>';
  }

  /* ================= 조립 ================= */
  function html(data) {
    return revealHTML(data) + infoHTML(data) +
      (data.chapters || []).filter(Boolean).map((c, i) => chapterHTML(data, c, i)).join('') +
      bottomHTML(data) + outroHTML(data);
  }

  /* ================= 동작 ================= */
  function mount(root, data) {
    let alive = true;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };

    // 층 표시 (오른쪽 위)
    const fi = document.createElement('div');
    fi.className = 'fi';
    fi.setAttribute('aria-live', 'polite');
    fi.innerHTML = '<span class="fi-arrow" aria-hidden="true">▼</span><b class="fi-n"></b>';
    root.appendChild(fi);
    const fiN = fi.querySelector('.fi-n');

    /* --- 스크롤에 묶인 장면들 --- */
    const rv = root.querySelector('[data-scene="rv"]');
    const gi = root.querySelector('[data-scene="gi"]');
    const rvRows = rv ? [...rv.querySelectorAll('.rv-row')] : [];
    const giWins = gi ? [...gi.querySelectorAll('.gi')] : [];
    const floors = [...root.querySelectorAll('[data-floor]')];
    let curFloor = '';

    function progress(scene) {
      return -scene.getBoundingClientRect().top / window.innerHeight;
    }
    function update() {
      const vh = window.innerHeight;
      if (rv) {
        const p = progress(rv);
        rv.classList.toggle('on', p > -0.55);
        rvRows.forEach((r, i) => r.classList.toggle('tagged', p >= 0.12 + i * RV_STEP));
        rv.classList.toggle('done', p >= 0.12 + rvRows.length * RV_STEP);
      }
      if (gi) {
        const p = progress(gi);
        let open = 0;
        giWins.forEach((w, i) => { const on = p >= -0.15 + i * GI_STEP; w.classList.toggle('open', on); if (on) open = i + 1; });
        giWins.forEach((w, i) => w.classList.toggle('top', i === open - 1));
      }
      // 화면 가운데에 걸친 층
      let f = '';
      for (const s of floors) {
        const r = s.getBoundingClientRect();
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) { f = s.dataset.floor; break; }
      }
      if (f !== curFloor) {
        curFloor = f;
        fi.classList.toggle('on', !!f);
        if (f) {
          fiN.textContent = f;
          fi.classList.remove('flip'); void fi.offsetWidth; fi.classList.add('flip');
        }
      }
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; if (alive) update(); });
    };

    /* --- 말풍선: "•••" 다음 말이 뜸. 여러 개가 한꺼번에 보이면 차례로 (빨리 내리면 빨리) --- */
    const queue = [];
    let speaking = false;
    function pump() {
      if (!alive || speaking || !queue.length) return;
      speaking = true;
      const el = queue.shift();
      const len = (el.textContent || '').trim().length;
      const wait = queue.length > 1 ? 90 : Math.min(850, 320 + len * 5);
      later(() => { el.classList.add('said'); speaking = false; later(pump, 110); }, wait);
    }

    /* --- 부재중이 쌓임 --- */
    function runMissed(el) {
      const total = Number(el.dataset.count) || 1;
      const ns = el.querySelectorAll('.mi-n');
      const set = (k) => { ns.forEach((n) => { n.textContent = k; }); el.dataset.k = Math.min(k, 3); };
      if (reduce()) { set(total); el.classList.add('full'); return; }
      let k = 0;
      set(0);
      const tick = () => {
        k++; set(k);
        el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
        App.ding?.('call');
        if (k < total) later(tick, Math.max(90, 300 - k * 25));
        else el.classList.add('full');
      };
      later(tick, 500);
    }

    /* --- 진행바: 99%에서 멈춤 --- */
    function runProgress(el) {
      const stop = Number(el.dataset.stop) || 0;
      const n = el.querySelector('.pg-n');
      if (reduce()) { n.textContent = stop; return; }
      const t0 = performance.now(), dur = 2600;
      (function step(t) {
        if (!alive) return;
        const x = Math.min(1, (t - t0) / dur);
        n.textContent = Math.round(stop * (1 - Math.pow(1 - x, 3)));
        if (x < 1) requestAnimationFrame(step);
      })(t0);
    }

    /* --- 아웃트로 알림 --- */
    function runOutro(el) {
      later(() => { el.classList.add('ring'); App.ding?.('message'); }, reduce() ? 0 : 1100);
    }

    function enter(el) {
      el.classList.add('in');
      if (el.classList.contains('tk')) { if (reduce()) el.classList.add('said'); else { queue.push(el); pump(); } }
      if (el.classList.contains('mi')) runMissed(el);
      if (el.classList.contains('pg-wrap')) runProgress(el);
      if (el.classList.contains('ot-quiet')) runOutro(el);
    }
    const uniq = [...root.querySelectorAll('.sr')];
    let io = null;
    if (reduce() || !('IntersectionObserver' in window)) uniq.forEach(enter);
    else {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); enter(en.target); } });
      }, { rootMargin: '0px 0px -15% 0px', threshold: 0.01 });
      uniq.forEach((el) => io.observe(el));
    }

    /* --- 본문 확인창: 어느 버튼을 눌러도 같은 결과 (클릭은 선택) --- */
    root.querySelectorAll('.ia').forEach((box) => {
      box.addEventListener('click', (e) => {
        if (!e.target.closest('.ia-btn')) return;
        box.classList.add('done');
        box.querySelectorAll('.ia-btn').forEach((b) => { b.disabled = true; });
      });
    });

    /* --- 모아보기 창 --- */
    let vw = null, lastFocus = null;
    function closeViewer() {
      if (!vw) return;
      const v = vw; vw = null;
      v.classList.remove('on');
      document.documentElement.classList.remove('is-locked');
      later(() => v.remove(), reduce() ? 0 : 250);
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }
    function openViewer(who) {
      closeViewer();
      const an = animal(data, who);
      lastFocus = document.activeElement;
      vw = document.createElement('div');
      vw.className = 'vw-layer';
      vw.innerHTML = `
        <div class="vw-scrim"></div>
        <div class="vw" role="dialog" aria-modal="true" aria-label="${esc(an.name)}가 한 말">
          <div class="vw-bar">
            <span class="fd-lights"><button type="button" class="vw-close" aria-label="닫기"></button><i></i><i></i></span>
            <span class="vw-title">${avatar(an)}${esc(an.name)}가 한 말</span>
            <button type="button" class="vw-x">닫기</button>
          </div>
          <div class="vw-body story">${viewerBody(data, who)}</div>
        </div>`;
      root.appendChild(vw);
      document.documentElement.classList.add('is-locked');
      vw.querySelectorAll('.vw-scrim, .vw-close, .vw-x').forEach((b) => b.addEventListener('click', closeViewer));
      requestAnimationFrame(() => { vw && vw.classList.add('on'); });
      vw.querySelector('.vw-x').focus({ preventScroll: true });
    }
    root.querySelectorAll('.ot-an').forEach((b) => b.addEventListener('click', () => openViewer(b.dataset.who)));
    root.querySelectorAll('.ot-link').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.act === 'info') window.Panel?.openInfo();
      else window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' });
    }));
    const onKey = (e) => {
      if (!vw) return;
      if (e.key === 'Escape') closeViewer();
      if (e.key === 'Tab') { // 창 안에서만 포커스가 돌게
        const f = [...vw.querySelectorAll('button')];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('keydown', onKey);
    update();

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      io && io.disconnect();
      closeViewer();
      fi.remove();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('keydown', onKey);
    };
  }

  // 동물 소개 창만 (본편: 대화 페이드 → 소개 창 → 오리 이야기)
  function mountInfo(root) {
    const gi = root.querySelector('[data-scene="gi"]');
    if (!gi) return () => {};
    const wins = [...gi.querySelectorAll('.gi')];
    let ticking = false;
    const update = () => {
      ticking = false;
      const p = -gi.getBoundingClientRect().top / window.innerHeight;
      let open = 0;
      wins.forEach((w, i) => { const on = reduce() || p >= -0.15 + i * GI_STEP; w.classList.toggle('open', on); if (on) open = i + 1; });
      wins.forEach((w, i) => w.classList.toggle('top', i === open - 1));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }

  window.Journal = { html, mount, info: infoHTML, mountInfo };
})();
