"use client";

import { type NodeProps } from "@xyflow/react";
import { useFlowStore } from "@/store/flowStore";
import type { OperatorKind, OperatorHandleConfig, Dir } from "@/lib/engine/types";
import { DEFAULT_OPERATOR_CONFIG } from "@/lib/engine/types";
import { PortBadge } from "./PortBadge";
import { NodeHandles, type HandleDirConfig } from "./NodeHandles";

type OperatorNodeData = {
  type: "operator";
  kind: OperatorKind;
  operand?: number;
  expression?: string;
  handleConfig?: OperatorHandleConfig;
};

const KIND_LABELS: Record<OperatorKind, string> = {
  add: "+ 더하기", subtract: "- 빼기", multiply: "× 곱하기", divide: "÷ 나누기", custom: "수식",
};

export function OperatorNode({ id, data }: NodeProps) {
  const { updateNodeData, labelMode } = useFlowStore();
  const d = data as OperatorNodeData;
  const config: OperatorHandleConfig = d.handleConfig ?? DEFAULT_OPERATOR_CONFIG;

  function toggle(dir: Dir) {
    const { edges, setEdges, saveSnapshot } = useFlowStore.getState();
    saveSnapshot();
    if (config[dir] === "in") {
      setEdges(edges.filter((e) => !(e.target === id && e.targetHandle === dir)));
    } else {
      setEdges(edges.filter((e) => !(e.source === id && e.sourceHandle === dir)));
    }
    updateNodeData(id, {
      handleConfig: { ...config, [dir]: config[dir] === "in" ? "out" : "in" },
    } as Partial<OperatorNodeData>);
  }

  function badge(dir: Dir) {
    const isIn = config[dir] === "in";
    return (
      <PortBadge color={isIn ? "blue" : "orange"} onClick={() => toggle(dir)}>
        {isIn ? "입력" : "출력"}
      </PortBadge>
    );
  }

  const fade =
    labelMode === "show" ? "opacity-100" :
    labelMode === "hide" ? "opacity-0 group-hover:opacity-100 transition-opacity duration-150" :
    "hidden";

  const handlesConfig = Object.fromEntries(
    (["t", "r", "b", "l"] as Dir[]).map((dir) => [
      dir,
      { mode: config[dir] === "in" ? "in" : "out" } satisfies HandleDirConfig,
    ])
  ) as Record<Dir, HandleDirConfig>;

  return (
    <>
      <div className="group rounded-lg border border-purple-300 bg-purple-50 w-52">
        <div className={`flex justify-center pt-1.5 pb-1 ${fade}`}>{badge("t")}</div>

        <div className={`flex items-center gap-1.5 px-2 ${labelMode === "lock" ? "py-7" : ""}`}>
          <div className={fade}>{badge("l")}</div>
          <div className="flex-1 min-w-0">
            <div className="mb-1 text-[10px] font-semibold text-purple-600 uppercase tracking-wide text-center">연산자</div>
            <select
              value={d.kind}
              onChange={(e) => updateNodeData(id, { kind: e.target.value as OperatorKind } as Partial<OperatorNodeData>)}
              className="mb-1.5 w-full rounded border border-purple-200 bg-white px-2 py-1 text-xs outline-none focus:border-purple-400"
            >
              {(Object.keys(KIND_LABELS) as OperatorKind[]).map((k) => (
                <option key={k} value={k}>{KIND_LABELS[k]}</option>
              ))}
            </select>
            {d.kind === "custom" ? (
              <input
                type="text"
                value={d.expression ?? ""}
                onChange={(e) => updateNodeData(id, { expression: e.target.value } as Partial<OperatorNodeData>)}
                className="w-full rounded border border-purple-200 bg-white px-2 py-1 text-xs outline-none focus:border-purple-400"
                placeholder="예: x * 1450"
              />
            ) : (
              <input
                type="number"
                value={d.operand ?? ""}
                onChange={(e) => updateNodeData(id, { operand: parseFloat(e.target.value) || 0 } as Partial<OperatorNodeData>)}
                className="w-full rounded border border-purple-200 bg-white px-2 py-1 text-xs outline-none focus:border-purple-400"
                placeholder="피연산자"
              />
            )}
          </div>
          <div className={fade}>{badge("r")}</div>
        </div>

        <div className={`flex justify-center pt-1 pb-1.5 ${fade}`}>{badge("b")}</div>
      </div>
      <NodeHandles nodeId={id} config={handlesConfig} />
    </>
  );
}
