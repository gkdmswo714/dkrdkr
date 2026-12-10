/* ------------------------------------------------------------
 * 사이트의 모든 텍스트·이미지 경로
 * 편집 규칙: 따옴표 "" 와 쉼표 , 만 조심하세요.
 * 맨 앞의 'window.PEOPLE_DATA =' 와 맨 끝의 ';' 는 지우지 마세요.
 * 틀리면 화면에 "DATA LOAD FAILED" 가 뜹니다. 크롬 ⌥⌘J 로 몇 번째 줄인지 확인.
 *
 * ============ 전체 흐름 (위에서 아래로 스크롤) ============
 *  opening   알림이 쌓임 → 확인창 [아니오] [네]
 *            ('아니오'는 창이 흔들리기만 함, '네'를 눌러야 진행)
 *  chat      메시지 대화. 화면을 누를 때마다 메시지가 하나씩 (tapHint 안내)
 *            다 보면 1.5초 뒤 저절로 대화가 흐려지며 검은 화면 → outro 문장
 *            → 스크롤하면 이탤릭 outro2 → 두 문장이 사라짐
 *  lineup    검은 화면이 밝아지며 네 동물이 하나씩 놓이고 "이들은 모두 피해자입니다."
 *            동물에 마우스를 올리면 says 말풍선, 누르면 그 동물 이야기로 (스크롤만 하면 order 순서)
 *  descents  인물별 하강 이야기. 인물마다 자기 건물: 각자 1F부터, 단면도도 인물마다 새로
 *            한 인물이 끝나면 다시 네 동물 나열(hubTitle) — 본 동물은 체크, 남은 동물을 고름
 *  ending    네 동물을 다 보면: 받은 연락 수 → 마지막 알림 [답장] → 저절로 "넵 가능합니다"
 *
 *  ■ 받은 연락 카운터 (왼쪽 아래): 알림·상대 메시지·부재중·전화·inbox 항목이 뜰 때마다 +1
 *  ■ 색 규칙: 흰색 · 검정 · 회색 + #1100ff. #1100ff 는 '갑'(담당자·클라이언트 메시지, 알림)에만
 *
 * ============ 메시지 대화 (chat.items) ============
 *  them   : 상대 메시지. "…" 입력 중 표시가 잠깐 보였다가 뜸
 *  me     : 내 메시지. 아래 입력창에 한 글자씩 쳐진 뒤 전송됨
 *           "draft" 를 넣으면 → draft 를 쳤다가 → 멈칫 → 다 지우고 → text 를 쳐서 보냄
 *           예) { "type": "me", "draft": "그건 좀 어려울 것 같", "text": "넵 가능합니다" }
 *  time   : 가운데 날짜·시간 (잠깐 멈춤)
 *  system : 부재중 전화 같은 회색 안내 (첫 줄 굵게, 줄바꿈은 \n)
 *  read   : 바로 위 내 메시지 아래 '읽음'
 *  속도는 js/scenes.js 맨 위 CHAT 상수에서 조절
 *
 * ============ 인물 이야기 (descents) ============
 *  { "who": "오리", "name": "오리",
 *    "icon": 엎드린 그림, "avatar": 말풍선 옆 얼굴 그림,
 *    "faces": 표정 세트 경로 앞부분 (예: "assets/animals/duck_face_")
 *             → 있으면 말풍선 face 값(meh / annoyed / tired / sad / shock)에 맞는 얼굴,
 *               없으면 avatar 가 붙음
 *    "startFloor": "1F",  ← 시작 층. 비워두면 1F
 *    (예전 "handoff" 문장은 지금 안 씀 — 인물 사이에는 네 동물 나열(lineup.hubTitle)이 들어감)
 *    "sections": [ { "floor": "1F", "tone": "#ffffff", "blocks": [ … ] }, … ] }
 *
 *  title : 구간 제목. 층이 바뀌는 구간이면 화면 폭 전체의 검은 막대에 "B1  제목",
 *          같은 층 안이면 구간 맨 위에 "제목" (번호는 안 붙음, js/descent.js 의 CHAP_NUM: true 면 1. 2. 3. 자동)
 *  floor : 오른쪽 위 층 표시 + 왼쪽 단면도. 비워두면 바로 위 구간의 한 층 아래로 자동
 *  entrance : true 면 1F 들어가기 전 건물 입구(프롤로그). 층 표시 없음
 *  past  : true 면 과거의 기억 — 말풍선 모서리와 그림이 살짝 바랜 느낌
 *  tone  : 이 구간 배경색. 스크롤에 따라 다음 구간 색으로 천천히 섞임.
 *          배경이 어두우면 글자가 자동으로 흰색이 됨
 *
 *  ■ 블록 종류
 *    profile  소개 + 이야기를 끌고 가는 질문   { "text", "question" }
 *    term     용어 각주 카드                    { "word", "text" }
 *             → 같은 인물 이야기 본문에서 word 가 처음 나오는 곳이 자동으로 파란색이 됨
 *    keyq     화면 가운데 큰 질문 한 줄          { "text", "italic": true 면 기울임 }
 *    q        기자 질문                        { "text" }
 *    a        말풍선                            { "text", "face", "clear": true 면 흐림이 걷히며 등장 }
 *    note     기자 해설(회색 글)                { "text" }
 *    alert    맥 화면 위로 알림 하나            { "sender", "text", "time", "clock", "image", "mood" }
 *    calendar 날짜 칸이 스크롤로 넘어가고 마지막 칸에 메시지
 *             { "title", "days": [ { "label", "date", "sub" }, …, { "label", "message": { "sender", "text", "time" } } ] }
 *    call     깜박임 → 흐려짐 → 전화 수신 화면 → 화면 가득 인용   { "time", "caller", "quote" }
 *    question 화면에 질문 한 줄만, 스크롤하면 답이 떠오름          { "text", "answer" }
 *    break    웹사이트 목업이 스크롤에 따라 깨짐                  { "url", "logo", "headline", "button", "error" }
 *    code     화면 가득 코드가 흐르고 대사가 한 줄씩 지나감        { "lines": [ … ] }
 *    fade     화면이 점점 어두워지는 구간                         { "tone": 끝 색, "vh": 길이(화면 배수) }
 *    line     화면에 한 줄만 밝게                                 { "text" }
 *    quote    화면 가득 큰 인용                                   { "lead": 위에 작게, "text", "caption" }
 *    notis    작은 알림들                                         { "items": [ { "kind", "sender", "time", "text" } ] }
 *    tag      일화 옆 작은 정보 라벨 (항목명 | 값)                 { "items": [ { "k", "v" } ] }
 *             → 말풍선(a) 바로 다음에 넣으면 말풍선 글줄에 맞춰 들여 써짐
 *    term 에 "match" 를 적으면 본문에서 그 글자를 파란색으로 (예: word "내용증명", match "내용 증명")
 *
 *  ■ 판다 이야기에서 새로 생긴 블록
 *    glitch   화면 가득 이탤릭 큰 글씨가 스크롤에 따라 지직지직 깨짐   { "text" }
 *    files    수정 파일 아이콘이 하나씩 떠올라 화면을 채움 (마지막 파일은 파란 이름)
 *             { "items": [ "시안_1차.ai", … ], "caption" }
 *    inbox    메시지 목록에 연락이 위에서부터 쌓이고 안 읽음 숫자가 올라감 + '클릭하시겠습니까?'
 *             { "title", "items": [ { "sender", "text", "time" } ], "confirm", "button", "more": [ 보너스 미리보기 … ] }
 *             → 스크롤만으로 전부 보임. [확인]을 누르면 남은 것이 빠르게 쌓이는 보너스 (20개에서 멈춤)
 *    thread   메시지 대화가 스크롤에 따라 한 줄씩 (자동 재생 아님). 마지막까지 가면 창이 회색으로 죽음
 *             { "contact", "items": [ { "type": "me" | "them" | "time" | "status" | "system", "text" } ] }
 *             status = 말풍선 아래 작은 회색 글('안 읽음'), system = 가운데 회색 안내
 *             leave = 대화창 위에 알림창 하나 { "text": 굵은 제목, "sub": 작은 글, "button": "확인" }
 *    court    법원 건물 앞에 지친 동물 (건물은 임시 그림)          { "label", "image": 건물 그림 경로(선택) }
 *  ■ 외전(기린) 블록 — descents 에 "up": true 를 두면 건물이 위로 올라감 (1F → 10F → 20F …, 층 막대에 ▲, 단면도도 위로 쌓임)
 *    section 에 "noSlab": true → 층 막대 없이 지나가는 층 (단면도에만 칸)
 *    label     이야기 맨 앞 작은 라벨          { "text": "외전" }
 *    quote 에 "size": "xl" → 화면 가득 큰 이탤릭 인용 (지지직 장면 글씨 크기, 효과 없이)
 *    elevator  엘리베이터 층 표시창 숫자가 스크롤로 올라가고 문이 열림   { "from": 1, "to": 20 }
 *    compare   두 열 비교표, 스크롤로 한 줄씩   { "cols": ["스튜디오", "엔터사"], "rows": [ { "k": 항목, "a": 왼쪽, "b": 오른쪽 }, … ] }
 *    fence     울타리 안 동물 / 들판의 실루엣 + 아래 문장   { "labels": [왼쪽, 오른쪽], "inside"(선택), "outside": 실루엣 그림, "text" }
 *    deadline  같은 달력 두 번: ① 고정된 마감(자물쇠) ② 스크롤로 마감선이 shift 일 뒤로
 *              { "year", "month", "day": 마감일, "shift": 옮겨지는 날 수, "labels": [① 제목, ② 제목], "chip": "마감" }
 *    stolen    내 레터링(인스타) → 남의 제품에 찍혀 판매중 → 충격받은 얼굴
 *              { "lettering", "handle", "product", "price", "badge": "판매중", "face"(선택: 충격 표정 그림) }
 *    lookdown  맨 위층에서 아래를 내려다보는 그림   { "others": [아래층에 희미하게 보일 동물 그림들], "caption"(선택) }
 *
 *    calendar 에 "view": "month" → macOS 캘린더 월간 보기 (오리 B1). 화면에 고정된 채 스크롤 4단계
 *             ① 빈 달력 ② contractDay 에 계약 칩 ③ holidayDays 가 왼쪽부터 파랗게 + seollalDay 강조 ④ nextDay 테두리 + 알림
 *             { "year": 2019, "month": 2(몇 월), "contractDay": 1, "holidayDays": [4,5,6], "seollalDay": 5, "nextDay": 6,
 *               "chips": { "contract": "계약 · A사", "holiday": "설 연휴", "seollal": "설날" },
 *               "message": { "sender", "time", "text" }, "faces": [단계 1~4 오리 표정 그림 경로] }
 *             (예전 4칸 가로 카드는 오리 B1 의 "_legacy" 에 보관)
 *    calendar 에 "flip": true → 달력을 누르면(또는 스크롤하면) 한 장씩 위로 넘어감
 *             { "flip": true, "pages": [ "1월", … ], "hint": 가운데 안내("" 면 없음), "caption": 마지막 장에서 뜨는 문장 }
 *    close    천장과 바닥이 맞닿으며 화면이 검게 닫히고 정리 문장이 한 줄씩   { "lines": [ … ] }
 *
 *  ■ 새로 생긴 블록 (층마다 최소 한 번은 화면을 크게 쓰는 장면)
 *    say      결정적인 클라이언트의 말 — 화면 전체 #1100ff + 흰 글씨 크게   { "text", "who": 위에 작게(선택) }
 *    figure   화면 가득 큰 동물 전신 그림   { "image": 그림 경로(없으면 그 인물 icon), "caption"(선택),
 *             "say": 누르면 그림이 바닥에 슥 퍼지며 위에 뜨는 말풍선(선택) }
 *    call 에 "endText" 를 적으면 끊기 버튼을 눌렀을 때 쌓이는 문구가 바뀜 (기본 '전화를 끊을 수 없습니다.')
 *    inbox 는 20개까지만 쌓임 (items 가 모자라면 more 문구로 채움, 개수는 js/descent.js 의 INBOX_MAX)
 *  "_note" 는 화면에 안 나오는 메모. "임시 문장" / "TODO" 표시가 있는 곳은 다시 확인해주세요.
 *  연출 속도·구간은 js/descent.js 맨 위 DC 상수에서 조절
 *
 *  ■ experience (외주 체험) — 오프닝 확인창에서 '네'를 누르면 나오는 장면 (예전 A사 메시지 대화 자리)
 *    독자가 디자이너가 되어 포스터 시안을 만들고, 클라이언트 연락에 계속 끊김. 모든 단계는 클릭으로 진행
 *    "mission": 처음 카드 문장, "app": 메뉴바 왼쪽 앱 이름, "file": 창 제목 파일명 앞부분(_1차.ai 가 붙음),
 *    "poster": 포스터 큰 제목, "sender": 갑의 이름(알림 보낸 사람),
 *    "clock": { "start": 시작 시각 "19:30", "call": 새벽 전화 시각 "02:00", "final": 최종 제출 무렵 "04:20" } (24시간제로 적기)
 *    "events": 클라이언트 말 — 각 항목 { "text": 화면 문구, "source": 실제로 그 말을 들은 동물(판다/오리/개미/기린), "line": 결말에 다시 쌓일 때 문구(없으면 text) }
 *       progress(1차 알림) · redo(1차 보낸 뒤) · call(새벽 전화 받은 뒤 큰따옴표) · concept(새 컨셉 + 별 스티커)
 *       · reference(2차 보낸 뒤) · deadline(마감 D-from → D-to) · missed(부재중, count 통) · shut(의견을 말하면 glitch)
 *    "thread": 최종 보낸 뒤 메시지 대화 (type: me / them / time / read / system) — system 에서 창이 회색으로 죽음
 *    "ending": 결말 첫 문장, "endingLines": 결말에 쌓일 말 순서(events 이름, "thread:마지막" = 대화의 system 줄)
 *    문구·시간·개수는 여기서, 속도·대기 시간은 js/experience.js 맨 위 EX 상수에서 조절
 *
 *  ■ 예전 데이터는 맨 아래 "_legacy" 안에 그대로 보관 (본편에서는 안 씀)
 *    stories(인물별 이야기, 예전 오리 포함) · chapters/reveal/bottom/outro(층별 챕터, #/floors 로 볼 수 있음)
 *    · people(아카이브) · delivery · intro · call
 * ---------------------------------------------------------- */
window.PEOPLE_DATA = {
  "_readme": "이미지 경로는 '/'로 시작하지 않는 상대경로로 적어주세요. 파일이 없으면 자동으로 placeholder 가 보입니다. 텍스트 안의 {STUDIO}는 js/config.js의 스튜디오 이름으로 치환됩니다.",

  "opening": {
    "_note": "첫 화면 알림. 처음 하나는 바로 뜨고, 나머지는 가만히 있으면 점점 빨라지며 저절로 쌓임(스크롤해도 진행). 다 쌓이면 확인창에서 멈춤. 위에서부터 순서대로.",
    "_types": "type: message(메시지) / call(부재중 전화). repeat: 같은 알림을 몇 통 연달아 쌓을지. who: 이 연락을 실제로 받은 동물(예전 층별 챕터의 반전 장면에서 쓰던 값, 지금 본편에서는 안 씀).",
    "notifications": [
      { "type": "message", "sender": "A사 담당자", "text": "얼마나 하셨어요?", "who": "오리", "time": "설날 다음 날" },
      { "type": "call",    "sender": "A사 담당자", "text": "부재중 전화", "who": "오리", "time": "오전 2:00" },
      { "type": "message", "sender": "B사 담당자", "text": "레퍼런스 대체 뭘 보신 거예요?", "who": "오리" },
      { "type": "message", "sender": "A사 담당자", "text": "확인하시면 바로 연락 주세요" },
      { "type": "call",    "sender": "대표님",     "text": "부재중 전화", "repeat": 10, "who": "개미" },
      { "type": "message", "sender": "C사 담당자", "text": "아 그냥 시키는 것만 하세요", "who": "판다" },
      { "type": "message", "sender": "B사 담당자", "text": "처음 시안이랑 너무 다른데요?" },
      { "type": "call",    "sender": "B사 담당자", "text": "부재중 전화" },
      { "type": "message", "sender": "A사 담당자", "text": "오늘 안으로 가능할까요?" },
      { "type": "message", "sender": "C사 담당자", "text": "로고 좀 더 크게요" },
      { "type": "message", "sender": "D사 담당자", "text": "시안 3개만 더 부탁드려요" },
      { "type": "call",    "sender": "대표님",     "text": "부재중 전화", "repeat": 3 },
      { "type": "message", "sender": "B사 담당자", "text": "그냥 1차 시안으로 갈게요" },
      { "type": "message", "sender": "A사 담당자", "text": "단가는 좀 맞춰주세요" },
      { "type": "message", "sender": "C사 담당자", "text": "이건 수정 횟수에 안 들어가죠?" },
      { "type": "call",    "sender": "A사 담당자", "text": "부재중 전화", "repeat": 4 },
      { "type": "message", "sender": "D사 담당자", "text": "내일 아침까지요" },
      { "type": "message", "sender": "B사 담당자", "text": "답장 왜 안 하세요?" },
      { "type": "message", "sender": "C사 담당자", "text": "???", "repeat": 3 },
      { "type": "call",    "sender": "대표님",     "text": "부재중 전화", "repeat": 5 },
      { "type": "message", "sender": "A사 담당자", "text": "지금 통화 되세요?" },
      { "type": "message", "sender": "D사 담당자", "text": "주무세요?" }
    ],
    "dialog": {
      "_note": "알림이 다 쌓이면 뜨는 macOS 확인창. '아니오'는 창이 좌우로 흔들리기만 하고, '네'를 눌러야 메시지 대화로 넘어감.",
      "title": "끊임없는 알람,",
      "body": "외주 스튜디오가 겪은 갑질을 알아보시겠습니까?",
      "no": "아니오",
      "yes": "네"
    }
  },

  "experience": {
    "_note": "외주 체험 (2026-12-10 추가). 예전 A사 메시지 대화(chat) 대신 오프닝 확인창 '네' 다음에 나옴. 끝나면 chat.outro → chat.outro2 → 동물 나열",
    "mission": "A사 신곡 포스터 시안을 완성해서 보내세요.",
    "start": "시작",
    "app": "시안.ai",
    "file": "포스터_시안",
    "poster": "NEW SINGLE",
    "sender": "A사 담당자",
    "clock": { "start": "19:30", "call": "02:00", "final": "04:20" },
    "tools": { "drag": "제목을 끌어서 옮기기", "color": "배경", "size": "제목 크기", "send": "시안 보내기", "final": "최종 보내기", "explain": "제 의도를 설명할게요", "placeholder": "이 시안의 의도는…", "submit": "보내기" },
    "confirm": { "yes": "네", "yes2": "넵" },
    "events": {
      "progress":  { "text": "얼마나 하셨죠? 작업 진행 상황 좀 볼 수 있나요?", "source": "오리" },
      "redo":      { "text": "다시 해주세요.", "source": "판다" },
      "call":      { "time": "02:00", "text": "얼마나 하셨어요? 궁금해서요.", "source": "오리", "slide": "밀어서 받기" },
      "concept":   { "text": "저희 새로운 컨셉이 생겼는데, 이것도 같이 넣어주셔야 할 것 같아요", "source": "오리" },
      "reference": { "text": "레퍼런스 대체 뭘 보신 거예요?", "source": "오리" },
      "deadline":  { "label": "마감", "from": 30, "to": 3, "line": "마감 D-30 → D-3", "source": "개미" },
      "missed":    { "sender": "대표님", "text": "부재중 전화", "count": 10, "line": "대표님 · 부재중 전화 10통", "clear": "모두 지우기", "source": "개미" },
      "shut":      { "text": "아, 그냥 시키는 대로 해주세요. 왜 이렇게 말이 많아요?", "source": "판다" }
    },
    "thread": [
      { "type": "me", "text": "최종 보냈습니다." },
      { "type": "them", "text": "네. 수고하셨어요." },
      { "type": "time", "text": "2주 후" },
      { "type": "me", "text": "아직 입금이 안 되었는데 확인 부탁드립니다." },
      { "type": "read", "text": "안 읽음" },
      { "type": "time", "text": "한 달 후" },
      { "type": "me", "text": "확인 부탁드립니다." },
      { "type": "system", "text": "차단되었습니다.", "source": "판다" }
    ],
    "tapHint": "화면을 클릭해서 대화를 확인해보세요!",
    "ending": "방금 당신이 받은 말들은 모두,\n실제로 누군가 들은 말입니다.",
    "endingLines": ["progress", "redo", "call", "concept", "reference", "deadline", "missed", "shut", "thread:마지막"],
    "cue": "스크롤해서 계속 보기",
    "skip": "건너뛰기 ›"
  },

  "chat": {
    "_noteNow": "2026-12-10 부터 본편에서는 이 대화 대신 experience(외주 체험)가 나옴. 대화 부분(items)은 #/chat 으로만 볼 수 있는 예전 장면이고, outro · outro2 는 체험 뒤 검은 화면 문장으로 계속 씀",
    "_note": "확인창에서 네를 누르면 나오는 메시지 대화. 화면을 누를 때마다 하나씩 (time·system 은 다음 메시지와 함께). me 에 draft 를 넣으면 썼다가 지우고 다시 씀. 다 보면 저절로 검은 화면 + outro, 스크롤하면 outro2(이탤릭). 지금 대화는 더미(예시).",
    "contact": "A사 담당자",
    "tapHint": "화면을 클릭해서 대화를 확인해보세요!",
    "cue": "스크롤해서 계속 보기",
    "items": [
      { "type": "time", "text": "2월 9일 (월) 오후 7:33" },
      { "type": "them", "text": "시안 확인했습니다~" },
      { "type": "them", "text": "근데 저희가 생각한 느낌이랑은 좀 달라서요" },
      { "type": "me",   "draft": "혹시 피드백을 조금 더 구체적으로", "text": "어떤 부분이 다르게 느껴지셨을까요?" },
      { "type": "them", "text": "음 그냥 전체적으로요? 좀 더 아련한데 세게요" },
      { "type": "me",   "text": "넵! 수정해서 다시 드리겠습니다" },
      { "type": "time", "text": "2월 10일 (화) 오전 2:13" },
      { "type": "system", "text": "★ 부재중 전화 ★\n대표님\n02/10 오전 02:13" },
      { "type": "them", "text": "주무세요?" },
      { "type": "them", "text": "내일 오전 회의 전까지 하나만 더 받아볼 수 있을까요" },
      { "type": "me",   "draft": "지금 새벽 2시인데", "text": "네 가능합니다" },
      { "type": "read" },
      { "type": "time", "text": "2월 12일 (목) 오후 11:48" },
      { "type": "them", "text": "얼마나 하셨어요?" },
      { "type": "them", "text": "레퍼런스 대체 뭘 보신 거예요?" },
      { "type": "me",   "text": "보내주신 무드보드 기준으로 잡았습니다…" },
      { "type": "them", "text": "아 그냥 시키는 것만 하세요" },
      { "type": "them", "text": "1차 시안으로 가시죠" },
      { "type": "me",   "draft": "그럼 지금까지 한 수정은 다", "text": "1차 시안이요…?" },
      { "type": "me",   "text": "알겠습니다 정리해서 보내드릴게요" },
      { "type": "read" }
    ],
    "_removed": "대화에서 뺀 문장 (보관용, 화면에 안 나옴): them '아 그리고 이번 건 크레딧은 따로 안 들어가요' → me '넵' → read",
    "outro": "시간을 가리지 않는 연락들의 도착지는\n외주 스튜디오입니다.",
    "_prevOutro": "새벽이든 아침이든 끊임없는 연락들,\n모두 외주 스튜디오를 향한 것입니다.",
    "outro2": "과연 이 연락들의 밑바닥은 어디일까요?"
  },

  "lineup": {
    "_note": "대화의 검은 화면 다음. 화면이 밝아지며 order 순서대로 동물이 하나씩 놓이고 title 이 함께 떠오름. 동물에 마우스를 올리면 says 말풍선(휴대폰은 처음부터 다 보임). 누르면 next 문장으로 바뀌고 그 동물 이야기로. 안 누르고 스크롤만 하면 order 순서 중 아직 안 본 첫 동물. 이야기가 끝날 때마다 다시 이 나열(hubTitle, 본 동물은 체크, 다시 눌러 재감상 가능). 동물 그림·이름은 animals 에서 가져옴. {name} 자리에 동물 이름이 들어감.",
    "order": ["판다", "오리", "기린"],
    "_prevOrder": ["판다", "오리", "개미", "기린"],
    "_noteAnt": "개미는 이야기에서 뺌 (2026-12-10). 개미 이야기·말풍선은 _legacy.antDescent / _prevSays 에 보관",
    "title": "커서를 갖다대서 이야기를 들어보세요!",
    "titleTouch": "동물을 눌러 이야기를 들어보세요!",
    "_prevTitle": "이들은 모두 피해자입니다.",
    "sideLabel": "★ 외전",
    "_sideLabel": "animals 에서 epilogue: true 인 동물(기린)은 오른쪽에 점선으로 따로 떨어져 서고, 이름 위에 sideLabel 이 붙음. titleTouch = 휴대폰(마우스 없음)일 때 문장",
    "next": "{name}의 이야기부터 들어보겠습니다.",
    "hubTitle": "다음은 누구의 이야기를 들어볼까요?",
    "hubNext": "{name}의 이야기를 들어보겠습니다.",
    "says": {
      "판다": "돈도 못 받고 일해본 적 있어?",
      "오리": "고소당할 뻔했어..",
      "기린": "회사는 좀 다른 것 같기도."
    },
    "_prevSays": { "개미": "너무 피곤했을 뿐인데..." },
    "_prev": { "first": "판다", "next": "판다의 이야기부터 들어보겠습니다.", "_older": { "first": "오리", "next": "오리의 이야기부터 들어보겠습니다." } }
  },


  "animals": {
    "_note": "동물 이름·그림은 여기 한 곳에서만 관리. lineup·이야기에서 이름(판다/오리/개미/기린)으로 불러 씀. kind = 이야기 맨 앞 소개에 이름 아래 붙는 한 줄 소개. 예전 소개 창 내용(info)은 _legacy.animalInfo 에 보관.",
    "오리": {
      "name": "오리",
      "icon": "assets/animals/duck.svg",
      "avatar": "assets/animals/duck_face.svg",
      "kind": "인터랙티브 웹 1인 사업자 · 7–8년 차"
    },
    "판다": {
      "name": "판다",
      "icon": "assets/animals/panda.svg",
      "faces": "assets/animals/panda_face_",
      "kind": "1인 스튜디오 대표",
      "_note": "이야기(descents)를 쓰면 예전 소개 창 내용(_legacy.animalInfo.판다)을 tag 블록으로 옮길 것: '하는 일' → 맨 앞 소개(profile) 아래 / '수정 제한 없음'·'최근 파일 시안_12차' → 수정 일화 옆 / '받지 못한 돈(잔금)' → 잔금 일화 옆"
    },
    "개미": {
      "name": "개미",
      "icon": "assets/animals/ant.svg",
      "avatar": "assets/animals/ant_face.svg",
      "kind": "스튜디오 어시스턴트",
      "_note": "이야기(descents)를 쓰면 예전 소개 창 내용(_legacy.animalInfo.개미)을 tag 블록으로 옮길 것: '하는 일'·'특징' → 맨 앞 소개(profile) 아래 / '마지막 부재중 사장님 10통'·'그 전에 잔 시간 1시간' → 부재중 일화 옆"
    },
    "기린": {
      "name": "기린",
      "icon": "assets/animals/giraffe.svg",
      "avatar": "assets/animals/giraffe_face.svg",
      "kind": "스튜디오에서 엔터사로 옮긴 디자이너",
      "_prevPending": "pending: true (이야기가 생겨서 해제)",
      "epilogue": true,
      "_epilogue": "epilogue: true = '외전'. lineup 에서 오른쪽에 점선으로 따로 떨어져 서고 lineup.sideLabel('★ 외전')이 붙음."
    }
  },

  "descents": [
    {
      "who": "판다",
      "name": "판다",
      "icon": "assets/animals/panda.svg",
      "faces": "assets/animals/panda_face_",
      "startFloor": "1F",
      "_note": "판다의 건물. 원고(판다) 문장을 그대로 씀. 3줄이 넘는 말은 말풍선 두 개로 나눔. 예전 판다 데이터는 _legacy(stories · chapters · animalInfo)에 그대로 있음.",
      "sections": [
        {
          "entrance": true, "tone": "#ffffff", "_note": "프롤로그 — 1F 들어가기 전, 판다 건물 입구 (층 표시 없음)",
          "blocks": [
            { "type": "glitch", "text": "아, 그냥 시키는 대로 해주세요.\n왜 이렇게 말이 많아요?" },
            { "type": "a", "face": "annoyed", "text": "직접 들었던 말이었죠. 제가 생각하는 디자이너는 본인의 색을 섞어서 재해석하는 건데…" },
            { "type": "a", "face": "annoyed", "text": "이건 제 생각을 다 죽이고 꼭두각시처럼 하라는 거잖아요." }
          ]
        },
        {
          "floor": "1F", "tone": "#ffffff", "_note": "소개",
          "_removed": [ { "type": "tag", "items": [ { "k": "하는 일", "v": "드라마 타이틀, 뮤지컬·영화 포스터 등 그래픽 작업" }, { "k": "특징", "v": "혼자 일해서 자질구레한 일도 함께 처리" } ], "_note": "화면에서 뺀 태그 (보관용). blocks 안으로 다시 옮기면 보임" } ],
          "blocks": [
            { "type": "profile", "text": "스튜디오 대표로 혼자 일하고 있는 판다. 창업을 시작하기 전에는 회사에서도 일해봤고, 대학생 때도 외주를 다수 받아봤다. 현재는 드라마 타이틀 작업과 뮤지컬, 영화의 포스터와 같은 그래픽 작업을 하고 있다. 판다는 혼자 일해서 여러 자질구레한 일들도 함께 처리하는 중이다." }
          ]
        },
        {
          "floor": "B1", "tone": "#f8f8f8", "title": "판다의 수정들",
          "blocks": [
            { "type": "q", "text": "외주를 받으면서 마감을 갈아엎었던 적이 있나요?" },
            { "type": "a", "face": "meh", "text": "다 만들었을 때 엎었던 적은 없었던 것 같아요. 대신 마감 직전까지 수정을 좀 많이 했었죠." },
            { "type": "files", "items": ["시안_1차.ai", "시안_2차.ai", "시안_3차.ai", "시안_4차.ai", "시안_5차.ai", "시안_6차_수정.ai", "시안_7차_최종.ai", "시안_8차_최종_수정.ai", "시안_9차_진짜최종.ai", "시안_10차_진짜최종_v2.ai", "시안_11차_진짜진짜최종.ai", "시안_12차_….ai"], "_note": "파일 이름은 예전 데이터에서 가져옴 (수정 가능)" },
            { "type": "a", "face": "meh", "text": "보통은 수정을 한 3-4회 정도 하는 것 같아요. 횟수 제한은 따로 두지 않아요." },
            { "type": "a", "face": "meh", "text": "횟수 제한을 두면 좀 강박적으로 진행하게 되더라고요." },
            { "type": "tag", "items": [ { "k": "수정 횟수 제한", "v": "없음" } ] },
            { "type": "a", "face": "tired", "text": "근데 가끔은 횟수 제한을 하고 싶게 만드는 분들도 있어요" },
            {
              "type": "inbox", "title": "메시지",
              "_note": "임시, 사용자가 수정: 보낸 사람·미리보기·시간 문구 전부 임시",
              "items": [
                { "sender": "클라이언트 B", "time": "오전 9:02", "text": "시안 잘 받았습니다! 이 부분만 조금 더…" },
                { "sender": "클라이언트 B", "time": "오전 11:40", "text": "느낌만 살짝 바꿔주세요" },
                { "sender": "클라이언트 B", "time": "오후 1:15", "text": "그냥 다시 한 번만요" },
                { "sender": "클라이언트 B", "time": "오후 3:27", "text": "글씨를 조금만 더 크게… 아니 작게요" },
                { "sender": "클라이언트 B", "time": "오후 5:03", "text": "대표님이 보시더니 처음 게 낫대요" },
                { "sender": "클라이언트 B", "time": "오후 7:48", "text": "색만 한 번 더 바꿔볼 수 있을까요?" },
                { "sender": "클라이언트 B", "time": "오후 9:30", "text": "이 부분만 조금 더…" },
                { "sender": "클라이언트 B", "time": "오후 11:12", "text": "죄송한데 하나만 더요" },
                { "sender": "클라이언트 B", "time": "오전 1:05", "text": "아까 거랑 섞어서 다시 한 번만요" },
                { "sender": "클라이언트 B", "time": "오전 2:41", "text": "느낌만 살짝 바꿔주세요" }
              ],
              "confirm": "클릭하시겠습니까?",
              "button": "확인",
              "more": ["이 부분만 조금 더…", "느낌만 살짝 바꿔주세요", "그냥 다시 한 번만요", "하나만 더요", "처음 걸로 돌려주세요", "조금만 더 세게요", "아 이건 아닌 것 같아요", "다시 한 번만요", "색만 바꿔서요", "급해요!"]
            },
            { "type": "a", "face": "annoyed", "text": "가끔가다 날뛰는 분들이 있어요. 세보진 않았지만 10번은 족히 넘어가는 것 같더라고요." },
            { "type": "tag", "items": [ { "k": "최근 파일", "v": "시안_12차_….ai" } ] }
          ]
        },
        {
          "floor": "B2", "tone": "#f0f0f0", "title": "무작정 해달라네?",
          "blocks": [
            { "type": "a", "face": "meh", "text": "대학생 때였나, 한창 선배들을 통해서 외주를 많이 받았어요." },
            { "type": "a", "face": "meh", "text": "아무래도 지인 소개로 받은 거잖아요? 그럼 이제 바라는 게 되게 많아져요." },
            { "type": "a", "face": "meh", "text": "아무래도 사적으로 좀 더 친하다보니까." },
            {
              "type": "notis", "_note": "보낸 사람 이름은 임시, 사용자가 수정",
              "items": [
                { "kind": "message", "sender": "과 선배", "time": "오후 10:12", "text": "이거 수정 좀 해주라 ㅠㅠ" },
                { "kind": "message", "sender": "동아리 선배", "time": "오후 11:40", "text": "나 마감이 얼마 안 남았는데 좀 도와주라" },
                { "kind": "message", "sender": "졸업한 선배", "time": "오전 12:31", "text": "우리 후배님 이것 좀 부탁해!" }
              ]
            },
            { "type": "q", "text": "그럴 때마다 일한 대가는 잘 챙겨줬나요?" },
            { "type": "a", "face": "sad", "text": "보통 지인 간 이루어지면 잘 못 받는 것 같아요. 저도 달라고 하기 애매한 것 같고요." },
            { "type": "a", "face": "sad", "text": "돈은 돈대로 못 받고, 수정은 또 엄청 많이 하게 되고." },
            { "type": "a", "face": "tired", "text": "처음에는 졸업할 때쯤이니까 이게 내 포트폴리오가 되겠지? 라는 생각에 이것저것 했던 건데…" },
            { "type": "a", "face": "tired", "text": "점점 이런 일들이 쌓이니까 좀 힘들더라고요." },
            { "type": "figure", "hint": "지친 판다를 쓰다듬어주세요", "say": "내 돈... 죽순 사먹어야 하는데...", "tears": true, "tearAt": [11, 71], "_note": "tears = 퍼진 뒤 눈에서 눈물이 똑똑. tearAt = 눈물 위치 [가로%, 세로%] (퍼진 그림 기준). hint = 그림 위 작은 안내(한 번 누르면 사라짐). 층마다 화면을 크게 쓰는 장면 (큰 동물 전신 그림). 누르면 슥 퍼지며 say 말풍선. caption 을 넣으면 아래에 작게." }
          ]
        },
        {
          "floor": "B3", "tone": "#e8e8e8", "title": "진짜 현장",
          "blocks": [
            { "type": "a", "face": "meh", "text": "그래도 저런 것들은 별거 아니더라고요. 한 번은 잔금을 못 받았어요." },
            { "type": "a", "face": "meh", "text": "몇년 전인데, 일을 잘 진행하다가 서로 의견이 안 맞아서 대판 싸운 적이 있었어요." },
            { "type": "a", "face": "meh", "text": "그렇게 싸웠지만 일은 잘 마무리했죠. 어쨌든 제가 맡은 일이잖아요." },
            { "type": "a", "face": "annoyed", "text": "그런데… 잔금을 배째라 식으로 안 주더라고요." },
            {
              "type": "thread", "contact": "클라이언트", "_note": "contact 이름은 임시, 사용자가 수정",
              "items": [
                { "type": "me", "text": "최종 보냈습니다." },
                { "type": "them", "text": "네. 수고하셨어요." },
                { "type": "time", "text": "2주 후" },
                { "type": "me", "text": "아직 입금이 안 되었는데 확인 부탁드립니다." },
                { "type": "status", "text": "안 읽음" },
                { "type": "time", "text": "한 달 후" },
                { "type": "me", "text": "확인 부탁드립니다." },
                { "type": "status", "text": "무응답" },
                { "type": "leave", "text": "상대방이 대화방을 나갔습니다.", "sub": "보낸 메시지가 상대방에게 뜨지 않습니다.", "button": "확인", "_prev": { "type": "system", "text": "차단되었습니다." }, "_note": "대화창 위에 뜨는 알림창. text = 굵은 제목, sub = 아래 작은 글. 문구는 사용자가 수정" }
              ]
            },
            { "type": "tag", "items": [ { "k": "받지 못한 돈", "v": "잔금 (클라이언트 연락두절)" } ] }
          ]
        },
        {
          "floor": "B4", "tone": "#dedede", "title": "계약서도 썼는데", "_note": "제목 임시, 사용자가 수정",
          "_removed": [ { "type": "quote", "text": "“똥이 더러워서 피하지,\n무서워서 피하나요.”", "_note": "화면에서 뺀 큰 인용 (보관용). blocks 로 다시 옮기면 보임" } ],
          "blocks": [
            { "type": "q", "text": "계약서를 안 썼나요?" },
            { "type": "a", "face": "meh", "text": "당연히 썼죠. 계약을 할 때 선금을 받고, 모든 일이 잘 처리되면 잔금을 받기로 했었어요." },
            { "type": "a", "face": "annoyed", "text": "근데 잔금을 주지 않고 잠수를 탔더라고요." },
            { "type": "a", "face": "sad", "text": "제가 일을 팽개친 것도 아니고.. 싸웠지만 최종 제출을 나몰라라 한 것도 아닌데." },
            { "type": "a", "face": "sad", "text": "그냥 연락두절이 되었었어요." },
            { "type": "q", "text": "고소하실 생각은 없었나요?" },
            { "type": "a", "face": "annoyed", "text": "내용 증명까진 했는데, 그냥 더러워서 손을 뗐어요. 똥이 더러워서 피하지, 무서워서 피하나요." },
            { "type": "term", "word": "내용증명", "match": "내용 증명", "text": "증거 확보: 계약 해지 통보, 채권 양도 통지, 독촉 사실 등을 언제 전달했는지 입증해 분쟁이나 소송에서 쓰이는 증거 자료" },
            { "type": "a", "face": "tired", "text": "왜냐면 법정싸움으로 가면 굉장히 힘들거든요. 제가 대학생 때 피해를 당해봤거든요." }
          ]
        },
        {
          "floor": "B5", "tone": "#e2e2e2", "_removed": [ { "type": "court", "label": "법원", "_note": "화면에서 뺀 법원 그림 (보관용) — 대신 stolen 장면" } ], "_prevTone": "#e4ded3 (색 규칙에 맞춰 회색으로)", "title": "대학생 판다의 법정 싸움", "past": true,
          "_note": "현재보다 더 깊은 곳 = 과거의 기억. past: true 면 말풍선 모서리와 그림이 살짝 바랜 느낌 (원고의 '외전')",
          "blocks": [
            { "type": "a", "face": "meh", "text": "외주를 받는 거랑은 다른 결로 힘든 일이었어요." },
            { "type": "a", "face": "meh", "text": "대학생 때 제가 작업한 레터링을 인스타에 올렸었어요." },
            { "type": "a", "face": "annoyed", "text": "근데 그걸 자기네 제품에 갖다 써서 팔았던 사람들이 있어요. 마치 자기들이 만든 것처럼요." },
            { "type": "stolen", "lettering": "Good Days", "handle": "@panda.lettering", "product": "레터링 티셔츠", "price": "29,000원", "badge": "판매중", "_note": "내 레터링이 남의 제품에 찍혀 팔리는 걸 보고 충격받는 장면. lettering·handle·product·price 는 임시, 사용자가 수정" },
            { "type": "a", "face": "annoyed", "text": "어이가 없었죠. 제가 아직 학생이고 개인작업한 거지만, 엄연히 제 거잖아요. 제 작업물이고요." },
            { "type": "a", "face": "meh", "text": "이땐 당연히 고소를 했어요. 처음이었으니까, 내 작업물이 소중하니까." },
            { "type": "calendar", "flip": true, "pages": ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], "hint": "달력을 눌러보세요!", "caption": "그렇게 1년이라는 시간이 지났다.", "_prev": { "caption": "1년" } },
            { "type": "a", "face": "tired", "text": "1년 동안 법정싸움을 했어요. 그러다보니 아예 제 작업은 하지도 못하고… 그래서 감정소모도 너무 컸고요." },
            { "type": "a", "face": "tired", "text": "그 뒤로는 내 일을 먼저 하는 게 우선이 되어버렸죠. 그래서 잔금 못 받았을 때도 그냥 넘어갔어요." },
            { "type": "close", "lines": ["판다는 이 일을 겪고 다시는 법정 싸움을 하지 않는다.", "그냥 짜증나는 일이 생겼다고 생각하고 넘어가버린다.", "내 일이 더 중요하니까."] }
          ]
        }
      ]
    },
    {
      "who": "오리",
      "name": "오리",
      "_prev": { "handoff": "다음은 오리의 이야기입니다.", "_note": "예전 인물 사이 전환 문장. 지금은 네 동물 나열(lineup.hubTitle)이 대신해서 안 씀" },
      "icon": "assets/animals/duck.svg",
      "avatar": "assets/animals/duck_face.svg",
      "faces": "",
      "_faces": "오리 표정 세트(duck_face_meh.svg, duck_face_annoyed.svg …)를 만들면 faces 에 \"assets/animals/duck_face_\" 를 적으면 됨. 지금은 비어 있어서 avatar 한 장이 쓰임.",
      "startFloor": "1F",
      "sections": [
        {
          "floor": "1F", "tone": "#ffffff", "_note": "지상 · 소개 (제목 없음). 판다처럼 소개를 줄글로",
          "_removed": [
            { "type": "tag", "items": [ { "k": "하는 일", "v": "기사·매거진 같은 콘텐츠를 인터랙티브 웹사이트로 만든다" }, { "k": "클라이언트", "v": "언론사, 재단, 기업" } ], "_note": "화면에서 뺀 태그 (보관용)" },
            { "type": "keyq", "text": "오리는 왜 엔터 외주를\n단 한 번만 받았을까?", "_note": "소개 문단 끝에 같은 질문이 들어가서 뺌 (보관용). blocks 로 다시 옮기면 화면 가운데 큰 질문으로 보임" }
          ],
          "blocks": [
            { "type": "profile", "text": "오리는 웹사이트 기반 외주를 받는 스튜디오를 운영하고 있다. 언론, 재단, 기업 등 큼직한 곳에서 컨텐츠를 기반으로 인터랙티브 웹사이트를 구성하고 있다. 그런 오리도 예전에는 엔터 외주를 한 번 받아봤다. 오리는 왜 엔터 외주를 단 한 번만 받았을까?" },
            { "type": "term", "word": "인터랙티브 웹사이트", "text": "사용자의 스크롤, 클릭, 드래그와 같은 움직임에 화면이 즉각적으로 반응하여 흥미를 느끼게 하도록 만들어진 웹사이트" },
            { "type": "keyq", "text": "엔터랑 작업?\n저는 이제 안 해요.", "italic": true }
          ]
        },
        {
          "floor": "1F", "tone": "#ffffff", "title": "첫 엔터 외주",
          "_removed": [ { "type": "tag", "items": [ { "k": "엔터 외주", "v": "딱 한 번" }, { "k": "그때", "v": "대학교 4학년 말, 처음 직접 받은 외주" } ], "_note": "화면에서 뺀 태그 (보관용)" } ],
          "blocks": [
            { "type": "q", "text": "엔터 외주를 한 번만 받아봤다니, 정말인가요?" },
            { "type": "a", "face": "meh", "text": "네. 대학교 졸업하기 전에 스튜디오에서 몇 번 외주를 받아봤거든요." },
            { "type": "a", "face": "meh", "text": "그러고 나서 대학 졸업반 때 제가 직접 컨택을 받아서 외주를 처음으로 받아봤는데, 그게 엔터 외주였어요." },
            { "type": "alert", "sender": "A사 담당자", "time": "지금", "clock": "오후 3:12", "text": "저희랑 한 번 일해보실래요?", "mood": "happy", "image": "assets/animals/duck_happy.svg", "imageAlt": "알림을 받고 신난 오리" }
          ]
        },
        {
          "floor": "1F", "tone": "#ffffff", "title": "프로모션 웹사이트",
          "blocks": [
            { "type": "q", "text": "엔터 외주는 언제 처음 받았나요?" },
            { "type": "a", "face": "meh", "text": "아티스트의 새로운 앨범이 나오는 상황이었어요." },
            { "type": "a", "face": "meh", "text": "제가 의뢰받은 건 신곡 공개에 맞춰서 프로모션을 위한 웹사이트를 개발하는 거였죠." },
            { "type": "term", "word": "프로모션", "text": "아티스트, 앨범, 작품의 인지도와 몰입도를 높이기 위해 기획하는 온•오프라인 홍보 활동" },
            { "type": "a", "face": "meh", "text": "보통 클라이언트가 레퍼런스들을 여러 개 가지고 와요. 이런 식으로 해달라고." },
            { "type": "a", "face": "meh", "text": "그래서 저는 세부적이고 구체적인 것들을 작업해서 시안을 먼저 보여드리곤 해요." }
          ]
        },
        {
          "floor": "B1", "tone": "#fafafa", "title": "설날 다음 날",
          "_legacy": [
              {
                "type": "calendar", "title": "캘린더",
                "days": [
                  { "date": "", "label": "계약 전", "sub": "같이 일해보자고 확정", "stamp": "assets/animals/duck_face_happy.svg" },
                  { "date": "", "label": "계약일", "sub": "설날 직전", "stamp": "assets/animals/duck_face_smile.svg" },
                  { "date": "", "label": "설날", "sub": "", "stamp": "assets/animals/duck_face_rest.svg" },
                  { "date": "", "label": "다음 날", "stamp": "assets/animals/duck_face_shock.svg", "message": { "kind": "message", "sender": "A사 담당자", "time": "오전 9:40", "text": "얼마나 하셨죠? 작업 진행 상황 좀 볼 수 있나요?" } }
                ],
                "_note": "date 칸에 실제 날짜(예: 1월 27일)를 넣으면 각 칸 위에 작게 보임. stamp = 그날 칸에 찍히는 오리 표정 도장 (빼면 도장 없음)"
              }
          ],
          "blocks": [
            { "type": "q", "text": "뭐가 문제였을까?" },
            { "type": "a", "face": "meh", "text": "음… 문제였다면 시기였을까요. 설날 전에 계약을 했거든요. 같이 일을 한 번 해보자고 확정된 게 설날 직전이었어요." },
            { "type": "a", "face": "shock", "text": "그래서 계약을 하고 바로 설날이었는데, 그 다음 날에 다짜고짜 얼마나 했냐고 하더라고요. 황당했죠." },
            {
              "type": "calendar", "view": "month", "title": "캘린더",
              "year": 2019, "month": 2,
              "contractDay": 1, "holidayDays": [4, 5, 6], "seollalDay": 5, "nextDay": 6,
              "chips": { "contract": "계약 · A사", "holiday": "설 연휴", "seollal": "설날" },
              "message": { "sender": "A사 담당자", "time": "오전 9:40", "title": "메일이 왔습니다.", "text": "얼마나 하셨어요?", "hint": "클릭해서 열기", "_prevText": "얼마나 하셨죠? 작업 진행 상황 좀 볼 수 있나요?" },
              "_message": "④ 다음 날: 화면 오른쪽 위에 메일 알림(띠링). title 이 먼저 보이고, 누르면 text 가 열림",
              "faces": ["assets/animals/duck_face_happy.svg", "assets/animals/duck_face_smile.svg", "assets/animals/duck_face_rest.svg", "assets/animals/duck_face_shock.svg"],
              "_note": "2월 월간 달력 (스크롤 4단계: 계약 전 → 계약일 → 설날 → 다음 날). faces = 단계별 오리 표정 4개"
            },
            { "type": "say", "who": "A사 담당자", "text": "얼마나 하셨죠?", "_note": "결정적인 클라이언트의 말 — 화면 전체 파랑. 임시, 사용자가 수정" },
            { "type": "a", "face": "meh", "text": "계약하고 처음으로 받은 연락이 ‘얼마나 하셨죠? 작업 진행 상황 좀 볼 수 있나요?’ 였거든요. 연락이 온 건 뭐, 많이 급했나 싶었어요." },
            { "type": "a", "face": "annoyed", "text": "근데 설날이었잖아요. 설날 인사를 먼저 해줬으면 저도 되게 상식적인 사람들이네, 하고 넘어갔을 텐데…" },
            { "type": "a", "face": "annoyed", "text": "다짜고짜 설날 동안 진행한 거 있냐고 하니까 인간 대 인간으로 존중받지 못하는 느낌?" }
          ]
        },
        {
          "floor": "B2", "tone": "#f6f6f6", "title": "새벽 2시의 전화",
          "blocks": [
            { "type": "q", "text": "또 그런 일이 있었나요?" },
            { "type": "a", "face": "shock", "text": "한 번은 새벽에 전화가 왔어요." },
            { "type": "a", "face": "shock", "text": "작업하다가 잠에 들었는데, 전화벨이 울려서 심장이 떨어지는 줄 알았어요." },
            { "type": "a", "face": "shock", "text": "안 받을 수가 없잖아요. 무슨 급한 일이 생겼나, 내가 뭐 잘못 만들어서 문제가 생겼나. 오만가지 생각이 다 들었죠." },
            { "type": "call", "time": "오전 2:00", "caller": "A사 담당자", "subtitle": "휴대전화", "quote": "얼마나 하셨어요?\n궁금해서요." },
            { "type": "tag", "items": [ { "k": "가장 늦은 연락", "v": "오전 2:00 · A사 담당자" } ], "_note": "예전 소개 창의 '그때 들은 말: 얼마나 하셨어요?'는 바로 위 전화 장면과 겹쳐서 뺌" },
            { "type": "a", "face": "meh", "clear": true, "_note": "clear: 흐림이 걷히며 현재로 돌아오는 느낌. (예전엔 '…전화가 왔지,' 에서 두 말풍선으로 나뉘어 있었음)", "text": "진짜 뭐지? 라는 생각이 들었어요. 이게 뭐 얼마나 급한 일이라고 새벽 2시에 전화가 왔지, 하면서 7년이 지난 지금까지 생각이 나더라고요. 잠에서 깼던 충격이 컸나 봐요." },
            { "type": "a", "face": "tired", "text": "외주를 받는다고 해서 상식적으로 연락을 받는 시간을 생각을 안 하면 안되는데… 신경을 잘 안 써주더라고요." },
            { "type": "a", "face": "tired", "text": "뭐 얼마나 했는지 알려준다고 해서 달라질 것도 없는데. 그냥 불안형이었던 거죠." }
          ]
        },
        {
          "floor": "B2", "tone": "#f4f4f4", "_note": "전환 구간 (층 표시는 B2 유지)",
          "blocks": [
            { "type": "question", "text": "엔터를 다시 안 하게 된 계기는\n이게 끝인가요?", "answer": "아니요, 더 있죠." }
          ]
        },
        {
          "floor": "B3", "tone": "#f2f2f2", "title": "작동 오류",
          "blocks": [
            { "type": "q", "text": "어떤 일이 더 있었나요?", "_note": "임시 질문, 다시 써도 됨" },
            { "type": "a", "face": "shock", "text": "프로모션 기간 얼마 안 남았을 때였나, 제가 만든 웹사이트가 제대로 작동을 안 하더라고요." },
            { "type": "a", "face": "shock", "text": "와, 진짜 큰일났다. 라고 처음엔 생각했어요." },
            { "type": "a", "face": "meh", "text": "그런데 저랑 원활하게 의사소통이 안되었던 것처럼 다른 분야를 맡은 분들과도 소통이 잘 안되었더라고요." },
            { "type": "a", "face": "annoyed", "text": "그러니까 이 프로젝트는 여러 팀의 협업이 잘 되어야 하는 건데, 일단 그것부터 제대로 안 된 거죠." },
            { "type": "break", "url": "promo-site.html", "logo": "NEW SINGLE", "headline": "COMING SOON", "button": "PRE-SAVE", "error": "페이지를 표시할 수 없습니다." },
            { "type": "a", "face": "annoyed", "text": "제가 웹사이트를 열기 위해 요청했던 바를 회사 측에서 준비하지 않았다고 생각했어요." },
            { "type": "a", "face": "annoyed", "text": "그런데 회사에서는 제가 만든 게 작동이 안 되는 거니까 웹사이트의 문제라고 하더라고요." }
          ]
        },
        {
          "floor": "B4", "tone": "#e6e6e6", "title": "원본 검토",
          "blocks": [
            { "type": "q", "text": "회사에서는 어떻게 대응했나요?", "_note": "임시 질문, 다시 써도 됨" },
            { "type": "a", "face": "annoyed", "text": "제일 화가 났던 건 그 엔터사 측에서 원래 알고 있던 개발자들에게 제 웹사이트 원본을 다 검토시켰다는 거였어요." },
            {
              "type": "code",
              "lines": [
                "갑자기 웹사이트 원본을 요청하길래\n왜 그러냐고 물어봤거든요.",
                "그랬더니 잘 작동하지 않으니까\n전문가들에게 맡겨야겠다고 하시더라고요.",
                "그땐 진짜…\n제 전문성을 무시당한 기분이었어요."
              ]
            },
            { "type": "a", "face": "sad", "_note": "TODO: 고소 발언 사실 확인", "text": "심지어는 고소를 하겠다고 하더라고요. 만약에 결과물이 잘못되었으면 법정 싸움에 간다는 생각을 하니까 미치겠었어요." },
            { "type": "a", "face": "sad", "text": "이럴 거면 나한테 외주를 왜 맡겼지? 물론 저랑은 처음 일해봤으니까 그럴 수 있죠." },
            { "type": "a", "face": "sad", "text": "그런데 진짜 존중받는다는 느낌이 하나도 안 들었어요." }
          ]
        },
        {
          "floor": "B5", "tone": "#d6d6d6", "title": "끝났다는 생각", "_note": "바닥",
          "blocks": [
            { "type": "q", "text": "그때 심정은 어땠나요?", "_note": "임시 질문, 다시 써도 됨" },
            { "type": "a", "face": "tired", "text": "그때 정말 힘들었어요. 4학년 말이라고 했었잖아요, 학교를 다닐 때였는데." },
            { "type": "a", "face": "tired", "text": "그래서인지 진짜 내 커리어는 여기서 끝났다. 진짜 망했다… 하고 스트레스를 많이 받았어요." },
            { "type": "a", "face": "tired", "text": "고소 진짜 당하면 어떡하지? 라는 생각이 너무 컸고, 내가 잘못 만든 게 아니라는 사실이 밝혀지지 않았다면 진짜 끝장이었으니까요." },
            { "type": "fade", "tone": "#050505", "vh": 1.6 }
          ]
        },
        {
          "floor": "B5", "tone": "#000000", "title": "반전", "_note": "반전",
          "blocks": [
            { "type": "q", "text": "결국 누구의 잘못이었나요?", "_note": "임시 질문, 다시 써도 됨" },
            { "type": "line", "text": "결론은 회사 측의 잘못이었다." },
            { "type": "a", "face": "meh", "text": "제3자가 제가 맞았다는 것을 밝혀준 거죠." }
          ]
        },
        {
          "floor": "B5", "tone": "#000000", "title": "결론", "_note": "답. 다음 인물은 B6부터 (startFloor 를 비우면 자동)",
          "blocks": [
            { "type": "quote", "text": "저는 이 작업을 받은 이후로\n엔터 외주를 받은 적이 없어요.", "_prev": { "lead": "오리는 왜 엔터 외주를 단 한 번만 받았을까?", "text": "“그래서 제 결론은 이거예요.\n엔터랑은 일을 안 합니다.”" } }
          ]
        }
      ]
    },
    {
      "who": "기린",
      "name": "기린",
      "up": true,
      "_up": "up: true = 외전. 1F → 10F → 20F → 30F 로 올라감 (단면도도 위로 쌓이고 층 막대에 ▲). 층이 오를수록 여백이 넓어짐 (descent.js DC.UP_SPACE)",
      "startFloor": "1F",
      "_prevPlaceholder": { "sections": [ { "floor": "1F", "blocks": [ { "type": "profile", "text": "기린의 이야기(외전)는 지금 정리하고 있습니다." }, { "type": "figure", "caption": "이야기 준비 중" } ] } ] },
      "sections": [
        {
          "floor": "1F", "tone": "#ffffff", "title": "스튜디오에서 출발",
          "blocks": [
            { "type": "label", "text": "외전" },
            { "type": "profile", "text": "기린은 스튜디오에서 일하다가 이름을 들으면 알 법한 대형 엔터사로 자리를 옮겼다. 스튜디오에 있을 때는 엔터의 일을 받는 쪽이었고, 지금은 일을 맡기는 쪽이다. 그래서 물어봤다.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "tag", "items": [ { "k": "이전", "v": "엔터 외주 스튜디오" }, { "k": "지금", "v": "대형 엔터사" } ] },
            { "type": "quote", "size": "xl", "text": "“노비 일은 역시\n대감집에서 해야 하는 것 같아요”" }
          ]
        },
        {
          "floor": "10F", "tone": "#ffffff", "noSlab": true, "_note": "엘리베이터 구간 (층 막대 없이 단면도에만 10F)",
          "blocks": [
            { "type": "elevator", "from": 1, "to": 20 }
          ]
        },
        {
          "floor": "20F", "tone": "#ffffff", "title": "기린의 변화한 환경",
          "blocks": [
            { "type": "q", "text": "스튜디오와 회사의 가장 큰 차이점이 있나요?" },
            { "type": "a", "text": "제일 큰 건 조직의 안정성과 창작의 자율성이에요. 회사는 크고 구조가 잡혀 있고, 스튜디오는 상대적으로 작고 유연하죠.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "a", "text": "자체 작업을 할 때는 스튜디오가 더 자유롭고 실험적이에요. 내 스타일을 발견할 수 있는 점이 좋았어요.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "compare", "cols": ["스튜디오", "엔터사"], "rows": [
              { "k": "조직", "a": "작고 유연함", "b": "구조화된 시스템" },
              { "k": "창작", "a": "자유롭고 실험적", "b": "정해진 틀 안에서" },
              { "k": "보호", "a": "스스로 감당", "b": "제도적 보호\n(급여·복지·인사·노무)" },
              { "k": "문제가 생기면", "a": "대응할 인력·시스템이\n부족할 수 있음", "b": "회사 차원에서 대응" }
            ] },
            { "type": "a", "text": "엔터사에 오니까 제도적인 보호를 받는다는 느낌이 있어요.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "a", "text": "소규모 스튜디오는 체계가 잡혀 있지 않은 경우가 많아서, 불합리한 상황이 생겨도 대응할 인력이나 시스템이 부족할 수 있어요.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "a", "text": "물론 엔터라고 모든 문제가 해결되는 건 아니지만…", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "fence", "labels": ["엔터사", "스튜디오"], "outside": "assets/animals/panda.svg",
              "text": "조직이라는 울타리 안에서 일하느냐,\n스튜디오에서 자유를 누리면서 동시에\n스스로 감당할 부분을 챙기는 것이냐.",
              "_note": "outside = 오른쪽 들판에 엎드린 실루엣 그림 (검게 칠해짐). 다른 그림으로 바꿔도 됨" }
          ]
        },
        {
          "floor": "30F", "tone": "#ffffff", "title": "위에서 보니", "_note": "층 제목 임시, 사용자가 수정",
          "blocks": [
            { "type": "q", "text": "입사 후, 스튜디오 시절에는 느끼지 못했던 새로운 점들이 있을까요?" },
            { "type": "a", "text": "스튜디오에 있을 때는 엔터가 요청한 일정이나 마감이 굉장히 엄격하게 느껴졌어요.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "deadline", "year": 2024, "month": 5, "day": 14, "shift": 3, "labels": ["스튜디오에서 본 마감", "엔터사에서 본 마감"], "chip": "마감", "_note": "같은 달력 두 번. day = 마감일, shift = 엔터사 쪽에서 며칠 뒤로 옮겨지는지" },
            { "type": "a", "text": "그런데 엔터사 입장이 되어 보니, 일정을 생각보다 유연하게 조율할 수 있어서 신기했어요.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "say", "text": "스튜디오에서는 절대적인 조건처럼 느껴졌던 것이\n엔터 내부에서는 조정 가능한 요소가 되기도 한다" },
            { "type": "a", "text": "양쪽의 입장과 권한 차이가 가장 크게 느껴졌어요.", "_note": "임시 — 원고가 오면 원고 그대로 바꿀 것. 사용자가 수정" },
            { "type": "lookdown", "others": ["assets/animals/panda.svg", "assets/animals/duck.svg"], "_prevOthers": ["assets/animals/ant.svg"] }
          ]
        }
      ]
    }
  ],

  "ending": {
    "_note": "네 동물을 다 보면 나오는 맨 끝. count 아래에 사이트를 보는 동안 받은 연락 수가 크게 → 마지막 알림 notification 에 [답장] → 입력창이 열리고 독자가 뭘 쓰든 잠시 뒤 저절로 지워지고 forced 가 쳐져서 전송 → read. 입력한 글은 어디에도 저장·전송하지 않음. line 을 적으면 맨 아래 작은 문장. (예전 아웃트로 데이터는 _legacy.outro)",
    "count": "당신이 이 이야기를 보는 동안 받은 연락",
    "unit": "통",
    "notification": { "sender": "A사 담당자", "time": "지금", "text": "내일 오전까지 가능할까요?" },
    "replyLabel": "답장",
    "placeholder": "메시지 입력",
    "forced": "넵 가능합니다",
    "read": "읽음",
    "line": ""
  },

  "info": {
    "about": "{STUDIO}는 존재하지 않는 디자인 스튜디오입니다.\n\n이 사이트는 외주 디자인 스튜디오 종사자들이 겪은 갑질을 직접 취재한 인터랙션 저널입니다. 매끈한 포트폴리오의 문법을 빌려, 완성된 결과물 뒤에 지워진 과정과 사람을 기록합니다.",
    "method": [
      "외주 디자인 종사자 4명 심층 인터뷰",
      "인터뷰이·클라이언트 전원 익명 처리 (A–D사)",
      "증언은 당사자 확인을 거쳐 일부 축약",
      "만화는 증언을 바탕으로 재구성"
    ],
    "reporter": [
      { "name": "기자 이름", "dept": "○○대학교 시각디자인학과" }
    ],
    "contact": [
      { "label": "EMAIL", "text": "email@example.com", "href": "mailto:email@example.com" },
      { "label": "INSTAGRAM", "text": "@instagram", "href": "https://instagram.com/" }
    ]
  },

  "_legacy": {
    "antDescent": {
    "who": "개미",
    "name": "개미",
    "_note": "임시, 사용자가 수정 — 원고가 오면 sections 를 판다·오리처럼 채울 것. 예전 개미 데이터는 _legacy(chapters · animalInfo)에 있음",
    "startFloor": "1F",
    "sections": [
      {
        "floor": "1F", "tone": "#ffffff", "_note": "임시 소개",
        "blocks": [
          { "type": "profile", "text": "스튜디오에서 어시스턴트로 일하는 개미. 개미의 이야기는 지금 정리하고 있습니다." },
          { "type": "figure", "caption": "이야기 준비 중" }
        ]
      }
    ]
  },
    "_antDescent": "이야기에서 뺀 개미 (2026-12-10). descents 배열에 다시 넣으면 보임",
    "_note": "예전 버전에서 쓰던 데이터. 지금 본편에서는 안 쓰지만 지우지 않고 보관. (#/floors = 층별 챕터, #/archive · #/intro · #/call · #/delivery = 그 전 화면들)",
    "cast": {
      "_note": "대화 페이드가 끝나고 오리 이야기 전에 나오는 동물 소개 창(macOS '정보 가져오기'). 스크롤할 때마다 animals 순서대로 하나씩 열림. 창 내용은 아래 animals 의 info.",
      "title": "연락을 받은 사람들"
    },
    "animalInfo": {
      "_note": "예전 동물 소개 창(정보 가져오기)에 쓰던 내용. 지금은 화면에 안 나옴. 오리 내용은 오리 이야기 안의 tag 블록으로 옮김.",
      "오리": {
          "title": "오리 정보",
          "kind": "인터랙티브 웹 1인 사업자 · 7–8년 차",
          "meta": "수정일: 설날 다음 날",
          "general": [
            { "k": "하는 일", "v": "기사·매거진 같은 콘텐츠를 인터랙티브 웹사이트로 만든다. 언론사, 재단, 기업과 일한다." },
            { "k": "특징", "v": "엔터 일은 딱 한 번 했다. 대학교 4학년 말, 처음 직접 받은 외주였다." }
          ],
          "quoteLabel": "들었던 최악의 말",
          "quote": "그쪽 책임이면 고소할게요.",
          "quoteItalic": true,
          "statusLabel": "이력",
          "status": ["시안 뒤엎기", "새벽에 전화 받고 깨기"],
          "_prev": {
            "_note": "바꾸기 전 대표 한 줄·최근 상태 (보관용, 화면에 안 나옴)",
            "quote": "상대방도 사는 사람이다, 라는 걸 인지하고 존중해줘야 하는 거니까.",
            "status": [
              { "k": "가장 늦은 연락", "v": "오전 2:00 · A사 담당자" },
              { "k": "그때 들은 말", "v": "“얼마나 하셨어요?”" }
            ]
          }
        },
      "판다": {
          "title": "판다 정보",
          "kind": "1인 스튜디오 대표",
          "meta": "수정일: 오늘 오전 3:12",
          "general": [
            { "k": "하는 일", "v": "S 스튜디오를 혼자 운영한다. 포스터, 로고타입, 영화·드라마·뮤지컬 타이틀." },
            { "k": "특징", "v": "수정 횟수에 제한을 두지 않는다. 그걸 알면 날뛰는 클라이언트가 있다." }
          ],
          "quoteLabel": "들었던 최악의 말",
          "quote": "아, 그냥 시키는 대로만 해요. 왜 이렇게 말이 많아요?",
          "quoteItalic": true,
          "statusLabel": "이력",
          "status": ["무한 수정", "도용 피해"],
          "_prev": {
            "_note": "바꾸기 전 대표 한 줄·최근 상태 (보관용, 화면에 안 나옴)",
            "quote": "한 학기 내내 다시 해오라고 하는 느낌이에요.",
            "status": [
              { "k": "최근 파일", "v": "시안_12차_….ai" },
              { "k": "받지 못한 돈", "v": "잔금 (클라이언트 연락두절)" }
            ]
          },
          "_short": {
            "_note": "짧은 항목 버전 (보관용, 화면에 안 나옴)",
            "general": [
              { "k": "작업", "v": "포스터, 로고타입, 영화·드라마·뮤지컬 타이틀" },
              { "k": "특징", "v": "혼자 스튜디오 운영" }
            ],
            "quoteLabel": "최악의 말",
            "quote": "그냥 시키는 대로나 하세요.",
            "status": [ { "k": "이력", "v": "도용 싸움\n잔금 먹튀" } ]
          }
        },
      "개미": {
          "title": "개미 정보",
          "kind": "스튜디오 어시스턴트",
          "meta": "수정일: 오늘 오전 6:00",
          "general": [
            { "k": "하는 일", "v": "스튜디오 사장님 밑에서 엔터 외주 그래픽 작업을 돕는다." },
            { "k": "특징", "v": "외주를 직접 받지 않고, 돈도 사장님에게 바로 받는다. 실수하면 곤란해진다." }
          ],
          "quoteLabel": "들었던 최악의 말",
          "quote": "지금 자러 간 거예요?",
          "quoteItalic": true,
          "statusLabel": "이력",
          "status": [
            { "icon": "call", "text": "사장님", "sub": "부재중 10통" },
            { "icon": "sleep", "text": "최근 수면 시간", "sub": "1시간" }
          ],
          "_prev": {
            "_note": "바꾸기 전 대표 한 줄·최근 상태 (보관용, 화면에 안 나옴)",
            "quote": "선택받는 입장이기 때문에 밉보이면 안 돼요.",
            "status": [
              { "k": "마지막 부재중", "v": "사장님 10통" },
              { "k": "그 전에 잔 시간", "v": "1시간" }
            ]
          }
        },
      "기린": {
          "_note": "인터뷰가 끝나면 pending 을 지우고 다른 동물처럼 채우면 됨.",
          "title": "기린 정보",
          "kind": "인터뷰 준비 중",
          "meta": "수정일: —",
          "general": [],
          "quote": "",
          "status": []
        }
    },
    "reveal": {
      "_note": "검은 화면 다음, 흰 화면. title 아래로 who 가 있는 알림들이 다시 쌓이고, 스크롤할 때마다 그 연락을 받은 동물이 하나씩 옆에 붙음. 다 붙으면 sub 가 뜸. 그다음 infoTitle 과 함께 동물 소개 창이 animals 순서대로 하나씩 열림.",
      "title": "앞에서 본 연락은\n모두 실제로 받은 것입니다.",
      "sub": "이 연락을 받은 사람들을 소개합니다.",
      "infoTitle": "연락을 받은 사람들"
    },

    "chapters": [
      {
        "floor": "B1",
        "title": "얼마나 하셨어요?",
        "subtitle": "시간을 가리지 않는 연락",
        "who": ["오리", "개미"],
        "blocks": [
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "연락에는 시간이 없었다. 명절에도, 새벽 2시에도, 아침 6시에도." },
          { "type": "a", "who": "오리", "text": "미팅을 한 게 설날 직전이었어요. 그때 ‘우리 한 번 해봅시다!’ 하고 바로 설날을 세고, 설날 다음 날에 갑자기 ‘얼마나 하셨어요?’라고 한 거죠." },
          { "type": "a", "who": "오리", "text": "일단, 설날이었잖아요? 설날 인사가 먼저인 것 같고요. 그런데 ‘설날 동안 진행하신 거 있나요?’라고 다짜고짜 물어보면 짜증나죠." },
          { "type": "a", "who": "오리", "text": "새벽 2시가 제일 늦었던 것 같아요. 그때 자다 깼던 기억이 선명해가지고." },
          {
            "type": "notis", "who": "오리",
            "items": [
              { "kind": "message", "sender": "A사 담당자", "time": "설날 다음 날", "text": "얼마나 하셨어요?" },
              { "kind": "call", "sender": "A사 담당자", "time": "오전 2:00", "text": "얼마나 하셨어요? 저희 새로운 컨셉이 생겼는데…" }
            ],
            "caption": "둘 다 급한 일이 아니었다. 묻는 말도 같았다."
          },
          { "type": "a", "who": "오리", "text": "아니요, 그런 전화가 아니었어요. 그냥 ‘얼마나 하셨어요? 저희 새로운 컨셉이 생겼는데, 이것도 같이 넣어주셔야 할 것 같아요.’" },
          { "type": "a", "who": "오리", "text": "얼마나 했냐고 물어보는 게 딱히 작업할 때 도움은 안 되잖아요. 그 사람들이 바꿀 수 있는 게 없어요. 그냥 새벽에 물어보는 게 화가 나는 거지." },
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "개미에게는 가장 늦게 온 연락과 가장 일찍 온 연락이 같은 시간이었다." },
          { "type": "a", "who": "개미", "text": "가장 늦게 온 시간과 일찍 온 시간이 똑같았습니다. 아침 6시였는데요, 계속 밤새서 작업하던 때라 새벽이나 마찬가지였죠." },
          { "type": "a", "who": "개미", "text": "밤새고 12시에 사장님께 제출하고, 너무 피곤해서 딱 1시간 자고 일어났는데 눈 떠보니 부재중이 엄청 많이 찍혀있더라고요." },
          {
            "type": "missed", "who": "개미",
            "sender": "사장님", "count": 10, "time": "오후 1:00",
            "label": "1시간 자고 일어났을 때",
            "caption": "사장님에게 10통 정도… 정말 식겁했어요."
          },
          {
            "type": "quote", "who": "오리",
            "text": "“얼마나 하셨어요?”",
            "caption": "설날 다음 날에도, 새벽 2시에도 같은 말"
          }
        ]
      },
      {
        "floor": "B2",
        "title": "다시 해주세요",
        "subtitle": "끝나지 않는 수정",
        "who": ["판다", "개미"],
        "blocks": [
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "수정은 계약서의 숫자로 끝나지 않았다." },
          { "type": "q", "text": "학생으로 치면 어느 정도의 스트레스일까요? 기말 과제를 다시 해오라는 느낌?" },
          { "type": "a", "who": "판다", "face": "tired", "text": "그것보다는 한 학기 내내 다시 해오라고 하는 느낌이에요." },
          {
            "type": "files", "who": "판다",
            "groups": [
              { "label": "판다가 보통 하는 수정", "items": ["시안_1차.ai", "시안_2차.ai", "시안_3차.ai", "시안_4차.ai"] },
              { "label": "‘날뛰는’ 클라이언트를 만나면", "hot": true, "items": ["시안_5차.ai", "시안_6차_수정.ai", "시안_7차_최종.ai", "시안_8차_최종_수정.ai", "시안_9차_진짜최종.ai", "시안_10차_진짜최종_v2.ai", "시안_11차_진짜진짜최종.ai", "시안_12차_….ai"] }
            ],
            "caption": "판다는 수정 횟수에 제한을 두지 않는다. 제한을 두면 작업이 강박적으로 흘러가기 때문이다. 그런데 제한이 없다는 걸 알면, 날뛰는 사람들이 있다. “세보진 않았는데 기본 10번은 넘어가죠.”"
          },
          { "type": "a", "who": "개미", "text": "평균적으로 4–5번을 합니다. 가장 많았을 때는 밤새면서 계속 수정해서 기억이 안 나네요…" },
          { "type": "a", "who": "개미", "text": "아이돌 그룹 광고에 들어가는 컷 그래픽이었어요. 스튜디오 사장님께서 저한테 처음으로 ‘해볼래?’ 하고 물어보셨던 일이었죠." },
          { "type": "a", "who": "개미", "text": "한 달 전에 물어보셨는데, 그때는 한 달이 굉장히 길어서 하겠다고 했어요. 그런데 3일 전에 마감을 치라고 하셨어요." },
          {
            "type": "days", "who": "개미",
            "total": 30, "left": 3,
            "startLabel": "“해볼래?” 처음 들은 날",
            "endLabel": "실제 마감까지 남은 3일",
            "caption": "3일 동안 광고 6컷에 들어갈 그래픽을 만들어야 했다. 한 컷에 여러 명이 나오면, 한 명당 하나씩 따로 만들어야 했다."
          },
          { "type": "a", "who": "개미", "text": "내가 해내지 못했다는 죄책감이 너무 컸어요. 사장님께 죄송하다는 장문의 카톡을 남기며 한탄했는데… 사장님은 하루 만에 끝내시더라구요?" },
          {
            "type": "quote", "who": "판다",
            "text": "“한 학기 내내\n다시 해오라고 하는 느낌이에요.”",
            "caption": "판다가 말한 수정의 무게"
          }
        ]
      },
      {
        "floor": "B3",
        "title": "시키는 대로 하세요",
        "subtitle": "지워지는 디자이너",
        "who": ["판다", "오리"],
        "blocks": [
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "클라이언트가 원한 건 디자이너의 해석이 아니었다." },
          { "type": "a", "who": "판다", "face": "annoyed", "text": "요즘 AI 이미지 생성 같은 게 많이 올라오다 보니까, 제가 만든 시안을 AI에 돌려서 요청하는 경우도 있어요. 그런 경우는 기분이 좀 많이 안 좋았죠." },
          { "type": "a", "who": "판다", "face": "annoyed", "text": "이렇게 저렇게 물어봤는데 답변이 거의 없어서, 어찌저찌 시안을 만들어서 주면 건강한 피드백이 아니라 그냥 ‘다시 해주세요.’ 이런 식으로만 말하는 경우였죠." },
          { "type": "a", "who": "오리", "text": "시안을 보고 미팅을 한 번 해야겠다고 하더니, ‘레퍼런스 대체 뭘 본 거냐’ 하신 거죠. 그러면서 제 해석은 이 프로젝트에서 원하지 않는다고 강하게 말씀하셨어요." },
          { "type": "a", "who": "오리", "text": "그럼 보내주신 레퍼런스를 최대한 똑같이 만들겠다 했는데, 또 회의를 해가지고 레퍼런스를 해석하는 방식에 대해 고나리를 하는 거죠. 대체 뭘 더 하라는 건지 모르겠다 싶었어요." },
          {
            "type": "dialog",
            "title": "1차 시안으로 가시죠",
            "body": "지금까지의 수정과 디자이너의 해석은 반영되지 않습니다.",
            "buttons": ["네", "알겠습니다"],
            "caption": "을에게 주어진 버튼은 두 개였다. 둘 다 같은 뜻이었다."
          },
          { "type": "a", "who": "판다", "face": "annoyed", "text": "저는 단순히 입력한 대로 출력하지 않아요. 본인의 색을 섞어서 하는 게 디자인의 역할이라고 생각하거든요. 그런데 이걸 거스르는 말을 들으면…" },
          {
            "type": "quote", "who": "판다",
            "text": "“아 그냥 시키는 대로 해주세요.\n왜 이렇게 말이 많아요?”",
            "caption": "판다가 클라이언트에게 들은 말"
          }
        ]
      },
      {
        "floor": "B4",
        "title": "정산은 다음 달에",
        "subtitle": "돈",
        "who": ["판다", "개미"],
        "blocks": [
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "일이 끝나도 돈은 오지 않았다." },
          { "type": "a", "who": "판다", "face": "sad", "text": "계약서랑 관계없이 지인한테 일을 받았을 때 그런 경우가 왕왕 있었죠. 돈도 제대로 지급받지 못하고, 수정도 좀 많이 하고." },
          { "type": "a", "who": "판다", "face": "tired", "text": "처음에는 ‘주겠지’였다가 뒤로 가서는 ‘하… 그냥 해줄게.’ 막 졸업했을 때는 이렇게라도 포트폴리오가 되길 바라는 마음에서 했었어요, 사실." },
          { "type": "q", "text": "다시는 같이 일하고 싶지 않은 회사가 있나요?" },
          { "type": "a", "who": "판다", "face": "shock", "text": "오, 상당히 민감한 질문이네요. 당연히 있죠." },
          { "type": "a", "who": "판다", "face": "annoyed", "text": "일은 잘 마무리했는데, 잔금을 배째라 식으로 안 주더라고요." },
          { "type": "a", "who": "판다", "face": "annoyed", "text": "계약서를 썼고, 제가 일을 팽개친 것도 아니고, 최종 제출을 안 한 것도 아닌데… 잔금을 주지 않고 그냥 바로 연락두절, 잠수를 탔죠." },
          {
            "type": "progress", "who": "판다",
            "label": "잔금 입금 대기 중…",
            "file": "잔금_최종.pdf",
            "stop": 99,
            "sub": "남은 시간: 계산 중…",
            "caption": "스크롤을 내려도 이 막대는 차지 않는다."
          },
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "개미가 ‘괜찮았다’고 기억하는 클라이언트도 끝은 같았다." },
          { "type": "a", "who": "개미", "text": "래퍼의 매니저가 클라이언트였는데, 피드백도 납득이 가고 레퍼런스도 잘 찾아오셨더라구요. 근데 돈을 안 줘서 무산이 되었어요." },
          {
            "type": "quote", "who": "판다",
            "text": "“일은 잘 마무리했는데,\n잔금을 배째라 식으로 안 주더라고요.”",
            "caption": "판다"
          }
        ]
      },
      {
        "floor": "B5",
        "title": "니가 잘못 만든 거 아니야?",
        "subtitle": "커리어가 끝날 것 같던 순간",
        "who": ["오리", "판다"],
        "blocks": [
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "그리고 결과물이 제대로 작동하지 않았다. 엔터사는 알고 지내던 외부 개발자들을 불러, 오리에게 코드 원본을 받아 전부 검토하게 했다." },
          { "type": "a", "who": "오리", "text": "그쪽에서는 ‘니가 잘못 개발한 거 아니야?’ 하고, 저는 ‘엔터사가 제가 말하는 조건을 만들어주지 않았다’고 했죠." },
          { "type": "a", "who": "오리", "text": "진짜 끝났다. 내 커리어는 여기서 끝났다. 진짜 망했다… 진짜 고소를 당할 것 같았어요. 그 사람이 내가 잘못했다는 결론을 내리면 제가 책임을 져야 하니까." },
          { "type": "note", "big": true, "_note": "임시 문장, 사용자가 다시 씀. big: 숨이 트이는 순간이라 크게", "text": "결론은 오리의 말이 맞다는 것이었다.\n엔터사가 직접 부른 전문가의 판단이었다." },
          { "type": "a", "who": "오리", "text": "시인까지는 없었는데, 제3자가 편을 들었으니까. 심지어 자기네들이 부른 사람이니까. 그래서 제가 살아났죠." },
          { "type": "note", "_note": "임시 문장, 사용자가 다시 씀", "text": "판다는 잔금 일로 내용증명까지 보냈지만 결국 손을 뗐다. 대학생 때 인스타그램에 올린 레터링 작업이 도용돼, 1년 내내 법정 싸움을 했던 기억 때문이다. 소송은 이겼다. 하지만 그 1년 동안 자기 일을 하지 못했다." },
          { "type": "a", "who": "판다", "face": "tired", "text": "법원 갔다가 1차 갔다가 2차 갔다가… 하루 만에 끝나는 것도 아니고, 1년 내내 가는 거라." },
          {
            "type": "quote", "who": "오리",
            "text": "“진짜 끝났다.\n내 커리어는 여기서 끝났다.”",
            "caption": "오리"
          }
        ]
      }
    ],

    "bottom": {
      "_note": "마지막 층(바닥). columns 순서대로 세 칸. who 로 동물 그림·이름을 불러옴. status: 지금 어떻게 지내는지(굵게), quote: 대표 한 줄, text: 설명.",
      "floor": "바닥",
      "title": "그래도 왜 받나요?",
      "subtitle": "세 동물의 지금",
      "columns": [
        {
          "who": "개미",
          "status": "계속 받는다",
          "quote": "선택받는 입장이기 때문에 밉보이면 안 돼요.",
          "text": "일을 안 받으면 같이 작업하기 힘든 곳이다, 라는 인식이 생길까 봐 계속 일을 받게 돼요. 그러면 일이 겹쳐서 퀄리티가 낮아질 수도 있고, 더 힘든 상황이 연속되는 것 같아요."
        },
        {
          "who": "판다",
          "status": "잔금을 포기하고 손을 뗐다",
          "quote": "하루 만에 끝나는 것도 아니고, 1년 내내 가는 거라.",
          "_note": "text 는 임시 문장, 사용자가 다시 씀",
          "text": "내용증명까지 보냈지만, 싸우는 1년 동안 자기 일을 못 한다는 걸 이미 알고 있었다."
        },
        {
          "who": "오리",
          "status": "엔터 일은 다시 안 한다",
          "quote": "상대방도 사는 사람이다.",
          "text": "쿠션어가 핵심은 아니고, 그냥 존중의 일부예요. 이해를 하고자 하는 제스처 없이 나오니까 그게 짜증나는 포인트였죠."
        }
      ]
    },

    "outro": {
      "_note": "맨 끝. 조용한 흰 화면에 알림 하나가 새로 뜸 → 아래에 동물을 골라 그 동물의 말만 모아 보는 메뉴 + INFO.",
      "notification": { "type": "message", "sender": "A사 담당자", "time": "지금", "text": "내일 오전까지 가능할까요?" },
      "line": "연락은 아직 끝나지 않았습니다.",
      "menuTitle": "한 마리씩 다시 보기",
      "menuHint": "동물을 누르면 그 동물이 한 말만 모아서 보여줍니다.",
      "pendingLabel": "인터뷰 준비 중",
      "openLabel": "말 모아보기"
    },
    "stories": {
      "_note": "검은 화면 문장 뒤에 스크롤로 이어지는 인물별 이야기. 블록 종류 — profile: 증명사진 + 이름 + 소개(이야기 맨 앞) / note: 기자 해설(작은 회색 글) / q: 질문 / a: 답(큰 글씨) / files: 파일 목록이 쌓임 / notis: 작은 알림 / days: 달력이 지워짐 / stat: 숫자 비교 / quote: 화면 가득 검은 바탕 인용. note 문장은 인터뷰를 바탕으로 정리한 초안이니 직접 다듬어주세요. 사람을 추가하려면 같은 모양으로 { no, title, icon, profile, who, blocks } 를 하나 더 넣으면 됩니다. icon 은 assets/animals/ 안의 그림 경로. 표정: 이야기에 faces(표정 그림 경로 앞부분)가 있으면, 각 답(a)의 face 값(meh 멍 / annoyed 짜증 / tired 지침 / sad 슬픔 / shock 당황)에 맞는 얼굴이 말풍선 옆에 붙음.",
      "list": [
        {
          "no": "01",
          "title": "판다의 이야기",
          "icon": "assets/animals/panda.svg",
          "profile": "1인 스튜디오 운영 · 포스터, 로고타입, 영화·드라마·뮤지컬 타이틀",
          "who": "판다",
          "blocks": [
            {
              "type": "profile",
              "photo": "assets/animals/panda_id.svg",
              "name": "판다",
              "text": "S 스튜디오 대표로 혼자 일하고 있다. 이전에는 회사에서도 일해봤고, 대학생 때도 외주를 다수 받아보았다. 주로 드라마 타이틀 작업이나 뮤지컬, 영화 등의 포스터 등 그래픽 작업을 하고 있다."
            },
            {
              "type": "q",
              "text": "외주 일을 하면서 갑질을 당한 적이 있나요?"
            },
            {
              "type": "a",
              "text": "어, 그런 경우는 많죠.",
              "face": "meh"
            },
            {
              "type": "q",
              "text": "그중에 '선을 넘었다' 싶었던 일은요?"
            },
            {
              "type": "a",
              "text": "요즘 AI 이미지 생성 같은 게 많이 올라오다 보니까, 제가 만든 시안을 AI에 돌려서 요청하는 경우도 있어요. 그런 경우는 기분이 좀 많이 안 좋았죠.",
              "face": "annoyed"
            },
            {
              "type": "a",
              "text": "이렇게 저렇게 물어봤는데 답변이 거의 없어서, 어찌저찌 시안을 만들어서 주면 건강한 피드백이 아니라 그냥 ‘다시 해주세요.’ 이런 식으로만 말하는 경우였죠.",
              "face": "annoyed"
            },
            {
              "type": "q",
              "text": "학생으로 치면 어느 정도의 스트레스일까요? 기말 과제를 다시 해오라는 느낌?"
            },
            {
              "type": "a",
              "text": "그것보다는 한 학기 내내 다시 해오라고 하는 느낌이에요.",
              "face": "tired"
            },
            {
              "type": "files",
              "groups": [
                {
                  "label": "판다가 보통 하는 수정",
                  "items": [
                    "시안_1차.ai",
                    "시안_2차.ai",
                    "시안_3차.ai",
                    "시안_4차.ai"
                  ]
                },
                {
                  "label": "‘날뛰는’ 클라이언트를 만나면",
                  "hot": true,
                  "items": [
                    "시안_5차.ai",
                    "시안_6차_수정.ai",
                    "시안_7차_최종.ai",
                    "시안_8차_최종_수정.ai",
                    "시안_9차_진짜최종.ai",
                    "시안_10차_진짜최종_v2.ai",
                    "시안_11차_진짜진짜최종.ai",
                    "시안_12차_….ai"
                  ]
                }
              ],
              "caption": "판다는 수정 횟수에 제한을 두지 않는다. 제한을 두면 작업이 강박적으로 흘러가기 때문이다. 그런데 제한이 없다는 걸 알면, 날뛰는 사람들이 있다. 판다의 말로는 “세보진 않았는데 기본 10번은 넘어가죠.”"
            },
            {
              "type": "q",
              "text": "스튜디오를 차리기 전, 계약서 없이 일한 적도 있나요?"
            },
            {
              "type": "a",
              "text": "계약서랑 관계없이 지인한테 일을 받았을 때 그런 경우가 왕왕 있었죠. 돈도 제대로 지급받지 못하고, 수정도 좀 많이 하고.",
              "face": "sad"
            },
            {
              "type": "a",
              "text": "처음에는 ‘주겠지’였다가 뒤로 가서는 ‘하… 그냥 해줄게.’ 막 졸업했을 때는 이렇게라도 포트폴리오가 되길 바라는 마음에서 했었어요, 사실.",
              "face": "tired"
            },
            {
              "type": "q",
              "text": "다시는 같이 일하고 싶지 않은 회사가 있나요?"
            },
            {
              "type": "a",
              "text": "오, 상당히 민감한 질문이네요. 당연히 있죠.",
              "face": "shock"
            },
            {
              "type": "a",
              "text": "일은 잘 마무리했는데, 잔금을 배째라 식으로 안 주더라고요.",
              "face": "annoyed"
            },
            {
              "type": "a",
              "text": "계약서를 썼고, 제가 일을 팽개친 것도 아니고, 최종 제출을 안 한 것도 아닌데… 잔금을 주지 않고 그냥 바로 연락두절, 잠수를 탔죠.",
              "face": "annoyed"
            },
            {
              "type": "note",
              "text": "판다는 내용증명까지 보냈지만 결국 손을 뗐다. 대학생 때 인스타그램에 올린 레터링 작업이 도용돼, 1년 내내 법정 싸움을 했던 기억 때문이다. 소송은 이겼다. 하지만 그 1년 동안 자기 일을 하지 못했다."
            },
            {
              "type": "a",
              "text": "법원 갔다가 1차 갔다가 2차 갔다가… 하루 만에 끝나는 것도 아니고, 1년 내내 가는 거라.",
              "face": "tired"
            },
            {
              "type": "q",
              "text": "두고두고 어이없었던 말이 있나요?"
            },
            {
              "type": "a",
              "text": "저는 단순히 입력한 대로 출력하지 않아요. 본인의 색을 섞어서 하는 게 디자인의 역할이라고 생각하거든요. 그런데 이걸 거스르는 말을 들으면…",
              "face": "annoyed"
            },
            {
              "type": "quote",
              "text": "“아 그냥 시키는 대로 해주세요.\n왜 이렇게 말이 많아요?”",
              "caption": "판다가 클라이언트에게 들은 말"
            }
          ],
          "faces": "assets/animals/panda_face_"
        },
        {
          "no": "02",
          "title": "오리의 이야기",
          "icon": "assets/animals/duck.svg",
          "profile": "7–8년 차 1인 사업자 · 기사, 매거진 같은 콘텐츠를 인터랙티브 웹사이트로 제작",
          "who": "오리",
          "blocks": [
            {
              "type": "note",
              "text": "오리는 콘텐츠를 인터랙티브 웹사이트로 만든다. 지금은 언론사, 재단, 기업과 일한다. 7–8년 동안 엔터 일은 딱 한 번 했다. 대학교 4학년 말, 스튜디오를 거치지 않고 직접 받은 첫 엔터 외주였다. 신곡 공개에 맞춘 프로모션 웹사이트였다."
            },
            {
              "type": "q",
              "text": "처음 엔터사와 일을 시작했을 때 어땠나요?"
            },
            {
              "type": "a",
              "text": "미팅을 한 게 설날 직전이었어요. 그때 ‘우리 한 번 해봅시다!’ 하고 바로 설날을 세고, 설날 다음 날에 갑자기 ‘얼마나 하셨어요?’라고 한 거죠."
            },
            {
              "type": "a",
              "text": "일단, 설날이었잖아요? 설날 인사가 먼저인 것 같고요. 그런데 ‘설날 동안 진행하신 거 있나요?’라고 다짜고짜 물어보면 짜증나죠."
            },
            {
              "type": "q",
              "text": "새벽에도 연락이 왔다고 들었어요. 가장 늦게 온 연락은 몇 시였나요?"
            },
            {
              "type": "a",
              "text": "새벽 2시가 제일 늦었던 것 같아요. 그때 자다 깼던 기억이 선명해가지고."
            },
            {
              "type": "q",
              "text": "그 새벽 전화는 정말 급한 일이었나요?"
            },
            {
              "type": "a",
              "text": "아니요, 그런 전화가 아니었어요. 그냥 ‘얼마나 하셨어요? 저희 새로운 컨셉이 생겼는데, 이것도 같이 넣어주셔야 할 것 같아요.’"
            },
            {
              "type": "a",
              "text": "얼마나 했냐고 물어보는 게 딱히 작업할 때 도움은 안 되잖아요. 그 사람들이 바꿀 수 있는 게 없어요. 그냥 새벽에 물어보는 게 화가 나는 거지."
            },
            {
              "type": "notis",
              "items": [
                {
                  "kind": "message",
                  "sender": "A사 담당자",
                  "time": "설날 다음 날",
                  "text": "얼마나 하셨어요?"
                },
                {
                  "kind": "call",
                  "sender": "A사 담당자",
                  "time": "오전 2:00",
                  "text": "얼마나 하셨어요? 저희 새로운 컨셉이 생겼는데…"
                }
              ],
              "caption": "둘 다 급한 일이 아니었다. 묻는 말도 같았다."
            },
            {
              "type": "note",
              "text": "그리고 결과물이 제대로 작동하지 않았다. 엔터사는 알고 지내던 외부 개발자들을 불러, 오리에게 코드 원본을 받아 전부 검토하게 했다."
            },
            {
              "type": "a",
              "text": "그쪽에서는 ‘니가 잘못 개발한 거 아니야?’ 하고, 저는 ‘엔터사가 제가 말하는 조건을 만들어주지 않았다’고 했죠."
            },
            {
              "type": "q",
              "text": "그때 기분은 어땠나요?"
            },
            {
              "type": "a",
              "text": "진짜 끝났다. 내 커리어는 여기서 끝났다. 진짜 망했다… 진짜 고소를 당할 것 같았어요. 그 사람이 내가 잘못했다는 결론을 내리면 제가 책임을 져야 하니까."
            },
            {
              "type": "note",
              "text": "결론은 오리의 말이 맞다는 것이었다. 엔터사가 직접 부른 전문가의 판단이었다. 그 뒤로 오리가 말한 조건들이 하나씩 갖춰지기 시작했다."
            },
            {
              "type": "a",
              "text": "시인까지는 없었는데, 제3자가 편을 들었으니까. 심지어 자기네들이 부른 사람이니까. 그래서 제가 살아났죠."
            },
            {
              "type": "q",
              "text": "다른 클라이언트와도 비슷한 일이 있었나요?"
            },
            {
              "type": "a",
              "text": "시안을 보고 미팅을 한 번 해야겠다고 하더니, ‘레퍼런스 대체 뭘 본 거냐’ 하신 거죠. 그러면서 제 해석은 이 프로젝트에서 원하지 않는다고 강하게 말씀하셨어요."
            },
            {
              "type": "a",
              "text": "그럼 보내주신 레퍼런스를 최대한 똑같이 만들겠다 했는데, 또 회의를 해가지고 레퍼런스를 해석하는 방식에 대해 고나리를 하는 거죠. 대체 뭘 더 하라는 건지 모르겠다 싶었어요."
            },
            {
              "type": "q",
              "text": "지금도 엔터 일을 받나요?"
            },
            {
              "type": "a",
              "text": "엔터랑은 일을 안 한다, 입니다. 밀도를 그렇게 높게 스트레스를 주는 프로젝트는 처음이자 마지막이었어요."
            },
            {
              "type": "note",
              "text": "오리가 바란 건 거창한 게 아니었다."
            },
            {
              "type": "a",
              "text": "쿠션어가 핵심은 아니고, 그냥 존중의 일부예요. 상대방도 사는 사람이다, 라는 걸 인지하고 존중해줘야 하는 거니까. 이해를 하고자 하는 제스처 없이 나오니까 그게 짜증나는 포인트였죠."
            },
            {
              "type": "quote",
              "text": "“진행된 내용 공유해주세요.”",
              "caption": "오리가 설날 다음 날 받은 첫 업무 연락"
            }
          ]
        },
        {
          "no": "03",
          "title": "개미의 이야기",
          "icon": "assets/animals/ant.svg",
          "profile": "스튜디오 어시스턴트 · 사장님을 도와 엔터 외주 그래픽 작업",
          "who": "개미",
          "blocks": [
            {
              "type": "note",
              "text": "개미는 외주를 직접 받지 않는다. 스튜디오 사장님 밑에서 작업을 돕는다. 회사처럼 절차를 거쳐 돈을 받는 게 아니라, 사장님에게 바로 받는다. 그래서 실수를 하거나 일이 급해지면 굉장히 곤란해진다."
            },
            {
              "type": "q",
              "text": "수정은 보통 몇 번 하나요? 가장 많았을 때는요?"
            },
            {
              "type": "a",
              "text": "평균적으로 4–5번을 합니다. 가장 많았을 때는 밤새면서 계속 수정해서 기억이 안 나네요…"
            },
            {
              "type": "q",
              "text": "연락이 가장 늦게 온 시간과 가장 일찍 온 시간은요?"
            },
            {
              "type": "a",
              "text": "가장 늦게 온 시간과 일찍 온 시간이 똑같았습니다. 아침 6시였는데요, 계속 밤새서 작업하던 때라 새벽이나 마찬가지였죠."
            },
            {
              "type": "q",
              "text": "‘이건 진짜 너무 심한데?’ 싶었던 순간이 있나요?"
            },
            {
              "type": "a",
              "text": "아이돌 그룹 광고에 들어가는 컷 그래픽이었어요. 스튜디오 사장님께서 저한테 처음으로 ‘해볼래?’ 하고 물어보셨던 일이었죠."
            },
            {
              "type": "a",
              "text": "한 달 전에 물어보셨는데, 그때는 한 달이 굉장히 길어서 하겠다고 했어요. 그런데 3일 전에 마감을 치라고 하셨어요."
            },
            {
              "type": "days",
              "total": 30,
              "left": 3,
              "startLabel": "“해볼래?” 처음 들은 날",
              "endLabel": "실제 마감까지 남은 3일",
              "caption": "3일 동안 광고 6컷에 들어갈 그래픽을 만들어야 했다. 한 컷에 여러 명이 나오면, 한 명당 하나씩 따로 만들어야 했다."
            },
            {
              "type": "a",
              "text": "밤새고 12시에 사장님께 제출하고, 너무 피곤해서 딱 1시간 자고 일어났는데 눈 떠보니 부재중이 엄청 많이 찍혀있더라고요. 사장님에게 10통 정도… 정말 식겁했어요."
            },
            {
              "type": "q",
              "text": "그때 어떤 감정이었나요?"
            },
            {
              "type": "a",
              "text": "내가 해내지 못했다는 죄책감이 너무 컸어요. 사장님께 죄송하다는 장문의 카톡을 남기며 한탄했는데… 사장님은 하루 만에 끝내시더라구요?"
            },
            {
              "type": "q",
              "text": "괜찮았던 클라이언트도 있었나요?"
            },
            {
              "type": "a",
              "text": "래퍼의 매니저가 클라이언트였는데, 피드백도 납득이 가고 레퍼런스도 잘 찾아오셨더라구요. 근데 돈을 안 줘서 무산이 되었어요."
            },
            {
              "type": "q",
              "text": "이 업계에서 ‘을’이 불리할 수밖에 없는 이유는 뭘까요?"
            },
            {
              "type": "a",
              "text": "돈을 받는 입장이면 불리할 수밖에 없는 것 같아요. 나에게 돈을 주는 사람이고, 나는 돈이 필요하니까."
            },
            {
              "type": "a",
              "text": "일을 안 받으면 같이 작업하기 힘든 곳이다, 라는 인식이 생길까 봐 계속 일을 받게 돼요. 그러면 일이 겹쳐서 퀄리티가 낮아질 수도 있고, 더 힘든 상황이 연속되는 것 같아요."
            },
            {
              "type": "quote",
              "text": "“선택받는 입장이기 때문에\n밉보이면 안 돼요.”",
              "caption": "개미가 말한 을의 자리"
            }
          ]
        }
      ]
    },

    "intro": {
      "kicker": "PROLOGUE",
      "title": "새벽, 스튜디오",
      "panels": [
        { "src": "assets/comic/01.png", "label": "COMIC 01", "ratio": "4/3", "caption": "01:58. 사무실 불은 내 자리만 켜져 있다." },
        { "src": "assets/comic/02.png", "label": "COMIC 02", "ratio": "4/3", "caption": "02:13. 모니터 속 앨범 커버. 오늘만 네 번째 시안." },
        { "src": "assets/comic/03.png", "label": "COMIC 03", "ratio": "1/1", "caption": "02:30. 식은 커피, 손목 보호대. 저장 버튼을 또 누른다." },
        { "src": "assets/comic/04.png", "label": "COMIC 04", "ratio": "4/3", "caption": "02:46. 메신저의 ‘1’이 사라졌다. 읽었다는 뜻이다." },
        { "src": "assets/comic/05.png", "label": "COMIC 05", "ratio": "3/4", "caption": "02:47. 책상 위 휴대폰이 진동하기 시작한다." }
      ],
      "endTime": "02:47",
      "endText": "전화가 온다."
    },

    "call": {
      "time": "02:47",
      "caller": "A사 담당자",
      "subtitle": "휴대전화",
      "sliderLabel": "밀어서 사연보기"
    },

    "people": [
      {
        "id": "01",
        "project": "아이돌 미니앨범 BI 및 피지컬 디자인",
        "type": "무한 수정",
        "client": "A사",
        "year": 2025,
        "hoverQuote": "“이거 그냥 느낌만 좀 바꿔주세요.” 그게 열네 번째였어요.",
        "interviewee": "디자이너 A (가명)",
        "testimony": [
          { "from": "note", "text": "2025. 03 — 2025. 06 · 수정 요청 총 14회" },
          { "from": "q", "text": "처음 수정 요청은 어떤 내용이었어요?" },
          { "from": "a", "text": "로고 자간을 조금만 줄여달라고요. 그건 괜찮았어요. 첫 번째였으니까." },
          { "from": "a", "text": "그다음부터는 피드백이 전부 ‘느낌’이었어요. 좀 더 아련하게, 근데 세게. 그런 거요." },
          { "from": "q", "text": "몇 번째쯤 이상하다고 느꼈어요?" },
          { "from": "a", "text": "일곱 번째에 1차 시안으로 돌아가자고 하더라고요. 그때 웃음이 났어요." },
          { "from": "a", "text": "“이거 그냥 느낌만 좀 바꿔주세요.” 그게 열네 번째였어요." },
          { "from": "a", "text": "계약서에는 수정 3회라고 적혀 있었어요. 아무도 그 얘기는 안 했어요. 저도요." }
        ],
        "gallery": [
          { "layout": 1, "items": [ { "src": "assets/people/01/01.png", "label": "WORK 01", "ratio": "16/9", "caption": "최종 납품 커버" } ] },
          { "layout": 3, "items": [
            { "src": "assets/people/01/02.png", "label": "COMIC 01", "ratio": "3/4" },
            { "src": "assets/people/01/03.png", "label": "COMIC 02", "ratio": "3/4" },
            { "src": "assets/people/01/04.png", "label": "COMIC 03", "ratio": "3/4" }
          ] },
          { "layout": 1, "items": [ { "src": "assets/people/01/05.png", "label": "WORK 02", "ratio": "21/9", "caption": "시안 v1 — v14" } ] },
          { "layout": 2, "items": [
            { "src": "assets/people/01/06.png", "label": "WORK 03", "ratio": "4/5" },
            { "src": "assets/people/01/07.png", "label": "COMIC 04", "ratio": "4/5" }
          ] }
        ]
      },
      {
        "id": "02",
        "project": "콘서트 MD 그래픽",
        "type": "크레딧 누락",
        "client": "B사",
        "year": 2025,
        "hoverQuote": "“크레딧은 다음에 꼭 넣어드릴게요.” 다음은 없었어요.",
        "interviewee": "디자이너 B (가명)",
        "testimony": [
          { "from": "q", "text": "MD가 나온 걸 처음 본 건 어디서였어요?" },
          { "from": "a", "text": "팬들이 올린 언박싱 영상이요. 제가 그린 그래픽이 티셔츠에 있었어요." },
          { "from": "a", "text": "택에도, 공지에도, 상세페이지에도 제 이름은 없었어요. 스튜디오 이름도요." },
          { "from": "q", "text": "따로 문의해봤어요?" },
          { "from": "a", "text": "“크레딧은 다음에 꼭 넣어드릴게요.” 다음은 없었어요." },
          { "from": "a", "text": "포트폴리오에 올려도 되냐고 물었더니 비공개 계약이라 안 된대요. 그런 계약서는 받은 적이 없어요." },
          { "from": "a", "text": "제가 만든 걸 제가 만들었다고 말할 수가 없는 거예요." }
        ],
        "gallery": [
          { "layout": 1, "items": [ { "src": "assets/people/02/01.png", "label": "WORK 01", "ratio": "16/9" } ] },
          { "layout": 3, "items": [
            { "src": "assets/people/02/02.png", "label": "COMIC 01", "ratio": "3/4" },
            { "src": "assets/people/02/03.png", "label": "WORK 02", "ratio": "3/4" },
            { "src": "assets/people/02/04.png", "label": "COMIC 02", "ratio": "3/4" }
          ] },
          { "layout": 1, "items": [ { "src": "assets/people/02/05.png", "label": "WORK 03", "ratio": "21/9", "caption": "택 — 이름 없음" } ] },
          { "layout": 2, "items": [
            { "src": "assets/people/02/06.png", "label": "COMIC 03", "ratio": "4/5" },
            { "src": "assets/people/02/07.png", "label": "WORK 04", "ratio": "4/5" }
          ] }
        ]
      },
      {
        "id": "03",
        "project": "티저 포스터 시리즈",
        "type": "새벽 연락",
        "client": "C사",
        "year": 2024,
        "hoverQuote": "새벽 3시 12분, “주무세요? 아니시죠?”",
        "interviewee": "디자이너 C (가명)",
        "testimony": [
          { "from": "note", "text": "03:12 · 카카오톡 1건" },
          { "from": "a", "text": "새벽 3시 12분에 “주무세요? 아니시죠?”라고 왔어요." },
          { "from": "q", "text": "답장했어요?" },
          { "from": "a", "text": "했죠. 안 하면 아침에 ‘연락이 안 돼서 일정이 밀렸다’고 하니까요." },
          { "from": "a", "text": "티저가 닷새 연속 공개라 매일 새벽에 내일 것 수정이 들어왔어요. 정확히는 오늘 것이요." },
          { "from": "a", "text": "한 달 동안 휴대폰을 무음으로 해본 적이 없어요. 지금도 진동이 오면 심장이 먼저 뛰어요." },
          { "from": "q", "text": "담당자도 같은 시간에 깨어 있었던 거잖아요." },
          { "from": "a", "text": "네. 그래서 더 화를 못 냈어요. 다들 그렇게 일한다고 하니까." }
        ],
        "gallery": [
          { "layout": 1, "items": [ { "src": "assets/people/03/01.png", "label": "WORK 01", "ratio": "16/9" } ] },
          { "layout": 3, "items": [
            { "src": "assets/people/03/02.png", "label": "TEASER D-5", "ratio": "2/3" },
            { "src": "assets/people/03/03.png", "label": "TEASER D-4", "ratio": "2/3" },
            { "src": "assets/people/03/04.png", "label": "TEASER D-3", "ratio": "2/3" }
          ] },
          { "layout": 1, "items": [ { "src": "assets/people/03/05.png", "label": "COMIC 01", "ratio": "21/9", "caption": "03:12" } ] },
          { "layout": 2, "items": [
            { "src": "assets/people/03/06.png", "label": "TEASER D-2", "ratio": "2/3" },
            { "src": "assets/people/03/07.png", "label": "TEASER D-1", "ratio": "2/3" }
          ] }
        ]
      },
      {
        "id": "04",
        "project": "앨범 로고 리뉴얼",
        "type": "대금 지연",
        "client": "D사",
        "year": 2024,
        "hoverQuote": "“정산은 다음 달 말에 일괄로 들어가요.” 그게 일곱 달 전이에요.",
        "interviewee": "디자이너 D (가명)",
        "testimony": [
          { "from": "a", "text": "납품은 9월이었어요. 입금은… 아직 일부만 들어왔어요." },
          { "from": "a", "text": "“정산은 다음 달 말에 일괄로 들어가요.” 그게 일곱 달 전이에요." },
          { "from": "q", "text": "계약서는 있었어요?" },
          { "from": "a", "text": "메일로 견적서를 주고받은 게 전부예요. 그게 계약이라고 생각했어요." },
          { "from": "a", "text": "독촉 메일을 쓸 때마다 열 번은 고쳐 써요. 너무 세 보이면 다음 일이 끊기니까." },
          { "from": "a", "text": "로고는 이미 앨범에도, 음원 사이트에도, 광고판에도 걸려 있어요. 돈만 안 들어왔어요." },
          { "from": "note", "text": "미지급 잔금 · 견적가의 60%" }
        ],
        "gallery": [
          { "layout": 1, "items": [ { "src": "assets/people/04/01.png", "label": "WORK 01", "ratio": "16/9" } ] },
          { "layout": 3, "items": [
            { "src": "assets/people/04/02.png", "label": "LOGO A", "ratio": "1/1" },
            { "src": "assets/people/04/03.png", "label": "LOGO B", "ratio": "1/1" },
            { "src": "assets/people/04/04.png", "label": "LOGO C", "ratio": "1/1" }
          ] },
          { "layout": 1, "items": [ { "src": "assets/people/04/05.png", "label": "COMIC 01", "ratio": "21/9", "caption": "입금 내역 0원" } ] },
          { "layout": 2, "items": [
            { "src": "assets/people/04/06.png", "label": "WORK 02", "ratio": "4/5" },
            { "src": "assets/people/04/07.png", "label": "COMIC 02", "ratio": "4/5" }
          ] }
        ]
      }
    ],

    "delivery": {
      "folder": "납품_최종",
      "note": "파일을 클릭하세요.",
      "files": [
        { "name": "최종.ai", "date": "2025. 3. 14. 오후 6:02", "size": "38.1MB", "testimony": "처음엔 정말 최종인 줄 알았어요." },
        { "name": "최종_수정.ai", "date": "2025. 3. 17. 오후 11:40", "size": "38.4MB" },
        { "name": "최종_수정2.ai", "date": "2025. 3. 19. 오전 1:15", "size": "39.0MB", "testimony": "파일명에 ‘수정’이 붙는 순간부터 숫자 세는 걸 그만뒀어요." },
        { "name": "최종_수정2_반영.ai", "date": "2025. 3. 22. 오전 2:47", "size": "39.2MB" },
        { "name": "최종_찐최종.ai", "date": "2025. 3. 28. 오전 3:31", "size": "41.7MB" },
        { "name": "최종_진짜최종.ai", "date": "2025. 4. 2. 오전 4:05", "size": "41.9MB", "testimony": "‘진짜’라는 단어는 제가 붙였어요. 저한테 하는 말이었어요." },
        { "name": "최종_진짜최종_v2.ai", "date": "2025. 4. 5. 오전 1:58", "size": "42.0MB" },
        { "name": "최종_진짜최종_v5.ai", "date": "2025. 4. 19. 오전 2:20", "size": "44.6MB" },
        { "name": "최종_진짜최종_v8.ai", "date": "2025. 5. 3. 오전 3:12", "size": "45.3MB" },
        { "name": "최종_진짜최종_v11.ai", "date": "2025. 5. 26. 오전 2:09", "size": "46.8MB" },
        { "name": "최종_진짜최종_v12.ai", "date": "2025. 6. 2. 오전 2:47", "size": "47.2MB", "testimony": "v12를 보내고 30분 뒤에 ‘1번 시안이 제일 나은 것 같아요’라는 답이 왔어요." },
        { "name": "최종_진짜최종_v12_컨펌.ai", "date": "2025. 6. 3. 오전 5:30", "size": "47.2MB", "testimony": "파일명에 ‘컨펌’이라고 써놓고, 한 번 더 수정을 받았어요." },
        { "name": "1차시안.ai", "date": "2025. 3. 10. 오후 4:12", "size": "36.9MB", "testimony": "결국 납품된 건 이 파일이에요." }
      ]
    }
  }
};
