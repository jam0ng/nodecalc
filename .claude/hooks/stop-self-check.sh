#!/bin/bash
# Claude 응답 종료 시 실행되는 셀프체크 리마인더
# 최근 수정 파일이 있을 때만 발동

LOG=".claude/logs/edits.log"
[ ! -f "$LOG" ] && exit 0

# 최근 5분 이내 수정이 있었는지 확인
RECENT=$(find "$LOG" -mmin -5 2>/dev/null)
[ -z "$RECENT" ] && exit 0

# 최근 수정된 파일 추출 (마지막 5개)
RECENT_FILES=$(tail -20 "$LOG" | awk -F'edit: ' '{print $2}' | sort -u | tail -5)

if [ -n "$RECENT_FILES" ]; then
  cat << CHECK
[셀프체크 리마인더]
최근 수정한 파일들:
$(echo "$RECENT_FILES" | sed 's/^/  - /')

다음을 확인하셨나요?
- 에러 처리는 추가했나요? (try/catch, 입력 검증)
- 보안상 위험한 부분은 없나요? (인증, 입력 검증, 시크릿)
- 타입이 명확한가요? (any 남발 없음)
- 매직 넘버 대신 의미 있는 상수를 썼나요?
CHECK
fi

exit 0
