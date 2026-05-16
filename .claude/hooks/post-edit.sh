#!/bin/bash
# 파일 수정 시 자동 실행
# stdin으로 JSON 들어옴: { tool_input: { file_path: "..." } }

FILE_PATH=$(jq -r '.tool_input.file_path // empty' 2>/dev/null)

# 수정 기록 (로그)
if [ -n "$FILE_PATH" ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] edit: $FILE_PATH" >> .claude/logs/edits.log
fi

# TypeScript/JS 파일이면 lint
case "$FILE_PATH" in
  *.ts|*.tsx|*.js|*.jsx)
    if [ -f "package.json" ] && command -v npx >/dev/null 2>&1; then
      # eslint가 설치되어 있을 때만 실행
      if npx --no-install eslint --version >/dev/null 2>&1; then
        npx eslint "$FILE_PATH" 2>&1 | head -50
      fi
    fi
    ;;
esac

exit 0