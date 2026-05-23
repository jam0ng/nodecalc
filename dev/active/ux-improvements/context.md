# ux-improvements — 맥락 노트

## 핵심 결정과 이유

### 1. Delete 키 처리 방식
React Flow는 `deleteKeyCode` prop으로 삭제 키를 지정할 수 있음.
현재 `FlowCanvas.tsx`에는 설정이 없어 React Flow 기본값(`Backspace`)만 동작.
→ `deleteKeyCode={["Delete", "Backspace"]}` prop 추가로 두 키 모두 지원.
별도 keydown 핸들러 불필요, React Flow가 onNodesChange/onEdgesChange로 처리.

### 2. 자동 정렬에 dagre 선택
대안으로 고려한 방법:
- **커스텀 그리드 배치**: 구현 간단하지만 엣지 방향을 무시해서 흐름이 뒤섞임
- **force-directed**: 계산 비용 높고 결과가 예측 불가
- **dagre (계층형)**: 엣지 방향 기반 LR 배치 → 계산기 플로우에 가장 자연스러움

dagre는 React Flow 공식 예제에서 권장하는 방식. `@dagrejs/dagre`는 유지보수 중인 fork.

### 3. 라벨 위치 문제 원인
현재 h-label CSS:
```css
.react-flow__handle.react-flow__handle-right .h-label {
  left: 100%; margin-left: 4px; top: 50%; transform: translateY(-50%);
}
```
split 핸들은 `style={{ left: "35%" }}` 또는 `style={{ left: "65%" }}`로 핸들 자체가
이동되지만, 라벨의 `top: 50%`는 핸들 크기(10px) 기준이라 카드 중앙과 어긋남.
→ 핸들 기준 상대 위치를 재조정해서 카드 바깥을 향하도록 수정.

### 4. 단축키 도움말 팝업
별도 페이지나 모달 라이브러리 없이 Toolbar 컴포넌트 내 인라인 state로 구현.
`useState`로 open/close 토글, `position: absolute`로 툴바 아래에 표시.

## 관련 자료 위치
- 현재 키보드 핸들러: `app/components/FlowCanvas.tsx:32-41`
- 현재 라벨 CSS: `app/globals.css:51-75`
- NodeHandles 컴포넌트: `app/components/nodes/NodeHandles.tsx`
- React Flow deleteKeyCode 문서: https://reactflow.dev/api-reference/react-flow#delete-key-code

## 가정·제약
- 플로우가 주로 좌→우 흐름이라고 가정 (dagre LR 방향 고정)
- dagre 정렬은 노드 width=208(w-52=13rem), height=120 기준으로 계산
- 단축키는 input/select/textarea에서는 동작하지 않음 (기존 방침 유지)

## 주의할 함정
- dagre로 정렬 후 React Flow에 위치 반영 시 `setNodes`로 position 업데이트 필요
- 정렬 전 `saveSnapshot()` 호출 필수 (없으면 Ctrl+Z로 되돌릴 수 없음)
- h-label의 `transform`은 핸들 자체의 React Flow 기본 transform과 별개
  (핸들의 transform을 덮어쓰지 않도록 주의)
