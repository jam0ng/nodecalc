# 쿼리 작성

## 기본 패턴
```typescript
// 단일 조회 (없으면 null)
const graph = await db.graph.findUnique({ where: { id } });

// 단일 조회 (없으면 throw)
const graph = await db.graph.findUniqueOrThrow({ where: { id } });

// 조건부 조회 (인가 검증)
const graph = await db.graph.findFirst({
  where: { id, ownerId: userId },
});

// 목록 + 페이지네이션
const graphs = await db.graph.findMany({
  where: { ownerId: userId },
  orderBy: { updatedAt: "desc" },
  take: 20,
  skip: page * 20,
});
```

## 관계 조회 (N+1 방지)
```typescript
// ❌ N+1: graphs 가져온 후 각각 owner 조회
const graphs = await db.graph.findMany();
for (const g of graphs) {
  g.owner = await db.user.findUnique({ where: { id: g.ownerId } });
}

// ✅ include로 한 번에
const graphs = await db.graph.findMany({
  include: { owner: true },
});

// ✅ select로 필요한 필드만
const graphs = await db.graph.findMany({
  select: {
    id: true,
    name: true,
    owner: { select: { id: true, email: true } },
  },
});
```

## 카운트
```typescript
const total = await db.graph.count({ where: { ownerId: userId } });
```

## 집계
```typescript
const stats = await db.trade.aggregate({
  where: { ownerId: userId },
  _sum: { amount: true },
  _avg: { price: true },
  _count: true,
});
```

## raw SQL이 필요한 경우
극히 드물어야 하며, 사용자 입력은 *반드시* 파라미터 바인딩:
```typescript
// ✅ 안전 (파라미터 바인딩)
const result = await db.$queryRaw`
  SELECT * FROM "Graph" WHERE name = ${userInput}
`;

// ❌ SQL Injection 위험
const result = await db.$queryRawUnsafe(
  `SELECT * FROM "Graph" WHERE name = '${userInput}'`
);
```

## 성능 체크
- `select`로 필요한 컬럼만 가져오기 (특히 큰 JSON 컬럼)
- 페이지네이션 (큰 결과 한 번에 가져오기 금지)
- 인덱스 사용 여부 확인 (EXPLAIN)
