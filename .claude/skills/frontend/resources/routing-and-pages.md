# 라우팅과 페이지 (Next.js App Router)

## 라우트 구조
- `app/page.tsx` → `/`
- `app/graphs/page.tsx` → `/graphs`
- `app/graphs/[id]/page.tsx` → `/graphs/:id`
- `app/api/graphs/route.ts` → `/api/graphs` (API)

## 페이지 컴포넌트
- 기본은 서버 컴포넌트 (async 가능)
- params는 props로 받음

```typescript
// app/graphs/[id]/page.tsx
type Props = {
  params: { id: string };
};

export default async function GraphDetailPage({ params }: Props) {
  const graph = await fetchGraph(params.id);
  return <GraphView graph={graph} />;
}
```

## 레이아웃
- `app/layout.tsx` — 전역 레이아웃 (HTML 구조 포함)
- `app/[segment]/layout.tsx` — 특정 세그먼트 레이아웃
- children prop으로 자식 페이지 렌더링

## 메타데이터
```typescript
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "노드계산기",
  description: "비주얼 계산 도구",
};
```

## 로딩·에러 처리
- `loading.tsx` — Suspense fallback
- `error.tsx` — 에러 바운더리 ("use client" 필요)
- `not-found.tsx` — 404 페이지
