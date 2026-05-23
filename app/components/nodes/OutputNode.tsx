"use client";

import { type NodeProps } from "@xyflow/react";
import { useFlowStore } from "@/store/flowStore";
import { PortBadge } from "./PortBadge";
import { NodeHandles } from "./NodeHandles";

type OutputNodeData = { type: "output"; label: string; result?: number };

const ALL_IN = { t: { mode: "in" }, r: { mode: "in" }, b: { mode: "in" }, l: { mode: "in" } } as const;

export function OutputNode({ id, data }: NodeProps) {
  const { updateNodeData, labelMode } = useFlowStore();
  const d = data as OutputNodeData;

  const badge = <PortBadge color="blue">입력</PortBadge>;
  const fade =
    labelMode === "show" ? "opacity-100" :
    labelMode === "hide" ? "opacity-0 group-hover:opacity-100 transition-opacity duration-150" :
    "hidden";

  return (
    <>
      <div className="group rounded-lg border border-green-400 bg-green-50 w-52">
        <div className={`flex justify-center pt-1.5 pb-1 ${fade}`}>{badge}</div>

        <div className={`flex items-center gap-1.5 px-2 ${labelMode === "lock" ? "py-7" : ""}`}>
          <div className={fade}>{badge}</div>
          <div className="flex-1 min-w-0">
            <div className="mb-1 text-[10px] font-semibold text-green-700 uppercase tracking-wide text-center">출력</div>
            <input
              type="text"
              value={d.label}
              onChange={(e) => updateNodeData(id, { label: e.target.value } as Partial<OutputNodeData>)}
              className="mb-1.5 w-full rounded border border-green-200 bg-white px-2 py-1 text-xs outline-none focus:border-green-400"
              placeholder="레이블"
            />
            <div className="rounded border border-green-200 bg-white px-2 py-1 text-xs text-green-800 min-h-[26px]">
              {d.result !== undefined
                ? d.result.toLocaleString()
                : <span className="text-gray-400">결과 대기</span>}
            </div>
          </div>
          <div className={fade}>{badge}</div>
        </div>

        <div className={`flex justify-center pt-1 pb-1.5 ${fade}`}>{badge}</div>
      </div>
      <NodeHandles nodeId={id} config={ALL_IN} />
    </>
  );
}
