"use client";

/**
 * ConditionNode — 조건문 노드
 *
 * ▌역할
 *   입력값을 기준값과 비교해서 참이면 참 핸들로, 거짓이면 거짓 핸들로 흘려보낸다.
 *   예) 입력 1450000, 조건 "> 크다", 기준값 1000000 → 참 경로 활성화
 *
 * ▌UI 구성
 *   - 비교 연산자 드롭다운 (> 크다 / < 작다 / ≥ 이상 / ≤ 이하 / = 같음 / ≠ 다름)
 *   - 기준값 숫자 입력
 *   - 4방향 배지: 클릭하면 그 방향을 입력↔출력으로 전환
 *
 * ▌핸들 구조 (기본값: polarity)
 *   - 위(t) / 왼쪽(l) : 입력 핸들 (파란 점)
 *   - 오른쪽(r) / 아래(b) : 참/거짓 출력 핸들 (초록+빨간 점)
 *
 * ▌핸들 렌더링은 NodeHandles에 위임
 *   이 컴포넌트는 카드 UI만 담당하고, 핸들은 NodeHandles가 카드 바깥(형제)에 렌더링한다.
 *   → 카드 안 버튼이 핸들 연결 이벤트를 막지 않는다.
 */

import { type NodeProps } from "@xyflow/react";
import { useFlowStore } from "@/store/flowStore";
import type { ComparisonKind, ConditionPolarity, Dir } from "@/lib/engine/types";
import { DEFAULT_POLARITY } from "@/lib/engine/types";
import { PortBadge } from "./PortBadge";
import { NodeHandles, type HandleDirConfig } from "./NodeHandles";

type ConditionNodeData = {
  type: "condition";
  comparison: ComparisonKind;
  threshold: number;
  polarity: ConditionPolarity; // 각 방향이 "in"(입력)인지 "out"(출력)인지
  flip?: Partial<Record<Dir, boolean>>; // 방향별 참/거짓 위치 교체 여부
};

const COMPARISON_LABELS: Record<ComparisonKind, string> = {
  gt:  "> 크다",
  lt:  "< 작다",
  gte: "≥ 이상",
  lte: "≤ 이하",
  eq:  "= 같음",
  neq: "≠ 다름",
};

export function ConditionNode({ id, data }: NodeProps) {
  const { updateNodeData, labelMode } = useFlowStore();
  const d = data as ConditionNodeData;
  const polarity: ConditionPolarity = d.polarity ?? DEFAULT_POLARITY;

  /**
   * 배지 클릭 시 해당 방향을 입력↔출력으로 전환.
   *
   * 방향이 바뀌면 핸들 ID도 바뀌므로 기존 연결선을 먼저 제거한다.
   *   in → out : 입력 핸들(id=dir)에 연결된 엣지 제거
   *   out → in : 출력 핸들(id=dir-true, dir-false)에 연결된 엣지 제거
   */
  function toggleDir(dir: Dir) {
    const { edges, setEdges, saveSnapshot } = useFlowStore.getState();
    saveSnapshot();

    if (polarity[dir] === "in") {
      // 이 방향의 입력 핸들로 들어오는 연결선 제거
      setEdges(edges.filter((e) => !(e.target === id && e.targetHandle === dir)));
    } else {
      // 이 방향의 참/거짓 출력 핸들에서 나가는 연결선 제거
      setEdges(edges.filter((e) => !(
        e.source === id &&
        (e.sourceHandle === `${dir}-true` || e.sourceHandle === `${dir}-false`)
      )));
    }

    updateNodeData(id, {
      polarity: { ...polarity, [dir]: polarity[dir] === "in" ? "out" : "in" },
    } as Partial<ConditionNodeData>);
  }

  /**
   * 참/거짓 라벨 클릭 시 해당 방향의 참↔거짓 핸들 위치를 교체.
   * (연결선 변경 없이 시각적 위치만 바뀜)
   */
  function flipDir(dir: Dir) {
    updateNodeData(id, {
      flip: { ...(d.flip ?? {}), [dir]: !(d.flip?.[dir] ?? false) },
    } as Partial<ConditionNodeData>);
  }

  /** 방향별 배지 버튼: "입력" 또는 "출력" 표시, 클릭 시 toggleDir 호출 */
  function internalBadge(dir: Dir) {
    const isIn = polarity[dir] === "in";
    return (
      <PortBadge color={isIn ? "blue" : "orange"} onClick={() => toggleDir(dir)}>
        {isIn ? "입력" : "출력"}
      </PortBadge>
    );
  }

  // labelMode에 따른 배지 표시 방식
  // show  : 항상 표시
  // hide  : 평소엔 숨김, 노드 호버 시 표시
  // lock  : 완전히 숨김 (hidden으로 레이아웃에서도 제거)
  const fade =
    labelMode === "show" ? "opacity-100" :
    labelMode === "hide" ? "opacity-0 group-hover:opacity-100 transition-opacity duration-150" :
    "hidden";

  /**
   * NodeHandles에 넘길 설정 생성.
   * polarity가 "in"이면 단순 입력 핸들, "out"이면 참/거짓 split 핸들.
   * split 핸들은 flip 상태와 onFlip 콜백도 함께 전달.
   */
  const handlesConfig = Object.fromEntries(
    (["t", "r", "b", "l"] as Dir[]).map((dir) => [
      dir,
      polarity[dir] === "in"
        ? ({ mode: "in" } satisfies HandleDirConfig)
        : ({ mode: "split", flip: d.flip?.[dir], onFlip: () => flipDir(dir) } satisfies HandleDirConfig),
    ])
  ) as Record<Dir, HandleDirConfig>;

  return (
    <>
      {/* ── 카드 UI ──────────────────────────────────────────────────────── */}
      <div className="group rounded-lg border border-yellow-400 bg-yellow-50 w-52">

        {/* 위쪽 배지 행 */}
        <div className={`flex justify-center pt-1.5 pb-1 ${fade}`}>
          {internalBadge("t")}
        </div>

        {/* 중간 행: 왼쪽 배지 + 내용 + 오른쪽 배지 */}
        <div className={`flex items-center gap-1.5 px-2 ${labelMode === "lock" ? "py-7" : ""}`}>
          <div className={fade}>{internalBadge("l")}</div>

          <div className="flex-1 min-w-0 min-h-[60px] flex flex-col justify-center">
            <div className="mb-1 text-[10px] font-semibold text-yellow-700 uppercase tracking-wide text-center">
              조건문
            </div>

            {/* 비교 연산자 선택 */}
            <select
              value={d.comparison ?? "gt"}
              onChange={(e) =>
                updateNodeData(id, { comparison: e.target.value as ComparisonKind } as Partial<ConditionNodeData>)
              }
              className="mb-1.5 w-full rounded border border-yellow-300 bg-white px-2 py-1 text-xs outline-none focus:border-yellow-500"
            >
              {(Object.keys(COMPARISON_LABELS) as ComparisonKind[]).map((k) => (
                <option key={k} value={k}>{COMPARISON_LABELS[k]}</option>
              ))}
            </select>

            {/* 기준값 입력 */}
            <input
              type="number"
              value={d.threshold ?? 0}
              onChange={(e) =>
                updateNodeData(id, { threshold: parseFloat(e.target.value) || 0 } as Partial<ConditionNodeData>)
              }
              className="w-full rounded border border-yellow-300 bg-white px-2 py-1 text-xs outline-none focus:border-yellow-500"
              placeholder="기준값"
            />
          </div>

          <div className={fade}>{internalBadge("r")}</div>
        </div>

        {/* 아래쪽 배지 행 */}
        <div className={`flex justify-center pt-1 pb-1.5 ${fade}`}>
          {internalBadge("b")}
        </div>
      </div>

      {/* ── 핸들 (카드 바깥 형제로 렌더링) ──────────────────────────────── */}
      <NodeHandles nodeId={id} config={handlesConfig} />
    </>
  );
}
