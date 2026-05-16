# 외부 API 호출

## 위치
- `lib/server/external/[서비스명].ts`
- API 키는 환경 변수, 절대 코드에 하드코딩 금지

## 표준 패턴
```typescript
// lib/server/external/quote.ts
const QUOTE_API_BASE = process.env.QUOTE_API_BASE;
const QUOTE_API_KEY = process.env.QUOTE_API_KEY;

if (!QUOTE_API_KEY) {
  throw new Error("QUOTE_API_KEY is not set");
}

const QuoteResponseSchema = z.object({
  symbol: z.string(),
  price: z.number(),
  timestamp: z.string(),
});

export async function fetchQuote(symbol: string) {
  const res = await fetch(
    `${QUOTE_API_BASE}/quote/${symbol}`,
    {
      headers: { Authorization: `Bearer ${QUOTE_API_KEY}` },
      signal: AbortSignal.timeout(5000), // 5초 타임아웃
    }
  );

  if (!res.ok) {
    throw new Error(`Quote API ${res.status}: ${await res.text()}`);
  }

  const json = await res.json();
  return QuoteResponseSchema.parse(json); // 외부 응답도 검증
}
```

## 재시도
- 일시적 실패는 재시도 (네트워크 오류, 5xx)
- 클라이언트 오류는 재시도 금지 (4xx)
- 지수 백오프 또는 정해진 간격

## 캐싱
- 자주 호출되는 동일 요청은 캐싱
- Next.js의 `cache()` 또는 메모리 캐시
- 만료 시간 명시

## Rate Limit
- 외부 API의 호출 제한 확인 (예: 1초당 5회)
- 큐 또는 토큰 버킷으로 제한 준수
