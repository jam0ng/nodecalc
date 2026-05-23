"use client";

import { useCallback } from "react";
import { Toolbar } from "./components/Toolbar";
import { FlowCanvas } from "./components/FlowCanvas";
import { useFlowStore } from "@/store/flowStore";
import type { FlowNode, FlowEdge } from "@/lib/engine/types";
import type { FlowNode as StoreNode } from "@/store/flowStore";

export default function Home() {
  const { nodes, edges, updateNodeData } = useFlowStore();

  const handleRun = useCallback(async () => {
    // React Flow 노드를 엔진 타입으로 변환
    const engineNodes: FlowNode[] = (nodes as StoreNode[]).map((n) => ({
      id: n.id,
      type: n.type as FlowNode["type"],
      data: n.data as FlowNode["data"],
    }));

    const engineEdges: FlowEdge[] = edges.map((e) => ({
      id: e.id,
      source: e.source,
      sourceHandle: e.sourceHandle,
      target: e.target,
      targetHandle: e.targetHandle,
    }));

    const res = await fetch("/api/flows/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes: engineNodes, edges: engineEdges }),
    });

    const result = await res.json() as { ok: boolean; outputs?: Record<string, number>; error?: string };

    if (!result.ok) {
      alert(`오류: ${result.error}`);
      return;
    }

    // Output 노드에 결과 반영
    for (const [nodeId, value] of Object.entries(result.outputs ?? {})) {
      updateNodeData(nodeId, { result: value });
    }
  }, [nodes, edges, updateNodeData]);

  return (
    <div className="flex flex-col h-full">
      <Toolbar onRun={handleRun} />
      <FlowCanvas />
    </div>
  );
}
