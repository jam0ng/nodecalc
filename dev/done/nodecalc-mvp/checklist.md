# nodecalc-mvp — 체크리스트

> **재시작 기준일: 2026-05-16**
> 이전 시도에서 코드 전체 삭제 후 Next.js 재설치. 모든 항목 미완료로 리셋.

## 단계별 작업

### 1단계: 환경 세팅
- [x] 1-1. 나머지 패키지 설치: `npm install mathjs next-auth @auth/prisma-adapter @prisma/client @prisma/adapter-libsql @libsql/client`
  - ✅ 이미 설치됨: `@xyflow/react`, `zustand`
  - ⚠️ Prisma v7은 드라이버 어댑터 필수 → `@prisma/adapter-libsql` + `@libsql/client` 추가
- [x] 1-2. devDependency 설치: `npm install -D prisma dotenv`
- [x] 1-3. `.env.local` 생성 (NEXTAUTH_SECRET, NEXTAUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DATABASE_URL)
- [x] 1-4. `prisma/schema.prisma` 작성 (Flow 모델 + NextAuth 모델)
  - ⚠️ Prisma v7: `generator = "prisma-client-js"` 사용, schema에 `url` 제거 (prisma.config.ts가 담당)
- [x] 1-5. `npx prisma migrate dev --name init` 실행
- [x] 1-6. `app/globals.css`에 `@xyflow/react/dist/style.css` import 추가

### 2단계: 실행 엔진 (백엔드 핵심)
- [x] 2-1. `lib/engine/types.ts` — FlowNode, FlowEdge, NodeType, ExecutionResult 타입 정의
- [x] 2-2. `lib/engine/topological.ts` — Kahn 알고리즘 위상 정렬 + 순환 감지
- [x] 2-3. `lib/engine/evaluator.ts` — mathjs 기반 수식 평가, 조건 평가 함수
- [x] 2-4. `lib/engine/executor.ts` — 메인 실행 엔진 (reachable 추적, 조건 분기 처리)

### 3단계: API Routes
- [x] 3-1. `app/api/flows/run/route.ts` — POST: 플로우 실행 (비로그인 허용)
- [x] 3-2. `app/api/flows/route.ts` — GET: 목록, POST: 저장 (로그인 필요)
- [x] 3-3. `app/api/flows/[id]/route.ts` — GET: 단건 조회
  - ⚠️ Next.js 16: `params`가 `Promise<{id: string}>` — `await params` 필요
- [x] 3-4. `app/api/auth/[...nextauth]/route.ts` — NextAuth Google OAuth 설정
  - 추가: `lib/auth.ts` (authOptions 분리)

### 4단계: Zustand Store
- [x] 4-1. `store/flowStore.ts` — nodes, edges 상태 + addNode, updateNode, removeNode, addEdge 액션

### 5단계: 노드 카드 컴포넌트
- [x] 5-1. `app/components/nodes/InputNode.tsx` — 레이블 + 값 입력 필드
- [x] 5-2. `app/components/nodes/OperatorNode.tsx` — 연산 종류 선택 + 피연산자/수식 입력
- [x] 5-3. `app/components/nodes/ConditionNode.tsx` — 조건식 입력, true/false 핸들 2개
- [x] 5-4. `app/components/nodes/OutputNode.tsx` — 결과값 표시

### 6단계: 레이아웃 컴포넌트
- [x] 6-1. `app/components/Toolbar.tsx` — 앱 이름 + [+입력][+연산자][+조건문][+출력] + [실행] 버튼 + 로그인/로그아웃
- [x] 6-2. `app/components/FlowCanvas.tsx` — ReactFlow 캔버스, nodeTypes 등록, 빈 상태 안내

### 7단계: 페이지 조립
- [x] 7-1. `app/layout.tsx` — title "노드계산기", lang="ko", NextAuth SessionProvider 래핑
  - 추가: `app/components/SessionProvider.tsx` (client wrapper 분리)
- [x] 7-2. `app/page.tsx` — Toolbar + FlowCanvas 조합

## 버그 발견 및 수정 현황 (2026-05-18)

### 수정 완료
- [x] **실행 엔진 버그**: `executor.ts`에서 `node.type === "input"` → `node.data.type === "input"` (RF 타입과 엔진 타입 혼용)
- [x] **조건문 노드 단순화**: 자유형식 수식 → 드롭다운(비교 연산자) + 숫자(임계값)
- [x] **비활성 분기 값 누수**: `incoming` 수집 시 `values.has(source)` → `values.has(source→target)` (활성 엣지만 포함)
- [x] **방향 전환 dangling 엣지**: `toggleDir` 호출 시 해당 방향 기존 연결선 자동 제거

### 미해결 버그 (핸들 연결 시스템)
- [x] **조건문/연산자 핸들 방향 전환 후 연결 불가** — `updateNodeInternals` 미호출 문제. NodeHandles에서 config 변경 시 자동 호출하도록 수정 완료 (2026-05-23)

#### 원인 분석
1. **SPLIT transform 불완전** (`ConditionNode.tsx:22-27`)
   - style prop이 React Flow CSS의 2성분 transform을 1성분으로 덮어씀
   - 결과: 핸들이 노드 안으로 5px 겹쳐 들어옴 (완전히 바깥에 있어야 함)
2. **React Flow v12 pointer-events 모델**
   - 핸들 기본값: `pointer-events: none`
   - JS 근접 감지 후 `connectionindicator` 클래스가 붙어야만 활성화
   - 핸들이 노드 내부에 겹치면 노드의 이벤트 핸들러가 먼저 이벤트를 소비
3. **PortBadge `onPointerDown` stopPropagation** (`PortBadge.tsx:28`)
   - 핸들과 배지 위치가 겹칠 때 연결 드래그 시작을 차단

#### 현재 상태 (임시)
- `globals.css:89-92`에 `pointer-events: all` 추가로 오른쪽/아래쪽 연결 클릭은 동작
- 위/왼쪽 핸들은 여전히 불안정
- SPLIT transform 2성분 수정 시도 → 전방향 연결 불가로 롤백

---

## 확인 방법 (수동 테스트 시나리오)

### 시나리오 A: 환율 + 조건 세금 계산
1. [+입력] 클릭 → 입력 노드 추가, 값에 `1000` 입력
2. [+연산자] 클릭 → 연산자 노드 추가, `x * 1450` (custom), 연산자 노드와 연결
3. [+조건문] 클릭 → 조건문 노드 추가, `> 크다`, 임계값 `1000000`
4. [+연산자] 클릭 → 연산자 노드 추가, `x + 100000` (참 분기용)
5. [+출력] 클릭 → 출력 노드 2개 추가
6. 연결: 입력→연산자1→조건문→(참 핸들)연산자2→출력1, 조건문→(거짓 핸들)출력2
7. [실행] → 출력1에 `1550000` 확인

### 시나리오 B: 순환 그래프 에러 처리
- 노드 A → 노드 B → 노드 A 순환 연결 후 실행 → 에러 메시지 표시 확인

### 시나리오 C: Google 로그인 + 플로우 저장
- Google 로그인 → 플로우 구성 후 저장 → 새로고침 후 목록에 표시 확인

- [x] 시나리오 A 통과 (API 검증: 1550000 반환 확인)
- [x] 시나리오 B 통과 (API 검증: 순환 에러 메시지 반환 확인)
- [x] 시나리오 C 통과 (Google 로그인 + 저장/불러오기 확인)
- [x] `npm run build` 에러 없음
- [x] `npm run lint` 에러 없음

## 완료 조건

- [x] 실행 엔진이 노드 그래프를 올바른 순서로 실행함
- [x] 조건 분기(true/false)가 안정적으로 연결 가능
- [x] 순환 그래프 감지 시 명확한 에러 반환
- [x] Google 로그인으로 플로우 저장/불러오기 동작
- [x] 빌드 + 린트 통과
