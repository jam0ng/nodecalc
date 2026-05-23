"use client";

/**
 * NodeHandles — 모든 노드가 공유하는 핸들(연결점) 렌더러
 *
 * ▌왜 분리했는가
 *   이전에는 각 노드 컴포넌트가 <Handle>을 자신의 카드 div 안에 넣었다.
 *   그러면 카드 안의 버튼(PortBadge)이 핸들 위치와 겹칠 때
 *   버튼의 onPointerDown stopPropagation이 연결 드래그 이벤트를 막아버렸다.
 *
 *   이 컴포넌트는 <Handle>을 카드 div와 형제(sibling)로 렌더링한다.
 *   → 카드 내부 요소가 핸들 이벤트에 절대 간섭할 수 없다.
 *
 * ▌사용 방법 (각 노드 컴포넌트에서)
 *   return (
 *     <>
 *       <div className="node-card">...</div>   ← 카드 UI
 *       <NodeHandles config={...} />           ← 핸들 (카드와 형제)
 *     </>
 *   );
 *
 * ▌핸들 종류
 *   - "in"    : 파란 점. 다른 노드에서 연결을 받는 입력 핸들
 *   - "out"   : 주황 점. 다른 노드로 연결을 내보내는 출력 핸들
 *   - "split" : 초록(참) + 빨간(거짓) 두 개. 조건문 노드 전용.
 *               onFlip 콜백을 받아 라벨 클릭 시 참↔거짓 위치를 교체한다.
 *
 * ▌transform을 설정하지 않는 이유
 *   React Flow CSS가 각 방향 핸들에 기본 transform을 이미 적용한다.
 *     top    → translate(-50%, -50%)  : 핸들을 노드 위쪽 바깥으로 밀어냄
 *     bottom → translate(-50%,  50%)  : 핸들을 노드 아래쪽 바깥으로 밀어냄
 *     left   → translate(-50%, -50%)  : 핸들을 노드 왼쪽 바깥으로 밀어냄
 *     right  → translate( 50%, -50%)  : 핸들을 노드 오른쪽 바깥으로 밀어냄
 *   style prop에서 transform을 덮어쓰면 이 밀어내기가 사라져 핸들이
 *   카드 안으로 파고든다. 그래서 left/top 위치만 설정하고 transform은 건드리지 않는다.
 */

import { Fragment, useEffect } from "react";
import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import { useFlowStore } from "@/store/flowStore";
import type { Dir } from "@/lib/engine/types";

// ─── 상수 ────────────────────────────────────────────────────────────────────

/** 방향 문자(t/r/b/l) → React Flow Position 열거형 */
const DIR_POS: Record<Dir, Position> = {
  t: Position.Top,
  r: Position.Right,
  b: Position.Bottom,
  l: Position.Left,
};

/**
 * split 모드에서 같은 방향에 핸들 두 개(참/거짓)를 나란히 배치하는 스타일.
 * 인덱스 0 = 기본 위치(참), 인덱스 1 = 두 번째 위치(거짓).
 *
 * top/bottom : 가로 방향으로 35% / 65% 지점에 배치 (left 속성)
 * left/right : 세로 방향으로 35% / 65% 지점에 배치 (top 속성)
 *
 * transform은 설정하지 않아 React Flow 기본값이 그대로 유지된다.
 */
const SPLIT_STYLE: Record<Dir, [React.CSSProperties, React.CSSProperties]> = {
  t: [{ left: "35%" }, { left: "65%" }],
  b: [{ left: "35%" }, { left: "65%" }],
  l: [{ top: "35%" }, { top: "65%" }],
  r: [{ top: "35%" }, { top: "65%" }],
};

// ─── 타입 ─────────────────────────────────────────────────────────────────────

/** 한 방향(t/r/b/l)에 어떤 핸들을 렌더링할지 정의하는 설정 */
export type HandleDirConfig =
  | { mode: "in" }                                          // 입력 핸들 1개
  | { mode: "out" }                                         // 출력 핸들 1개
  | { mode: "split"; flip?: boolean; onFlip?: () => void }; // 참/거짓 핸들 2개

type NodeHandlesProps = {
  nodeId: string;
  /** 4방향(t/r/b/l) 각각에 대한 핸들 설정 */
  config: Record<Dir, HandleDirConfig>;
};

// ─── 컴포넌트 ──────────────────────────────────────────────────────────────────

export function NodeHandles({ nodeId, config }: NodeHandlesProps) {
  const { labelMode } = useFlowStore();
  const updateNodeInternals = useUpdateNodeInternals();

  // 핸들 config가 바뀔 때마다 React Flow에 핸들 변경을 알린다.
  // React Flow는 이 호출 없이는 새로 추가/제거된 핸들을 연결 감지에 반영하지 않는다.
  const configKey = (["t", "r", "b", "l"] as Dir[]).map((d) => `${d}:${config[d].mode}`).join(",");
  useEffect(() => {
    updateNodeInternals(nodeId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey, nodeId]);

  // lock 모드일 때는 참/거짓 라벨을 아예 렌더링하지 않음 (CSS로도 숨기지만 DOM도 제거)
  const showLabels = labelMode !== "lock";

  return (
    <>
      {(["t", "r", "b", "l"] as Dir[]).map((dir) => {
        const cfg = config[dir];

        // ── 입력 핸들 (파란 점) ────────────────────────────────────────────
        if (cfg.mode === "in") {
          return (
            <Handle
              // key에 mode를 포함: in↔out 전환 시 React가 핸들을 언마운트→재마운트.
              // 그래야 React Flow가 새 type(target/source)으로 핸들을 재등록한다.
              // key={dir}만 쓰면 React가 DOM을 재사용해서 React Flow 등록 정보가 갱신되지 않음.
              key={`${dir}-in`}
              type="target"           // React Flow: 연결을 받는 쪽
              position={DIR_POS[dir]}
              id={dir}                // 핸들 ID = 방향 문자 ("t" / "r" / "b" / "l")
              className="h-in"        // globals.css에서 파란색으로 스타일링
            />
          );
        }

        // ── 출력 핸들 (주황 점) ────────────────────────────────────────────
        if (cfg.mode === "out") {
          return (
            <Handle
              key={`${dir}-out`}      // mode 포함 key → 전환 시 재마운트 보장
              type="source"           // React Flow: 연결을 시작하는 쪽
              position={DIR_POS[dir]}
              id={dir}
              className="h-out"       // globals.css에서 주황색으로 스타일링
            />
          );
        }

        // ── split 핸들 (초록 참 + 빨간 거짓) ──────────────────────────────
        // flip=true이면 참/거짓 위치를 서로 교체
        const flipped = cfg.flip ?? false;
        const [styleTrue, styleFalse] = flipped
          ? [SPLIT_STYLE[dir][1], SPLIT_STYLE[dir][0]] // 교체
          : [SPLIT_STYLE[dir][0], SPLIT_STYLE[dir][1]]; // 기본

        return (
          <Fragment key={dir}>
            {/* 참 핸들 (초록) */}
            <Handle
              type="source"
              position={DIR_POS[dir]}
              id={`${dir}-true`}      // 예: "r-true", "b-true"
              className="h-true"
              style={styleTrue}       // 35% 또는 65% 위치
            >
              {/* 라벨 클릭 시 참↔거짓 위치 교체. onClick만 사용(onPointerDown 없음). */}
              {showLabels && (
                <span
                  className="h-label bg-green-100 text-green-700 ring-1 ring-green-300 cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); cfg.onFlip?.(); }}
                >참</span>
              )}
            </Handle>

            {/* 거짓 핸들 (빨간) */}
            <Handle
              type="source"
              position={DIR_POS[dir]}
              id={`${dir}-false`}     // 예: "r-false", "b-false"
              className="h-false"
              style={styleFalse}      // 65% 또는 35% 위치
            >
              {showLabels && (
                <span
                  className="h-label bg-red-100 text-red-700 ring-1 ring-red-300 cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); cfg.onFlip?.(); }}
                >거짓</span>
              )}
            </Handle>
          </Fragment>
        );
      })}
    </>
  );
}
