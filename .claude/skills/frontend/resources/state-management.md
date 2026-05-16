# 상태 관리

## 단계별 선택
1. **로컬 상태** (`useState`) — 한 컴포넌트 내부에서만 쓰는 값
2. **Props drilling** — 2~3 단계까지는 그냥 props로
3. **Context API** — 한 트리 안에서 공유 (테마, 인증 정보 등)
4. **Zustand 스토어** — 글로벌 상태 (그래프 상태, 사용자 설정 등)

## Zustand 사용 패턴
```typescript
// stores/graphStore.ts
import { create } from "zustand";

type GraphState = {
  nodes: Node[];
  edges: Edge[];
  addNode: (node: Node) => void;
  removeNode: (id: string) => void;
};

export const useGraphStore = create<GraphState>((set) => ({
  nodes: [],
  edges: [],
  addNode: (node) => set((state) => ({ nodes: [...state.nodes, node] })),
  removeNode: (id) => set((state) => ({
    nodes: state.nodes.filter((n) => n.id !== id),
  })),
}));
```

## 사용
```typescript
"use client";
import { useGraphStore } from "@/stores/graphStore";

export function MyComponent() {
  // 셀렉터로 필요한 것만 구독 (리렌더 최소화)
  const nodes = useGraphStore((state) => state.nodes);
  const addNode = useGraphStore((state) => state.addNode);
  // ...
}
```

## 안티 패턴
- 모든 상태를 Zustand에 (오버엔지니어링)
- 셀렉터 없이 `useGraphStore()` 호출 (전체 구독으로 리렌더 폭증)
- 서버 상태를 Zustand에 (React Query 등이 더 적합해질 수 있음)
