import type { FlowNode, FlowEdge, ExecutionResult, OperatorKind, ComparisonKind, ConditionPolarity, Dir } from "./types";
import { DEFAULT_POLARITY, DEFAULT_OPERATOR_CONFIG } from "./types";
import { topologicalSort } from "./topological";
import { evaluateExpression } from "./evaluator";

const COMPARISON_FNS: Record<ComparisonKind, (x: number, t: number) => boolean> = {
  gt:  (x, t) => x > t,
  lt:  (x, t) => x < t,
  gte: (x, t) => x >= t,
  lte: (x, t) => x <= t,
  eq:  (x, t) => x === t,
  neq: (x, t) => x !== t,
};

const OPERATOR_EXPRESSIONS: Record<OperatorKind, (x: number, operand: number) => number> = {
  add: (x, op) => x + op,
  subtract: (x, op) => x - op,
  multiply: (x, op) => x * op,
  divide: (x, op) => {
    if (op === 0) throw new Error("0으로 나눌 수 없습니다");
    return x / op;
  },
  custom: () => { throw new Error("custom은 expression으로 처리해야 합니다"); },
};

export function executeFlow(
  nodes: FlowNode[],
  edges: FlowEdge[]
): ExecutionResult {
  const sorted = topologicalSort(nodes, edges);
  if (sorted === null) {
    return { ok: false, error: "순환 그래프가 감지됐습니다. 연결을 확인해주세요." };
  }

  // nodeId → 계산된 값
  const values = new Map<string, number>();
  // nodeId → 이 노드에 값이 도달했는가 (비활성 분기 제외용)
  const reachable = new Set<string>();

  // Input 노드는 항상 도달 가능
  for (const node of nodes) {
    if (node.data.type === "input") reachable.add(node.id);
  }

  // 엣지: source → [{ target, sourceHandle }]
  const outEdges = new Map<string, FlowEdge[]>();
  for (const edge of edges) {
    if (!outEdges.has(edge.source)) outEdges.set(edge.source, []);
    outEdges.get(edge.source)!.push(edge);
  }

  // 엣지: target → [{ source, sourceHandle }]
  const inEdges = new Map<string, FlowEdge[]>();
  for (const edge of edges) {
    if (!inEdges.has(edge.target)) inEdges.set(edge.target, []);
    inEdges.get(edge.target)!.push(edge);
  }

  const outputs: Record<string, number> = {};

  for (const node of sorted) {
    if (!reachable.has(node.id)) continue;

    const data = node.data;

    if (data.type === "input") {
      values.set(node.id, data.value);
      propagate(node.id, data.value, null, outEdges, reachable, values);

      continue;
    }

    // 들어오는 값 수집 — 활성 엣지(propagate로 기록된 것)만 포함
    const incoming = (inEdges.get(node.id) ?? [])
      .filter((e) => values.has(e.source + "→" + e.target))
      .map((e) => values.get(e.source + "→" + e.target)!);

    if (data.type === "operator") {
      const x = incoming[0] ?? 0;
      let result: number;

      if (data.kind === "custom" && data.expression) {
        const scope: Record<string, number> = { x };
        incoming.forEach((v, i) => { scope[String.fromCharCode(97 + i)] = v; });
        result = evaluateExpression(data.expression, scope);
      } else if (data.kind !== "custom") {
        const operand = data.operand ?? 0;
        result = OPERATOR_EXPRESSIONS[data.kind](x, operand);
      } else {
        return { ok: false, error: `Operator 노드 ${node.id}: custom이지만 expression이 없음` };
      }

      values.set(node.id, result);
      propagate(node.id, result, null, outEdges, reachable, values);
      continue;
    }

    if (data.type === "condition") {
      const x = incoming[0] ?? 0;
      const fn = COMPARISON_FNS[data.comparison ?? "gt"];
      const condResult = fn(x, data.threshold ?? 0);

      const polarity: ConditionPolarity = data.polarity ?? DEFAULT_POLARITY;
      const suffix = condResult ? "-true" : "-false";
      const activeHandles = new Set(
        (["t", "r", "b", "l"] as Dir[])
          .filter((dir) => polarity[dir] === "out")
          .map((dir) => `${dir}${suffix}`)
      );

      values.set(node.id, x);
      propagate(node.id, x, activeHandles, outEdges, reachable, values);
      continue;
    }

    if (data.type === "output") {
      const value = incoming[0] ?? 0;
      values.set(node.id, value);
      outputs[node.id] = value;
      continue;
    }
  }

  return { ok: true, outputs };
}

function propagate(
  sourceId: string,
  value: number,
  activeHandles: Set<string> | null, // null = 모든 핸들 허용
  outEdges: Map<string, FlowEdge[]>,
  reachable: Set<string>,
  values: Map<string, number>
) {
  for (const edge of outEdges.get(sourceId) ?? []) {
    if (activeHandles !== null && !activeHandles.has(edge.sourceHandle ?? "")) continue;
    reachable.add(edge.target);
    values.set(edge.source + "→" + edge.target, value);
  }
}
