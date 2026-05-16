---
name: backend
description: API 라우트, 서버 코드, 외부 API, 인증, 서버 로직 작업 시 사용. Use when working on API routes, server-side code, authentication, external APIs.
---

# 백엔드 작업 가이드

## 목적
Next.js App Router의 Route Handlers를 안전하고 일관되게 작성.

## 언제 활성화되나
- `app/api/**/*.ts`, `lib/server/**/*.ts` 작업 시 (자동)
- "API", "라우트", "서버", "인증" 키워드 (자동)

## 핵심 원칙 (3가지만 기억)
1. **모든 입력은 zod 검증** — 검증 없는 라우트 금지
2. **응답 형식 통일** — `{ success, data?, error? }`
3. **try/catch 필수** — 민감 정보 절대 응답에 노출 금지

## 작업 시작 전 확인
- 새 API 라우트 작성 → `resources/route-patterns.md`
- 입력 검증 (zod) → `resources/validation.md`
- 에러 처리 → `resources/error-handling.md`
- 외부 API 호출 → `resources/external-api.md`
- 인증·인가 → `resources/auth.md`

## 빠른 참조 (모든 라우트 공통)
```typescript
import { z } from "zod";

const BodySchema = z.object({ name: z.string() });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { success: false, error: "Invalid input" },
        { status: 400 }
      );
    }
    const result = await doWork(parsed.data);
    return Response.json({ success: true, data: result });
  } catch (err) {
    console.error("POST /api/...", err);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

## 절대 하지 말 것
- zod 검증 없이 사용자 입력을 DB/외부 API로 전달
- 에러 응답에 스택 트레이스 / DB 스키마 노출
- 시크릿·API 키 코드에 하드코딩
- 빈 catch (`catch {}`) 또는 에러 무시

## 작업 완료 후 셀프체크
- [ ] 입력 zod 검증 있음
- [ ] try/catch로 감쌌음
- [ ] 응답 형식 통일됨
- [ ] 민감 정보 노출 없음
