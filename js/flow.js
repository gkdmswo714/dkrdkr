/* ------------------------------------------------------------
 * 이야기 흐름 (대화가 끝난 다음부터 맨 끝까지)
 *
 *   [처음 나열] → [고른 동물 이야기] → [나열 (본 동물 체크)] → [다음 동물 이야기] → … → [아웃트로]
 *
 *  - 아무것도 안 누르고 스크롤만 하면 기본 순서(lineup.order) 중 아직 안 본 첫 동물로
 *  - 나열에서 동물을 누르면 그 나열 아래를 전부 다시 그림 (고른 동물 이야기 → 다시 나열 → …)
 *  - 네 동물을 모두 보면 나열 대신 아웃트로 (data.ending)
 *  - 본 기록은 이 페이지에 있는 동안만 (새로고침하면 처음부터)
 *
 *  아웃트로: 받은 연락 수를 크게 → 마지막 알림 "내일 오전까지 가능할까요?" [답장]
 *           → 입력창 → 독자가 뭘 쓰든 저절로 지워지고 "넵 가능합니다"가 쳐져서 전송 → 읽음
 *           (입력한 글은 어디에도 저장·전송하지 않음)
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ===== 조절용 상수 ===== */
  const FL = {
    COUNT_MS: 1400,          // 아웃트로: 받은 연락 숫자가 0 부터 올라가는 시간 (ms)
    REPLY_IDLE_MS: 1400,     // 답장: 독자가 입력을 멈추고 이만큼 지나면 저절로 지워지기 시작 (ms)
    REPLY_EMPTY_MS: 5000,    // 답장: 아무것도 안 쓰고 이만큼 지나면 저절로 쳐지기 시작 (ms)
    REPLY_DEL_MS: 55,        // 답장: 한 글자 지우는 간격 (ms)
    REPLY_KEY_MS: 110,       // 답장: "넵 가능합니다" 한 글자 치는 간격 (ms)
    REPLY_PAUSE: 500,        // 답장: 다 지운 뒤 / 다 친 뒤 멈춤 (ms)
    REPLY_READ_MS: 1100,     // 답장: 전송 후 '읽음'이 뜨기까지 (ms)
    END_FROM_VH: 0.7         // 아웃트로 위쪽: 앞 이야기 끝 색 → 흰색으로 바뀌는 길이 (화면 높이 배수)
  };

  const esc = (s) => App.esc(s);
  const br = (t) => String(t ?? '').split('\n').map(esc).join('<br>');
  const reduce = () => App.reduceMotion();

  function order(data) {
    const lu = data.lineup || {};
    const all = data.animals || {};
    return (lu.order && lu.order.length ? lu.order : Object.keys(all).filter((k) => k[0] !== '_')).filter((k) => all[k]);
  }
  // 이야기 끝 색 (다음 나열이 이 색에서 흰색으로 밝아짐)
  function endTone(data, who) {
    const d = (data.descents || []).find((x) => x && x.who === who);
    if (!d) return '#ffffff';
    const ss = (d.sections || []).filter(Boolean);
    const last = ss[ss.length - 1] || {};
    if ((last.blocks || []).some((b) => b && (b.type === 'close' || (b.type === 'fade' && /^#0/.test(b.tone || ''))))) return '#000000';
    return last.tone || '#ffffff';
  }

  /* ---------- 아웃트로 ---------- */
  function endingHTML(data, from) {
    const e = data.ending || {};
    const n = e.notification || {};
    return `
      <section class="ed" data-from="${esc(from)}">
        <div class="ed-from" style="height:${FL.END_FROM_VH * 100}vh;background:linear-gradient(${esc(from)}, #fff)" aria-hidden="true"></div>
        <div class="ed-count">
          <p class="ed-count-t sr">${br(e.count || '당신이 이 이야기를 보는 동안 받은 연락')}</p>
          <p class="ed-count-n sr"><b class="ed-n">0</b>${esc(e.unit || '통')}</p>
        </div>
        <div class="ed-last">
          <div class="mn ed-noti sr">
            <div class="mn-ic">${(App.ICONS || {}).message || ''}</div>
            <div class="mn-txt">
              <div class="mn-row"><b>${esc(n.sender || 'A사 담당자')}</b><span>${esc(n.time || '지금')}</span></div>
              <p>${esc(n.text || '')}</p>
            </div>
            <button type="button" class="ed-reply">${esc(e.replyLabel || '답장')}</button>
          </div>
          <div class="ed-chat" hidden>
            <div class="ed-list" role="log" aria-live="polite">
              <div class="ms ms--them on">${esc(n.text || '')}</div>
            </div>
            <form class="ch-input ed-input" autocomplete="off">
              <label class="ch-field ed-field"><span class="sr-only">${esc(e.placeholder || '메시지 입력')}</span>
                <input type="text" class="ed-in" placeholder="${esc(e.placeholder || 'iMessage')}" maxlength="80" enterkeyhint="send">
              </label>
              <button type="submit" class="ch-send ed-send" aria-label="보내기"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            </form>
          </div>
          ${e.line ? `<p class="ed-line sr">${br(e.line)}</p>` : ''}
        </div>
      </section>`;
  }

  function mountEnding(sec, data) {
    const e = data.ending || {};
    const forced = e.forced || '넵 가능합니다';
    const nEl = sec.querySelector('.ed-n');
    const noti = sec.querySelector('.ed-noti');
    const btn = sec.querySelector('.ed-reply');
    const chat = sec.querySelector('.ed-chat');
    const list = sec.querySelector('.ed-list');
    const form = sec.querySelector('.ed-input');
    const input = sec.querySelector('.ed-in');
    const field = sec.querySelector('.ed-field');
    const timers = new Set();
    let alive = true, phase = 'idle', idleT = 0;
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };

    // 받은 연락 숫자: 화면에 들어오면 0 부터 올라감
    let counted = false;
    const countUp = () => {
      const total = window.Counter ? Counter.value() : 0;
      if (reduce()) { nEl.textContent = total; return; }
      const t0 = performance.now();
      const step = (now) => {
        if (!alive) return;
        const k = Math.min(1, (now - t0) / FL.COUNT_MS);
        nEl.textContent = Math.round(total * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        if (en.target === nEl && !counted) { counted = true; countUp(); }
        if (en.target === noti && window.Counter) { Counter.hit(noti); App.ding?.('message'); }
      });
    }, { threshold: 0.6 });
    io.observe(nEl); io.observe(noti);
    // 글이 화면에 들어오면 떠오름
    const srs = [...sec.querySelectorAll('.sr')];
    const io2 = reduce() ? null : new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    srs.forEach((el) => (io2 ? io2.observe(el) : el.classList.add('in')));

    // 답장: 무엇을 쓰든 지워지고 "넵 가능합니다"
    const wait = (ms) => new Promise((res) => later(res, ms));
    async function takeOver() {
      if (phase !== 'typing') return;
      phase = 'auto';
      clearTimeout(idleT);
      input.readOnly = true;
      field.classList.add('focus');
      await wait(FL.REPLY_PAUSE);
      let chars = Array.from(input.value);
      while (chars.length && alive) { chars.pop(); input.value = chars.join(''); await wait(reduce() ? 0 : FL.REPLY_DEL_MS); }
      await wait(FL.REPLY_PAUSE);
      const want = Array.from(forced);
      for (let i = 1; i <= want.length && alive; i++) { input.value = want.slice(0, i).join(''); await wait(reduce() ? 0 : FL.REPLY_KEY_MS); }
      await wait(FL.REPLY_PAUSE);
      if (!alive) return;
      // 전송
      const b = document.createElement('div');
      b.className = 'ms ms--me on pop';
      b.textContent = forced;
      list.appendChild(b);
      input.value = '';
      form.classList.add('sent');
      sec.querySelector('.ed-send').classList.add('press');
      later(() => sec.querySelector('.ed-send').classList.remove('press'), 160);
      phase = 'sent';
      sec.removeAttribute('data-hint-off');
      later(() => {
        const r = document.createElement('p');
        r.className = 'ms ms--read on';
        r.textContent = e.read || '읽음';
        list.appendChild(r);
      }, FL.REPLY_READ_MS);
    }
    const armIdle = () => {
      clearTimeout(idleT);
      idleT = later(takeOver, input.value.length ? FL.REPLY_IDLE_MS : FL.REPLY_EMPTY_MS);
    };
    btn.addEventListener('click', () => {
      if (phase !== 'idle') return;
      phase = 'typing';
      btn.hidden = true;
      chat.hidden = false;
      sec.setAttribute('data-hint-off', '');
      input.focus({ preventScroll: true });
      field.classList.add('focus');
      armIdle();
    });
    input.addEventListener('input', () => { if (phase === 'typing') { field.classList.toggle('has', input.value.length > 0); armIdle(); } });
    form.addEventListener('submit', (ev) => { ev.preventDefault(); takeOver(); });

    return () => { alive = false; timers.forEach(clearTimeout); io.disconnect(); io2 && io2.disconnect(); };
  }

  /* ---------- 흐름 ---------- */
  /**
   * container 안에 [처음 나열] 부터 끝까지 그림.
   * opts.from : 처음 나열 바로 앞 장면의 끝 색 (대화 다음이면 '#000000', 없으면 흰 화면에서 시작)
   */
  function mount(container, data, opts = {}) {
    const ord = order(data);
    let stopD = () => {}, stopL = () => {}, stopE = () => {};

    // done(본 동물들) 상태에서 target 이야기부터 끝까지
    function tail(done, target) {
      let s = '';
      const seen = [...done];
      let t = target;
      for (let guard = 0; guard < 20; guard++) {
        s += window.Descent ? Descent.story(data, t) : '';
        if (!seen.includes(t)) seen.push(t);
        const next = ord.find((k) => !seen.includes(k));
        if (!next) { s += endingHTML(data, endTone(data, t)); break; }
        s += Lineup.hub(data, { first: next, done: seen, from: endTone(data, t) });
        t = next;
      }
      return s;
    }

    function wire() {
      stopD(); stopL(); stopE();
      stopD = window.Descent ? Descent.mount(container, data) : () => {};
      stopL = Lineup.mount(container, { onPick });
      const ed = container.querySelector('.ed');
      stopE = ed ? mountEnding(ed, data) : () => {};
    }

    // 나열에서 동물을 누름 → 그 아래를 고른 동물부터 다시 그리고, 저절로 그 이야기로 스크롤
    function onPick(sceneEl, key) {
      const done = (sceneEl.dataset.done || '').split('|').filter(Boolean);
      if (sceneEl.dataset.first !== key) {
        Lineup.setFirst(sceneEl, key, data);
        while (sceneEl.nextElementSibling) sceneEl.nextElementSibling.remove();
        sceneEl.insertAdjacentHTML('afterend', tail(done, key));
        wire();
      }
      Lineup.glide(sceneEl);
    }

    const first = ord[0];
    container.innerHTML = Lineup.intro(data, { first, from: opts.from || '' }) + (first ? tail([], first) : '');
    wire();
    return () => { stopD(); stopL(); stopE(); };
  }

  window.Flow = { mount, FL };
})();
