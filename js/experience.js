/* ------------------------------------------------------------
 * 외주 체험 (오프닝 확인창 '네' 다음 — 예전 A사 메시지 대화 자리)
 *   독자 = 디자이너. macOS 데스크톱 위 디자인 툴에서 포스터 시안을 만들고 보내는데,
 *   클라이언트 연락(알림·새벽 전화·부재중·마감 당김·glitch)이 계속 작업을 끊음.
 *   1 미션 → 2 1차 작업 → 3 2차 + 새벽 전화 → 4 3차 + 마감 D-3 + 부재중 10통
 *   → 5 의견을 말하면 glitch → 6 최종 제출과 정산(메시지 대화, 차단) → 7 결말(실제로 들은 말 + 동물 얼굴)
 *   이 장면은 클릭으로만 진행 (스크롤로 안 넘어감). 오른쪽 아래 '건너뛰기 ›' 는 7단계로 바로.
 *   7단계부터는 스크롤: 말이 한 줄씩 쌓이고 → 기존 검은 화면 두 문장(chat.outro) → 동물 나열
 *   문구·시간·개수는 data/people.js 의 "experience", 속도는 아래 EX 상수
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  const EX = {
    PROGRESS_AFTER: 5000,    // 1차: [시작] 뒤 첫 알림(얼마나 하셨죠?)까지 (ms)
    NOTE_HIDE: 9000,         // 보통 알림이 저절로 사라지기까지 (ms)
    NOTE_MAX: 3,             // 오른쪽 위 보통 알림을 최대 몇 개까지 겹칠지
    CONFIRM_AFTER: 900,      // 알림 뒤 [네][넵] 확인창이 뜨기까지 (ms)
    REF_NEXT: 1800,          // '레퍼런스…' 알림 뒤 3차 작업으로 넘어가기까지 (ms)
    CLOCK_TICK: 80,          // 메뉴바 시계 갱신 간격 (ms)
    CLOCK_SLOW: 0.5,         // 작업 중 시계가 흐르는 빠르기 (한 번 갱신에 몇 분)
    CLOCK_FAST: 5,           // 새벽 전화·최종 제출로 갈 때 빠르기 (한 번 갱신에 몇 분)
    RING_EVERY: 1700,        // 전화가 울리는(진동) 간격 (ms)
    QUOTE_MS: 2000,          // 전화를 받은 뒤 큰따옴표 문장이 떠 있는 시간 (ms)
    CONCEPT_AFTER: 1400,     // 작업 화면으로 돌아온 뒤 '새 컨셉' 알림까지 (ms)
    DEADLINE_AFTER: 1200,    // 3차 시작 뒤 마감 배지가 뜨기까지 (ms)
    DEADLINE_HOLD: 2600,     // 'D-30' 으로 보이다가 줄어들기 시작하기까지 (ms)
    DEADLINE_RUN: 1400,      // D-30 → D-3 으로 줄어드는 시간 (ms)
    MISSED_AFTER: 2200,      // 마감이 당겨진 뒤 부재중 전화가 쌓이기 시작하기까지 (ms)
    MISSED_GAP: [420, 90],   // 부재중 10통 사이 간격: 처음 → 마지막 (점점 빨라짐, ms)
    GLITCH_MS: 2800,         // glitch 문장이 떠 있는 시간 (ms)
    THREAD_TYPE_MS: 600,     // 메시지 대화: 상대 '…' 입력 중 시간 (ms)
    DEAD_HOLD: 2000,         // '차단되었습니다' 뒤 회색으로 멈춰 있는 시간 (ms)
    END_FADE: 1800,          // 결말: 화면이 검게 바뀌는 시간 (ms)
    END_CUE_AFTER: 2200,     // 결말 문장 뒤 '스크롤해서 계속 보기'가 뜨기까지 (ms)
    END_STEP_VH: 0.45,       // 결말: 말 한 줄이 쌓이는 데 필요한 스크롤 (화면 높이 배수)
    END_TAIL_VH: 0.9,        // 결말: 다 쌓인 뒤 다음 장면까지 남는 스크롤 (화면 높이 배수)
    COLORS: ['#ffffff', '#000000', '#8e8e93', '#1100ff'],   // 배경 색 칩 (흰·검정·회색·갑의 파랑)
    COLOR_NAMES: ['흰색', '검정', '회색', '파랑'],
    SIZE: [30, 260, 100],    // 그림 크기 조절 범위: 최소·최대·처음 (%)
    STAR_AT: [62, 22]        // 강제로 붙는 별 스티커 위치 (포스터 안 %, 왼쪽·위)
  };

  const { esc } = App;
  const br = (t) => String(t || '').split('\n').map(esc).join('<br>');
  const reduce = () => App.reduceMotion();
  const hm = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const fmtClock = (min) => {
    const m = ((Math.round(min) % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
    return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${mm}`;
  };

  const ICON_BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C6.8 4 3 7.2 3 11c0 2.2 1.3 4.2 3.4 5.4L6 20l3.6-2.2c.8.1 1.6.2 2.4.2 5.2 0 9-3.2 9-7S17.2 4 12 4z" fill="#fff"/></svg>';
  const ICON_CALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>';
  const ICON_PHONE = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>';
  const HANDLE = '<i class="ex-handle" aria-hidden="true"></i>';   // 고른 그림의 오른쪽 아래 크기 조절 점
  const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 L61 37 L96 37 L68 58 L78 92 L50 72 L22 92 L32 58 L4 37 L39 37 Z" fill="#ffd60a" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>';

  function mount(root, data) {
    const x = data.experience || {};
    const ev = x.events || {};
    const tl = x.tools || {};
    const cf = x.confirm || {};
    const clk = x.clock || {};
    const sender = x.sender || 'A사 담당자';
    const animals = data.animals || {};
    const face = (who) => { const a = animals[who] || {}; return a.avatar || (a.faces ? a.faces + 'meh.svg' : '') || a.icon || ''; };   // 얼굴 그림: avatar → 표정 세트(meh) → 전신
    const thread = (x.thread || []).filter(Boolean);
    const IP = (window.Descent && Descent.IPH) || {};   // 아이폰 아이콘 (js/descent.js)

    // 결말에 쌓일 말 (events 이름 순서대로)
    const endLines = (x.endingLines || Object.keys(ev)).map((k) => {
      if (k === 'thread:마지막') { const t = [...thread].reverse().find((i) => i.source); return t ? { text: t.text, source: t.source } : null; }
      const e = ev[k]; return e ? { text: e.line || e.text, source: e.source } : null;
    }).filter((l) => l && l.text);

    root.innerHTML = `
      <section class="ex" data-hint-off>
        <div class="ex-stage">
          <header class="ex-menubar" aria-hidden="true">
            <span class="ex-apple"></span><b>${esc(x.app || '시안.ai')}</b><span>파일</span><span>편집</span><span>보기</span><span>윈도우</span>
            <span class="ex-clock">${esc(fmtClock(hm(clk.start || '19:30')))}</span>
          </header>

          <div class="ex-deadline" aria-live="polite"><span>${esc((ev.deadline || {}).label || '마감')}</span> <b>D-${esc((ev.deadline || {}).from || 30)}</b></div>

          <div class="ex-win" role="application" aria-label="디자인 툴">
            <div class="ex-win-bar"><span class="ex-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="ex-title"></span></div>
            <div class="ex-win-body">
              <div class="ex-canvas">
                <div class="ex-poster" style="--bg:${EX.COLORS[0]}">
                  <span class="ex-obj ex-circle" role="button" tabindex="0" aria-label="동그라미 — 끌어서 옮기기, 모서리 점으로 크기 (키보드: 방향키, +/-)" style="--x:50%;--y:64%;--s:1">${HANDLE}</span>
                  <span class="ex-obj ex-ptitle" role="button" tabindex="0" aria-label="포스터 제목 — 끌어서 옮기기, 모서리 점으로 크기 (키보드: 방향키, +/-)" style="--x:50%;--y:30%;--s:1">${esc(x.poster || 'NEW SINGLE')}${HANDLE}</span>
                </div>
              </div>
              <div class="ex-tools">
                <span class="ex-tool ex-tool--drag">✥ ${esc(tl.drag || '제목을 끌어서 옮기기')}</span>
                <span class="ex-tool"><em>${esc(tl.color || '배경')}</em>
                  ${EX.COLORS.map((c, i) => `<button type="button" class="ex-chip${i === 0 ? ' on' : ''}" style="--c:${c}" data-c="${c}" aria-label="배경 ${EX.COLOR_NAMES[i]}"></button>`).join('')}
                </span>
                <!-- (예전: 아래 '제목 크기' 슬라이더 — 지금은 그림을 누르면 모서리 점으로 바로 크기 조절)
                <label class="ex-tool"><em>제목 크기</em><input class="ex-size" type="range"></label> -->
                <span class="ex-tool-gap"></span>
                <button type="button" class="ex-explain" hidden>${esc(tl.explain || '제 의도를 설명할게요')}</button>
                <button type="button" class="ex-send" disabled>${esc(tl.send || '시안 보내기')}</button>
              </div>
              <form class="ex-say" hidden>
                <input class="ex-say-in" type="text" placeholder="${esc(tl.placeholder || '')}" aria-label="의도 설명">
                <button type="submit" class="ex-say-go">${esc(tl.submit || '보내기')}</button>
              </form>
            </div>
            <div class="ex-mission" role="dialog" aria-label="미션">
              <p>${br(x.mission || '')}</p>
              <button type="button" class="ex-start">${esc(x.start || '시작')}</button>
            </div>
            <div class="ex-block" aria-hidden="true"></div>
          </div>

          <div class="ex-notes" aria-live="polite"></div>
          <div class="ex-missed" hidden>
            <button type="button" class="ex-clear">${esc((ev.missed || {}).clear || '모두 지우기')}</button>
            <div class="ex-missed-list"></div>
          </div>

          <div class="ex-alert-wrap" hidden>
            <div class="ex-alert" role="alertdialog" aria-labelledby="exAlertT">
              <span class="ex-alert-ic" aria-hidden="true">${ICON_BELL}</span>
              <p class="ex-alert-t" id="exAlertT"></p>
              <p class="ex-alert-s">${esc(sender)}</p>
              <div class="ex-alert-b">
                <button type="button" class="ex-yes">${esc(cf.yes || '네')}</button>
                <button type="button" class="ex-yes ex-yes--b">${esc(cf.yes2 || '넵')}</button>
              </div>
            </div>
          </div>

          <div class="ex-phone-wrap" hidden>
            <!-- 인물 이야기의 실사 아이폰(.dc-iph)과 같은 모양. 예전: 선으로 그린 .phone (#/call 화면과 같은 것) -->
            <div class="dc-iph ex-phone" role="group" aria-label="${esc(sender)} 전화 수신">
              <div class="dc-iph-screen">
                <div class="dc-iph-status" aria-hidden="true"><b>${esc(((ev.call || {}).time || '02:00').replace(/^0/, ''))}</b><i class="dc-iph-island"></i><span>${IP.signal || ''}${IP.wifi || ''}${IP.battery || ''}</span></div>
                <div class="dc-iph-in">
                  <p class="dc-iph-sub">휴대전화</p>
                  <p class="dc-iph-name">${esc(sender)}</p>
                  <div class="dc-iph-quick" aria-hidden="true"><span class="dc-iph-b"><i>${IP.alarm || ''}</i>알림</span><span class="dc-iph-b"><i>${IP.message || ''}</i>메시지</span></div>
                  <button type="button" class="dc-iph-slide ex-slide" aria-label="${esc((ev.call || {}).slide || '밀어서 받기')} (Enter)">
                    <span class="dc-iph-knob">${IP.phone || ICON_PHONE}</span><span class="dc-iph-lbl">${esc((ev.call || {}).slide || '밀어서 받기')}</span>
                  </button>
                </div>
                <i class="dc-iph-home" aria-hidden="true"></i>
              </div>
            </div>
          </div>

          <div class="ex-quote" hidden><blockquote>“${br((ev.call || {}).text || '')}”</blockquote></div>
          <div class="ex-glitch" hidden><p class="ex-gl-t" data-t="${esc((ev.shut || {}).text || '')}">${esc((ev.shut || {}).text || '')}</p></div>

          <div class="ex-msg" hidden>
            <div class="ex-msg-win">
              <header class="ex-msg-head"><span class="ex-msg-ava" aria-hidden="true">${esc(sender.charAt(0))}</span><span>${esc(sender)}</span>
                <p class="ch-tap on">${esc(x.tapHint || '화면을 클릭해서 대화를 확인해보세요!')}</p></header>
              <div class="ex-msg-list" role="log" aria-live="polite">
                ${thread.map((t) => {
                  if (t.type === 'time') return `<p class="ms ms--time">${esc(t.text)}</p>`;
                  if (t.type === 'read') return `<p class="ms ms--read">${esc(t.text || '읽음')}</p>`;
                  if (t.type === 'system') return `<p class="ms ex-msg-sys">${esc(t.text)}</p>`;
                  return `<div class="ms ms--${t.type === 'me' ? 'me' : 'them'}">${esc(t.text)}</div>`;
                }).join('')}
                <div class="ms ms--typing" aria-hidden="true"><i></i><i></i><i></i></div>
              </div>
            </div>
          </div>

          <div class="ex-end" aria-live="polite">
            <p class="ex-end-t">${br(x.ending || '')}</p>
            <ol class="ex-end-list">
              ${endLines.map((l) => `<li><p>${esc(l.text)}</p>${face(l.source) ? `<img src="${esc(face(l.source))}" alt="${esc(l.source)}" data-ph>` : `<span class="ex-end-who">${esc(l.source || '')}</span>`}</li>`).join('')}
            </ol>
            <div class="ex-end-cue">${window.UI ? UI.cue(x.cue || '스크롤해서 계속 보기', '↓', 'is-dark') : ''}</div>
          </div>

          <button type="button" class="ex-skip">${esc(x.skip || '건너뛰기 ›')}</button>
        </div>
      </section>
      <div class="ex-after" hidden></div>`;

    const $ = (s) => root.querySelector(s);
    const scene = $('.ex'), stage = $('.ex-stage');
    const win = $('.ex-win'), title = $('.ex-title'), poster = $('.ex-poster'), ptitle = $('.ex-ptitle');
    const sendBtn = $('.ex-send'), explainBtn = $('.ex-explain'), sayForm = $('.ex-say'), sayIn = $('.ex-say-in');
    const notes = $('.ex-notes'), missedBox = $('.ex-missed'), missedList = $('.ex-missed-list');
    const alertWrap = $('.ex-alert-wrap'), alertT = $('.ex-alert-t');
    const phoneWrap = $('.ex-phone-wrap'), phone = $('.ex-phone');
    const quote = $('.ex-quote'), glitch = $('.ex-glitch'), msg = $('.ex-msg');
    const end = $('.ex-end'), endItems = [...root.querySelectorAll('.ex-end-list li')];
    const deadline = $('.ex-deadline'), clockEl = $('.ex-clock');
    const after = $('.ex-after');

    /* ---- 타이머 ---- */
    let alive = true;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, reduce() ? Math.min(ms, 300) : ms); timers.add(t); return t; };
    const clearAll = () => { timers.forEach(clearTimeout); timers.clear(); };

    /* ---- 받은 연락 + 진동 ---- */
    const buzz = (el, type = 'message', j = 0, k = 1) => {
      window.Counter && Counter.hit(el);
      if (type === 'message') App.ding && App.ding('message');
      if (window.Sound) Sound.buzz(Sound.plan(type, j, k), el, type === 'call' ? stage : null);
    };

    /* ---- 파일명 ---- */
    let ver = 1;
    const setVer = (v) => { ver = v; title.textContent = `${x.file || '포스터_시안'}_${v}차.ai`; };
    setVer(1);

    /* ---- 시계 ---- */
    let cm = hm(clk.start || '19:30'), ct = cm, cspeed = EX.CLOCK_SLOW, cdone = null;
    const toMin = (s) => { let m = hm(s); while (m < hm(clk.start || '19:30')) m += 1440; return m; };
    const clockTimer = setInterval(() => {
      if (cm >= ct) return;
      cm = Math.min(ct, cm + cspeed);
      clockEl.textContent = fmtClock(cm);
      if (cm >= ct && cdone) { const f = cdone; cdone = null; f(); }
    }, EX.CLOCK_TICK);
    const clockTo = (min, speed, done) => { ct = Math.max(ct, min); cspeed = speed; cdone = done || null; if (reduce()) { cm = ct; clockEl.textContent = fmtClock(cm); if (done) { cdone = null; done(); } } };

    /* ---- 작업 막기 ---- */
    let blocks = 0;
    const block = (on) => { blocks = Math.max(0, blocks + (on ? 1 : -1)); win.classList.toggle('is-blocked', blocks > 0); win.inert = blocks > 0; };

    /* ---- 포스터 도구: 제목·동그라미·별 모두 누르면 선택 → 끌어서 옮기기, 오른쪽 아래 점을 끌면 크기 ---- */
    const num = (el, k) => parseFloat(el.style.getPropertyValue(k)) || 0;
    const setPos = (el, px, py) => { el.style.setProperty('--x', `${Math.max(4, Math.min(96, px))}%`); el.style.setProperty('--y', `${Math.max(4, Math.min(96, py))}%`); };
    const setSize = (el, v) => el.style.setProperty('--s', Math.max(EX.SIZE[0] / 100, Math.min(EX.SIZE[1] / 100, v)).toFixed(3));
    const select = (el) => poster.querySelectorAll('.ex-obj').forEach((o) => o.classList.toggle('sel', o === el));
    let drag = null;
    poster.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.ex-obj');
      if (!el) { select(null); return; }
      select(el); e.preventDefault();
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      drag = e.target.closest('.ex-handle')
        ? { el, mode: 'size', cx, cy, d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, s0: num(el, '--s') || 1 }
        : { el, mode: 'move' };
      poster.setPointerCapture(e.pointerId);
      el.classList.add('is-drag');
    });
    poster.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (drag.mode === 'size') { setSize(drag.el, drag.s0 * Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0); return; }
      const r = poster.getBoundingClientRect();
      setPos(drag.el, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    });
    const dragEnd = () => { if (drag) drag.el.classList.remove('is-drag'); drag = null; };
    poster.addEventListener('pointerup', dragEnd); poster.addEventListener('pointercancel', dragEnd);
    poster.addEventListener('focusin', (e) => { const el = e.target.closest('.ex-obj'); if (el) select(el); });
    poster.addEventListener('keydown', (e) => {
      const el = e.target.closest('.ex-obj'); if (!el) return;
      const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
      if (d) { e.preventDefault(); setPos(el, num(el, '--x') + d[0], num(el, '--y') + d[1]); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); setSize(el, num(el, '--s') + 0.1); }
      else if (e.key === '-') { e.preventDefault(); setSize(el, num(el, '--s') - 0.1); }
    });
    root.querySelectorAll('.ex-chip').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('.ex-chip').forEach((c) => c.classList.toggle('on', c === b));
      poster.style.setProperty('--bg', b.dataset.c);
      poster.classList.toggle('is-dark', b.dataset.c !== '#ffffff' && b.dataset.c !== '#8e8e93');
    }));

    /* ---- 알림 (오른쪽 위 macOS 배너) ---- */
    const noteHTML = (who, text, type) => `
      <span class="ex-note-ic" aria-hidden="true">${type === 'call' ? ICON_CALL : ICON_BELL}</span>
      <span class="ex-note-tx"><span class="ex-note-row"><b>${esc(who)}</b><time>지금</time></span><span class="ex-note-m">${esc(text)}</span></span>
      <button type="button" class="ex-note-x" aria-label="알림 닫기">×</button>`;
    function notify(e) {
      if (!e || !e.text) return null;
      const n = document.createElement('div');
      n.className = 'ex-note'; n.setAttribute('role', 'status');
      n.innerHTML = noteHTML(e.sender || sender, e.text, 'message');
      notes.prepend(n);
      while (notes.children.length > EX.NOTE_MAX) notes.lastElementChild.remove();
      requestAnimationFrame(() => n.classList.add('on'));
      buzz(n, 'message');
      later(() => n.remove(), EX.NOTE_HIDE);
      return n;
    }
    notes.addEventListener('click', (e) => { const b = e.target.closest('.ex-note-x'); if (b) b.closest('.ex-note').remove(); });

    /* ---- [네][넵] 확인창 ---- */
    let onYes = null;
    function confirm(text, next) {
      alertT.textContent = text; onYes = next;
      alertWrap.hidden = false; block(true);
      setTimeout(() => alertWrap.querySelector('.ex-yes').focus({ preventScroll: true }), 50);
    }
    alertWrap.addEventListener('click', (e) => {
      if (!e.target.closest('.ex-yes')) return;
      alertWrap.hidden = true; block(false);
      const f = onYes; onYes = null; if (f) f();
    });

    /* ---- 진행 ---- */
    let step = 1;
    const enableSend = (on = true) => { sendBtn.disabled = !on; };

    // 1 → 2: 미션 [시작]
    $('.ex-start').addEventListener('click', () => {
      $('.ex-mission').hidden = true; step = 2;
      clockTo(toMin('21:00'), EX.CLOCK_SLOW);
      later(() => { notify(ev.progress); enableSend(); }, EX.PROGRESS_AFTER);
    });
    setTimeout(() => alive && $('.ex-start').focus({ preventScroll: true }), 400);

    sendBtn.addEventListener('click', () => {
      if (sendBtn.disabled) return;
      enableSend(false);
      if (step === 2) {   // 1차 보냄 → '다시 해주세요.'
        notify(ev.redo);
        later(() => confirm((ev.redo || {}).text || '', toStep3), EX.CONFIRM_AFTER);
      } else if (step === 3) {   // 2차 보냄 → '레퍼런스 대체…' 는 알림만 (대답할 말이 아니라서 [네][넵] 창 없음)
        notify(ev.reference);
        later(toStep4, EX.REF_NEXT);
        // (예전: later(() => confirm((ev.reference || {}).text || '', toStep4), EX.CONFIRM_AFTER);)
      } else if (step === 4) {   // 3차: 설명하지 않고 보내도 glitch
        shut();
      } else if (step === 6) {
        openThread();
      }
    });

    // 3: 2차 작업 + 새벽 전화
    function toStep3() {
      step = 3; setVer(2);
      clockTo(toMin(clk.call || '02:00'), EX.CLOCK_FAST, ring);
    }
    let ringT = 0;
    function ring() {
      if (!alive || step !== 3) return;
      phoneWrap.hidden = false; block(true);
      phone.classList.toggle('ring', !reduce());
      const one = () => { if (window.Sound) Sound.buzz(Sound.plan('call'), phone, stage); };
      window.Counter && Counter.hit(phone);
      one(); ringT = setInterval(one, EX.RING_EVERY);
      setTimeout(() => alive && phone.querySelector('.ex-slide').focus({ preventScroll: true }), 300);
    }
    function answered() {
      clearInterval(ringT); window.Sound && Sound.stop();
      phoneWrap.hidden = true; quote.hidden = false;
      later(() => {
        quote.hidden = true; block(false);
        clockTo(toMin('02:40'), EX.CLOCK_SLOW);
        later(() => { notify(ev.concept); addStar(); enableSend(); }, EX.CONCEPT_AFTER);
      }, EX.QUOTE_MS);
    }
    // 밀어서 받기: 동그란 버튼을 끝까지 밀어야 받음 (키보드는 Enter/Space)
    (() => {
      const slide = phone.querySelector('.ex-slide'), knob = phone.querySelector('.dc-iph-knob');
      let dragging = false, x0 = 0, a = 0, done = false;
      const set = (v) => { a = Math.max(0, Math.min(1, v)); slide.style.setProperty('--ans', a.toFixed(3)); };
      const complete = () => { if (done) return; done = true; slide.classList.remove('is-drag'); set(1); setTimeout(answered, 260); };
      knob.addEventListener('pointerdown', (e) => { if (done) return; dragging = true; x0 = e.clientX; knob.setPointerCapture(e.pointerId); slide.classList.add('is-drag'); e.preventDefault(); });
      knob.addEventListener('pointermove', (e) => { if (!dragging) return; const span = slide.clientWidth - knob.offsetWidth; set((e.clientX - x0) / (span || 1)); });
      const up = () => { if (!dragging) return; dragging = false; slide.classList.remove('is-drag'); if (a >= 0.85) complete(); else set(0); };
      knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
      slide.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); complete(); } });
    })();
    function addStar() {
      const s = document.createElement('span');
      s.className = 'ex-obj ex-star'; s.innerHTML = STAR + HANDLE;   // 별도 고르고 옮기고 키울 수 있음
      s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', '별 스티커 — 끌어서 옮기기, 모서리 점으로 크기');
      s.style.cssText = `--x:${EX.STAR_AT[0]}%;--y:${EX.STAR_AT[1]}%;--s:1`;
      poster.appendChild(s);
    }

    // 4: 3차 + 마감 당겨짐 + 부재중 10통
    function toStep4() {
      step = 4; setVer(3);
      clockTo(toMin('03:30'), EX.CLOCK_SLOW);
      const dl = ev.deadline || {}, from = Number(dl.from) || 30, to = Number(dl.to) || 3;
      const num = deadline.querySelector('b');
      later(() => {
        deadline.classList.add('on'); buzz(deadline, 'message');
        later(() => {
          const t0 = performance.now();
          deadline.classList.add('hot');
          const run = (now) => {
            if (!alive) return;
            const k = reduce() ? 1 : Math.min(1, (now - t0) / EX.DEADLINE_RUN);
            num.textContent = 'D-' + Math.round(from + (to - from) * (1 - Math.pow(1 - k, 2)));
            if (k < 1) requestAnimationFrame(run);
            else { if (window.Sound) Sound.buzz(Sound.plan('message'), deadline); later(missed, EX.MISSED_AFTER); }
          };
          requestAnimationFrame(run);
        }, EX.DEADLINE_HOLD);
      }, EX.DEADLINE_AFTER);
    }
    function missed() {
      const m = ev.missed || {}, k = Math.max(1, Number(m.count) || 10);
      missedBox.hidden = false; block(true);
      let j = 0;
      const one = () => {
        if (!alive) return;
        const n = document.createElement('div');
        n.className = 'ex-note ex-note--call on'; n.setAttribute('role', 'status');
        n.style.setProperty('--i', j);
        n.innerHTML = noteHTML(m.sender || '대표님', m.text || '부재중 전화', 'call');
        missedList.appendChild(n);
        buzz(n, 'call', j, k);
        j++;
        if (j < k) later(one, EX.MISSED_GAP[0] + (EX.MISSED_GAP[1] - EX.MISSED_GAP[0]) * (j / (k - 1)));
        else missedBox.querySelector('.ex-clear').focus({ preventScroll: true });
      };
      one();
      missedBox._total = k;
      missedBox._count = () => j;
    }
    function missedCheck() {
      if (missedList.children.length || (missedBox._count && missedBox._count() < missedBox._total)) return;
      missedBox.hidden = true; block(false);
      window.Sound && Sound.stop();
      explainBtn.hidden = false; enableSend();
      explainBtn.focus({ preventScroll: true });
    }
    missedBox.addEventListener('click', (e) => {
      if (e.target.closest('.ex-clear')) {
        if (missedBox._count() < missedBox._total) return;   // 다 쌓일 때까지는 못 지움
        missedList.innerHTML = ''; missedCheck(); return;
      }
      const b = e.target.closest('.ex-note-x');
      if (b) { b.closest('.ex-note').remove(); missedCheck(); }
    });

    // 5: 의견을 말하려 하면 → glitch
    explainBtn.addEventListener('click', () => { sayForm.hidden = false; sayIn.focus({ preventScroll: true }); });
    sayForm.addEventListener('submit', (e) => { e.preventDefault(); if (step === 4) shut(); });
    function shut() {
      if (step !== 4) return;
      step = 5; enableSend(false);
      sayForm.hidden = true; explainBtn.hidden = true; sayIn.value = '';
      glitch.hidden = false; block(true);
      glitch.classList.toggle('run', !reduce());
      if (window.Sound) Sound.buzz(Sound.plan('message'), glitch);
      window.Counter && Counter.hit(glitch);
      later(() => { glitch.hidden = true; glitch.classList.remove('run'); block(false); toStep6(); }, EX.GLITCH_MS);
    }

    // 6: 최종 제출과 정산
    function toStep6() {
      step = 6; setVer(4);
      sendBtn.textContent = tl.final || '최종 보내기';
      clockTo(toMin(clk.final || '04:20'), EX.CLOCK_FAST);
      enableSend(); sendBtn.focus({ preventScroll: true });
    }
    const tms = [...msg.querySelectorAll('.ex-msg-list > .ms:not(.ms--typing)')];
    let ti = 0, tbusy = false;
    function openThread() {
      step = 7; title.textContent = `${x.file || '포스터_시안'}_최종.ai`;
      msg.hidden = false; block(true);
      threadNext();
      msg.focus && msg.setAttribute('tabindex', '0');
      setTimeout(() => alive && msg.focus({ preventScroll: true }), 100);
    }
    async function threadNext() {
      if (tbusy || ti >= tms.length) return;
      tbusy = true;
      while (ti < tms.length && tms[ti].classList.contains('ms--time')) tms[ti++].classList.add('on', 'pop');
      const m = tms[ti];
      if (m && m.classList.contains('ms--them')) {
        const ty = msg.querySelector('.ms--typing');
        ty.classList.add('on'); await new Promise((r) => later(r, EX.THREAD_TYPE_MS)); ty.classList.remove('on');
      }
      if (m) {
        m.classList.add('on', 'pop'); ti++;
        if (m.classList.contains('ms--them')) buzz(m, 'message');
        if (tms[ti] && tms[ti].classList.contains('ms--read')) { await new Promise((r) => later(r, 500)); tms[ti++].classList.add('on', 'pop'); }
        if (m.classList.contains('ex-msg-sys')) {   // 차단 → 창이 회색으로 죽고 멈춤
          msg.classList.add('dead');
          later(ending, EX.DEAD_HOLD);
        }
      }
      tbusy = false;
    }
    msg.addEventListener('click', () => { if (!msg.classList.contains('dead')) threadNext(); });
    msg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !msg.classList.contains('dead')) { e.preventDefault(); threadNext(); } });

    // 7: 결말 — 검게 → 문장 → (스크롤) 말이 한 줄씩 + 동물 얼굴 → 기존 검은 화면 두 문장 → 동물 나열
    let ended = false, stopAfter = null;
    function ending() {
      if (ended) return;
      ended = true; step = 7;
      clearAll(); clearInterval(ringT); window.Sound && Sound.stop();
      [phoneWrap, quote, glitch, alertWrap, missedBox].forEach((el) => { el.hidden = true; });
      stage.classList.add('is-end');
      $('.ex-skip').hidden = true;
      scene.style.height = `${(1 + endItems.length * EX.END_STEP_VH + EX.END_TAIL_VH) * 100}vh`;
      later(() => stage.classList.add('is-cue'), EX.END_FADE + EX.END_CUE_AFTER);
      after.hidden = false;
      // 기존 검은 화면 두 문장(chat.outro → outro2) + 동물 나열은 scenes.js 의 대화 장면에서 '대화 없이' 가져옴
      stopAfter = window.Scenes && Scenes.mountOutro ? Scenes.mountOutro(after, data) : null;
      onScroll();
    }
    $('.ex-skip').addEventListener('click', ending);

    function onScroll() {
      if (!ended) return;
      const r = scene.getBoundingClientRect();
      const span = Math.max(1, scene.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / span));
      const used = endItems.length * EX.END_STEP_VH / (endItems.length * EX.END_STEP_VH + EX.END_TAIL_VH);
      const shown = Math.floor((p / used) * endItems.length + 0.15);
      endItems.forEach((li, i) => li.classList.toggle('on', i < shown));
      stage.classList.toggle('cue-off', p > 0.02);
      stage.classList.toggle('has-lines', shown > 0);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    if (window.Counter) Counter.show();

    return () => {
      alive = false;
      clearAll(); clearInterval(clockTimer); clearInterval(ringT);
      window.Sound && Sound.stop();
      window.removeEventListener('scroll', onScroll);
      if (stopAfter) stopAfter();
    };
  }

  window.Experience = { mount, EX };
})();
