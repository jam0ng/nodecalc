export type NodeType = "input" | "operator" | "condition" | "output";

export type OperatorKind = "add" | "subtract" | "multiply" | "divide" | "custom";

export type Dir = "t" | "r" | "b" | "l";

// 조건 노드: 각 방향 → 입력(in) 1개 핸들 / 출력(out) 참·거짓 2개 핸들
export type ConditionPolarity = Record<Dir, "in" | "out">;
export const DEFAULT_POLARITY: ConditionPolarity = { t: "in", r: "out", b: "out", l: "in" };

// 연산자 노드: 각 방향 핸들 → 입력(in) / 출력(out)
export type OperatorHandleConfig = Record<Dir, "in" | "out">;
export const DEFAULT_OPERATOR_CONFIG: OperatorHandleConfig = { t: "in", r: "out", b: "out", l: "in" };

export type ComparisonKind = "gt" | "lt" | "gte" | "lte" | "eq" | "neq";
export const DEFAULT_COMPARISON: ComparisonKind = "gt";
export const DEFAULT_THRESHOLD = 0;

export type FlowNodeData =
  | { type: "input"; label: string; value: number }
  | { type: "operator"; kind: OperatorKind; operand?: number; expression?: string; handleConfig?: OperatorHandleConfig }
  | { type: "condition"; comparison: ComparisonKind; threshold: number; polarity: ConditionPolarity; flip?: Partial<Record<Dir, boolean>> }
  | { type: "output"; label: string; result?: number };

export type FlowNode = {
  id: string;
  type: NodeType;
  data: FlowNodeData;
};

export type FlowEdge = {
  id: string;
  source: string;
  sourceHandle?: string | null;
  target: string;
  targetHandle?: string | null;
};

export type ExecutionResult = {
  ok: true;
  outputs: Record<string, number>; // outputNodeId → value
} | {
  ok: false;
  error: string;
};
