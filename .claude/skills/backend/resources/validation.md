# 입력 검증 (zod)

## 모든 입력에 검증 적용
- 요청 본문 (request body)
- 쿼리 파라미터
- URL 파라미터 (path params)
- 외부에서 받은 데이터 (다른 API 응답 포함)

## 스키마 패턴
```typescript
// 단순 객체
const CreateGraphSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

// 유니온 (노드 타입)
const NodeDataSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("input"), value: z.number() }),
  z.object({ type: z.literal("operator"), op: z.enum(["+", "-", "*", "/"]) }),
  z.object({ type: z.literal("output") }),
]);

// 배열
const NodesSchema = z.array(NodeDataSchema).min(1).max(1000);
```

## safeParse vs parse
- `safeParse`: 에러를 객체로 반환 (안전, 권장)
- `parse`: 실패 시 throw (try/catch 필요)

## 타입 추론
```typescript
const Schema = z.object({ name: z.string() });
type Input = z.infer<typeof Schema>; // { name: string }
```

## 트랜스폼
```typescript
// 문자열 → 숫자
const PageSchema = z.coerce.number().int().min(1).default(1);

// 정규화
const EmailSchema = z.string().email().toLowerCase().trim();
```

## 안티 패턴
- `z.any()` 또는 `z.unknown()` 남발 (검증의 의미 없음)
- 검증 후에도 `any`로 캐스팅
- 클라이언트 검증만 하고 서버 검증 생략
