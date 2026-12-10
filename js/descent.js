/* ------------------------------------------------------------
 * 인물 이야기 — 하강 구조
 *   data/people.js 의 "descents" 에서 한 인물씩 그림 (Descent.story). 순서는 js/flow.js 가 정함.
 *   인물마다 자기 건물: 지상(1F)에서 시작해 스크롤할수록 지하로 내려감.
 *   - 층이 바뀔 때 화면 폭 전체의 얇은 검은 막대 "B1  제목"
 *   - 오른쪽 위 세로 단면도: 칸을 누르면 그 층으로 이동 (휴대폰은 가로 점)
 *   - 배경: 각 층의 tone 색으로 스크롤에 따라 조금씩 어두워짐, 어두우면 글자가 흰색으로
 * 모든 내용은 스크롤만으로 보임. 시간 기반 애니메이션은 '등장'에만 쓰고,
 * 장면 연출(calendar · call · break · code · question)은 스크롤 위치에 연동.
 * ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ===== 조절용 상수 ===== */
  const DC = {
    DARK_AT: 0.45,           // 배경 밝기(0~1)가 이보다 낮으면 글자를 흰색으로
    BG_SAMPLE: 0.5,          // 배경색을 정할 기준점 (화면 위에서부터 비율)
    FLOOR_AT: 0.5,           // 층 표시가 바뀌는 기준점 (화면 위에서부터 비율)
    SAY_MIN: 320,            // 말풍선 "•••" 최소 시간 (ms)
    SAY_PER_CHAR: 5,         // 글자 수마다 더해지는 시간 (ms)
    SAY_MAX: 850,            // 말풍선 "•••" 최대 시간 (ms)
    SAY_FAST: 90,            // 여러 말풍선이 한꺼번에 보일 때 간격 (ms)
    ALERT_SEEN: 0.9,         // alert: 맥 화면이 이만큼(비율) 화면 안에 들어오면 '띠링'
    ALERT_DELAY: 350,        // alert: 화면이 다 보이고 나서 알림이 뜨기까지 (ms)
    CAL_STEP: 0.6,           // calendar: 날짜 한 칸 넘어가는 데 필요한 스크롤 (화면 높이 비율)
    SHOW_TAGS: false,        // tag(작은 정보 라벨 '받지 못한 돈 | 잔금 …')를 화면에 보일지. false = 전부 숨김 (데이터는 people.js 에 그대로)
    SAY_LONG: 20,            // say(파란 화면): 글자 수가 이보다 많으면 작은 글씨로 (긴 문장은 크게 쓰면 눈이 아픔)
    ELEV_VH: 3.6,            // elevator: 엘리베이터 장면 길이 (화면 높이의 몇 배)
    ELEV_DARK: [0.02, 0.16], // elevator: ① 앞 인용 뒤로 화면이 까맣게 사라지는 구간
    ELEV_CUE: [0.16, 0.3],   // elevator: ② 까만 화면 아래 '스크롤해서 계속 보기'가 떠 있는 구간
    ELEV_LIT: [0.22, 0.32],  // elevator: ③ 어둠 속에서 엘리베이터 문과 위쪽 전광판이 서서히 보이는 구간
    ELEV_COUNT: [0.32, 0.74], // elevator: ④ 전광판 숫자가 1 → 목표 층으로 올라가는 구간
    ELEV_OPEN: [0.8, 0.95],  // elevator: ⑤ 양옆 문이 열리며 밝은 층이 나오는 구간
    ELEV_CUE_TEXT: '스크롤해서 계속 보기',   // ② 안내 문구 (휴대폰은 UI 의 HINT_TEXT_TOUCH)
    COMPARE_VH: 2.4,         // compare: 비교표 장면 길이. 이 안에서 한 줄씩 채워짐
    COMPARE_ROWS: [0.1, 0.75], // compare: 첫 줄 ~ 마지막 줄이 채워지는 구간
    DEADLINE_VH: 2.4,        // deadline: '엔터사에서 본 마감' 장면 길이
    DEADLINE_MOVE: [0.2, 0.7], // deadline: 마감선이 며칠 뒤로 스르륵 옮겨지는 구간
    UP_SPACE: 0.12,          // up(외전): 층이 하나 오를 때마다 본문 폭·위아래 여백이 늘어나는 비율 (0.12 = 12%)
    MONTH_VH: 4.2,           // calendar(월간 보기): 장면 전체 길이 (화면 높이의 몇 배). 길수록 단계마다 오래 머묾
    MONTH_AT: [0.2, 0.42, 0.66],   // calendar(월간 보기): ② 계약일 ③ 설날 ④ 다음 날 이 시작되는 지점 (0~1)
    MONTH_PAINT_MS: 220,     // calendar(월간 보기): 연휴 칸이 왼쪽부터 하나씩 파랗게 칠해지는 간격 (ms)
    MONTH_WEEK: ['일', '월', '화', '수', '목', '금', '토'],   // 요일 줄
    CALL_VH: 3.6,            // call: 장면 길이 (화면 높이 배수)
    CALL_BLINKS: [[0.04, 0.08], [0.12, 0.16], [0.2, 0.23]],   // call: 화면이 깜박이는 구간들
    CALL_DARK: [0.14, 0.28], // call: 배경이 새벽처럼 어두워지는 구간
    CALL_BLUR: [0.22, 0.42], // (사용 안 함) 예전: 화면이 흐려지는 구간
    CALL_BLUR_PX: 6,         // (사용 안 함) 예전: 흐려졌을 때 blur(px)
    CALL_PHONE: [0.24, 0.36],// call: 아이폰 수신 화면이 뜨는 구간 (뜬 뒤엔 울림)
    CALL_ANSWER: [0.5, 0.6], // call: '밀어서 받기'가 밀리며 전화를 받는 구간 (버튼을 눌러도 받음)
    CALL_QUOTE: [0.66, 0.78],// call: 폰 아래 이탤릭 인용이 떠오르는 구간
    BREAK_VH: 2.8,           // break: 장면 길이 (화면 높이 배수)
    BREAK_RANGE: [0.08, 0.85], // break: 깨지기 시작 ~ 다 깨짐
    BREAK_MOVE: 90,          // break: 요소가 어긋나는 최대 거리(px)
    BREAK_ROT: 16,           // break: 요소가 기우는 최대 각도(deg)
    CODE_LINE_VH: 0.9,       // code: 대사 한 줄당 스크롤 (화면 높이 배수)
    QUESTION_VH: 2.2,        // question: 장면 길이 (화면 높이 배수)
    QUESTION_ANSWER: [0.4, 0.6], // question: 답이 떠오르는 구간
    FADE_VH: 1.6,            // fade: 어두워지는 구간 기본 길이 (화면 높이 배수)
    // --- 판다 이야기에서 새로 쓰는 장면 ---
    CHAP_NUM: false,         // 구간 제목 앞 번호(1. 2. 3. …): false = 안 붙임 (층 이름 B1·B2…가 대신)
    GLITCH_VH: 2.4,          // glitch: 장면 길이 (화면 높이 배수)
    GLITCH_STRIPS: 14,       // glitch: 글자를 가로로 몇 줄로 잘라서 밀지
    GLITCH_STEPS: 70,        // (사용 안 함) 예전: 스크롤에 따라 모양이 바뀌던 횟수. 지금은 화면이 보이는 동안 저절로 지직거림
    GLITCH_BURST_MS: [250, 700],  // glitch: 한 번 지직거리는 시간 (최소~최대, ms)
    GLITCH_CALM_MS: [350, 1300],  // glitch: 지직거림 사이에 멀쩡히 보이는 시간 (최소~최대, ms)
    GLITCH_TICK_MS: [50, 120],    // glitch: 지직거리는 동안 모양이 바뀌는 간격 (ms)
    GLITCH_CUE_HIDE: 0.8,    // glitch: 오른쪽 아래 '스크롤하기 ↓'가 사라지는 지점 (장면 안 비율)
    GLITCH_SHIFT: 70,        // glitch: 줄이 옆으로 밀리는 최대 거리(px, 화면 폭 1200px 기준 — 좁은 화면은 비율대로 줄어듦)
    GLITCH_JIT_MS: 90,       // glitch: 순간 떨림 길이 (ms)
    FILES_STEP: 0.22,        // files: 파일 하나 떠오르는 데 필요한 스크롤 (화면 높이 비율)
    INBOX_MAX: 20,           // inbox: 메시지는 이 개수까지만 쌓이고 멈춤 (빨간 숫자도 여기서 멈춤)
                             //        items 가 이보다 적으면 more 문구로 채움
    INBOX_STEP: 0.13,        // inbox: 메시지 한 줄 쌓이는 데 필요한 스크롤
    INBOX_ASK: 0.22,         // inbox: '클릭하시겠습니까?' 창이 뜨는 지점 (장면 안 비율)
    INBOX_BONUS_MS: [260, 60], // inbox: 확인을 누른 뒤 메시지가 쌓이는 간격 (처음 → 가장 빠를 때, ms)
    INBOX_BONUS_KEEP: 40,    // (사용 안 함) 예전: 보너스 메시지를 끝없이 쌓을 때 남겨둘 수
    INBOX_CUE: '밑으로 스크롤하기', // inbox: 다 차면 창 아래에 뜨는 안내
    CALL_END_TEXT: '전화를 끊을 수 없습니다.', // call: 빨간 끊기 버튼을 누를 때마다 쌓이는 문구 (블록의 "endText" 로 바꿀 수 있음)
    CALL_LOG_MAX: 7,         // call: 그 문구를 최대 몇 줄까지 쌓을지 (넘으면 위부터 사라짐. 모바일은 CSS 에서 3줄)
    MAP_JUMP_MS: 1200,       // 단면도: 층을 눌렀을 때 그 층까지 스크롤하는 시간 (ms)
    THREAD_STEP: 0.32,       // thread: 대화 한 줄 넘어가는 데 필요한 스크롤
    THREAD_TAP: '화면을 클릭해서 대화를 확인해보세요!', // thread: 이름 아래 작은 안내 (앞 A사 대화와 같은 문구. 블록의 "tapHint" 로 바꿀 수 있음)
    THREAD_KEY_MS: 55,       // thread: 클릭했을 때 내 말이 입력창에 한 글자씩 쳐지는 간격 (ms)
    THREAD_SEND_MS: 280,     // thread: 다 친 뒤 [보내기] 누르기까지 (ms)
    THREAD_TYPING_MS: 900,   // thread: 상대 말 전에 '…' 입력 중 표시가 보이는 시간 (ms)
    THREAD_AFTER_MS: 550,    // thread: 내 말 뒤 '안 읽음'·'무응답' 이 붙기까지 (ms)
    THREAD_CLICK_MS: 450,    // thread: 클릭한 만큼 스크롤도 같이 옮기는 시간 (ms)
    FLIP_STEP: 0.12,         // calendar(flip): 달력 한 장 넘어가는 데 필요한 스크롤 (누르지 않아도 스크롤로 넘어감. 예전 0.24)
    FLIP_TAIL: 0.4,          // calendar(flip): 마지막 장(문장)이 보인 뒤 다음으로 넘어가기까지 남는 스크롤 (예전 0.8)
    FLIP_CLICK_MS: 450,      // calendar(flip): 달력을 누르면 그 장 위치까지 화면도 같이 스크롤되는 시간 (ms)
    FLIP_ANGLE: 110,         // calendar(flip): 한 장이 위로 넘어갈 때 접히는 각도(deg)
    CLOSE_VH: 3.4,           // close: 장면 길이 (화면 높이 배수)
    CLOSE_SHUT: [0.04, 0.3], // close: 천장과 바닥이 맞닿는 구간
    CLOSE_LINES: [0.36, 0.86], // close: 정리 문장들이 한 줄씩 떠오르는 구간
    MAP_ROW: 26,             // 단면도: 층 한 칸 높이(px, 모바일은 CSS 에서 줄어듦)
    MAP_PEEK_MS: 1800        // (사용 안 함) 예전: 모바일 단면도가 층이 바뀔 때만 잠깐 보이던 시간 (ms)
  };

  const esc = (s) => App.esc(s);
  const br = (t) => String(t ?? '').split('\n').map(esc).join('<br>');

  /* 용어 표시: term 블록이 있는 단어는 본문에 처음 나올 때 파란색으로 */
  let termLeft = [];
  function tx(t) {
    let h = br(t);
    termLeft = termLeft.filter((w) => {
      const e = esc(w), i = h.indexOf(e);
      if (i < 0) return true;
      h = h.slice(0, i) + `<em class="dc-word" role="button" tabindex="0" aria-expanded="false" data-term="${e}">${e}</em>` + h.slice(i + e.length);
      return false;
    });
    return h;
  }
  const reduce = () => App.reduceMotion();
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const seg = (p, [a, b]) => clamp01((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);   // 부드럽게 시작·끝
  const noteIcon = (kind) => (App.ICONS || {})[kind === 'call' ? 'call' : 'message'] || '';

  /* ---------- 층 번호: "1F" → 1, "B1" → -1 ---------- */
  const floorNum = (f) => {
    const s = String(f || '').trim().toUpperCase();
    let m = /^B(\d+)$/.exec(s); if (m) return -Number(m[1]);
    m = /^(\d+)F$/.exec(s); return m ? Number(m[1]) : null;
  };
  const floorName = (n) => (n > 0 ? `${n}F` : `B${-n}`);
  const below = (n) => (n - 1 === 0 ? -1 : n - 1);

  /* ---------- 색 ---------- */
  const hex = (c) => {
    let s = String(c || '#ffffff').replace('#', '');
    if (s.length === 3) s = s.split('').map((x) => x + x).join('');
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) || 0);
  };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

  /* ---------- 얼굴 ---------- */
  function avatar(d, face) {
    const src = d.faces ? d.faces + (face || 'meh') + '.svg' : (d.avatar || d.icon || '');
    return `<span class="dc-av" aria-hidden="true"><i>${esc((d.name || d.who || '?').charAt(0))}</i>${src ? `<img src="${esc(src)}" alt="" data-ph>` : ''}</span>`;
  }

  /* ================= 블록 ================= */
  function talk(d, b, first) {
    return `
      <div class="dc-tk sr${first ? ' first' : ''}${b.clear ? ' dc-clear' : ''}">
        ${avatar(d, b.face)}
        <div class="dc-tk-col">
          ${first ? `<span class="dc-tk-name">${esc(d.name || d.who)}</span>` : ''}
          <p class="dc-bub"><span class="dc-tk-txt">${tx(b.text)}</span></p>
        </div>
      </div>`;
  }

  // Finder 문서 아이콘 (흑백 + 작은 라벨)
  const FILE_ICON = '<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M6 2h36l16 16v58a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#fff" stroke="#c9c9ce" stroke-width="2"/><path d="M42 2v14a2 2 0 0 0 2 2h14" fill="#f2f2f4" stroke="#c9c9ce" stroke-width="2"/><rect x="14" y="40" width="36" height="20" rx="3" fill="#111"/><text x="32" y="55" text-anchor="middle" font-family="-apple-system,Helvetica,Arial" font-size="13" font-weight="700" fill="#fff">AI</text></svg>';
  // 법원 건물 (임시 그림: 납작한 회색 면)
  const COURT_SVG = '<svg class="dc-court-bd" viewBox="0 0 400 260" aria-hidden="true"><path d="M200 18 372 78H28Z" fill="#cfcfd2"/><rect x="40" y="78" width="320" height="16" fill="#bdbdc1"/>' +
    [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${58 + i * 54}" y="100" width="22" height="118" fill="#d9d9dc"/>`).join('') +
    '<rect x="32" y="218" width="336" height="14" fill="#bdbdc1"/><rect x="16" y="232" width="368" height="16" fill="#cfcfd2"/><circle cx="200" cy="56" r="9" fill="#fff" opacity=".8"/></svg>';

  // 아이폰 통화 화면 아이콘 (흰 선/면)
  const sv = (d, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IPH = {
    phone: sv('<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/>', true),
    alarm: sv('<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 1.5M4.5 4.5l2.5-2M19.5 4.5l-2.5-2"/>'),
    message: sv('<path d="M20 11.5c0 3.9-3.6 7-8 7-1 0-2-.15-2.9-.45L5 19.5l1.2-3.3C4.8 14.9 4 13.3 4 11.5c0-3.9 3.6-7 8-7s8 3.1 8 7z"/>'),
    mute: sv('<path d="M9 9V6a3 3 0 0 1 5.8-1M15 10v1a3 3 0 0 1-4.6 2.5M19 11a7 7 0 0 1-1.4 4.2M5 11a7 7 0 0 0 10.6 6M12 18v3M4 4l16 16"/>'),
    keypad: sv([6, 12, 18].map((y) => [6, 12, 18].map((x) => `<circle cx="${x}" cy="${y - 1}" r="1.6"/>`).join('')).join('') + '<circle cx="12" cy="22" r="1.6"/>', true),
    speaker: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    add: sv('<path d="M12 5v14M5 12h14"/>'),
    video: sv('<rect x="3" y="7" width="12" height="10" rx="2.2" fill="currentColor" stroke="none"/><path d="M16 10.5l5-3v9l-5-3z" fill="currentColor" stroke="none"/>'),
    contact: sv('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c.8-3.4 3.6-5.2 7-5.2s6.2 1.8 7 5.2z"/>', true),
    signal: '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".8" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx=".8" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx=".8" fill="currentColor"/></svg>',
    wifi: '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.2 6.7a6.8 6.8 0 0 1 9.6 0l-1.5 1.5a4.7 4.7 0 0 0-6.6 0zM.8 4.3a10.2 10.2 0 0 1 14.4 0l-1.5 1.5a8.1 8.1 0 0 0-11.4 0z" fill="currentColor"/></svg>',
    battery: '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="23" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="9" height="8" rx="1.6" fill="currentColor"/><path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4z" fill="currentColor" opacity=".45"/></svg>'
  };

  const MAC_ICON = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor"/></svg>';

  function codeText() {
    // 화면 가득 흐르는 가짜 코드
    const src = [
      '<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>NEW SINGLE — PROMOTION</title>',
      '  <link rel="stylesheet" href="css/promo.css">', '</head>', '<body>', '  <main id="stage" data-release="D-3">',
      '    <section class="hero" data-scroll="pin">', '      <canvas id="cover"></canvas>', '      <h1 class="title">NEW SINGLE</h1>',
      '    </section>', '    <section class="teaser" data-scroll="reveal">', '      <video src="media/teaser.mp4" muted playsinline></video>',
      '    </section>', '  </main>', '  <script src="js/promo.js"></script>', '</body>', '</html>', '',
      '// promo.js', "const stage = document.getElementById('stage');", "const cover = document.getElementById('cover');",
      'const api = await fetch(CONFIG.ASSET_SERVER + \'/release\');', 'if (!api.ok) {', "  console.error('asset server not ready');",
      '  showFallback(stage);', '}', 'window.addEventListener(\'scroll\', () => {', '  const p = scrollY / (stage.offsetHeight - innerHeight);',
      '  cover.style.setProperty(\'--p\', p.toFixed(3));', '  if (p > 0.5) stage.classList.add(\'is-open\');', '});', '',
      'function showFallback(el) {', "  el.innerHTML = '<p>잠시 후 다시 시도해주세요</p>';", '}', '',
      '/* TODO: 서버 준비 확인 (클라이언트 측) */', '/* TODO: 영상 파일 전달 받기 */', '/* TODO: 도메인 연결 */'
    ];
    return src.concat(src).map(esc).join('\n');
  }

  // 메일 앱 아이콘 (흰 편지봉투, 파란 바탕)
  const MAIL_ICON = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="mailg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F9BFF"/><stop offset="1" stop-color="#0A67F0"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#mailg)"/><rect x="20" y="30" width="60" height="42" rx="5" fill="#fff"/><path d="M22 33l28 21 28-21" fill="none" stroke="#0A67F0" stroke-width="4" stroke-linejoin="round"/></svg>';

  /* 월간 달력 (calendar view: 'month'): 7열 그리드, 앞뒤 다른 달 날짜는 연회색 */
  function monthCal(d, b) {
    const y = Number(b.year) || 2019, m = Number(b.month) || 2;
    const first = new Date(y, m - 1, 1).getDay();
    const len = new Date(y, m, 0).getDate();
    const prevLen = new Date(y, m - 1, 0).getDate();
    const total = Math.ceil((first + len) / 7) * 7;
    const hol = (b.holidayDays || []).map(Number);
    const ch = b.chips || {};
    const msg = b.message || {};
    const faces = (b.faces || []).filter(Boolean);
    const cells = Array.from({ length: total }, (_, i) => {
      const day = i - first + 1;
      if (day < 1) return `<div class="dc-mc-c out"><span class="dc-mc-d">${prevLen + day}</span></div>`;
      if (day > len) return `<div class="dc-mc-c out"><span class="dc-mc-d">${day - len}</span></div>`;
      const hi = hol.indexOf(day);
      const cls = ['dc-mc-c'];
      if (hi >= 0) cls.push('mc-hol');
      if (day === Number(b.seollalDay)) cls.push('mc-seol');
      if (day === Number(b.nextDay)) cls.push('mc-next');
      if (day === Number(b.contractDay)) cls.push('mc-con');
      const chips = [];
      if (day === Number(b.contractDay) && ch.contract) chips.push(`<span class="dc-mc-chip k-con">${esc(ch.contract)}</span>`);
      if (day === Number(b.seollalDay) && ch.seollal) chips.push(`<span class="dc-mc-chip k-seol">${esc(ch.seollal)}</span>`);
      else if (hi >= 0 && ch.holiday) chips.push(`<span class="dc-mc-chip k-hol">${esc(ch.holiday)}</span>`);
      return `<div class="${cls.join(' ')}" data-day="${day}"${hi >= 0 ? ` style="--k:${hi}"` : ''}><span class="dc-mc-d"><i>${day}</i></span>${chips.join('')}</div>`;
    }).join('');
    return `
        <div class="dc-mc" data-scene="month" data-hint-off style="height:${DC.MONTH_VH * 100}vh"
             data-con="${esc(b.contractDay)}" data-seol="${esc(b.seollalDay)}" data-next="${esc(b.nextDay)}">
          <div class="dc-stick">
            <div class="dc-mc-wrap">
              <div class="dc-mc-win" role="img" aria-label="${esc(y + '년 ' + m + '월 캘린더')}">
                <div class="dc-mc-bar"><span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(b.title || '캘린더')}</span></div>
                <div class="dc-mc-head"><b>${m}월</b> <span>${y}</span></div>
                <div class="dc-mc-week">${DC.MONTH_WEEK.map((w) => `<span>${esc(w)}</span>`).join('')}</div>
                <div class="dc-mc-grid">${cells}
                  ${faces.length ? `<span class="dc-mc-face" aria-hidden="true">${faces.map((f, i) => `<img src="${esc(f)}" alt="" data-i="${i}" data-ph>`).join('')}</span>` : ''}
                </div>
              </div>
            </div>
            ${msg.text ? `
            <button type="button" class="mn dc-mc-n" aria-expanded="false" aria-label="${esc((msg.sender || '') + ' ' + (msg.title || '메일이 왔습니다.'))} — 눌러서 열기">
              <span class="mn-ic">${MAIL_ICON}</span>
              <span class="mn-txt">
                <span class="mn-row"><b>${esc(msg.sender || '')}</b><span>${esc(msg.time || '')}</span></span>
                <span class="dc-mc-n-t">${esc(msg.title || '메일이 왔습니다.')}</span>
                <span class="dc-mc-n-body" aria-live="polite">${esc(msg.text)}</span>
                <span class="dc-mc-n-hint" aria-hidden="true">${esc(msg.hint || '클릭해서 열기')}</span>
              </span>
            </button>` : ''}
          </div>
        </div>`;
  }

  /* deadline: 칸 번호(0부터, 소수 가능) → 마감선 위치 (그 칸의 오른쪽 끝) */
  function dlPos(idx, rows) {
    const row = Math.floor(idx / 7 + 1e-6), col = idx - row * 7;
    return `left:${((col + 1) / 7 * 100).toFixed(3)}%;top:${(row / rows * 100).toFixed(3)}%`;
  }

  function block(d, b, prev) {
    switch (b.type) {
      case 'profile': return `
        <div class="dc-profile">
          ${d.icon ? `<div class="dc-pf-pic sr"><img src="${esc(d.icon)}" alt="${esc(d.name)} 그림" data-ph></div>` : ''}
          <p class="dc-pf-name sr">${esc(b.name || d.name)}</p>
          ${b.kind || d.kind ? `<p class="dc-pf-kind sr">${esc(b.kind || d.kind)}</p>` : ''}
          ${b.text ? `<p class="dc-pf-text sr">${tx(b.text)}</p>` : ''}
        </div>
        ${b.question ? `<div class="dc-keyq"><p class="sr">${br(b.question)}</p></div>` : ''}`;
      // tag: 일화 옆에 붙는 작은 정보 라벨 (macOS 정보 가져오기처럼 항목명 | 값)
      //   { "type": "tag", "items": [ { "k": "가장 늦은 연락", "v": "오전 2:00 · A사 담당자" } ] }
      case 'tag': {
        if (!DC.SHOW_TAGS) return '';
        const items = (b.items || []).filter((x) => x && (x.k || x.v));
        if (!items.length) return '';
        const after = prev && prev.type === 'a' ? ' dc-tag-w--a' : '';
        return `<div class="dc-tag-w sr${after}"><dl class="dc-tag">${items.map((x) => `<div><dt>${esc(x.k || '')}</dt><dd>${tx(x.v)}</dd></div>`).join('')}</dl></div>`;
      }
      case 'keyq': return `<div class="dc-keyq${b.italic ? ' dc-keyq--i' : ''}"><p class="sr">${br(b.text)}</p></div>`;
      case 'term': return `
        <aside class="dc-term" data-term="${esc(b.match || b.word)}" aria-label="용어 설명: ${esc(b.word)}">
          <p class="dc-term-k">${esc(b.label || '용어')}</p>
          <p class="dc-term-w">${esc(b.word)}</p>
          <p class="dc-term-t">${br(b.text)}</p>
        </aside>`;
      case 'q': return `<p class="dc-q sr"><b>Q.</b> ${tx(b.text)}</p>`;
      case 'a': return talk(d, b, !(prev && prev.type === 'a'));
      case 'note': return `<p class="dc-note sr">${tx(b.text)}</p>`;
      case 'line': return `<div class="dc-line"><p class="sr">${br(b.text)}</p></div>`;
      case 'quote': return `
        <figure class="dc-quote${b.size === 'xl' ? ' dc-quote--xl' : ''}">
          ${b.lead ? `<p class="dc-quote-lead sr">${br(b.lead)}</p>` : ''}
          <blockquote class="sr">${br(b.text)}</blockquote>
          ${b.caption ? `<figcaption class="sr">— ${esc(b.caption)}</figcaption>` : ''}
        </figure>`;
      case 'notis': return `
        <div class="dc-notis">
          ${(b.items || []).map((x, i) => `
            <div class="mn sr" style="transition-delay:${i * 0.5}s">
              <div class="mn-ic">${noteIcon(x.kind)}</div>
              <div class="mn-txt"><div class="mn-row"><b>${esc(x.sender)}</b><span>${esc(x.time)}</span></div><p>${esc(x.text)}</p></div>
            </div>`).join('')}
          ${b.caption ? `<p class="dc-cap sr">${esc(b.caption)}</p>` : ''}
        </div>`;
      case 'alert': return `
        <div class="dc-alert sr${b.mood ? ' is-' + esc(b.mood) : ''}">
          <div class="dc-mac">
            <div class="dc-mac-bar">${MAC_ICON}<span>${esc(b.clock || '')}</span></div>
            <div class="mn dc-alert-n" role="status">
              <div class="mn-ic">${noteIcon(b.kind)}</div>
              <div class="mn-txt"><div class="mn-row"><b>${esc(b.sender)}</b><span>${esc(b.time || '지금')}</span></div><p>${esc(b.text)}</p></div>
            </div>
            ${b.image ? `<img class="dc-alert-pic" src="${esc(b.image)}" alt="${esc(b.imageAlt || '')}" data-ph>` : ''}
          </div>
          ${b.caption ? `<p class="dc-cap">${esc(b.caption)}</p>` : ''}
        </div>`;
      case 'calendar': {
        // view: 'month' → macOS 캘린더 월간 보기 (오리 B1). 스크롤 4단계로 칩·연휴·알림이 붙음
        if (b.view === 'month') return monthCal(d, b);
        // flip: 달력을 누르면(또는 스크롤하면) 한 장씩 위로 넘어감 (1월 → 12월)
        //   가운데 hint('달력을 눌러보세요!'), 마지막 장까지 가면 아래에 caption
        if (b.flip) {
          const pages = (b.pages || []).filter(Boolean);
          const n = pages.length || 1;
          const cells = Array.from({ length: 35 }, (_, k) => `<i>${k < 3 || k > 32 ? '' : k - 2}</i>`).join('');
          return `
          <div class="dc-flip" data-scene="flip" data-n="${n}" style="height:${100 + (n * DC.FLIP_STEP + DC.FLIP_TAIL) * 100}vh">
            <div class="dc-stick">
              <button type="button" class="dc-flip-stack" aria-label="달력 한 장 넘기기">
                ${pages.map((m, i) => `
                  <div class="dc-page" style="z-index:${n - i}">
                    <div class="dc-page-top" aria-hidden="true"><i></i><i></i></div>
                    <b class="dc-page-m">${esc(m)}</b>
                    <div class="dc-page-grid" aria-hidden="true">${cells}</div>
                  </div>`).join('')}
                ${b.hint === '' ? '' : `<span class="dc-flip-hint">${esc(b.hint || '달력을 눌러보세요!')}</span>`}
              </button>
              ${b.caption ? `<p class="dc-flip-cap" aria-live="polite">${esc(b.caption)}</p>` : ''}
            </div>
          </div>`;
        }
        const days = (b.days || []).filter(Boolean);
        const n = Math.max(1, days.length);
        const last = days[days.length - 1] || {};
        const msg = last.message;
        return `
        <div class="dc-cal" data-scene="cal" data-n="${n}" style="height:${100 + (n + 0.8) * DC.CAL_STEP * 100}vh">
          <div class="dc-stick">
            <div class="dc-cal-win">
              <div class="dc-win-bar"><span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(b.title || '캘린더')}</span></div>
              <div class="dc-cal-row" style="--n:${n}">
                ${days.map((x, i) => `
                  <div class="dc-cell" data-i="${i}">
                    <span class="dc-cell-d">${esc(x.date || '')}</span>
                    <b class="dc-cell-l">${esc(x.label || '')}</b>
                    ${x.sub ? `<span class="dc-cell-s">${esc(x.sub)}</span>` : ''}
                    ${x.stamp ? `<span class="dc-stamp" aria-hidden="true"><img src="${esc(x.stamp)}" alt="" data-ph></span>` : ''}
                  </div>`).join('')}
              </div>
              ${msg ? `
              <div class="mn dc-cal-n">
                <div class="mn-ic">${noteIcon(msg.kind)}</div>
                <div class="mn-txt"><div class="mn-row"><b>${esc(msg.sender)}</b><span>${esc(msg.time || '')}</span></div><p>${esc(msg.text)}</p></div>
              </div>` : ''}
            </div>
            ${b.caption ? `<p class="dc-cap">${esc(b.caption)}</p>` : ''}
          </div>
        </div>`;
      }
      // call: 새벽에 아이폰이 울림 → (스크롤 또는 버튼으로) 받음 → 통화 화면 + 폰 아래 이탤릭 인용
      case 'call': {
        const clock = (String(b.clock || b.time || '').match(/\d{1,2}:\d{2}/) || [''])[0];   // 상태바 시각 (오전 2:00 → 2:00)
        const btn = (icon, label) => `<span class="dc-iph-b"><i>${IPH[icon]}</i>${esc(label)}</span>`;
        return `
        <div class="dc-call" data-scene="call" data-hint-off data-end="${esc(b.endText || DC.CALL_END_TEXT)}" style="height:${DC.CALL_VH * 100}vh">
          <div class="dc-stick dc-call-stage">
            <div class="dc-call-dark"></div>
            <div class="dc-iph-wrap">
              <div class="dc-call-log" aria-live="polite"></div>
              <div class="dc-iph" role="group" aria-label="${esc(b.caller)} 전화 수신 ${esc(b.time || '')}">
                <div class="dc-iph-screen">
                  <div class="dc-iph-status" aria-hidden="true"><b>${esc(clock)}</b><i class="dc-iph-island"></i><span>${IPH.signal}${IPH.wifi}${IPH.battery}</span></div>
                  <div class="dc-iph-in">
                    <p class="dc-iph-sub">${esc(b.subtitle || '휴대전화')}</p>
                    <p class="dc-iph-name">${esc(b.caller || '')}</p>
                    <div class="dc-iph-quick" aria-hidden="true">${btn('alarm', '알림')}${btn('message', '메시지')}</div>
                    <button type="button" class="dc-iph-slide" aria-label="전화 받기">
                      <span class="dc-iph-knob">${IPH.phone}</span><span class="dc-iph-lbl">${esc(b.slide || '밀어서 받기')}</span>
                    </button>
                  </div>
                  <div class="dc-iph-on" aria-hidden="true" inert>
                    <p class="dc-iph-name">${esc(b.caller || '')}</p>
                    <p class="dc-iph-timer">00:00</p>
                    <div class="dc-iph-grid" aria-hidden="true">${btn('mute', '소리 끔')}${btn('keypad', '키패드')}${btn('speaker', '스피커')}${btn('add', '통화 추가')}${btn('video', 'FaceTime')}${btn('contact', '연락처')}</div>
                    <button type="button" class="dc-iph-end" aria-label="통화 종료">${IPH.phone}</button>
                  </div>
                  <i class="dc-iph-home" aria-hidden="true"></i>
                </div>
              </div>
            </div>
            <blockquote class="dc-call-q">“${String(b.quote || '').split('\n').map(esc).join(' <br>')}”</blockquote>
            <div class="dc-call-blink"></div>
          </div>
        </div>`;
      }
      case 'break': {
        // 요소마다 어긋나는 방향·각도를 고정된 값으로 (새로고침해도 같은 모양으로 깨짐)
        let k = 0;
        const bk = (cls, inner = '') => {
          k++;
          const r = (s) => (Math.sin(k * 12.9898 + s * 78.233) * 43758.5453) % 1;
          return `<div class="dc-bk ${cls}" style="--dx:${r(1).toFixed(3)};--dy:${(Math.abs(r(2)) + 0.2).toFixed(3)};--rt:${r(3).toFixed(3)}">${inner}</div>`;
        };
        return `
        <div class="dc-break" data-scene="break" style="height:${DC.BREAK_VH * 100}vh">
          <div class="dc-stick">
            <div class="dc-browser">
              <div class="dc-win-bar dc-br-bar"><span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="dc-url">${esc(b.url || 'promo-site.html')}</span></div>
              <div class="dc-site" aria-hidden="true">
                <div class="dc-site-nav">${bk('dc-logo', esc(b.logo || 'NEW SINGLE'))}${bk('dc-nav-i')}${bk('dc-nav-i')}${bk('dc-nav-i')}</div>
                ${bk('dc-hero', `<span>${esc(b.headline || 'COMING SOON')}</span>`)}
                <div class="dc-site-txt">${bk('dc-tl')}${bk('dc-tl dc-tl--s')}</div>
                <div class="dc-site-cards">${bk('dc-card')}${bk('dc-card')}${bk('dc-card')}</div>
                ${bk('dc-btn', esc(b.button || 'PRE-SAVE'))}
              </div>
              <p class="dc-br-err">${esc(b.error || '페이지를 표시할 수 없습니다.')}</p>
            </div>
            ${b.caption ? `<p class="dc-cap">${esc(b.caption)}</p>` : ''}
          </div>
        </div>`;
      }
      case 'code': {
        const lines = (b.lines || []).filter(Boolean);
        return `
        <div class="dc-code" data-scene="code" data-n="${lines.length}" style="height:${100 + (lines.length + 0.6) * DC.CODE_LINE_VH * 100}vh">
          <div class="dc-stick dc-code-stage">
            <pre class="dc-code-txt" aria-hidden="true">${codeText()}</pre>
            <div class="dc-code-lines">${lines.map((l) => `<p class="dc-cl">${br(l)}</p>`).join('')}</div>
          </div>
        </div>`;
      }
      case 'fade': return `
        <div class="dc-fade" data-fade-tone="${esc(b.tone || '#0a0a0a')}" style="height:${(Number(b.vh) || DC.FADE_VH) * 100}vh">
          ${b.text ? `<p class="dc-fade-t">${br(b.text)}</p>` : ''}
        </div>`;
      case 'question': return `
        <div class="dc-question" data-scene="question" style="height:${DC.QUESTION_VH * 100}vh">
          <div class="dc-stick">
            <p class="dc-qq">${br(b.text)}</p>
            ${b.answer ? `<p class="dc-qa">${br(b.answer)}</p>` : ''}
          </div>
        </div>`;
      /* ----- 판다 이야기에서 새로 쓰는 블록 ----- */
      // glitch: 화면 가득 이탤릭 큰 글씨가 저절로 지직지직 깨짐 (흑백 가로 줄 밀림 + 순간 떨림)
      //   오른쪽 아래에 작게 '스크롤하기 ↓' (cue 로 문구 변경, "cue": "" 면 없음)
      case 'glitch': {
        const N = DC.GLITCH_STRIPS;
        const t = br(b.text);
        const strips = Array.from({ length: N }, (_, i) =>
          `<p class="dc-gl-t dc-gl-s" style="--a:${(i * 100 / N).toFixed(3)}%;--b:${(100 - (i + 1) * 100 / N).toFixed(3)}%">${t}</p>`).join('');
        return `
        <div class="dc-gl" data-scene="glitch" data-hint-off style="height:${DC.GLITCH_VH * 100}vh">
          <div class="dc-stick">
            <div class="dc-gl-box" role="img" aria-label="${esc(b.text)}">
              <p class="dc-gl-t dc-gl-base" aria-hidden="true">${t}</p>
              <div aria-hidden="true">${strips}</div>
            </div>
            ${b.cue === '' ? '' : `<p class="dc-gl-cue" aria-hidden="true">${esc(b.cue || '스크롤하기')}<span class="dc-gl-arrow">↓</span></p>`}
          </div>
        </div>`;
      }
      // files: 수정 파일 아이콘들이 화면을 가득 채우며 하나씩 떠오름 (Finder 아이콘)
      case 'files': {
        const items = (b.items || []).filter(Boolean);
        const n = items.length || 1;
        return `
        <div class="dc-files" data-scene="files" data-n="${n}" style="height:${100 + (n * DC.FILES_STEP + 0.6) * 100}vh">
          <div class="dc-stick">
            <div class="dc-files-desk">
              ${items.map((f, i) => {
                // 화면 전체에 고르게 흩어지도록 (새로고침해도 같은 자리)
                const x = 10 + ((i * 0.618 + 0.13) % 1) * 80;
                const y = 12 + ((i * 0.382 + (i % 3) * 0.21) % 1) * 70;
                const r = ((i * 37) % 17) - 8;
                const sc = 0.9 + (i / n) * 0.55;
                return `<div class="dc-file${i === n - 1 ? ' is-last' : ''}" style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--r:${r}deg;--s:${sc.toFixed(2)};z-index:${i + 1}">
                  <span class="dc-file-ic">${FILE_ICON}</span><span class="dc-file-n">${esc(f)}</span></div>`;
              }).join('')}
            </div>
            ${b.caption ? `<p class="dc-cap dc-files-cap">${esc(b.caption)}</p>` : ''}
          </div>
        </div>`;
      }
      // inbox: 메시지 앱 대화 목록에 연락이 위에서부터 계속 쌓임 + '클릭하시겠습니까?' (클릭은 덤)
      case 'inbox': {
        // INBOX_MAX 개까지: items 다음은 more 문구로 채움 (보낸 사람·시간은 items 것을 돌려 씀)
        const base = (b.items || []).filter(Boolean);
        const more = (b.more || []).filter(Boolean);
        const items = base.slice(0, DC.INBOX_MAX);
        for (let k = 0; items.length < DC.INBOX_MAX && (more.length || base.length); k++) {
          const src = base[k % Math.max(1, base.length)] || {};
          items.push({ sender: src.sender || '', time: src.time || '', text: more.length ? more[k % more.length] : src.text });
        }
        const n = items.length || 1;
        const row = (x, i) => `
          <li class="dc-ib-row" data-i="${i}">
            <span class="dc-ib-dot" aria-hidden="true"></span>
            <span class="dc-ib-av" aria-hidden="true">${esc((x.sender || '?').charAt(0))}</span>
            <span class="dc-ib-tx"><b>${esc(x.sender)}</b><em>${esc(x.text)}</em></span>
            <time>${esc(x.time || '')}</time>
          </li>`;
        return `
        <div class="dc-inbox" data-scene="inbox" data-n="${n}" style="height:${100 + (n * DC.INBOX_STEP + 0.8) * 100}vh">
          <div class="dc-stick">
            <div class="dc-ib-win">
              <div class="dc-win-bar"><span class="fd-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(b.title || '메시지')}</span><b class="dc-ib-badge" aria-label="읽지 않은 메시지">0</b></div>
              <ul class="dc-ib-list">${items.map(row).reverse().join('')}</ul>
              <div class="dc-ib-dlg" role="alertdialog" aria-label="${esc(b.confirm || '클릭하시겠습니까?')}">
                <p>${esc(b.confirm || '클릭하시겠습니까?')}</p>
                <button type="button" class="dc-ib-ok">${esc(b.button || '확인')}</button>
              </div>
            </div>
            <div class="dc-ib-cue" aria-hidden="true">${window.UI ? UI.cue(b.cue || DC.INBOX_CUE, '↓') : ''}</div>
          </div>
        </div>`;
      }
      // say: 결정적인 클라이언트의 말 — 화면 전체를 파랑(#1100ff)으로 채우고 흰 글씨로 크게
      //   { "type": "say", "text": "1차 시안으로 가시죠", "who": "A사 담당자"(선택, 위에 작게) }
      case 'say': return `
        <div class="dc-say">
          ${b.who ? `<p class="dc-say-who sr">${esc(b.who)}</p>` : ''}
          <p class="dc-say-t sr${String(b.text || '').length > DC.SAY_LONG ? ' is-long' : ''}">${br(b.text)}</p>
        </div>`;
      // label: 이야기 맨 앞 작은 라벨 (예: '외전')   { "type": "label", "text": "외전" }
      case 'label': return `<p class="dc-label sr">${esc(b.text || '')}</p>`;
      // elevator: 엘리베이터 층 표시창 숫자가 스크롤로 1 → to 까지 올라가고 양옆 문이 열림
      //   { "type": "elevator", "from": 1, "to": 20 }
      case 'elevator': {
        const from = Number(b.from) || 1, to = Number(b.to) || 20;
        const touch = window.matchMedia && matchMedia('(hover: none)').matches;
        const cueText = b.cue || (touch && window.UI && UI.UIC && UI.UIC.HINT_TEXT_TOUCH) || DC.ELEV_CUE_TEXT;
        return `
        <div class="dc-elev" data-scene="elevator" data-hint-off data-from="${from}" data-to="${to}" style="height:${DC.ELEV_VH * 100}vh">
          <div class="dc-stick dc-elev-stage" role="img" aria-label="엘리베이터 ${from}층에서 ${to}층으로">
            <div class="dc-elev-in" aria-hidden="true"><b>${esc(to)}F</b></div>
            <div class="dc-elev-doors" aria-hidden="true"><span class="dc-elev-l"></span><span class="dc-elev-r"></span></div>
            <div class="dc-elev-led" aria-hidden="true"><i class="dc-elev-up">▲</i><b class="dc-elev-n">${from}</b></div>
            <div class="dc-elev-dark" aria-hidden="true"></div>
            <div class="dc-elev-cue">${window.UI ? UI.cue(cueText, '↓', 'is-dark') : ''}</div>
          </div>
        </div>`;
      }
      // compare: 두 열 비교표. 화면에 고정된 채 스크롤로 한 줄씩 채워짐 (흑백, 오른쪽 열 머리만 진하게)
      //   { "type": "compare", "cols": ["스튜디오", "엔터사"], "rows": [ { "k": "조직", "a": "작고 유연함", "b": "구조화된 시스템" }, … ] }
      case 'compare': {
        const cols = b.cols || ['', ''];
        const rows = (b.rows || []).filter(Boolean);
        return `
        <div class="dc-cmp" data-scene="compare" data-n="${rows.length}" style="height:${DC.COMPARE_VH * 100}vh">
          <div class="dc-stick">
            <table class="dc-cmp-t">
              <thead><tr><th scope="col"><span class="sr-only">항목</span></th><th scope="col">${esc(cols[0])}</th><th scope="col" class="dc-cmp-hot">${esc(cols[1])}</th></tr></thead>
              <tbody>${rows.map((r) => `<tr class="dc-cmp-r"><th scope="row">${esc(r.k || '')}</th><td>${br(r.a || '')}</td><td>${br(r.b || '')}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>`;
      }
      // fence: 왼쪽은 울타리 안의 동물(엔터사), 오른쪽은 울타리 없는 들판에 혼자 엎드린 실루엣(스튜디오) + 아래 문장
      //   { "type": "fence", "inside": 그림 경로(없으면 그 인물 icon), "outside": 실루엣 그림 경로, "labels": ["엔터사", "스튜디오"], "text": 아래 문장 }
      case 'fence': {
        const inside = b.inside || d.icon, outside = b.outside || d.icon;
        const lb = b.labels || [];
        return `
        <figure class="dc-fence">
          <div class="dc-fence-row">
            <div class="dc-fence-in sr"><span class="dc-fence-pen" aria-hidden="true"></span>${inside ? `<img src="${esc(inside)}" alt="" data-ph>` : ''}${lb[0] ? `<em>${esc(lb[0])}</em>` : ''}</div>
            <div class="dc-fence-out sr">${outside ? `<img src="${esc(outside)}" alt="" data-ph>` : ''}<span class="dc-fence-ground" aria-hidden="true"></span>${lb[1] ? `<em>${esc(lb[1])}</em>` : ''}</div>
          </div>
          ${b.text ? `<figcaption class="dc-fence-t sr">${br(b.text)}</figcaption>` : ''}
        </figure>`;
      }
      // deadline: 같은 달력이 두 번. ① 고정된 마감(자물쇠) ② 스크롤에 따라 마감선이 shift 일 뒤로 옮겨짐
      //   { "type": "deadline", "year": 2024, "month": 5, "day": 15, "shift": 3, "labels": ["스튜디오에서 본 마감", "엔터사에서 본 마감"], "chip": "마감" }
      case 'deadline': {
        const y = Number(b.year) || 2024, m = Number(b.month) || 5;
        const first = new Date(y, m - 1, 1).getDay(), len = new Date(y, m, 0).getDate();
        const rows = Math.ceil((first + len) / 7);
        const day = Number(b.day) || 15, shift = Number(b.shift) || 3;
        const lb = b.labels || ['스튜디오에서 본 마감', '엔터사에서 본 마감'];
        const cal = (k) => `
          <div class="dc-dl-cal" style="--rows:${rows}">
            <p class="dc-dl-h"><b>${m}월</b> ${y}</p>
            <div class="dc-dl-week">${DC.MONTH_WEEK.map((w) => `<span>${esc(w)}</span>`).join('')}</div>
            <div class="dc-dl-grid">
              ${Array.from({ length: rows * 7 }, (_, i) => { const dd = i - first + 1; return `<span${dd < 1 || dd > len ? ' class="out"' : ''}>${dd >= 1 && dd <= len ? dd : ''}</span>`; }).join('')}
              <i class="dc-dl-line${k ? ' moving' : ''}" style="${dlPos(first + day - 1, rows)}"><em>${k ? '' : '🔒 '}${esc(b.chip || '마감')}</em></i>
            </div>
          </div>`;
        return `
        <div class="dc-dl">
          <figure class="dc-dl-one sr"><figcaption>${esc(lb[0])}</figcaption>${cal(0)}</figure>
          <div class="dc-dl-move" data-scene="deadline" data-idx="${first + day - 1}" data-shift="${shift}" style="height:${DC.DEADLINE_VH * 100}vh">
            <div class="dc-stick"><figure class="dc-dl-one"><figcaption>${esc(lb[1])}</figcaption>${cal(1)}</figure></div>
          </div>
        </div>`;
      }
      // lookdown: 맨 위층에서 아래를 내려다보는 그림 (아래로 다른 동물들의 지하층이 희미하게)
      //   { "type": "lookdown", "others": [그림 경로, …], "caption": 아래 작은 글(선택) }
      case 'lookdown': return `
        <figure class="dc-look sr">
          <div class="dc-look-top">${d.icon ? `<img src="${esc(d.icon)}" alt="${esc(d.name || '')}" data-ph>` : ''}</div>
          <div class="dc-look-down" aria-hidden="true">
            ${(b.others || []).map((o, i) => `<div class="dc-look-fl" style="--i:${i}"><b>B${i + 1}</b><img src="${esc(o)}" alt=""></div>`).join('')}
          </div>
          ${b.caption ? `<figcaption>${br(b.caption)}</figcaption>` : ''}
        </figure>`;
      // figure: 화면 가득 큰 동물 전신 그림 (말풍선만 이어지는 리듬을 끊는 장면)
      //   { "type": "figure", "image": 그림 경로(없으면 그 인물 icon), "caption": 아래 작은 글(선택),
      //     "say": 누르면 동물이 슥 퍼지며 위에 뜨는 말풍선(선택) }
      case 'figure': {
        const src = b.image || d.icon;
        const img = src ? `<img src="${esc(src)}" alt="${esc(b.alt || (d.name || '') + ' 그림')}" data-ph>` : '';
        return `
        <figure class="dc-figure">
          ${b.say
            ? `${b.hint ? `<p class="dc-fig-hint sr">${esc(b.hint)}</p>` : ''}<button type="button" class="dc-fig-b sr" aria-label="${esc(b.hint || (d.name || '') + ' 누르기')}"><span class="dc-fig-say" aria-live="polite">${esc(b.say)}</span>${img}${b.tears ? `<span class="dc-fig-tears" aria-hidden="true" style="left:${esc((b.tearAt || [11, 64])[0])}%;top:${esc((b.tearAt || [11, 64])[1])}%"><i></i><i></i><i></i></span>` : ''}</button>`
            : (img ? img.replace('<img ', '<img class="sr" ') : '')}
          ${b.caption ? `<figcaption class="dc-cap sr">${br(b.caption)}</figcaption>` : ''}
        </figure>`;
      }
      // thread: 메시지 대화가 스크롤에 따라 한 줄씩 (자동 재생 아님). 마지막 system 에서 창이 회색으로 죽음
      case 'thread': {
        const items = (b.items || []).filter(Boolean);
        const n = items.length || 1;
        const it = (x) => {
          if (x.type === 'time') return `<p class="ms ms--time">${esc(x.text)}</p>`;
          if (x.type === 'status') return `<p class="ms ms--read dc-th-st">${esc(x.text)}</p>`;
          if (x.type === 'system') return `<p class="ms dc-th-sys">${esc(x.text)}</p>`;
          // leave: 대화창 위에 macOS 알림창 하나 ('상대방이 대화방을 나갔습니다.')
          if (x.type === 'leave') return `
            <div class="ms dc-th-dlg" role="alertdialog" aria-label="${esc(x.text)}">
              <p class="dc-th-dlg-t">${esc(x.text)}</p>
              ${x.sub ? `<p class="dc-th-dlg-s">${br(x.sub)}</p>` : ''}
              <button type="button" class="dc-th-ok">${esc(x.button || '확인')}</button>
            </div>`;
          return `<div class="ms ms--${x.type === 'me' ? 'me' : 'them'}">${esc(x.text)}</div>`;
        };
        return `
        <div class="dc-th" data-scene="thread" data-n="${n}" style="height:${100 + (n * DC.THREAD_STEP + 0.6) * 100}vh">
          <div class="dc-stick">
            <div class="dc-th-win" role="button" tabindex="0" aria-label="대화 다음 줄 보기 (클릭)">
              <header class="dc-th-head"><span class="dc-th-ava" aria-hidden="true">${esc((b.contact || '?').charAt(0))}</span><span>${esc(b.contact || '')}</span>
                ${b.tapHint === '' ? '' : `<p class="ch-tap on dc-th-tap">${esc(b.tapHint || DC.THREAD_TAP)}</p>`}</header>
              <div class="dc-th-list" role="log" aria-live="polite">${items.map(it).join('')}<div class="ms ms--typing" aria-hidden="true"><i></i><i></i><i></i></div></div>
              <div class="ch-input dc-th-input" aria-hidden="true">
                <span class="ch-field"><span class="ch-typed"></span><i class="ch-caret"></i><span class="ch-ph">iMessage</span></span>
                <span class="ch-send"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
              </div>
            </div>
          </div>
        </div>`;
      }
      // stolen: 내가 인스타에 올린 레터링(왼쪽) → 남의 제품에 찍혀 팔리는 중(오른쪽) → 그걸 본 동물이 충격
      //   { "type": "stolen", "lettering": 레터링 글자, "handle": 인스타 아이디, "product": 상품 이름, "price": 가격, "badge": "판매중", "face": 충격 표정 그림 }
      case 'stolen': {
        const L = esc(b.lettering || 'Lettering');
        const shirt = `<svg class="dc-st-shirt" viewBox="0 0 200 190" aria-hidden="true"><path d="M62 8 L30 22 L4 62 L34 80 L44 66 L44 184 L156 184 L156 66 L166 80 L196 62 L170 22 L138 8 Q130 30 100 30 Q70 30 62 8 Z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>`;
        return `
        <figure class="dc-st">
          <div class="dc-st-row">
            <div class="dc-st-post sr">
              <p class="dc-st-k">${esc(b.postLabel || '내가 올린 작업')}</p>
              <div class="dc-st-ig">
                <p class="dc-st-user"><i aria-hidden="true"></i>${esc(b.handle || '@my.lettering')}</p>
                <div class="dc-st-art"><span class="dc-st-l">${L}</span></div>
                <p class="dc-st-cap">♡ ${esc(b.likes || '128')}</p>
              </div>
            </div>
            <span class="dc-st-arrow sr" aria-hidden="true">→</span>
            <div class="dc-st-shop sr">
              <p class="dc-st-k">${esc(b.shopLabel || '어느 날 발견한 상품')}</p>
              <div class="dc-st-item">
                <span class="dc-st-badge">${esc(b.badge || '판매중')}</span>
                <div class="dc-st-pic">${shirt}<span class="dc-st-l dc-st-l--on">${L}</span></div>
                <p class="dc-st-name">${esc(b.product || '레터링 티셔츠')}</p>
                <p class="dc-st-price">${esc(b.price || '29,000원')}</p>
                <span class="dc-st-buy" aria-hidden="true">구매하기</span>
              </div>
            </div>
          </div>
          <div class="dc-st-me sr">
            <span class="dc-st-bang" aria-hidden="true">!?</span>
            ${b.face || d.faces ? `<img src="${esc(b.face || d.faces + 'shock.svg')}" alt="충격받은 ${esc(d.name || '')}" data-ph>` : ''}
          </div>
          ${b.caption ? `<figcaption class="dc-cap">${esc(b.caption)}</figcaption>` : ''}
        </figure>`;
      }
      // court: 단순한 법원 건물 앞에 지친 동물이 엎드려 있음 (image 를 넣으면 건물 대신 그 그림)
      case 'court': return `
        <figure class="dc-court sr">
          <div class="dc-court-pic">
            ${b.image ? `<img class="dc-court-bd" src="${esc(b.image)}" alt="${esc(b.label || '')}" data-ph>` : COURT_SVG}
            ${d.icon ? `<img class="dc-court-an" src="${esc(d.icon)}" alt="지친 ${esc(d.name)}" data-ph>` : ''}
          </div>
          ${b.label ? `<figcaption class="dc-cap">${esc(b.label)}</figcaption>` : ''}
        </figure>`;
      // close: 천장과 바닥이 맞닿으며 화면이 검게 닫히고, 정리 문장이 한 줄씩
      case 'close': return `
        <div class="dc-close" data-scene="close" data-fade-tone="#000000" style="height:${DC.CLOSE_VH * 100}vh">
          <div class="dc-stick dc-close-stage">
            <div class="dc-close-ceil"></div>
            <div class="dc-close-floor"></div>
            <div class="dc-close-lines">${(b.lines || []).map((l) => `<p>${br(l)}</p>`).join('')}</div>
          </div>
        </div>`;
      default: return '';
    }
  }

  /* ================= 조립 ================= */
  // 한 인물의 건물 하나 (article). handoff = 앞에 끼울 예전 전환 장면 HTML
  function person(data, d, handoff = '') {
    // 한 줄 소개(kind)가 없으면 animals 에서 가져옴
    const an = (data.animals || {})[d.who] || {};
    d = { ...d, kind: d.kind || an.kind || '', icon: d.icon || an.icon || '', avatar: d.avatar || an.avatar || '', name: d.name || an.name || d.who };
    termLeft = [];
    let chap = 0;   // 구간 제목 번호 (1. 2. 3. …) — 인물마다 1부터. DC.CHAP_NUM 이 false 면 안 보임
    const num = (tag = 'span') => {
      ++chap;
      if (!DC.CHAP_NUM) return '';
      return tag === 'i' ? `<i>${chap}.</i> ` : `<span class="dc-chap-n">${chap}.</span> `;
    };
    (d.sections || []).forEach((s) => (s && s.blocks || []).forEach((b) => { if (b && b.type === 'term' && b.word) termLeft.push(b.match || b.word); }));
    // 인물마다 자기 건물: startFloor 가 없으면 1F 부터
    const start = floorNum(d.startFloor);
    let cur = start != null ? start : 1;
    let prevFloor = null;   // 바로 앞 구간의 층 (null = 아직 건물 안에 안 들어감)
    let lift = -1;          // up(외전): 몇 번째로 오른 층인지 (여백·폭이 점점 넓어짐)
    const sections = (d.sections || []).filter(Boolean).map((s) => {
      const blocks = (s.blocks || []).filter(Boolean);
      const inner = blocks.map((b, i) => block(d, b, blocks[i - 1])).join('');
      const cls = `dc-sec${s.past ? ' dc-sec--past' : ''}${s.entrance ? ' dc-sec--entrance' : ''}`;
      // 입구(프롤로그): 층 표시 없음
      if (s.entrance) {
        return `
        <section class="${cls}" data-floor="" data-tone="${esc(s.tone || '#ffffff')}">
          ${s.title ? `<h2 class="dc-chap sr">${num()}${esc(s.title)}</h2>` : ''}
          ${inner}
        </section>`;
      }
      const f = floorNum(s.floor);
      if (f != null) cur = f; else if (prevFloor != null) cur = d.up ? cur + 1 : below(cur);
      const name = floorName(cur);
      const mark = d.up ? '▲ ' : '';   // 외전(올라가는 건물): 층 번호 앞에 ▲
      if (d.up && name !== prevFloor) lift++;
      // 층이 바뀌면 화면 폭 전체의 얇은 검은 막대 "B1  제목". 같은 층 안의 제목은 구간 맨 위에
      let slab = '';
      let head = '';
      if (s.noSlab) {
        // 층 막대 없이 지나가는 층 (예: 외전의 엘리베이터 구간 10F) — 단면도에만 칸이 생김
      } else if (name !== prevFloor) {
        const t = s.title ? `<span class="dc-slab-t">${num('i')}${esc(s.title)}</span>` : '';
        slab = `
        <div class="dc-slab" data-floor="${name}" data-title="${esc(s.title || '')}">
          <h2 class="dc-slab-l"><b>${mark}${name}</b>${t}</h2>
        </div>`;
      } else if (s.title) {
        // 같은 층 안의 제목: 층 막대와 같은 검은 띠 + 흰 글씨 (층 이름은 빼고 제목만). 예전: .dc-chap 큰 글씨
        slab = `
        <div class="dc-slab dc-slab--sub" data-sub="${name}">
          <h2 class="dc-slab-l"><b>${name}</b><span class="dc-slab-t">${num('i')}${esc(s.title)}</span></h2>
        </div>`;
      }
      prevFloor = name;
      return `${slab}
        <section class="${cls}" data-floor="${name}" data-tone="${esc(s.tone || '#ffffff')}"${d.up ? ` style="--lift:${Math.max(0, lift)}"` : ''}>
          ${head}
          ${inner}
        </section>`;
    }).join('');
    const face = d.faces ? d.faces + 'meh.svg' : (d.avatar || '');
    return `${handoff}<article class="dc${d.up ? ' dc--up' : ''}"${d.up ? ` data-up="1" style="--up-k:${DC.UP_SPACE}"` : ''} data-who="${esc(d.who || '')}" data-face="${esc(face)}" aria-label="${esc(d.name || d.who || '')}의 이야기">${sections}<div class="dc-end"></div></article>`;
  }

  /** 인물 한 명의 이야기 (js/flow.js 가 순서대로 부름). descents 에 없으면 animals 로 '준비 중' 한 층 */
  function story(data, who) {
    const d = (data.descents || []).find((x) => x && x.who === who);
    if (d) return person(data, d);
    const an = (data.animals || {})[who] || {};
    return person(data, { who, name: an.name || who, sections: [{ floor: '1F', tone: '#ffffff', blocks: [{ type: 'profile', text: '이야기 준비 중입니다.' }] }] });
  }

  /** (예전) descents 전부를 순서대로 + 인물 사이 handoff 전환 장면. 지금은 js/flow.js 가 story() 로 대신 */
  function html(data) {
    const list = (data.descents || []).filter(Boolean);
    return list.map((d, di) => {
      let handoff = '';
      if (di > 0 && d.handoff && window.Lineup && Lineup.handoff) {
        const prev = list[di - 1];
        const ps = (prev.sections || []).filter(Boolean);
        const last = ps[ps.length - 1] || {};
        const closed = (last.blocks || []).some((b) => b && b.type === 'close');
        handoff = Lineup.handoff(data, { done: list.slice(0, di).map((x) => x.who), next: d.who, text: d.handoff, from: closed ? '#000000' : (last.tone || '#ffffff') });
      }
      return person(data, d, handoff);
    }).join('');
  }

  /* ================= 동작 ================= */
  function mount(root, data) {
    const arts = [...root.querySelectorAll('.dc')];
    if (!arts.length) return () => {};
    let alive = true;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); };

    // 배경 레이어 + 층 표시 (화면에 고정)
    const bg = document.createElement('div');
    bg.className = 'dc-bg';
    const fi = document.createElement('div');
    fi.className = 'dc-fi';
    fi.setAttribute('aria-live', 'polite');
    fi.innerHTML = '<span class="dc-fi-arrow" aria-hidden="true">▼</span><b class="dc-fi-n"></b>';
    // 세로 단면도: 지금 보고 있는 인물의 건물 (층 칸 + 지금 층에 그 인물 얼굴)
    const map = document.createElement('nav');
    map.className = 'dc-map';
    map.setAttribute('aria-label', '층 이동');
    map.inert = true;
    root.append(bg, fi, map);
    const fiN = fi.querySelector('.dc-fi-n');
    let curArt = null, mapFloors = [], peekT = 0;
    function buildMap(art) {
      const fl = [];
      art.querySelectorAll('.dc-sec').forEach((s) => { const f = s.dataset.floor; if (f && !fl.includes(f)) fl.push(f); });
      const up = !!art.dataset.up;
      if (up) fl.reverse();   // 외전(올라가는 건물): 위에서부터 30F, 20F, 10F, 1F — 1F 가 맨 아래
      mapFloors = fl;
      map.classList.toggle('is-up', up);
      const gi = up ? -1 : fl.findIndex((f) => /^B/.test(f));   // 땅 위(1F…)와 땅 아래(B1…) 사이에 지면 선
      // 칸마다 버튼: 누르면 그 층 막대로 이동. 마우스를 올리면 "B3 진짜 현장" 툴팁
      const tip = (f) => { const sl = art.querySelector(`.dc-slab[data-floor="${f}"]`); const t = sl && sl.dataset.title; return t ? `${f} ${t}` : f; };
      map.innerHTML =
        `<span class="dc-map-roof" aria-hidden="true"></span><ol>${fl.map((f, i) => `<li${i === gi ? ' class="under"' : ''} data-f="${f}">` +
          `<button type="button" class="dc-map-b" data-f="${f}" aria-label="${esc(tip(f))}(으)로 이동"><span aria-hidden="true">${f}</span><em class="dc-map-tip" aria-hidden="true">${esc(tip(f))}</em></button></li>`).join('')}</ol>` +
        `<span class="dc-map-face" aria-hidden="true">${art.dataset.face ? `<img src="${esc(art.dataset.face)}" alt="">` : ''}</span>` +
        '<b class="dc-map-now" aria-hidden="true"></b>';
      map.style.setProperty('--rows', fl.length);
    }
    // 단면도 칸을 누르면 그 층 막대가 화면 맨 위에 오도록 스크롤
    const onMapClick = (e) => {
      const b = e.target.closest('.dc-map-b');
      if (!b || !curArt) return;
      // 층 막대가 없는 층(엘리베이터 10F 등)은 그 층 구간의 맨 위로
      const sl = curArt.querySelector(`.dc-slab[data-floor="${b.dataset.f}"]`) || curArt.querySelector(`.dc-sec[data-floor="${b.dataset.f}"]`);
      if (!sl) return;
      const y = sl.getBoundingClientRect().top + window.scrollY;
      if (window.UI) UI.scrollTo(y, DC.MAP_JUMP_MS); else window.scrollTo(0, y);
    };
    map.addEventListener('click', onMapClick);
    const secs = [...root.querySelectorAll('.dc-sec')];
    const fades = [...root.querySelectorAll('.dc-fade, .dc-close')];   // close 도 끝에서 검게 (배경 기준점)
    const scenes = [...root.querySelectorAll('[data-scene]')];
    const alerts = [...root.querySelectorAll('.dc-alert')];
    let curFloor = '', dark = null;

    /* --- 스크롤 연동 장면 --- */
    const sceneP = (el, vh) => {
      const r = el.getBoundingClientRect();
      return clamp01(-r.top / Math.max(1, r.height - vh));
    };
    /* --- inbox 보너스: '확인'을 누르면 남은 연락이 점점 빠르게 쌓임 (INBOX_MAX 개에서 멈춤) --- */
    function startBonus(el) {
      if (el._bt) return;
      const n = Number(el.dataset.n) || 1;
      const [slow, fast] = DC.INBOX_BONUS_MS;
      let k = 0;
      const tick = () => {
        if (!alive) return;
        el._bonusN = Math.max(el._bonusN || 0, el._base || 0) + 1;
        k++;
        if (k <= 3) App.ding?.('message');
        SCENES.inbox(el, sceneP(el, window.innerHeight), window.innerHeight);
        if (el._bonusN >= n) { el._bt = null; return; }
        el._bt = setTimeout(() => { el._bt = null; tick(); }, Math.max(fast, slow * Math.pow(0.9, k)));
      };
      el._bt = setTimeout(() => { el._bt = null; tick(); }, reduce() ? 400 : 120);
    }
    function stopBonus(el) { if (el._bt) { clearTimeout(el._bt); el._bt = null; } }
    /* --- term: 본문 속 용어를 누르면 그 글 바로 아래(다음 용어 카드)를 열고 닫음 --- */
    function openTerm(word) {
      const sec = word.closest('.dc-sec') || root;
      const card = [...sec.querySelectorAll('.dc-term')].find((c) => c.dataset.term === word.dataset.term);
      if (!card) return;
      const on = !card.classList.contains('open');
      if (on) {
        // 카드 왼쪽 끝 = 용어가 들어 있는 글(말풍선·소개글)의 왼쪽 끝
        const host = word.closest('.dc-bub, p, .dc-profile') || word;
        const parent = card.parentElement.getBoundingClientRect();
        const x = Math.max(0, host.getBoundingClientRect().left - parent.left);
        card.style.setProperty('--term-x', Math.min(x, Math.max(0, parent.width - 380)) + 'px');
      }
      card.classList.toggle('open', on);
      word.setAttribute('aria-expanded', String(on));
      if (on) {   // 부모 여백 차이만큼 한 번 더 맞춤
        const host = word.closest('.dc-bub, p, .dc-profile') || word;
        const d = host.getBoundingClientRect().left - card.getBoundingClientRect().left;
        if (Math.abs(d) > 1) card.style.setProperty('--term-x', (parseFloat(card.style.getPropertyValue('--term-x')) || 0) + d + 'px');
      }
    }
    function onTermKey(e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('dc-word')) { e.preventDefault(); openTerm(e.target); }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('dc-th-win')) { e.preventDefault(); threadNext(e.target.closest('.dc-th')); }
    }
    /* --- thread: 클릭으로 한 줄씩. 치는 중에 또 누르면 바로 완성 --- */
    async function threadNext(el) {
      if (!el) return;
      if (el._busy) { el._ff = true; return; }
      const ms = el._ms || (el._ms = [...el.querySelectorAll('.dc-th-list > .ms:not(.ms--typing)')]);
      const n = ms.length;
      let i = Number(el.dataset.shown || 0);
      if (i >= n) return;
      el._busy = true; el._ff = false;
      el.classList.add('tapped');
      const rm = reduce();
      const wait = (t) => new Promise((r) => { if (el._ff || rm) { r(); return; } setTimeout(r, t); });
      const show = (k) => { el._clk = Math.max(el._clk || 0, k); onScroll(); };
      const is = (m, c) => m && m.classList.contains(c);
      while (i < n && is(ms[i], 'ms--time')) i++;   // '2주 후' 같은 시간 줄은 다음 말과 함께
      if (i > Number(el.dataset.shown || 0)) show(i);
      const m = ms[i];
      if (is(m, 'ms--me')) {
        const field = el.querySelector('.ch-field'), typed = el.querySelector('.ch-typed'), send = el.querySelector('.ch-send');
        const chars = Array.from(m.textContent.trim());
        field.classList.add('focus');
        for (let c = 1; c <= chars.length && !el._ff && !rm; c++) { typed.textContent = chars.slice(0, c).join(''); field.classList.add('has'); await wait(DC.THREAD_KEY_MS); }
        typed.textContent = chars.join(''); field.classList.add('has');
        await wait(DC.THREAD_SEND_MS);
        send.classList.add('press'); setTimeout(() => send.classList.remove('press'), 160);
        typed.textContent = ''; field.classList.remove('has', 'focus');
        show(++i);
        if (window.Sound && Sound.on && Sound.unlock) Sound.unlock();
        if (i < n && is(ms[i], 'ms--read')) { await wait(DC.THREAD_AFTER_MS); show(++i); }   // '안 읽음'·'무응답'
      } else if (is(m, 'ms--them')) {
        const ty = el.querySelector('.ms--typing');
        ty.classList.add('on'); await wait(DC.THREAD_TYPING_MS); ty.classList.remove('on');
        show(++i);
      } else if (m) show(++i);
      el._busy = false; el._ff = false;
      // 클릭한 만큼 스크롤도 같이 → 다 본 뒤 바로 아래로 이어짐
      const span = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, (i - 0.38) / (n + 0.6)));
      const y = el.getBoundingClientRect().top + window.scrollY + p * span;
      if (y > window.scrollY + 2) { if (window.UI && UI.scrollTo && !rm) UI.scrollTo(y, DC.THREAD_CLICK_MS); else window.scrollTo(0, y); }
    }
    /* --- call: 끊기 버튼을 눌러도 안 끊김 — 폰 옆에 문구가 한 줄씩 쌓이고 폰이 짧게 떨림 --- */
    function hangup(el) {
      const log = el.querySelector('.dc-call-log');
      const line = document.createElement('p');
      line.textContent = el.dataset.end || DC.CALL_END_TEXT;
      log.appendChild(line);
      while (log.children.length > DC.CALL_LOG_MAX) log.firstElementChild.remove();
      const ph = el.querySelector('.dc-iph');
      const endB = el.querySelector('.dc-iph-end');
      endB.classList.remove('press'); void endB.offsetWidth; endB.classList.add('press');
      if (!reduce()) { ph.classList.remove('shake'); void ph.offsetWidth; ph.classList.add('shake'); }
      later(() => endB.classList.remove('press'), 180);
    }
    /* --- call: 받은 뒤 통화 시간이 흐름 (00:01, 00:02 …) --- */
    function callTimer(el, on) {
      const t = el.querySelector('.dc-iph-timer');
      if (!on) { if (el._ct) { clearInterval(el._ct); el._ct = null; } t.textContent = '00:00'; return; }
      if (el._ct) return;
      const t0 = Date.now();
      const draw = () => { const s = Math.floor((Date.now() - t0) / 1000); t.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
      draw();
      el._ct = setInterval(draw, 1000);
    }

    const onInboxClick = (e) => {
      // 전화: '밀어서 받기'를 누르면 바로 받음
      const slide = e.target.closest('.dc-iph-slide');
      if (slide) { slide.closest('.dc-call')._picked = true; onScroll(); return; }
      // 월간 달력의 메일 알림: 누르면 내용('얼마나 하셨어요?')이 열림
      const mail = e.target.closest('.dc-mc-n');
      if (mail) { mail.classList.add('open'); mail.setAttribute('aria-expanded', 'true'); return; }
      // 용어: 누르면 바로 아래(같은 글 왼쪽 끝에 맞춰) 카드 열기/닫기
      const word = e.target.closest('.dc-word');
      if (word) { openTerm(word); return; }
      // thread 알림창 [확인]: 누르면 창만 닫힘
      const thOk = e.target.closest('.dc-th-ok');
      if (thOk) { thOk.closest('.dc-th').classList.add('dlg-closed'); return; }
      // thread 대화창: 누를 때마다 한 줄씩 (앞 A사 대화처럼 내 말은 입력창에 쳐지고, 상대 말은 '…' 뒤에)
      const thWin = e.target.closest('.dc-th-win');
      if (thWin) { threadNext(thWin.closest('.dc-th')); return; }
      // 큰 동물 그림(figure): 누르면 슥 퍼지며 말풍선 (다시 누르면 원래대로)
      const figB = e.target.closest('.dc-fig-b');
      if (figB) { figB.classList.toggle('flat'); figB.closest('.dc-figure').classList.add('touched'); return; }
      // 전화: 빨간 끊기 버튼 — 눌러도 안 끊김
      const endB = e.target.closest('.dc-iph-end');
      if (endB) { hangup(endB.closest('.dc-call')); return; }
      // 달력(flip): 누르면 한 장 위로
      const cal = e.target.closest('.dc-flip-stack');
      if (cal) {
        const el = cal.closest('.dc-flip');
        const n = el.querySelectorAll('.dc-page').length;
        const k = Math.min(n - 1, Math.floor((el._pos || 0) + 1e-6) + 1);
        el._clicks = k;
        onScroll();
        // 누른 만큼 스크롤 위치도 같이 옮김 → 다 넘긴 뒤 바로 아래로 이어짐 (예전: 스크롤 위치가 그대로라 한참 더 내려야 했음)
        const span = el.offsetHeight - window.innerHeight;
        const p = Math.min(1, (k + 0.45 + 0.4) / (n + DC.FLIP_TAIL));
        const y = el.getBoundingClientRect().top + window.scrollY + p * span;
        if (y > window.scrollY) {
          if (window.UI && UI.scrollTo && !reduce()) UI.scrollTo(y, DC.FLIP_CLICK_MS); else window.scrollTo(0, y);
        }
        return;
      }
      const btn = e.target.closest('.dc-ib-ok');
      if (!btn) return;
      const el = btn.closest('.dc-inbox');
      el.dataset.bonus = '1';
      el.classList.add('bonus');
      startBonus(el);
      onScroll();
    };
    root.addEventListener('click', onInboxClick);
    root.addEventListener('keydown', onTermKey);

    /* --- glitch: 지직거림(짧게) ↔ 멀쩡함(조금 길게)을 번갈아 --- */
    const rnd = ([a, b]) => a + Math.random() * (b - a);
    function drawGlitch(el, k) {
      const box = el.querySelector('.dc-gl-box');
      const strips = el._strips || (el._strips = [...el.querySelectorAll('.dc-gl-s')]);
      const w = Math.max(0.3, Math.min(1, window.innerWidth / 1200));   // 좁은 화면은 덜 밀림
      strips.forEach((st) => {
        const on = k > 0 && Math.random() < k * 0.45;
        const x = on ? (Math.random() * 2 - 1) * k * DC.GLITCH_SHIFT * w : 0;
        st.style.transform = x ? `translateX(${x.toFixed(1)}px)` : '';
        st.classList.toggle('inv', on && Math.random() < 0.3);
      });
      if (k > 0.3) {   // 순간 떨림
        box.classList.remove('jit'); void box.offsetWidth; box.classList.add('jit');
        clearTimeout(el._jt); el._jt = setTimeout(() => box.classList.remove('jit'), DC.GLITCH_JIT_MS);
      }
    }
    function startGlitch(el) {
      if (el._gt) return;
      let burstEnd = performance.now() + rnd(DC.GLITCH_BURST_MS);
      const tick = () => {
        if (!alive) return;
        const now = performance.now();
        if (now < burstEnd) {
          drawGlitch(el, 0.45 + Math.random() * 0.55);
          el._gt = setTimeout(tick, rnd(DC.GLITCH_TICK_MS));
        } else {
          drawGlitch(el, 0);
          const calm = rnd(DC.GLITCH_CALM_MS);
          burstEnd = now + calm + rnd(DC.GLITCH_BURST_MS);
          el._gt = setTimeout(tick, calm);
        }
      };
      el._gt = setTimeout(tick, 200);
    }
    function stopGlitch(el) {
      if (el._gt) { clearTimeout(el._gt); el._gt = null; drawGlitch(el, 0); }
    }

    const SCENES = {
      glitch(el, p, vh) {
        // 화면에 보이는 동안 저절로 지직거림 (스크롤 위치와 상관없음)
        const r = el.getBoundingClientRect();
        const vis = r.top < vh && r.bottom > 0;
        if (vis && !reduce()) startGlitch(el); else stopGlitch(el);
        el.classList.toggle('cue-off', p >= DC.GLITCH_CUE_HIDE);
      },
      files(el, p) {
        const fs = el._fs || (el._fs = [...el.querySelectorAll('.dc-file')]);
        const pos = p * (fs.length + 0.6) - 0.2;
        fs.forEach((f, i) => f.classList.toggle('on', pos >= i));
      },
      inbox(el, p, vh) {
        const rows = el._rows || (el._rows = [...el.querySelectorAll('.dc-ib-row')]);
        const n = rows.length;
        // 스크롤로 쌓인 수와 '확인' 보너스로 쌓인 수 중 많은 쪽 (INBOX_MAX 에서 멈춤)
        const byScroll = Math.max(0, Math.min(n, Math.floor(p * (n + 0.8) + 0.3)));
        const shown = Math.min(n, Math.max(byScroll, el._bonusN || 0));
        rows.forEach((r) => {
          const on = Number(r.dataset.i) < shown;
          r.classList.toggle('on', on);
          if (on && window.Counter) Counter.hit(r);
        });
        el._base = shown;
        el.querySelector('.dc-ib-badge').textContent = shown;
        const full = shown >= n;
        el.classList.toggle('full', full);
        el.toggleAttribute('data-hint-off', full);   // 다 차면 창 아래 자기 안내가 뜨므로 공통 안내는 안 띄움
        el.classList.toggle('ask', p >= DC.INBOX_ASK && !full);
        // 보너스: 화면 밖으로 나가면 멈추고, 다시 보이면 이어서
        const r = el.getBoundingClientRect();
        const vis = r.top < vh && r.bottom > 0;
        if (el.dataset.bonus === '1' && !full) { if (vis) startBonus(el); else stopBonus(el); }
      },
      thread(el, p) {
        const ms = el._ms || (el._ms = [...el.querySelectorAll('.dc-th-list > .ms:not(.ms--typing)')]);
        const n = ms.length;
        if (p <= 0 && el.getBoundingClientRect().top > 0 && !el._busy) el._clk = 0;   // 장면 위로 다시 올라가면 처음부터
        // 스크롤로 보인 줄 수와 클릭으로 보인 줄 수 중 많은 쪽 (스크롤만 해도 다 볼 수 있음)
        const shown = Math.max(el._clk || 0, Math.min(n, Math.floor(p * (n + 0.6) + 0.4)), 0);
        const was = Number(el.dataset.shown || 0);
        ms.forEach((m, i) => {
          m.classList.toggle('on', i < shown);
          m.classList.toggle('pop', i < shown && i >= was && !reduce());
          if (i < shown && window.Counter && (m.classList.contains('ms--them') || m.classList.contains('dc-th-sys'))) Counter.hit(m);
        });
        // 같은 사람이 연달아 보낸 말풍선은 마지막 것만 꼬리
        const side = (m) => m.classList.contains('ms--me') ? 'me' : (m.classList.contains('ms--them') ? 'them' : '');
        ms.forEach((m, i) => m.classList.toggle('notail', !!side(m) && i + 1 < shown && side(ms[i + 1]) === side(m)));
        el.dataset.shown = shown;
        el.classList.toggle('dead', shown >= n);
        if (shown < n) el.classList.remove('dlg-closed');   // 위로 올렸다 다시 오면 알림창도 다시
      },
      flip(el, p) {
        const pg = el._pg || (el._pg = [...el.querySelectorAll('.dc-page')]);
        const n = pg.length;
        if (p <= 0 && el.getBoundingClientRect().top > 0) el._clicks = 0;   // 장면 위로 다시 올라가면 처음부터
        // 스크롤 위치와 누른 횟수 중 더 많이 넘긴 쪽
        const pos = Math.max(p * (n + DC.FLIP_TAIL) - 0.4, el._clicks || 0);
        el._pos = pos;
        pg.forEach((g, i) => {
          if (i === n - 1) return;   // 마지막 장은 남음
          const t = clamp01(pos - i);
          g.style.transform = t ? `translateY(${(-t * 6).toFixed(1)}%) rotateX(${(t * DC.FLIP_ANGLE).toFixed(1)}deg)` : '';
          g.style.opacity = (1 - seg(t, [0.6, 1])).toFixed(3);
        });
        el.classList.toggle('done', pos >= n - 1);
      },
      close(el, p) {
        const k = reduce() ? (p > DC.CLOSE_SHUT[0] ? 1 : 0) : seg(p, DC.CLOSE_SHUT);
        const e = 1 - Math.pow(1 - k, 3);
        el.querySelector('.dc-close-ceil').style.transform = `translateY(${(-100 + e * 100).toFixed(2)}%)`;
        el.querySelector('.dc-close-floor').style.transform = `translateY(${(100 - e * 100).toFixed(2)}%)`;
        el.classList.toggle('shut', k >= 1);
        const ls = [...el.querySelectorAll('.dc-close-lines p')];
        const [a, b] = DC.CLOSE_LINES;
        const st = (b - a) / Math.max(1, ls.length);
        ls.forEach((l, i) => {
          const t = seg(p, [a + i * st, a + i * st + st * 0.7]);
          l.style.opacity = t.toFixed(3);
          l.style.transform = `translateY(${((1 - t) * 12).toFixed(1)}px)`;
        });
      },
      // elevator: 숫자 1 → to, 그다음 양옆 문이 열림 (reduced-motion 이면 숫자만 바로 to)
      // ① 까맣게 → ② 안내 → ③ 문·전광판이 보임 → ④ 숫자 1 → to → ⑤ 문이 열림. 위로 올리면 거꾸로
      elevator(el, p) {
        const from = Number(el.dataset.from) || 1, to = Number(el.dataset.to) || 20;
        const rm = reduce();
        const step = (r) => (rm ? (p >= r[0] ? 1 : 0) : seg(p, r));
        const dark = step(DC.ELEV_DARK), lit = step(DC.ELEV_LIT), open = step(DC.ELEV_OPEN);
        const k = rm ? (p >= DC.ELEV_COUNT[0] ? 1 : 0) : seg(p, DC.ELEV_COUNT);
        el.querySelector('.dc-elev-n').textContent = String(Math.round(from + (to - from) * k));
        // 검은 막: 까매졌다가, 문이 보일 때 조금 걷히고, 문이 열리면 다 걷힘
        el.style.setProperty('--dark', (dark * (1 - 0.6 * lit) * (1 - open)).toFixed(3));
        el.style.setProperty('--lit', lit.toFixed(3));
        el.style.setProperty('--open', (open * open * (3 - 2 * open)).toFixed(3));
        el.classList.toggle('counting', k > 0 && k < 1);
        el.classList.toggle('arrived', k >= 1);
        el.classList.toggle('cue-on', p >= DC.ELEV_CUE[0] && p < DC.ELEV_CUE[1]);
      },
      // compare: 한 줄씩 채워짐
      compare(el, p) {
        const rows = el._rows || (el._rows = [...el.querySelectorAll('.dc-cmp-r')]);
        const k = seg(p, DC.COMPARE_ROWS) * rows.length;
        rows.forEach((r, i) => r.classList.toggle('on', reduce() ? p > 0 : k > i + 0.001 || (i === 0 && p > DC.COMPARE_ROWS[0])));
      },
      // deadline: 마감선이 shift 일 뒤로 스르륵
      deadline(el, p) {
        const idx = Number(el.dataset.idx) || 0, sh = Number(el.dataset.shift) || 0;
        const t = reduce() ? (p > (DC.DEADLINE_MOVE[0] + DC.DEADLINE_MOVE[1]) / 2 ? 1 : 0) : ease(seg(p, DC.DEADLINE_MOVE));
        const line = el.querySelector('.dc-dl-line');
        if (line) line.style.cssText = dlPos(idx + sh * t, Number(line.closest('.dc-dl-cal').style.getPropertyValue('--rows')) || 5);
        el.classList.toggle('moved', t >= 1);
      },
      // 월간 달력: 스크롤 지점에 따라 1~4단계. 위로 올리면 거꾸로
      month(el, p) {
        const [a, b, c] = DC.MONTH_AT;
        const st = p >= c ? 4 : p >= b ? 3 : p >= a ? 2 : 1;
        if (el._st === st) return;
        const was = el._st || 1;
        el._st = st;
        for (let i = 2; i <= 4; i++) el.classList.toggle('s' + i, st >= i);
        el.style.setProperty('--paint', (reduce() ? 0 : DC.MONTH_PAINT_MS) + 'ms');
        // 오리 얼굴: 단계마다 다른 칸으로 이동 + 표정 바뀜
        const face = el.querySelector('.dc-mc-face');
        if (face) {
          const day = st <= 2 ? el.dataset.con : st === 3 ? el.dataset.seol : el.dataset.next;
          const cell = el.querySelector(`.dc-mc-c[data-day="${day}"]`);
          if (cell) {
            const nudge = st === 1 ? 0.55 : st === 3 ? 0.62 : 0.5;   // 칸 안에서 얼굴이 놓이는 위치(가로 비율)
            face.style.left = (cell.offsetLeft + cell.offsetWidth * nudge) + 'px';
            face.style.top = (cell.offsetTop + cell.offsetHeight * (st === 2 ? 0.86 : 0.7)) + 'px';
          }
          face.querySelectorAll('img').forEach((im) => im.classList.toggle('on', Number(im.dataset.i) === Math.min(st, face.children.length) - 1));
        }
        // ④ 알림이 처음 뜰 때: 진동음 + 화면 떨림 + 받은 연락 +1
        if (st < 4) { const nn = el.querySelector('.dc-mc-n.open'); if (nn) { nn.classList.remove('open'); nn.setAttribute('aria-expanded', 'false'); } }   // 위로 올리면 다시 닫힘
        if (st === 4 && was < 4) {
          const n = el.querySelector('.dc-mc-n');
          if (n) {
            if (window.Counter) Counter.hit(n);
            setTimeout(() => {
              if (el._st !== 4) return;
              App.ding?.('message');   // 띠링
              if (window.Sound && Sound.buzz) Sound.buzz(Sound.plan('message'), el.querySelector('.dc-mc-n'));
            }, reduce() ? 0 : 380);
          }
        }
      },
      cal(el, p) {
        const n = Number(el.dataset.n) || 1;
        const pos = p * (n + 0.8);
        const at = Math.min(n - 1, Math.floor(pos));
        el.querySelectorAll('.dc-cell').forEach((c, i) => {
          c.classList.toggle('past', i < at);
          c.classList.toggle('on', i === at);
        });
        el.classList.toggle('msg', pos >= n - 0.6);
      },
      call(el, p) {
        const rm = reduce();
        const blink = !rm && DC.CALL_BLINKS.some(([a, b]) => p >= a && p < b);
        el.querySelector('.dc-call-blink').style.opacity = blink ? 1 : 0;
        el.querySelector('.dc-call-dark').style.opacity = seg(p, DC.CALL_DARK).toFixed(3);
        // 장면 위로 다시 올라가면 처음부터 (버튼으로 받았던 것도 취소)
        if (p <= 0 && el.getBoundingClientRect().top > 0) { el._picked = false; el.querySelector('.dc-call-log').textContent = ''; }
        const wrap = el.querySelector('.dc-iph-wrap');
        const ph = seg(p, DC.CALL_PHONE);
        wrap.style.opacity = ph.toFixed(3);
        wrap.style.transform = rm ? '' : `translateY(${((1 - ph) * 40).toFixed(1)}px) scale(${(0.96 + ph * 0.04).toFixed(3)})`;
        // 받기: 스크롤로 손잡이가 밀리거나, 버튼을 누르면 바로
        const a = el._picked ? 1 : seg(p, DC.CALL_ANSWER);
        el.style.setProperty('--ans', a.toFixed(3));
        const onCall = a >= 1;
        if (ph > 0.9 && window.Counter) Counter.hit(el);   // 전화 한 통
        if (onCall !== el.classList.contains('on-call')) {
          const on = el.querySelector('.dc-iph-on'), inc = el.querySelector('.dc-iph-in');
          on.inert = !onCall; on.setAttribute('aria-hidden', onCall ? 'false' : 'true');
          inc.inert = onCall; inc.setAttribute('aria-hidden', onCall ? 'true' : 'false');
        }
        el.classList.toggle('on-call', onCall);
        el.toggleAttribute('data-hint-off', !onCall);   // 받기 전(슬라이더)에는 공통 안내 안 띄움
        el.querySelector('.dc-iph').classList.toggle('ring', ph > 0.9 && !onCall && !rm);
        callTimer(el, onCall);
        const qt = seg(p, DC.CALL_QUOTE);
        const q = el.querySelector('.dc-call-q');
        q.style.opacity = (onCall ? qt : 0).toFixed(3);
        q.style.transform = `translateY(${((1 - qt) * 12).toFixed(1)}px)`;
      },
      break(el, p) {
        const k = seg(p, DC.BREAK_RANGE);
        el.style.setProperty('--k', k.toFixed(3));
        el.classList.toggle('glitch', k > 0.45);
        el.classList.toggle('broken', k > 0.85);
      },
      code(el, p, vh) {
        const pre = el.querySelector('.dc-code-txt');
        pre.style.transform = `translateY(${(-p * Math.max(0, pre.scrollHeight - vh * 0.6)).toFixed(1)}px)`;
        const ls = el.querySelectorAll('.dc-cl');
        const n = ls.length || 1;
        ls.forEach((l, i) => {
          const a = i / n, b = (i + 1) / n;
          const inn = clamp01((p - a) / (0.25 / n));
          const out = i === n - 1 ? 0 : clamp01((p - (b - 0.2 / n)) / (0.2 / n));
          l.style.opacity = (inn * (1 - out)).toFixed(3);
          l.style.transform = `translateY(${((1 - inn) * 30 - out * 30).toFixed(1)}px)`;
        });
      },
      question(el, p) {
        const a = el.querySelector('.dc-qa');
        if (!a) return;
        const t = seg(p, DC.QUESTION_ANSWER);
        a.style.opacity = t.toFixed(3);
        a.style.transform = `translateY(${((1 - t) * 14).toFixed(1)}px)`;
      }
    };

    /* --- 배경색: 층 tone 들을 기준점으로 이어서 섞음 --- */
    function anchors() {
      const out = [];
      const y0 = window.scrollY;
      const list = [...secs, ...fades].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      list.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (el.classList.contains('dc-fade') || el.classList.contains('dc-close')) {
          const prevC = out.length ? out[out.length - 1].c : hex('#ffffff');
          out.push({ y: r.top + y0, c: prevC });
          out.push({ y: r.bottom + y0, c: hex(el.dataset.fadeTone) });
        } else {
          out.push({ y: r.top + y0, c: hex(el.dataset.tone) });
        }
      });
      return out.sort((a, b) => a.y - b.y);
    }
    function colorAt(y, as) {
      if (!as.length) return hex('#ffffff');
      if (y <= as[0].y) return as[0].c;
      for (let i = 0; i < as.length - 1; i++) {
        if (y < as[i + 1].y) return mix(as[i].c, as[i + 1].c, (y - as[i].y) / Math.max(1, as[i + 1].y - as[i].y));
      }
      return as[as.length - 1].c;
    }

    function update() {
      const vh = window.innerHeight;
      // 인물 구간이 화면에 걸쳐 있을 때만 배경·층 표시
      const first = arts[0].getBoundingClientRect(), lastR = arts[arts.length - 1].getBoundingClientRect();
      const inView = first.top < vh * DC.FLOOR_AT && lastR.bottom > 0;
      const near = first.top < vh && lastR.bottom > 0;
      bg.classList.toggle('on', near);

      const c = colorAt(window.scrollY + vh * DC.BG_SAMPLE, anchors());
      const rgb = `rgb(${c.join(',')})`;
      bg.style.backgroundColor = rgb;
      const isDark = lum(c) < DC.DARK_AT;
      if (isDark !== dark) {
        dark = isDark;
        arts.forEach((a) => a.classList.toggle('is-dark', isDark));
        fi.classList.toggle('is-dark', isDark);
      }
      arts.forEach((a) => a.style.setProperty('--dc-bg', rgb));

      // 지금 보고 있는 인물(건물): 기준점이 그 article 안에 있을 때만. 인물 사이 전환 장면에선 없음
      const y = vh * DC.FLOOR_AT;
      const art = inView ? arts.find((a) => { const r = a.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || null : null;
      if (art !== curArt) { curArt = art; if (art) buildMap(art); }
      let f = '';
      if (art) for (const s of art.querySelectorAll('.dc-sec')) { if (s.getBoundingClientRect().top <= y) f = s.dataset.floor; }
      fi.classList.toggle('on', !!f);
      map.classList.toggle('on', !!art);
      map.inert = !art;
      map.classList.toggle('is-dark', !!dark);
      if (art) {
        const at = mapFloors.indexOf(f);   // -1 = 입구 (건물 위)
        map.style.setProperty('--at', at);
        map.querySelectorAll('li').forEach((li) => li.classList.toggle('cur', li.dataset.f === f));
        const now = map.querySelector('.dc-map-now'); if (now) now.textContent = f;
        if (map.dataset.f !== f) {
          map.dataset.f = f;
          map.classList.add('peek'); clearTimeout(peekT);
          peekT = setTimeout(() => map.classList.remove('peek'), DC.MAP_PEEK_MS);
        }
      }
      if (f && f !== curFloor) {
        fiN.textContent = f;
        fi.classList.remove('flip'); void fi.offsetWidth; fi.classList.add('flip');
      }
      curFloor = f || curFloor;

      // alert: 맥 화면이 거의 다 보일 때 한 번만 띠링
      alerts.forEach((el) => {
        if (el.dataset.rung) return;
        const r = (el.querySelector('.dc-mac') || el).getBoundingClientRect();
        const seen = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.min(r.height, vh);
        if (seen >= DC.ALERT_SEEN) {
          el.dataset.rung = '1';
          later(() => { el.classList.add('ring'); App.ding?.('message'); window.Counter && Counter.hit(el); }, reduce() ? 0 : DC.ALERT_DELAY);
        }
      });

      scenes.forEach((el) => {
        const r = el.getBoundingClientRect();
        // 장면보다 위로 올라가면 누른 것(전화 받기 · 달력 넘기기)도 처음으로
        if (r.top > vh * 0.5) { el._picked = false; el._clicks = 0; }
        if (r.bottom < -vh || r.top > vh * 2) return;
        SCENES[el.dataset.scene]?.(el, sceneP(el, vh), vh);
      });
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; if (alive) update(); });
    };

    /* --- 등장: 말풍선은 "•••" 다음 말 (여러 개면 차례로) --- */
    const queue = [];
    let speaking = false;
    function pump() {
      if (!alive || speaking || !queue.length) return;
      speaking = true;
      const el = queue.shift();
      // 이미 화면 밖으로 지나간 말풍선은 기다리지 않고 바로 (단면도로 여러 층을 건너뛸 때)
      const rr = el.getBoundingClientRect();
      if (rr.bottom < 0 || rr.top > window.innerHeight) { el.classList.add('said'); speaking = false; pump(); return; }
      const len = (el.textContent || '').trim().length;
      const wait = queue.length > 1 ? DC.SAY_FAST : Math.min(DC.SAY_MAX, DC.SAY_MIN + len * DC.SAY_PER_CHAR);
      later(() => { el.classList.add('said'); speaking = false; later(pump, 110); }, wait);
    }
    function enter(el) {
      el.classList.add('in');
      if (window.Counter && el.classList.contains('mn') && el.closest('.dc-notis')) Counter.hit(el);
      if (el.classList.contains('dc-tk')) { if (reduce()) el.classList.add('said'); else { queue.push(el); pump(); } }
    }
    const srs = [...root.querySelectorAll('.dc .sr')];
    if (reduce()) alerts.forEach((el) => { el.dataset.rung = '1'; el.classList.add('ring'); });
    let io = null;
    if (reduce() || !('IntersectionObserver' in window)) srs.forEach(enter);
    else {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); enter(en.target); } });
      }, { rootMargin: '0px 0px -15% 0px', threshold: 0.01 });
      srs.forEach((el) => io.observe(el));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      io && io.disconnect();
      bg.remove(); fi.remove(); map.removeEventListener('click', onMapClick); map.remove(); clearTimeout(peekT);
      root.removeEventListener('click', onInboxClick);
      root.removeEventListener('keydown', onTermKey);
      root.querySelectorAll('.dc-inbox').forEach(stopBonus);
      root.querySelectorAll('.dc-gl').forEach((el) => { clearTimeout(el._gt); clearTimeout(el._jt); });
      root.querySelectorAll('.dc-call').forEach((el) => clearInterval(el._ct));
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }

  window.Descent = { html, story, mount, IPH };   // IPH: 아이폰 아이콘 (외주 체험의 새벽 전화에서도 씀)
})();
