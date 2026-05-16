---
name: database
description: Prisma 스키마, 마이그레이션, 쿼리, 트랜잭션 작업 시 사용. Use when working on Prisma schema, migrations, queries, transactions.
---

# 데이터베이스 작업 가이드

## 목적
Prisma ORM을 통한 일관되고 안전한 DB 접근.

## 언제 활성화되나
- `prisma/**`, `lib/db/**` 작업 시 (자동)
- "DB", "스키마", "마이그레이션", "쿼리" 키워드 (자동)

## 핵심 원칙 (3가지만 기억)
1. **raw SQL 금지** — Prisma Client만 사용
2. **트랜잭션 필요 작업은 `$transaction`으로** — 부분 실패 방지
3. **N+1 쿼리 방지** — 관계 조회는 `include`/`select` 명시

## 작업 시작 전 확인
- 스키마 변경 (모델 추가/수정) → `resources/schema-design.md`
- 마이그레이션 생성 → `resources/migrations.md`
- 쿼리 작성 → `resources/queries.md`
- 트랜잭션·동시성 → `resources/transactions.md`

## 빠른 참조 (자주 쓰는 패턴)
```typescript
// 단일 조회
const graph = await db.graph.findUnique({ where: { id } });

// 관계 포함 조회 (N+1 방지)
const graph = await db.graph.findFirst({
  where: { id, ownerId: userId },
  include: { nodes: true, edges: true },
});

// 트랜잭션
const result = await db.$transaction(async (tx) => {
  const graph = await tx.graph.create({ data: graphData });
  await tx.history.create({ data: { graphId: graph.id, ... } });
  return graph;
});
```

## 절대 하지 말 것
- `db.$queryRaw` 사용자 입력 직접 삽입 (SQL Injection)
- 마이그레이션 없이 스키마 수정
- 외래키만 있고 인덱스 없는 자주 쓰는 컬럼
- 트랜잭션 안에 외부 API 호출 (긴 락 위험)

## 작업 완료 후 셀프체크
- [ ] 마이그레이션 이름이 의미 있음 (`add_user_email` 등)
- [ ] N+1 쿼리 없음 (관계 조회는 include)
- [ ] 트랜잭션 필요한 작업이 묶여있음
- [ ] ownerId 같은 인가 필드 검증
