---
name: frontend
description: React/Next.js 컴포넌트, UI, 페이지, 스타일링, 클라이언트 상태 작업 시 사용. Use when working on React components, pages, styling, client state.
---

# 프론트엔드 작업 가이드

## 목적
Next.js 14 App Router + React Flow + Tailwind 프로젝트의 일관된 프론트엔드 개발.

## 언제 활성화되나
- `app/**/*.tsx`, `components/**/*.tsx` 작업 시 (자동)
- "컴포넌트", "화면", "UI", "페이지" 키워드 (자동)
- React Flow 노드 컴포넌트 작성 시

## 핵심 원칙 (3가지만 기억)
1. **서버 컴포넌트가 기본** — 인터랙션·상태 필요할 때만 `"use client"` 명시
2. **Props 타입 명시 필수** — `any` 금지, 옵셔널은 `?` 명확히
3. **Tailwind 유틸리티만** — 인라인 스타일·CSS 모듈 사용 금지

## 작업 시작 전 확인
이 작업이 다음 중 어디에 해당하는지 판단하고 해당 리소스 파일을 읽으세요:

- 새 컴포넌트 작성 → `resources/component-patterns.md`
- 페이지 추가/수정 → `resources/routing-and-pages.md`
- 상태 관리 (글로벌/로컬) → `resources/state-management.md`
- React Flow 노드 작업 → `resources/react-flow-patterns.md`
- 스타일링·반응형 → `resources/styling.md`

## 빠른 참조 (모든 작업 공통)
```typescript
// 컴포넌트 기본 구조
type MyComponentProps = {
  data: SomeType;
  onChange?: (value: SomeType) => void;
};

export function MyComponent({ data, onChange }: MyComponentProps) {
  return <div className="flex gap-2">...</div>;
}

// 클라이언트 컴포넌트가 필요한 경우 (상태/이벤트/브라우저 API)
"use client";
import { useState } from "react";
```

## 절대 하지 말 것
- `"use client"` 없이 useState/useEffect 사용
- 인라인 스타일 (`style={{ ... }}`)
- 매직 넘버 (의미 있는 상수명으로)
- props 타입 누락 (any 또는 missing)

## 작업 완료 후 셀프체크
- [ ] props 타입 명시
- [ ] 적절한 위치에 "use client" (필요할 때만)
- [ ] Tailwind 클래스 사용 (인라인 스타일 X)
- [ ] 매직 넘버 없음
