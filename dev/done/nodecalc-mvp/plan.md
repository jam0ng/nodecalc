# nodecalc-mvp — 계획서

> **재시작: 2026-05-16**
> 1차 시도 코드 전체 삭제 후 Next.js 재설치. 설계 방향은 동일하게 유지.
> 현재 설치 완료: `@xyflow/react`, `zustand`. 미설치: `mathjs`, `next-auth`, `prisma` 계열.

## 목표

사용자가 계산 로직을 레고 조립하듯 노드로 구성하고, 입력값을 넣으면 결과를 바로 얻을 수 있는 비주얼 계산기를 만든다. 한 번 만들어두면 두고두고 재사용할 수 있는 것이 핵심.

**대표 사용 시나리오:**
```
[Input: 1000 USD]
      ↓
[Operator: × 1450 (환율)]  →  1,450,000 KRW
      ↓
[Condition: x > 1,000,000?]
   ↓ true              ↓ false
[Operator: + 100,000]   [Output: 그대로]
      ↓
[Output: 1,550,000 KRW]
```

## 핵심 아키텍처

```
프론트엔드 (React Flow 캔버스)
    ↕ JSON (nodes + edges + inputValues)
API Route: POST /api/flows/run
    ↓
실행 엔진 (lib/engine/)
  1. 위상 정렬 (DAG)
  2. 노드별 순서 실행
  3. 조건 분기 처리
    ↓
결과 반환 (outputNodeId → value)
```

## 노드 4종 스펙

### 1. Input 노드
- 사용자가 값을 직접 입력 (숫자, 문자열)
- 출력 핸들: `output` 1개

### 2. Operator 노드
- 들어온 값에 연산 적용
- 연산 종류: `add`, `subtract`, `multiply`, `divide`, `custom`
  - custom: `x * 1450` 같은 수식 (mathjs로 안전하게 평가)
- 입력 핸들: `input` (여러 개 연결 가능, 기본은 1개)
- 출력 핸들: `output` 1개

### 3. Condition 노드
- 조건식 평가 (예: `x > 1000000`)
- 입력값을 그대로 true/false 쪽으로 라우팅
- 입력 핸들: `input` 1개
- 출력 핸들: `true`, `false` 2개

### 4. Output 노드
- 최종 결과 수집 및 표시
- 입력 핸들: `input` 1개
- 출력 핸들: 없음

## 범위

### 포함 (MVP)
**백엔드 실행 엔진**
- `lib/engine/types.ts` — 타입 정의 (FlowNode, FlowEdge, ExecutionResult)
- `lib/engine/topological.ts` — DAG 위상 정렬 (Kahn 알고리즘)
- `lib/engine/evaluator.ts` — 수식/조건 안전 평가 (mathjs)
- `lib/engine/executor.ts` — 메인 실행 엔진

**API**
- `POST /api/flows/run` — 플로우 정의 + 입력값 받아서 실행 결과 반환
- `POST /api/flows` — 플로우 저장 (DB)
- `GET /api/flows` — 플로우 목록
- `GET /api/flows/[id]` — 플로우 단건 조회

**DB (Prisma + SQLite)**
- `Flow` 모델: id, name, nodes(JSON), edges(JSON), createdAt, updatedAt

**프론트엔드**
- 빈 React Flow 캔버스 + 상단 툴바
- 4종 노드 카드 (시각적 구분만, 내부 설정 UI 최소)
- Input 노드: 값 직접 입력 가능
- Operator 노드: 연산 종류 + 피연산자 설정
- Condition 노드: 조건식 입력
- Output 노드: 결과 표시
- 노드 간 엣지 연결 (React Flow 기본)
- "실행" 버튼 → `/api/flows/run` 호출 → Output 노드에 결과 표시

**인증**
- Google OAuth (NextAuth.js)
- 로그인한 사용자만 플로우 저장/조회 가능
- 실행(`/run`)은 비로그인도 가능 (테스트 목적)

### 제외 (다음 단계)
- 플로우 공유 (URL 공유, 퍼블릭 링크)
- 노드 복사/붙여넣기, 실행 취소
- 반복문 노드 (loop)
- 외부 API 호출 노드
- 실행 히스토리/로그
- 팀/조직 기능

## 변경할 파일

### 새로 만들 파일
```
lib/engine/
  types.ts
  topological.ts
  evaluator.ts
  executor.ts

app/api/
  flows/
    route.ts          (GET 목록, POST 저장)
    [id]/route.ts     (GET 단건)
    run/route.ts      (POST 실행)
  auth/[...nextauth]/route.ts

app/components/
  Toolbar.tsx
  FlowCanvas.tsx
  nodes/
    InputNode.tsx
    OperatorNode.tsx
    ConditionNode.tsx
    OutputNode.tsx

store/flowStore.ts
prisma/schema.prisma
```

### 수정할 파일
- `app/page.tsx`
- `app/layout.tsx`
- `app/globals.css`
- `package.json` (의존성 추가)

## 외부 의존성

### 새로 추가할 라이브러리
- `@xyflow/react` — React Flow v12 (캔버스 UI)
- `zustand` — 클라이언트 상태
- `mathjs` — 수식/조건 안전 평가
- `next-auth` — Google OAuth
- `@prisma/client` + `prisma` — DB ORM
- `@auth/prisma-adapter` — NextAuth + Prisma 연동

### 환경 변수
```
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DATABASE_URL=file:./dev.db
```
