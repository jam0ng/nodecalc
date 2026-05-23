# ux-improvements — 체크리스트

## 단계별 작업

### 1단계: 단축키
- [x] 1-1. `FlowCanvas.tsx` — `deleteKeyCode={["Delete", "Backspace"]}` prop 추가
- [x] 1-2. `Toolbar.tsx` — `Ctrl+1~4` 단축키로 노드 추가 (keydown 핸들러)
- [x] 1-3. `Toolbar.tsx` — `?` 도움말 버튼 + 단축키 목록 팝업 추가

### 2단계: 자동 정렬
- [x] 2-1. `npm install @dagrejs/dagre` 설치
- [x] 2-2. `lib/layout.ts` — dagre 기반 자동 배치 함수 작성
- [x] 2-3. `Toolbar.tsx` — "정렬" 버튼 추가 (saveSnapshot → layoutNodes → setNodes)

### 3단계: 라벨 위치 수정
- [x] ~~라벨 위치 수정~~ 제외 (노드 내용 자체가 이미 자기설명적)

## 확인 방법

- [ ] Delete 키로 선택된 노드 삭제됨
- [ ] Backspace 키로 선택된 노드 삭제됨
- [ ] Ctrl+1~4로 각 노드 타입 추가됨
- [ ] `?` 버튼 클릭 시 단축키 목록 팝업 표시
- [ ] 노드 흩어진 상태에서 "정렬" 클릭 → 좌→우 계층형으로 정리됨
- [ ] 정렬 후 Ctrl+Z → 이전 위치로 되돌아감

## 완료 조건

- [ ] 모든 단축키가 input 포커스 외 상황에서 동작
- [ ] dagre 정렬이 엣지 방향을 따라 LR로 배치
- [x] `npm run build` 에러 없음
