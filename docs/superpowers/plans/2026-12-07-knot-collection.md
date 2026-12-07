# 랜덤 매듭 수집 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 끝까지 완료하면 코드로 생성한 매듭 100종을 중복 없이 랜덤 수집한다.
**Architecture:** v1 고정 도형 조합과 랜덤 추첨 순수 함수를 만들고 Repo의 완료 Transaction에 연결한다. 수집 테이블을 기준으로 결과·기존 패널을 표시한다.
**Tech Stack:** TypeScript, Expo Router, react-native-svg, SQLite, node:test.
**Spec:** docs/superpowers/specs/2026-12-07-knot-collection-design.md

## Global Constraints
- 로그인·서버·새 Package·Commit·Branch 변경 없음. 기존 변경 보존.
- 기존 기록과 하루 한 줄 비우기 지급 조건 유지. Web Memory의 수명 유지.

## Review Focus
- 중단·중복 완료·동시 완료: 지급 누락이나 중복 없음.
- 100개 완주: 추가 지급 없이 완료 기록 유지.
- 기존 DB 업그레이드: 이전 기록 보존, 소급 지급 없음.
- 도형 100종: 서로 다른 경로, 유한한 좌표, 원판 내부 유지.
- 화면: 기존 월별 패널 유지, 별도 도감 화면과 연결 없음.

### Task 1: 도형과 추첨
Files: src/lib/knot.ts, src/lib/knotCollection.ts, tests/knotCollection.test.ts
- [x] 100종 고유성·재생성·좌표 범위·중복 제외·완주 테스트를 먼저 실패시킨다.
- [x] 기존 기하 함수를 재사용해 getKnotDesign(id), KNOT_CATALOG, drawKnotId(owned, random)를 구현한다.
- [x] 관련 테스트 통과를 확인한다.

### Task 2: 완료와 지급 저장
Files: src/db/types.ts, memoryRepo.ts, sqliteRepo.ts, tests/knotAwards.test.ts, tests/support/sqliteAdapter.ts
Interfaces: KnotAwardRow { design_id, session_id, acquired_at }, listKnotAwards(), getKnotAward(sessionId).
- [x] 두 Repo의 중단·중복·동시·100종 완주·기존 DB 보존 테스트를 실패시킨다.
- [x] Schema v3 수집 테이블과 완료 시 원자적 지급을 구현한다.
- [x] 테스트와 Type Check를 확인한다.

### Task 3: 결과와 기존 패널
Files: src/components/Knot.tsx, EarnedKnot.tsx, src/app/(tabs)/me.tsx, src/app/tool/after.tsx, src/app/unload-done.tsx
Interfaces: Knot의 designId 속성으로 수집 무늬를 렌더링한다.
- [x] 완료 결과와 기존 월별 패널의 썸네일을 연결한다. 도감은 만들지 않는다.
- [ ] 전체 Test, Type Check, Lint, Web Export와 Web 수동 확인을 수행한다.
- [ ] 별도 최종 리뷰로 저장 무결성과 기존 변경 보존을 확인한다.

## 진행 기록
- 설계 승인: 사용자가 제안 방식으로 진행 요청. 별도 확인 없이 현재 작업 공간에서 구현한다.
- 기존 dirty tree를 보존하며 요청 파일의 필요한 부분만 수정한다.

- Task 1/2 완료: 생성 및 두 저장소 지급 테스트 11개 통과, 전체 55개 통과.
- 사용자 수정: 도감 route와 연결을 삭제하고 월별 패널을 복원. 로그인 제외 유지.
- 리뷰 반영: 명상 중간 마치기를 completed=false로 기록해 자연 종료만 지급.
