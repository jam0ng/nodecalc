# 트랜잭션과 동시성

## 트랜잭션이 필요한 경우
여러 작업이 *전부 성공 또는 전부 실패*해야 할 때:
- 거래 기록 추가 + 보유 종목 평균단가 업데이트
- 그래프 저장 + 히스토리 기록
- 사용자 생성 + 초기 설정 생성

## 패턴
```typescript
const result = await db.$transaction(async (tx) => {
  const trade = await tx.trade.create({ data: tradeData });

  const existing = await tx.holding.findUnique({
    where: { ownerId_symbol: { ownerId: trade.ownerId, symbol: trade.symbol } },
  });

  if (existing) {
    await tx.holding.update({
      where: { id: existing.id },
      data: {
        quantity: existing.quantity + trade.quantity,
        avgPrice: calculateNewAvg(existing, trade),
      },
    });
  } else {
    await tx.holding.create({ data: { ... } });
  }

  return trade;
});
```

## 주의사항
- 트랜잭션 *안*에서 *외부 API 호출 금지* (긴 락, 타임아웃 위험)
- 짧게 유지 (가능한 한 빠르게 끝내기)
- `tx`를 함수 인자로 전달해서 일관성 유지

## 격리 수준
Prisma는 기본 ReadCommitted. 더 엄격한 격리가 필요하면:
```typescript
await db.$transaction(
  async (tx) => { ... },
  { isolationLevel: "Serializable" }
);
```

## 낙관적 잠금 (Optimistic Locking)
동시 수정 충돌 방지:
```prisma
model Graph {
  // ...
  version Int @default(0)
}
```

```typescript
// 업데이트 시 버전 확인
const result = await db.graph.updateMany({
  where: { id, version: currentVersion },
  data: { ...data, version: { increment: 1 } },
});

if (result.count === 0) {
  throw new Error("Conflict: another update happened");
}
```

## 데드락 회피
- 여러 행 락 시 *일관된 순서*로 (예: ID 오름차순)
- 짧은 트랜잭션 유지
