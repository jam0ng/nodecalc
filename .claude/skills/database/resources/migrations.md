# 마이그레이션

## 명령어
```bash
# 개발 환경 (자동 마이그레이션 생성 + 적용)
pnpm prisma migrate dev --name [의미있는_이름]

# 프로덕션 적용
pnpm prisma migrate deploy

# 상태 확인
pnpm prisma migrate status
```

## 마이그레이션 이름
동사형 + 명확히:
- `add_user_email` ✅
- `change_node_type_enum` ✅
- `add_graph_owner_index` ✅
- `update` ❌
- `fix` ❌

## 안전한 변경 (데이터 손실 없음)
- 새 컬럼 추가 (nullable로)
- 새 인덱스 추가
- 새 테이블 추가

## 위험한 변경 (데이터 손실 가능)
- 컬럼 삭제
- 컬럼 이름 변경 (drop + add로 처리됨)
- 컬럼 타입 변경 (호환 안 되는 경우)
- NOT NULL 추가 (기존 데이터가 NULL이면 실패)

## 위험한 변경의 단계적 처리
컬럼 이름 변경 예 (`name` → `title`):
1. `title` 컬럼 추가 (nullable)
2. 코드: `name`과 `title` 둘 다 쓰는 dual-write
3. 백필: 기존 `name` 값을 `title`로 복사
4. 코드: `title`만 읽도록 변경
5. `name` 컬럼 삭제 마이그레이션
6. `title`을 NOT NULL로 변경

## 마이그레이션 파일 검토
`prisma/migrations/[timestamp]_[name]/migration.sql` 자동 생성됨.
**적용 전 SQL 검토 필수** — 의도와 다른 변경 없는지.

## 안티 패턴
- `prisma db push`를 프로덕션에서 사용 (마이그레이션 기록 안 남음)
- 마이그레이션 파일 수동 편집 (정합성 깨짐)
- 한 마이그레이션에 너무 많은 변경
