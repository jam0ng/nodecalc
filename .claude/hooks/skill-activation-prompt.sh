#!/bin/bash
# 디버그 버전: 받은 stdin을 파일로 저장하고 조용히 종료

mkdir -p .claude/logs
cat > .claude/logs/last-prompt-input.json 2>/dev/null

# 무조건 exit 0 (에러 안 남)
exit 0
