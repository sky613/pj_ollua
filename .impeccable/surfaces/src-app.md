---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: []
---

# 앱 셸 (홈 · 진정하기 · 나 · 도구 화면)

Scope: 앱 전체 리디자인(카멜 + 화이트). Visitor mode: Operate.
Audience/job: 불안이 오르는 순간 공공장소에서 1분 안에 몸으로 진정. 남이 화면을 봐도 티 나지 않아야 함.
Constraints: iOS 우선, 시스템 글꼴, Dynamic Type, 동작 줄이기, 44pt 터치, 다크 모드 동등.
Memorable moment: 도구 화면의 '위에서 본 컵' — 거품 원이 테두리까지 차오름.
Unresolved: 화면 문구의 중립화(예: '불안' 단어 노출) 범위는 사용자 승인 전 변경하지 않음. 앱 아이콘/이름 중립화는 자산 작업으로 별도.

## Direction contract

THESIS: 흰 컵에 카멜 슬리브를 두른 진정 도구. 옆 사람에게는 카페 앱처럼 보인다. 거절하는 기본값: 녹색·베이지 웰니스 앱, 이모지 기분 선택, 화면 가운데 그라데이션 호흡 구.
OWN-WORLD: 흰 컵 바탕(#FFFFFF), 카멜 슬리브(#C19A6B)가 추천·주 행동 띠를 맡고, 깊은 카멜(#8A6A47)이 tint, 에스프레소 잉크(#3B2A1E)가 본문과 선택 상태. 슬리브 띠는 위아래 가는 흰 선 두 줄. 기분 단계는 이모지 대신 크기가 커지는 점 다섯 개. 다크: 에스프레소 바탕, 우유색 글자, 카멜 띠 유지.
STORY: 앱을 열면 바로 '지금 어때요?'를 보고 한 번 탭해 추천을 받고, 카멜 띠의 버튼으로 1분 도구를 시작한다. 안 나아지면 세 정거장 경로에서 다음 도구가 진하게 표시된다.
FIRST VIEWPORT: 홈. 큰 제목과 한 줄 설명, 그 아래 같은 너비 다섯 칸 기분 행(점 크기 램프), 선택 후 카멜 슬리브 카드(추천 이름, 이유, 흰 알약 시작 버튼), 경로 세 정거장, '다른 방법' 리스트 행. 오른쪽 아래 깊은 카멜 알약 '지금 숨쉬기'(링 아이콘), 흰 탭 바 카멜 tint. 도구 화면은 컵(테두리 링 + 거품 원) 하나가 화면을 차지하고 조작은 아래.
FORM: 컵 슬리브, 나의 grounded 목록 4번째. seed:540be800fc1f6ac4. Raises: 사전 지면 → 글자 크기 세 단계, 세로 피드 → 도구 화면 한 가지가 화면 전체, 야간 노선도 → 재시도 경로 한 줄 세 정거장.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
