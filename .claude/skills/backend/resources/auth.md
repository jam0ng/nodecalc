# 인증·인가

## 인증 방식 (이 프로젝트)
- NextAuth (Auth.js) + Google Provider
- 세션은 JWT 또는 데이터베이스

## 보호되는 라우트
- 미들웨어로 보호: `middleware.ts`
- 또는 각 라우트에서 세션 확인

```typescript
// app/api/graphs/route.ts
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) {
    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  // session.user.id 사용
}
```

## 인가 (Authorization)
- 사용자가 *자기 데이터만* 조회·수정 가능한지 확인 (IDOR 방지)
- DB 쿼리에 ownerId 조건 항상 포함

```typescript
// ❌ 다른 사용자 데이터 조회 가능
const graph = await db.graph.findUnique({ where: { id } });

// ✅ 본인 데이터만
const graph = await db.graph.findFirst({
  where: { id, ownerId: session.user.id },
});
```

## 세션 만료
- 기본 30일 → 민감도에 따라 조정
- 비밀번호 변경 시 모든 세션 무효화

## CSRF
- NextAuth가 기본 처리
- 직접 폼 처리할 때는 CSRF 토큰 검증
