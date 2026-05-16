# 컴포넌트 작성 패턴

## 위치 규칙
- 특정 페이지 전용: `app/[페이지명]/components/`
- 여러 페이지 공유: 루트의 `components/`
- React Flow 노드: `components/nodes/`

## 파일명
- PascalCase: `NodeEditor.tsx`, `OperatorNode.tsx`
- 한 파일에 한 컴포넌트 (named export 권장)
- 인덱스 파일(`index.ts`)은 폴더 단위 그룹화 시에만

## 컴포넌트 분류
### Server Component (기본)
- 데이터 fetching 가능 (async/await)
- 상태·이벤트 핸들러 없음
- 번들에 포함 X (성능 좋음)

```typescript
// app/graphs/page.tsx
export default async function GraphsPage() {
  const graphs = await fetchGraphs();
  return <GraphList graphs={graphs} />;
}
```

### Client Component
- 파일 상단에 `"use client";` 필수
- useState, useEffect, 이벤트 핸들러 사용 가능
- 가능한 작게 유지 (성능)

```typescript
"use client";
import { useState } from "react";

export function NodeEditor({ initialNodes }: Props) {
  const [nodes, setNodes] = useState(initialNodes);
  return <ReactFlow nodes={nodes} ... />;
}
```

## 컴포지션 패턴
- 큰 클라이언트 컴포넌트 안에 작은 서버 컴포넌트를 children으로 전달
- 클라이언트 컴포넌트는 *경계*에만 두기

## 안티 패턴
- 컴포넌트 안에 다른 컴포넌트 정의 (매 렌더마다 재정의됨)
- props로 거대한 객체 전달 (메모이제이션 깨짐)
- 컴포넌트 하나가 50줄 이상 (분리 검토)
