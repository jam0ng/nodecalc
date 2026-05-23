# nodecalc-mvp — 맥락 노트

## 핵심 결정과 이유

### 실행 엔진을 백엔드(API Route)에 둔다
- 클라이언트에서 실행하면 수식 평가 코드가 노출됨 (보안 취약)
- 서버에서 실행하면 나중에 실행 로그, 권한 체크, 외부 API 호출 확장이 자연스러움
- mathjs를 서버에서만 사용 → 번들 크기 영향 없음

### mathjs로 수식/조건 평가
- `eval()` 직접 사용은 코드 인젝션 위험 → 절대 사용 금지
- `mathjs.evaluate("x * 1450", { x: 1000 })` — 수학 연산에 한정된 샌드박스
- 조건식 `x > 1000000`도 mathjs로 평가 가능 (`boolean` 반환)
- 대안으로 `expr-eval` 고려했으나 mathjs가 더 광범위한 수식 지원

### 위상 정렬 (Kahn 알고리즘)
- 노드 그래프는 DAG(방향 비순환 그래프) → 순환 참조 불가
- Kahn 알고리즘: 진입 차수(in-degree) 0인 노드부터 순서대로 실행
- 순환 감지: 정렬 후 처리된 노드 수 < 전체 노드 수면 순환 존재 → 에러 반환
- 조건 노드의 true/false 분기: 실행 중 활성화된 핸들만 다음 노드에 값 전달

### 조건 분기 처리 방식
- Condition 노드는 입력값을 평가하고 `true` 또는 `false` 출력 핸들로 **같은 값**을 전달
- 비활성 분기(예: false 쪽)에 연결된 노드는 실행 대상에서 제외
- 구현: 각 노드 실행 시 "이 노드에 값이 도달했는가"를 추적하는 `reachable` 맵 유지

### Operator 노드의 다중 입력
- 두 Input 노드의 값을 더하는 경우 등 다중 입력 필요
- 기본: 단일 입력 (x에 바인딩)
- 다중 입력: `a`, `b`, `c`... 순서로 바인딩, expression에서 `a + b`로 참조
- MVP에서는 단일 입력 우선, 다중 입력은 custom expression으로만 지원

### NextAuth.js로 Google 로그인
- CLAUDE.md 요구사항: Google 인증
- NextAuth가 Next.js App Router와 공식 통합됨
- Prisma Adapter로 세션/계정 DB 저장
- 로그인 없이도 `/api/flows/run`은 사용 가능 (플로우 저장만 로그인 필요)

### SQLite (개발) → PostgreSQL (배포) 전략
- CLAUDE.md 명시 사항
- `DATABASE_URL=file:./dev.db`로 로컬 개발
- 배포 시 환경변수만 교체하면 Prisma가 PostgreSQL로 전환

## 관련 자료 위치
- 참고한 기존 코드: `app/page.tsx`, `app/layout.tsx` (교체 대상)
- 관련된 이전 결정: 없음 (첫 기능)

## 가정·제약
- 노드 그래프는 반드시 DAG여야 함 (순환 불가). 프론트에서 React Flow가 기본적으로 순환 연결을 허용하므로 **백엔드에서 반드시 순환 감지 후 에러 반환**
- 입력값은 현재 숫자(number) 타입만 지원. 문자열 분기는 나중에
- `mathjs.evaluate()` 결과가 boolean이어야 하는 Condition 노드에서 숫자(예: 0, 1)가 반환되면 falsy/truthy로 처리
- `@xyflow/react` v12가 React 19와 호환됨을 가정 (현재 프로젝트 React 19.2.4)

## 2차 시도에서 배운 점 (2026-05-16 구현 완료)

### Prisma v7 주요 변경사항 (핵심)
- **schema에서 `url` 제거**: `datasource db`에 `url = env(...)` 불가. `prisma.config.ts`가 담당
- **드라이버 어댑터 필수**: `new PrismaClient()` 단독 불가. SQLite는 `@prisma/adapter-libsql` + `@libsql/client` 필요
  - `lib/prisma.ts`에서 `new PrismaLibSql({ url: "file:./dev.db" })`로 어댑터 생성 후 주입
- **generator**: 새 `prisma-client` 대신 `prisma-client-js` 사용 (새 방식은 어댑터 필수 + output 경로 별도)
- **`@auth/prisma-adapter`**: `@prisma/client` 임포트 정상 작동 (v7 호환)

### Next.js 16 주요 변경사항
- **동적 라우트 params**: `{ params: { id: string } }` → `{ params: Promise<{ id: string }> }`. 반드시 `await params` 필요

### 1차 시도에서 배운 점 (재시작 시 기록)
- **Next.js 버전**: 재설치 후 `next@16.2.6`으로 올라갔음
- **패키지 상태**: `@xyflow/react@12.10.2`, `zustand@5.0.13` 설치됨. `mathjs`, `next-auth`, `prisma` 계열은 재설치 필요
- **왜 재시작했는지 불명확**: 코드 삭제 이유가 기록에 없음. 다음에 큰 리셋이 필요하면 이유를 `dev/decisions/`에 남길 것

## 주의할 함정
- **순환 그래프 미감지**: 위상 정렬에서 순환 감지 로직 빠뜨리면 무한루프. 반드시 처리
- **비활성 분기 실행**: Condition 노드 false 쪽에 연결된 노드가 실행되면 안 됨. reachable 추적 필수
- **mathjs 타입 반환**: `evaluate("x > 1000000", {x: 500000})`는 `false` 반환하지만 `evaluate("1 + 1")`은 `2` 반환. Condition 노드에서 boolean이 아닌 값 처리 필요
- **React Flow SSR**: `FlowCanvas`에 `"use client"` 누락 시 빌드 에러
- **React Flow CSS**: `@xyflow/react/dist/style.css` import 누락 시 노드/엣지 안 보임
- **nodeTypes 메모이제이션**: `nodeTypes` 객체를 컴포넌트 내부에서 매 렌더마다 생성하면 React Flow 경고 + 성능 저하. 반드시 외부 상수 또는 `useMemo`로 정의
- **NextAuth 환경변수**: `NEXTAUTH_SECRET` 없으면 프로덕션에서 세션 서명 실패
