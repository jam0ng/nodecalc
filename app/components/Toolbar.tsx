"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useFlowStore, type LabelMode } from "@/store/flowStore";
import type { FlowNode } from "@/store/flowStore";
import type { FlowNodeData } from "@/lib/engine/types";
import { DEFAULT_POLARITY, DEFAULT_OPERATOR_CONFIG, DEFAULT_COMPARISON, DEFAULT_THRESHOLD } from "@/lib/engine/types";
import { layoutNodes, type LayoutDirection } from "@/lib/layout";
import { AuthStatus } from "./AuthStatus";
import { SaveDialog, LoadDialog } from "./SaveLoadDialog";

type ToolbarProps = { onRun: () => void };

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const RF_TYPE: Record<FlowNodeData["type"], string> = {
  input: "inputNode",
  operator: "operatorNode",
  condition: "conditionNode",
  output: "outputNode",
};

function makeNode(type: FlowNodeData["type"]): FlowNode {
  const id = makeId();
  const position = { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 };
  const dataMap: Record<FlowNodeData["type"], FlowNodeData> = {
    input: { type: "input", label: "입력", value: 0 },
    operator: { type: "operator", kind: "add", operand: 0, handleConfig: { ...DEFAULT_OPERATOR_CONFIG } },
    condition: { type: "condition", comparison: DEFAULT_COMPARISON, threshold: DEFAULT_THRESHOLD, polarity: { ...DEFAULT_POLARITY } },
    output: { type: "output", label: "출력" },
  };
  return { id, type: RF_TYPE[type], position, data: dataMap[type] };
}

const LABEL_MODE_CYCLE: Record<LabelMode, LabelMode> = {
  show: "hide",
  hide: "lock",
  lock: "show",
};
const LABEL_MODE_TEXT: Record<LabelMode, string> = {
  show: "보이게",
  hide: "안보이게",
  lock: "잠금",
};
const LABEL_MODE_COLOR: Record<LabelMode, string> = {
  show: "bg-sky-100 text-sky-700 hover:bg-sky-200",
  hide: "bg-gray-100 text-gray-500 hover:bg-gray-200",
  lock: "bg-amber-100 text-amber-700 hover:bg-amber-200",
};

const SHORTCUTS = [
  { key: "Ctrl+1", desc: "입력 노드 추가" },
  { key: "Ctrl+2", desc: "연산자 노드 추가" },
  { key: "Ctrl+3", desc: "조건문 노드 추가" },
  { key: "Ctrl+4", desc: "출력 노드 추가" },
  { key: "Delete / Backspace", desc: "선택된 노드·연결 삭제" },
  { key: "Ctrl+Z", desc: "되돌리기" },
  { key: "Ctrl+Y", desc: "다시 실행" },
];

function HelpPopup({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute top-full right-0 mt-1 z-50 w-64 rounded-lg border border-gray-200 bg-white shadow-lg p-3">
      <p className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">단축키</p>
      <table className="w-full text-xs">
        <tbody>
          {SHORTCUTS.map(({ key, desc }) => (
            <tr key={key} className="border-t border-gray-100 first:border-0">
              <td className="py-1 pr-3 font-mono text-gray-700 whitespace-nowrap">{key}</td>
              <td className="py-1 text-gray-500">{desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        onClick={onClose}
        className="mt-2 w-full rounded py-1 text-xs text-gray-400 hover:bg-gray-100"
      >
        닫기
      </button>
    </div>
  );
}

function SaveLoadButtons() {
  const { data: session } = useSession();
  const { newFlow, currentFlowName } = useFlowStore();
  const [dialog, setDialog] = useState<"save" | "load" | null>(null);

  if (!session) return null;

  return (
    <>
      <div className="mx-1 h-5 w-px bg-gray-300" />
      <span className="max-w-28 truncate text-xs text-gray-400" title={currentFlowName}>
        {currentFlowName}
      </span>
      <button
        onClick={() => setDialog("save")}
        className="rounded bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-200"
      >
        저장
      </button>
      <button
        onClick={() => setDialog("load")}
        className="rounded bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-600 hover:bg-indigo-100"
      >
        불러오기
      </button>
      <button
        onClick={() => { if (confirm("현재 캔버스를 지우고 새 플로우를 시작합니다.")) newFlow(); }}
        className="rounded px-2 py-1 text-sm font-medium text-gray-500 hover:bg-gray-100"
        title="새 플로우"
      >
        새로
      </button>

      {dialog === "save" && <SaveDialog onClose={() => setDialog(null)} />}
      {dialog === "load" && <LoadDialog onClose={() => setDialog(null)} />}
    </>
  );
}

export function Toolbar({ onRun }: ToolbarProps) {
  const { addNode, deleteSelected, undo, redo, past, future, labelMode, setLabelMode, snapToGrid, setSnapToGrid, nodes, edges, setNodes, saveSnapshot } = useFlowStore();
  const [showHelp, setShowHelp] = useState(false);

  const handleLayout = useCallback((dir: LayoutDirection) => {
    if (nodes.length === 0) return;
    saveSnapshot();
    setNodes(layoutNodes(nodes, edges, dir));
  }, [nodes, edges, saveSnapshot, setNodes]);

  // Ctrl+1~4 단축키로 노드 추가
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (!e.ctrlKey) return;

      const typeMap: Record<string, FlowNodeData["type"]> = {
        "1": "input", "2": "operator", "3": "condition", "4": "output",
      };
      if (typeMap[e.key]) {
        e.preventDefault();
        addNode(makeNode(typeMap[e.key]));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addNode]);

  return (
    <div className="flex items-center gap-2 border-b border-gray-200 bg-white px-4 py-2 shadow-sm">
      <span className="mr-2 text-base font-bold text-gray-800">노드계산기</span>

      {/* 노드 추가 */}
      <button onClick={() => addNode(makeNode("input"))}
        title="입력 노드 추가 (Ctrl+1)"
        className="rounded bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700 hover:bg-blue-200">
        + 입력
      </button>
      <button onClick={() => addNode(makeNode("operator"))}
        title="연산자 노드 추가 (Ctrl+2)"
        className="rounded bg-purple-100 px-3 py-1 text-sm font-medium text-purple-700 hover:bg-purple-200">
        + 연산자
      </button>
      <button onClick={() => addNode(makeNode("condition"))}
        title="조건문 노드 추가 (Ctrl+3)"
        className="rounded bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-700 hover:bg-yellow-200">
        + 조건문
      </button>
      <button onClick={() => addNode(makeNode("output"))}
        title="출력 노드 추가 (Ctrl+4)"
        className="rounded bg-green-100 px-3 py-1 text-sm font-medium text-green-700 hover:bg-green-200">
        + 출력
      </button>

      <div className="mx-1 h-5 w-px bg-gray-300" />

      {/* 편집 */}
      <button
        onClick={() => undo()}
        disabled={past.length === 0}
        title="되돌리기 (Ctrl+Z)"
        className="rounded px-2 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30"
      >
        ↩
      </button>
      <button
        onClick={() => redo()}
        disabled={future.length === 0}
        title="다시 실행 (Ctrl+Y)"
        className="rounded px-2 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30"
      >
        ↪
      </button>
      <button
        onClick={() => deleteSelected()}
        title="선택된 노드·연결 삭제 (Delete)"
        className="rounded px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        🗑
      </button>

      <div className="mx-1 h-5 w-px bg-gray-300" />

      {/* 정렬 — 가로/세로 아이콘 버튼 */}
      <button
        onClick={() => handleLayout("LR")}
        disabled={nodes.length === 0}
        title="가로 정렬 (좌→우)"
        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
      >
        {/* 가로 정렬: 세로 막대 3개가 가로로 나란히 */}
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect x="1"  y="4" width="4" height="12" rx="1" fill="currentColor"/>
          <rect x="8"  y="4" width="4" height="12" rx="1" fill="currentColor"/>
          <rect x="15" y="4" width="4" height="12" rx="1" fill="currentColor"/>
          <line x1="3"  y1="10" x2="7"  y2="10" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1"/>
          <line x1="12" y1="10" x2="15" y2="10" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1"/>
        </svg>
      </button>
      <button
        onClick={() => handleLayout("TB")}
        disabled={nodes.length === 0}
        title="세로 정렬 (위→아래)"
        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
      >
        {/* 세로 정렬: 가로 막대 3개가 세로로 나란히 */}
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect x="4" y="1"  width="12" height="4" rx="1" fill="currentColor"/>
          <rect x="4" y="8"  width="12" height="4" rx="1" fill="currentColor"/>
          <rect x="4" y="15" width="12" height="4" rx="1" fill="currentColor"/>
          <line x1="10" y1="5"  x2="10" y2="8"  stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1"/>
          <line x1="10" y1="12" x2="10" y2="15" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1"/>
        </svg>
      </button>

      {/* 자석 (그리드 스냅) */}
      <button
        onClick={() => setSnapToGrid(!snapToGrid)}
        title={snapToGrid ? "자석 끄기" : "자석 켜기 — 드래그 시 격자에 붙음"}
        className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
          snapToGrid
            ? "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
        }`}
      >
        🧲
      </button>

      <div className="mx-1 h-5 w-px bg-gray-300" />

      {/* 라벨 모드 */}
      <button
        onClick={() => setLabelMode(LABEL_MODE_CYCLE[labelMode])}
        className={`rounded px-3 py-1 text-sm font-medium transition-colors ${LABEL_MODE_COLOR[labelMode]}`}
        title="라벨 표시 모드 전환"
      >
        {LABEL_MODE_TEXT[labelMode]}
      </button>

      <div className="mx-1 h-5 w-px bg-gray-300" />

      <button
        onClick={onRun}
        className="rounded bg-gray-900 px-4 py-1 text-sm font-semibold text-white hover:bg-gray-700"
      >
        실행
      </button>

      {/* 저장/불러오기 (로그인 시만 표시) */}
      <Suspense fallback={null}>
        <SaveLoadButtons />
      </Suspense>

      <div className="ml-auto flex items-center gap-2">
        {/* 도움말 */}
        <div className="relative">
          <button
            onClick={() => setShowHelp((v) => !v)}
            title="단축키 도움말"
            className="rounded px-2 py-1 text-sm font-medium text-gray-500 hover:bg-gray-100"
          >
            ?
          </button>
          {showHelp && <HelpPopup onClose={() => setShowHelp(false)} />}
        </div>

        <Suspense fallback={null}>
          <AuthStatus />
        </Suspense>
      </div>
    </div>
  );
}
