"use client";

import { useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  type Connection,
  type NodeChange,
  type EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
} from "@xyflow/react";
import { useFlowStore, type FlowNode } from "@/store/flowStore";
import { InputNode } from "./nodes/InputNode";
import { OperatorNode } from "./nodes/OperatorNode";
import { ConditionNode } from "./nodes/ConditionNode";
import { OutputNode } from "./nodes/OutputNode";
import type { Edge } from "@xyflow/react";

const NODE_TYPES = {
  inputNode: InputNode,
  operatorNode: OperatorNode,
  conditionNode: ConditionNode,
  outputNode: OutputNode,
};

export function FlowCanvas() {
  const { nodes, edges, setNodes, setEdges, addEdge, saveSnapshot, undo, redo, labelMode, snapToGrid } = useFlowStore();

  // Ctrl+Z / Ctrl+Y 키보드 단축키
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.ctrlKey && e.key === "z") { e.preventDefault(); undo(); }
      if (e.ctrlKey && (e.key === "y" || (e.shiftKey && e.key === "z"))) { e.preventDefault(); redo(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const onNodesChange = useCallback(
    (changes: NodeChange<FlowNode>[]) => {
      const current = useFlowStore.getState();
      const deletedIds = new Set(
        changes.filter((c) => c.type === "remove").map((c) => c.id)
      );
      if (deletedIds.size > 0) {
        saveSnapshot();
        setEdges(current.edges.filter(
          (e) => !deletedIds.has(e.source) && !deletedIds.has(e.target)
        ));
      }
      setNodes(applyNodeChanges(changes, current.nodes));
    },
    [setNodes, setEdges, saveSnapshot]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => {
      const current = useFlowStore.getState();
      if (changes.some((c) => c.type === "remove")) saveSnapshot();
      setEdges(applyEdgeChanges(changes, current.edges));
    },
    [setEdges, saveSnapshot]
  );

  const onConnect = useCallback(
    (connection: Connection) => addEdge(connection),
    [addEdge]
  );

  const nodeTypes = useMemo(() => NODE_TYPES, []);

  return (
    <div className={`flex-1 relative label-mode-${labelMode}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        deleteKeyCode={["Delete", "Backspace"]}
        snapToGrid={snapToGrid}
        snapGrid={[20, 20]}
        fitView
      >
        <Background variant={snapToGrid ? BackgroundVariant.Lines : BackgroundVariant.Dots} gap={20} />
        <Controls />
      </ReactFlow>
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-gray-400 text-sm">상단 버튼으로 노드를 추가하고 연결해보세요</p>
        </div>
      )}
    </div>
  );
}
