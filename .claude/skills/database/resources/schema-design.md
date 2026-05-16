# 스키마 설계 (Prisma)

## 위치
- `prisma/schema.prisma`

## 모델 명명
- 단수 PascalCase: `User`, `Graph` (복수형 X)
- 관계 필드명: 단수 = 단일, 복수 = 배열

## 기본 필드
모든 모델에 포함 권장:
```prisma
model Graph {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  // ...
}
```

## ID 전략
- `cuid()` — 충돌 적음, URL 친화적 (권장)
- `uuid()` — 표준이지만 길고 URL 친화적이지 않음
- 자동 증가 int — 작은 프로젝트만, 노출 시 정보 누출 가능

## 관계
```prisma
model User {
  id     String  @id @default(cuid())
  graphs Graph[] // 1:N 관계 (User 1명이 Graph 여러 개)
}

model Graph {
  id      String @id @default(cuid())
  ownerId String
  owner   User   @relation(fields: [ownerId], references: [id])

  @@index([ownerId]) // 외래키는 인덱스 수동 추가!
}
```

## 인덱스
- 외래키 (Prisma는 자동 안 만듦)
- 자주 WHERE 조건에 쓰는 컬럼
- 복합 인덱스: `@@index([colA, colB])`

## JSON 컬럼 사용 시기
- 구조가 자주 변하는 데이터 (예: 노드 그래프 데이터)
- 쿼리 조건으로 자주 쓰지 않는 데이터
- 너무 크지 않은 데이터 (큰 JSON은 별도 테이블 고려)

```prisma
model Graph {
  data Json // { nodes: [...], edges: [...] }
}
```

## 안티 패턴
- 한 모델에 너무 많은 필드 (50+ 컬럼)
- nullable 필드 남발 (`String?`만 보이면 설계 재검토)
- 인덱스 없이 자주 쿼리되는 컬럼
