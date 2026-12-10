#!/bin/zsh
# 더블클릭하면 이 폴더에서 로컬 서버를 켜고 브라우저로 사이트를 엽니다.
# 끝낼 때는 이 터미널 창에서 Ctrl + C 를 누르거나 창을 닫으세요.
cd "$(dirname "$0")"
PORT=8000
while lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do
  # 이미 이 사이트 서버가 떠 있으면 그대로 열기
  if curl -s -o /dev/null -w "%{http_code}" "http://localhost:$PORT/data/people.js" | grep -q 200; then
    open "http://localhost:$PORT"; exit 0
  fi
  PORT=$((PORT+1))
done
echo "STUDIO EUL — http://localhost:$PORT  (끝내려면 Ctrl + C)"
( sleep 1; open "http://localhost:$PORT" ) &
python3 -m http.server $PORT
