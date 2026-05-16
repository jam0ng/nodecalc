# 스타일링 (Tailwind CSS)

## 기본 원칙
- 유틸리티 클래스만 사용 (인라인 스타일 X, CSS 모듈 X)
- 동적 클래스는 `clsx` 또는 `cn` 헬퍼

## 클래스 정리
- 길어지면 줄바꿈 + 그룹화
```typescript
<div
  className={cn(
    "flex items-center gap-2",
    "rounded border bg-white p-3 shadow",
    isActive && "ring-2 ring-blue-500",
  )}
>
```

## 반응형
- 모바일 우선: `flex flex-col md:flex-row`
- 주요 브레이크포인트: `sm: md: lg: xl:`

## 색상 시스템
- Tailwind 기본 팔레트 사용 (gray, blue, red 등)
- 일관성을 위해 같은 의미는 같은 색상 (success=green, error=red)

## 자주 쓰는 패턴
- 카드: `rounded-lg border bg-white p-4 shadow-sm`
- 버튼 기본: `rounded px-3 py-1.5 font-medium`
- 입력: `rounded border px-2 py-1 focus:outline-none focus:ring-2`

## 안티 패턴
- `style={{ ... }}` 인라인 스타일
- `!important` 사용 (`!`)
- 임의값 남발 (`w-[237px]` 같은 거 자주 보이면 디자인 토큰화 검토)
