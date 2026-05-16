# React Flow (xyflow) 패턴

## 노드 컴포넌트 위치
- `components/nodes/[NodeType]Node.tsx` (각 타입별 별도 파일)
- 노드 데이터 타입은 `types/node.ts`에 정의

## 노드 컴포넌트 기본 구조
```typescript
"use client";
import { Handle, Position, type NodeProps } from "@xyflow/react";

type OperatorNodeData = {
  operator: "+" | "-" | "*" | "/";
};

export function OperatorNode({ data }: NodeProps<OperatorNodeData>) {
  return (
    <div className="rounded border bg-white p-2 shadow">
      <Handle type="target" position={Position.Left} />
      <div className="font-mono">{data.operator}</div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
```

## 그래프 컴포넌트
```typescript
"use client";
import { ReactFlow, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const nodeTypes = {
  input: InputNode,
  operator: OperatorNode,
  condition: ConditionNode,
  output: OutputNode,
};

export function GraphEditor() {
  // ...
  return (
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}>
      <Background />
      <Controls />
    </ReactFlow>
  );
}
```

## 주의 사항
- `nodeTypes` 객체는 컴포넌트 *외부*에 정의 (안에 있으면 매 렌더 재생성)
- 노드 ID는 cuid/nanoid로 고유 생성
- 큰 그래프는 가상화 고려 (xyflow 자체에서 지원)
