"use client";

import { type NodeProps } from "@xyflow/react";
import { useFlowStore } from "@/store/flowStore";
import { PortBadge } from "./PortBadge";
import { NodeHandles } from "./NodeHandles";

type InputNodeData = { type: "input"; label: string; value: number };

const ALL_OUT = { t: { mode: "out" }, r: { mode: "out" }, b: { mode: "out" }, l: { mode: "out" } } as const;

export function InputNode({ id, data }: NodeProps) {
  const { updateNodeData, labelMode } = useFlowStore();
  const d = data as InputNodeData;

  const badge = <PortBadge color="orange">출력</PortBadge>;
  const fade =
    labelMode === "show" ? "opacity-100" :
    labelMode === "hide" ? "opacity-0 group-hover:opacity-100 transition-opacity duration-150" :
    "hidden";

  return (
    <>
      <div className="group rounded-lg border border-blue-300 bg-blue-50 w-52">
        <div className={`flex justify-center pt-1.5 pb-1 ${fade}`}>{badge}</div>

        <div className={`flex items-center gap-1.5 px-2 ${labelMode === "lock" ? "py-7" : ""}`}>
          <div className={fade}>{badge}</div>
          <div className="flex-1 min-w-0">
            <div className="mb-1 text-[10px] font-semibold text-blue-600 uppercase tracking-wide text-center">입력</div>
            <input
              type="text"
              value={d.label}
              onChange={(e) => updateNodeData(id, { label: e.target.value } as Partial<InputNodeData>)}
              className="mb-1.5 w-full rounded border border-blue-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
              placeholder="레이블"
            />
            <input
              type="number"
              value={d.value}
              onChange={(e) => updateNodeData(id, { value: parseFloat(e.target.value) || 0 } as Partial<InputNodeData>)}
              className="w-full rounded border border-blue-200 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400"
              placeholder="값"
            />
          </div>
          <div className={fade}>{badge}</div>
        </div>

        <div className={`flex justify-center pt-1 pb-1.5 ${fade}`}>{badge}</div>
      </div>
      <NodeHandles nodeId={id} config={ALL_OUT} />
    </>
  );
}
