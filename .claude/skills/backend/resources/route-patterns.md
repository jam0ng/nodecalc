# Route Handler 패턴

## 위치 및 파일명
- `app/api/[리소스]/route.ts` (단일 리소스)
- `app/api/[리소스]/[id]/route.ts` (개별 항목)
- 한 파일에 메서드별 export: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`

## 표준 구조
```typescript
import { NextRequest } from "next/server";
import { z } from "zod";

const QuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const parsed = QuerySchema.safeParse(Object.fromEntries(url.searchParams));
    if (!parsed.success) {
      return Response.json(
        { success: false, error: "Invalid query" },
        { status: 400 }
      );
    }
    const items = await fetchItems(parsed.data.limit);
    return Response.json({ success: true, data: items });
  } catch (err) {
    console.error("GET /api/items", err);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

## 동적 라우트
```typescript
// app/api/graphs/[id]/route.ts
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  // params.id 사용
}
```

## HTTP 상태 코드
- 200: 성공
- 201: 생성 성공 (POST)
- 204: 성공이지만 응답 본문 없음
- 400: 클라이언트 입력 오류
- 401: 인증 안 됨
- 403: 권한 없음
- 404: 리소스 없음
- 500: 서버 내부 오류
