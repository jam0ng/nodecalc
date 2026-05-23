"use client";

import { useState, useEffect, useRef } from "react";
import { useFlowStore } from "@/store/flowStore";
import type { FlowNode } from "@/store/flowStore";
import type { Edge } from "@xyflow/react";

type FlowSummary = { id: string; name: string; updatedAt: string };

// ── 저장 다이얼로그 ──────────────────────────────────────────────
export function SaveDialog({ onClose }: { onClose: () => void }) {
  const { nodes, edges, currentFlowId, currentFlowName, setCurrentFlow } = useFlowStore();
  const [name, setName] = useState(currentFlowName);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (currentFlowId) {
        await fetch(`/api/flows/${currentFlowId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), nodes, edges }),
        });
        setCurrentFlow(currentFlowId, name.trim());
      } else {
        const res = await fetch("/api/flows", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), nodes, edges }),
        });
        const data = await res.json() as { flow?: { id: string } };
        if (data.flow?.id) setCurrentFlow(data.flow.id, name.trim());
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Overlay onClose={onClose}>
      <h2 className="mb-4 text-sm font-semibold text-gray-800">플로우 저장</h2>
      <input
        ref={inputRef}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") onClose(); }}
        className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-400 mb-4"
        placeholder="플로우 이름"
      />
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="rounded px-3 py-1 text-sm text-gray-600 hover:bg-gray-100">취소</button>
        <button
          onClick={handleSave}
          disabled={saving || !name.trim()}
          className="rounded bg-gray-900 px-3 py-1 text-sm text-white hover:bg-gray-700 disabled:opacity-40"
        >
          {saving ? "저장 중…" : "저장"}
        </button>
      </div>
    </Overlay>
  );
}

// ── 불러오기 다이얼로그 ──────────────────────────────────────────
export function LoadDialog({ onClose }: { onClose: () => void }) {
  const { loadFlow } = useFlowStore();
  const [flows, setFlows] = useState<FlowSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/flows")
      .then((r) => r.json())
      .then((d: { flows?: FlowSummary[]; error?: string }) => {
        if (d.error) setError(d.error);
        else setFlows(d.flows ?? []);
      })
      .catch(() => setError("목록을 불러오는 데 실패했습니다."))
      .finally(() => setLoading(false));
  }, []);

  async function handleLoad(id: string, name: string) {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/flows/${id}`);
      const data = await res.json() as { flow?: { nodes: FlowNode[]; edges: Edge[] } };
      if (data.flow) {
        loadFlow(id, name, data.flow.nodes, data.flow.edges);
        onClose();
      }
    } finally {
      setLoadingId(null);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}"을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    setDeletingId(id);
    try {
      await fetch(`/api/flows/${id}`, { method: "DELETE" });
      setFlows((prev) => prev.filter((f) => f.id !== id));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Overlay onClose={onClose}>
      <h2 className="mb-4 text-sm font-semibold text-gray-800">플로우 불러오기</h2>
      {loading && <p className="text-sm text-gray-400 text-center py-4">불러오는 중…</p>}
      {error && <p className="text-sm text-red-500 text-center py-4">{error}</p>}
      {!loading && !error && flows.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-4">저장된 플로우가 없습니다.</p>
      )}
      {!loading && !error && flows.length > 0 && (
        <ul className="max-h-64 overflow-y-auto divide-y divide-gray-100">
          {flows.map((f) => (
            <li key={f.id} className="flex items-center">
              <button
                onClick={() => handleLoad(f.id, f.name)}
                disabled={loadingId === f.id || deletingId === f.id}
                className="flex-1 text-left px-3 py-2.5 hover:bg-gray-50 disabled:opacity-40"
              >
                <p className="text-sm font-medium text-gray-800">{f.name}</p>
                <p className="text-xs text-gray-400">{new Date(f.updatedAt).toLocaleString("ko-KR")}</p>
              </button>
              <button
                onClick={() => handleDelete(f.id, f.name)}
                disabled={deletingId === f.id || loadingId === f.id}
                title="삭제"
                className="mr-2 rounded p-1.5 text-gray-300 hover:bg-red-50 hover:text-red-500 disabled:opacity-40 transition-colors"
              >
                🗑
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-end mt-4">
        <button onClick={onClose} className="rounded px-3 py-1 text-sm text-gray-600 hover:bg-gray-100">닫기</button>
      </div>
    </Overlay>
  );
}

// ── 공통 오버레이 ────────────────────────────────────────────────
function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-80 rounded-lg bg-white p-5 shadow-xl">
        {children}
      </div>
    </div>
  );
}
