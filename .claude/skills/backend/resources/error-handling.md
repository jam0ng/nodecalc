# 에러 처리

## 모든 라우트는 try/catch
```typescript
export async function POST(req: Request) {
  try {
    // 비즈니스 로직
    return Response.json({ success: true, data: result });
  } catch (err) {
    console.error("POST /api/X failed:", err);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

## 알려진 에러 vs 알려지지 않은 에러
```typescript
class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

try {
  const graph = await fetchGraph(id);
  if (!graph) throw new NotFoundError();
  return Response.json({ success: true, data: graph });
} catch (err) {
  if (err instanceof NotFoundError) {
    return Response.json(
      { success: false, error: err.message },
      { status: 404 }
    );
  }
  console.error(err);
  return Response.json(
    { success: false, error: "Internal server error" },
    { status: 500 }
  );
}
```

## 절대 응답에 노출 금지
- 스택 트레이스 (`err.stack`)
- DB 에러 메시지 (테이블/컬럼명 노출 위험)
- 파일 경로
- 환경 변수 값

## 로깅
- `console.error`로 서버에서만 보이게
- 프로덕션에서는 Sentry 등 도입 검토
- 에러 메시지에 *컨텍스트* 포함: 어디서, 무엇으로 인해, 무엇이

## 빈 catch 절대 금지
```typescript
// ❌ 절대 금지
try { ... } catch {}

// ✅ 최소한 로깅
try { ... } catch (err) { console.error(err); throw err; }
```
