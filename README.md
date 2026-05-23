# 노드계산기 (Nodecalc)

드래그앤드롭으로 계산 로직을 시각적으로 만드는 도구입니다.  
엑셀 수식이나 코드 없이, 노드를 연결하는 것만으로 복잡한 계산 흐름을 구성할 수 있습니다.

---

## 주요 기능

### 노드 종류
| 노드 | 역할 |
|---|---|
| **입력** | 숫자 값을 흘려보내는 시작점 |
| **연산자** | 더하기 / 빼기 / 곱하기 / 나누기 / 커스텀 수식 (`x * 1450`) |
| **조건문** | 값을 비교해서 참/거짓 두 경로로 분기 |
| **출력** | 최종 계산 결과를 표시 |

### 캔버스
- 노드를 자유롭게 배치하고 선으로 연결
- 핸들 방향 전환 (입력↔출력) — 연결 방향을 유연하게 조정
- 조건문 참/거짓 핸들 위치 교체

### 편의 기능
- **자동 정렬** — 가로 / 세로 아이콘 버튼으로 노드 자동 배치
- **자석 🧲** — 드래그 시 20px 격자에 스냅
- **되돌리기 / 다시실행** — Ctrl+Z / Ctrl+Y
- **단축키** — Ctrl+1~4로 노드 추가, Delete로 삭제, `?` 버튼으로 전체 목록 확인

### 저장 / 불러오기
- Google 로그인 후 플로우를 서버에 저장
- 저장한 플로우 불러오기 / 삭제

---

## 기술 스택

| 분류 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router) |
| 그래프 UI | React Flow (xyflow) |
| 상태 관리 | Zustand |
| 스타일 | Tailwind CSS v4 |
| 인증 | NextAuth.js v4 + Google OAuth |
| DB | SQLite / Prisma ORM |
| 자동 정렬 | dagre |

---

## 로컬 실행

### 1. 설치

```bash
git clone https://github.com/jam0ng/nodecalc.git
cd nodecalc
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 만들고 아래 내용을 채웁니다:

```env
NEXTAUTH_SECRET=랜덤_시크릿_키  # openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=구글_클라이언트_시크릿

DATABASE_URL=file:./dev.db
```

> Google OAuth 설정: [Google Cloud Console](https://console.cloud.google.com/) → 승인된 리디렉션 URI에 `http://localhost:3000/api/auth/callback/google` 추가

### 3. DB 초기화

```bash
npx prisma migrate dev --name init
```

### 4. 실행

```bash
npm run dev
```

`http://localhost:3000` 접속

---

## 사용 예시

**환율 + 조건 세금 계산 흐름:**

```
[입력: 1000]
    ↓
[연산자: x * 1450]  →  1,450,000원
    ↓
[조건문: > 1,000,000]
    ├─ 참 → [연산자: x + 100,000] → [출력: 1,550,000]
    └─ 거짓 → [출력: 그대로]
```
