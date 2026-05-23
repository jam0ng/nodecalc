"use client";

import { create } from "zustand";
import {
  type Node,
  type Edge,
  addEdge as rfAddEdge,
  type Connection,
} from "@xyflow/react";
import type { FlowNodeData } from "@/lib/engine/types";

export type FlowNode = Node<FlowNodeData>;
export type LabelMode = "show" | "hide" | "lock";

type Snapshot = { nodes: FlowNode[]; edges: Edge[] };

type FlowStore = {
  nodes: FlowNode[];
  edges: Edge[];
  past: Snapshot[];
  future: Snapshot[];
  labelMode: LabelMode;
  snapToGrid: boolean;
  currentFlowId: string | null;
  currentFlowName: string;

  addNode: (node: FlowNode) => void;
  setSnapToGrid: (snap: boolean) => void;
  updateNodeData: (id: string, data: Partial<FlowNodeData>) => void;
  removeNode: (id: string) => void;
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  addEdge: (connection: Connection) => void;
  deleteSelected: () => void;
  saveSnapshot: () => void;
  undo: () => void;
  redo: () => void;
  setLabelMode: (mode: LabelMode) => void;
  loadFlow: (id: string, name: string, nodes: FlowNode[], edges: Edge[]) => void;
  setCurrentFlow: (id: string | null, name: string) => void;
  newFlow: () => void;
};

const MAX_HISTORY = 50;

export const useFlowStore = create<FlowStore>((set, get) => ({
  nodes: [],
  edges: [],
  past: [],
  future: [],
  labelMode: "hide",
  snapToGrid: false,
  currentFlowId: null,
  currentFlowName: "새 플로우",

  saveSnapshot: () =>
    set((s) => ({
      past: [...s.past.slice(-(MAX_HISTORY - 1)), { nodes: s.nodes, edges: s.edges }],
      future: [],
    })),

  addNode: (node) => {
    get().saveSnapshot();
    set((s) => ({ nodes: [...s.nodes, node] }));
  },

  updateNodeData: (id, data) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } as FlowNodeData } : n
      ),
    })),

  removeNode: (id) => {
    get().saveSnapshot();
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
    }));
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  addEdge: (connection) => {
    get().saveSnapshot();
    set((s) => ({ edges: rfAddEdge(connection, s.edges) }));
  },

  deleteSelected: () => {
    get().saveSnapshot();
    set((s) => {
      const deletedNodeIds = new Set(s.nodes.filter((n) => n.selected).map((n) => n.id));
      return {
        nodes: s.nodes.filter((n) => !n.selected),
        edges: s.edges.filter(
          (e) => !e.selected && !deletedNodeIds.has(e.source) && !deletedNodeIds.has(e.target)
        ),
      };
    });
  },

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s;
      const prev = s.past[s.past.length - 1];
      return {
        past: s.past.slice(0, -1),
        future: [{ nodes: s.nodes, edges: s.edges }, ...s.future.slice(0, MAX_HISTORY - 1)],
        nodes: prev.nodes,
        edges: prev.edges,
      };
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s;
      const next = s.future[0];
      return {
        past: [...s.past.slice(-(MAX_HISTORY - 1)), { nodes: s.nodes, edges: s.edges }],
        future: s.future.slice(1),
        nodes: next.nodes,
        edges: next.edges,
      };
    }),

  setLabelMode: (mode) => set({ labelMode: mode }),
  setSnapToGrid: (snap) => set({ snapToGrid: snap }),

  loadFlow: (id, name, nodes, edges) =>
    set({ currentFlowId: id, currentFlowName: name, nodes, edges, past: [], future: [] }),

  setCurrentFlow: (id, name) => set({ currentFlowId: id, currentFlowName: name }),

  newFlow: () =>
    set({ currentFlowId: null, currentFlowName: "새 플로우", nodes: [], edges: [], past: [], future: [] }),
}));
