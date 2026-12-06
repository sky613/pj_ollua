---
name: 쉼표 (Shimpyo)
description: 흰 컵에 카멜 슬리브를 두른 1분 진정 도구. 옆 사람에게는 카페 앱처럼 보인다.
colors:
  cup-white: "#FFFFFF"
  milk-paper: "#F6F0E7"
  kraft-line: "#EADFCF"
  espresso-ink: "#3B2A1E"
  roast-brown: "#7A5C3E"
  deep-camel: "#8A6A47"
  dark-roast: "#6E5236"
  camel-sleeve: "#C19A6B"
  latte: "#E6D3BA"
  brick: "#A4473A"
  bean-muted: "#7F6A57"
  espresso-night: "#1C1511"
  espresso-surface: "#261D17"
  espresso-raised: "#31261E"
  espresso-line: "#44362B"
  steamed-milk: "#F5EEE4"
  oat: "#C9B49A"
  honey-camel: "#D9B88E"
  clay-rose: "#E08A76"
  mocha: "#5A4434"
  bean-muted-night: "#A08B76"
typography:
  display:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: "41px"
    letterSpacing: "-0.4px"
  title:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
  phase:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: "28px"
  body-strong:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "25px"
  body:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: "25px"
  caption:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
rounded:
  sm: "10px"
  md: "16px"
  lg: "24px"
  pill: "999px"
spacing:
  half: "2px"
  one: "4px"
  two: "8px"
  three: "16px"
  four: "24px"
  five: "32px"
  six: "48px"
  seven: "64px"
components:
  button-primary:
    backgroundColor: "{colors.deep-camel}"
    textColor: "{colors.cup-white}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    padding: "24px 24px"
    height: "72px"
  button-primary-md:
    backgroundColor: "{colors.deep-camel}"
    textColor: "{colors.cup-white}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.pill}"
    padding: "16px 24px"
    height: "56px"
  button-light:
    backgroundColor: "{colors.cup-white}"
    textColor: "{colors.espresso-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    padding: "24px 24px"
  button-secondary:
    backgroundColor: "{colors.milk-paper}"
    textColor: "{colors.espresso-ink}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.pill}"
    padding: "16px 24px"
  button-ghost:
    backgroundColor: "{colors.cup-white}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.pill}"
    padding: "16px 24px"
  button-danger:
    backgroundColor: "{colors.brick}"
    textColor: "{colors.cup-white}"
    rounded: "{rounded.pill}"
    padding: "24px 24px"
  card:
    backgroundColor: "{colors.cup-white}"
    rounded: "{rounded.md}"
    padding: "16px"
  card-alt:
    backgroundColor: "{colors.milk-paper}"
    rounded: "{rounded.md}"
    padding: "16px"
  card-sleeve:
    backgroundColor: "{colors.camel-sleeve}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.lg}"
    padding: "24px 16px"
  mood-step:
    backgroundColor: "{colors.cup-white}"
    textColor: "{colors.roast-brown}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    height: "96px"
  mood-step-selected:
    backgroundColor: "{colors.espresso-ink}"
    textColor: "{colors.cup-white}"
    rounded: "{rounded.md}"
  breath-fab:
    backgroundColor: "{colors.deep-camel}"
    textColor: "{colors.cup-white}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "60px"
  segmented-selected:
    backgroundColor: "{colors.deep-camel}"
    textColor: "{colors.cup-white}"
    rounded: "{rounded.sm}"
    height: "48px"
  progress-track:
    backgroundColor: "{colors.milk-paper}"
    rounded: "{rounded.pill}"
    height: "8px"
  tab-bar:
    backgroundColor: "{colors.cup-white}"
    textColor: "{colors.deep-camel}"
---

# Design System: 쉼표 (Shimpyo)

## Overview

**Creative North Star: "The Cup Sleeve" (컵 슬리브)**

쉼표의 화면은 흰 종이컵에 카멜 크라프트 슬리브를 두른 모습이다. 바탕은 컵의 흰색, 화면의 주 행동은 카멜 띠가 감싸고, 글자는 에스프레소 잉크로 쓴다. 공공장소에서 옆 사람이 화면을 봐도 카페 주문 앱처럼 읽히는 것이 이 시각 언어의 목적이며, 그래서 녹색·베이지 웰니스 팔레트, 얼굴 이모지 기분 선택, 화면 가운데 그라데이션 호흡 구는 쓰지 않는다.

밀도는 낮고 한 화면에 행동 하나가 중심이다. 홈은 위에서 아래로 제목, 다섯 칸 기분 행, 카멜 슬리브 추천 카드, 세 정거장 경로, 리스트 행 순으로 흐른다. 도구 화면(숨쉬기, 곤지곤지)은 '위에서 본 컵' 하나가 화면을 차지하고 조작은 아래에 모인다. 시스템 글꼴과 iOS 텍스트 스타일 네 단계만 쓰며, Dynamic Type을 1.6배까지 따른다.

다크 모드는 동등한 세계다. 바탕이 에스프레소로, 글자가 우유색으로 바뀌지만 카멜 슬리브(`camel-sleeve`)는 그대로 남는다. 어느 쪽을 보일지는 사용자가 설정의 Segmented(시스템 / 라이트 / 다크, 기본 시스템)로 고르며, 시스템이 아니면 설정이 기기 모드를 덮어쓴다.

**Key Characteristics:**
- 흰 바탕 + 카멜 슬리브 띠 + 에스프레소 잉크의 세 층.
- '위에서 본 컵'(테두리 링 + 가운데 거품 원)이 표식이자 도구 화면의 주인공.
- 모든 버튼은 알약형, 카드는 16px 둥근 모서리, 슬리브는 24px.
- 그림자 없는 평면. 유일한 예외는 떠 있는 '지금 숨쉬기' 버튼.
- 크기는 34 / 22 / 17 / 13 네 단계만.

## Colors

흰 종이컵과 크라프트 슬리브, 에스프레소에서 가져온 따뜻한 갈색 한 계열로만 이루어진 팔레트다.

### Primary
- **Deep Camel** (`deep-camel`): 주 버튼, 떠 있는 '지금 숨쉬기' 버튼, 선택된 Segmented 칸, 탭 바 활성 tint, ProgressBar 채움, 스위치 켜짐 트랙. 흰 글자와 4.5:1 이상 대비를 지키는 카멜이다.
- **Dark Roast** (`dark-roast`): 상단 바의 오른쪽 글자 링크처럼 글자로 쓰는 강조 tint.

### Secondary
- **Camel Sleeve** (`camel-sleeve`): 추천 카드 같은 화면의 주 행동을 감싸는 슬리브 띠, 컵 테두리 링(`cupRim`), 경로의 지나온 선과 정거장. 라이트·다크 모두 같은 값이다. 슬리브 위 글자는 라이트에서 `espresso-ink`, 다크에서 `espresso-night`.
- **Latte** (`latte`): 숨쉬기 컵 안의 커피 층(`breathCircleOuter`)과 기분 점의 비선택 색.

### Neutral
- **Cup White** (`cup-white`): 화면 바탕, 카드 바탕, 탭 바, 거품 원, 슬리브 위 흰 알약 버튼.
- **Milk Paper** (`milk-paper`): 보조 버튼, Segmented 바탕, ProgressBar 트랙, 곤지곤지 탭 영역, 리스트 행 눌림 상태.
- **Kraft Line** (`kraft-line`): 카드·리스트 그룹·기분 칸의 1px 테두리와 행 구분선, 경로의 앞으로 남은 선.
- **Espresso Ink** (`espresso-ink`): 본문과 제목, 선택된 기분 칸의 바탕, 지금 정거장.
- **Roast Brown** (`roast-brown`): 보조 설명, 캡션, 비선택 기분 라벨.
- **Bean Muted** (`bean-muted`): 탭 바 비활성 아이콘과 리스트 행 chevron.
- **Brick** (`brick`): 위험 행동 버튼(danger) 전용.

### Dark mode
라이트와 다크는 `Colors.light` / `Colors.dark`의 같은 키 집합이다. 어느 쪽을 쓸지는 `useColorScheme()`이 정한다: 설정 `themeMode`가 `'system'`(기본)이면 기기 모드를, `'light'`·`'dark'`면 그 값을 따른다(네이티브는 `Appearance.setColorScheme`도 함께 맞춘다). 화면은 모드를 직접 묻지 않고 `useTheme()` 키만 쓴다.

- **Espresso Night** (`espresso-night`): 바탕, 그리고 카멜 위 글자(`onPrimary`, `onSleeve`).
- **Espresso Surface** (`espresso-surface`) / **Espresso Raised** (`espresso-raised`) / **Espresso Line** (`espresso-line`): 카드, 보조 바탕, 테두리.
- **Steamed Milk** (`steamed-milk`): 본문 글자와 거품 원.
- **Oat** (`oat`): 보조 글자.
- **Camel Sleeve** (`camel-sleeve`)가 다크에서 `primary`를 맡고, **Honey Camel** (`honey-camel`)이 `primaryStrong`을 맡는다.
- **Mocha** (`mocha`): 다크의 커피 층. **Clay Rose** (`clay-rose`): 다크의 danger. **Bean Muted Night** (`bean-muted-night`): 다크의 탭 비활성.

### Named Rules
**The Sleeve Rule.** 카멜 슬리브 띠(`Card sleeve`)는 화면의 주 행동 하나만 감싼다. 한 화면에 두 번 쓰지 않는다. 띠 위의 행동 버튼은 흰 알약(`BigButton tone="light"`)이다.

**The One Brown Family Rule.** 모든 색은 흰색과 갈색 계열 안에 있다. 녹색, 파랑, 보라 같은 다른 색상은 상태 표시에도 들이지 않는다. danger도 붉은 갈색(`brick`)이다.

**The Theme Token Rule.** 화면에서 색은 `useTheme()`의 키로만 가져온다. 거품 위 글자처럼 다크에서도 바탕이 밝은 예외만 `espresso-ink` 값을 직접 쓴다.

## Typography

**Display Font:** system-ui (iOS San Francisco, Android 기본 sans)
**Body Font:** system-ui
**Label/Mono Font:** 별도 없음. 타이머 숫자는 `tabular-nums`.

**Character:** 시스템 글꼴 하나를 굵기로만 나눈다. 카페 앱과 OS 앱처럼 평범하게 보이는 것이 목적이다.

### Hierarchy
- **Display** (700, 34px, 41px, -0.4px): 탭 화면의 큰 제목 하나('지금 어때요?').
- **Title** (700, 22px, 28px): 섹션 제목, 큰 버튼 글자, 타이머 숫자.
- **Phase** (600, 22px, 28px): 컵 안의 숨 단계 글자('내쉬세요'), 곤지곤지 동작 안내.
- **Body Strong** (600, 17px, 25px): 리스트 행 제목, 중간 버튼, 상단 바, FAB 글자.
- **Body** (400, 17px, 25px): 설명 문장.
- **Caption** (400, 13px, 18px): 보조 설명, 기분 라벨, 경로 라벨, 버튼 부제.

### Named Rules
**The Four Sizes Rule.** 글자 크기는 34 / 22 / 17 / 13 네 단계만 쓴다(iOS Large Title / Title2 / Body / Footnote). 새 크기가 필요해 보이면 굵기로 해결한다.

**The Dynamic Type Rule.** 모든 글자는 `AppText`로 그리고 시스템 글자 크기를 따른다(`maxFontSizeMultiplier` 1.6). 한국어 라벨은 띄어쓰기에서 줄바꿈한다.

## Layout

한 열 세로 흐름. 콘텐츠 폭은 최대 560px이고 가운데 정렬, 좌우 여백 24px(`four`), 위 16px(`three`), 블록 사이 간격 16px(`three`). 간격은 2 / 4 / 8 / 16 / 24 / 32 / 48 / 64 단계에서만 고른다.

- 탭 화면은 아래에 탭 바와 떠 있는 버튼 높이만큼 여백을 둔다.
- 기분 행은 같은 너비 다섯 칸(`flex: 1`, 간격 8px), 각 칸 최소 높이 96px.
- 도구 화면: 상단 바(그만하기 / 제목 / 오른쪽 링크) → 화면 대부분을 차지하는 컵 → 타이머와 ProgressBar → 아래쪽 가운데 버튼 하나. 컵은 화면 폭에 맞춰 최대 1.25배까지 확대된다.
- 모든 터치 대상은 최소 48px(`MinTouch`).

## Elevation & Depth

평면이다. 깊이는 1px `kraft-line` 테두리와 바탕색 단계(`cup-white` → `milk-paper` → `camel-sleeve`)로 만든다. 그림자는 화면 위에 떠서 모든 탭을 넘나드는 '지금 숨쉬기' 버튼 하나에만 있다.

### Shadow Vocabulary
- **FAB lift** (`shadowColor #000, opacity 0.18, radius 8, offset 0 4`; Android `elevation 6`): 떠 있는 '지금 숨쉬기' 버튼 전용.

### Named Rules
**The Flat Cup Rule.** 카드, 슬리브, 버튼, 컵은 그림자 없이 평면이다. 그림자는 스크롤 위에 떠 있는 요소에만 준다.

## Shapes

둥근 컵의 언어. 세 반경과 알약, 그리고 완전한 원.

- **Soft corner** (`sm` 10px): Segmented 안쪽 칸, 설정의 증감 버튼, 입력창.
- **Card corner** (`md` 16px): 카드, 리스트 그룹, 기분 칸, Segmented 바깥.
- **Sleeve corner** (`lg` 24px): 카멜 슬리브 카드.
- **Pill** (999px): 모든 버튼, FAB, ProgressBar.
- **Circle**: 컵 링과 거품, 기분 점, 경로 정거장.

슬리브 카드에는 위아래 8px 안쪽에 가는 흰 접힘선 두 줄(2 hairline, `rgba(255,255,255,0.4)`)이 지나간다. 컵 슬리브의 접힌 자국이다.

## Components

### Buttons
알약형이고 크다. 화면당 주 버튼 하나.
- **Shape:** 알약 (999px), 1px 테두리(바탕과 같은 색).
- **Primary:** `deep-camel` 바탕, 흰 글자. `lg`는 최소 높이 72px, 위아래 24px, Title 글자. `md`는 최소 56px, 위아래 16px, Body Strong.
- **Light:** 슬리브 띠 위에서만 쓰는 흰 알약(`cup-white`, 다크는 `steamed-milk`), 에스프레소 글자. 부제(예: '1분')를 Caption, 불투명도 0.85로 붙일 수 있다.
- **Secondary:** `milk-paper` 바탕, 에스프레소 글자. 도구 화면의 '잠시 멈춤'.
- **Ghost:** 투명 바탕, `kraft-line` 테두리.
- **Danger:** `brick` 바탕, 흰 글자.
- **Pressed / Disabled:** 눌림은 불투명도 0.8 + 0.99 축소, 비활성은 불투명도 0.5.

### Cards / Containers
- **Corner Style:** 16px, 슬리브는 24px.
- **Background:** `cup-white`(기본), `milk-paper`(alt), `camel-sleeve`(sleeve).
- **Shadow Strategy:** 없음 (Elevation 참조).
- **Border:** 1px `kraft-line`. alt와 sleeve는 바탕과 같은 색 테두리.
- **Internal Padding:** 16px, 슬리브는 위아래 24px. 안쪽 간격 8px. 눌림은 불투명도 0.85.

### Lists
홈의 '다른 방법'처럼 한 테두리 그룹(16px, 1px `kraft-line`) 안에 행을 쌓는다. 행 최소 높이 56px, 좌우 16px, 행 사이는 hairline 구분선. 제목 Body Strong + 설명 Caption, 오른쪽 chevron(`bean-muted`). 눌림은 `milk-paper` 바탕.

### Segmented
`milk-paper` 바탕, 1px 테두리, 16px 반경, 안쪽 4px. 선택 칸은 `deep-camel` 바탕(10px 반경)에 흰 Body Strong. 칸 높이 48px.

### Toggle Row
Body Strong 라벨 + Caption 설명, 오른쪽 시스템 Switch. 켜짐 트랙 `deep-camel`, 꺼짐 `kraft-line`, 손잡이 `cup-white`.

### Navigation
흰 탭 바(`cup-white`), 위 1px `kraft-line`. 활성 tint `deep-camel`, 비활성 `bean-muted`. 아이콘은 outline 스타일. 오른쪽 아래에 '지금 숨쉬기' FAB가 탭 바 위로 떠 있다: `deep-camel` 알약, 높이 60px, 좌우 24px, 흰 CupMark(20px) + 흰 Body Strong.

### Mood Picker (Signature)
이모지 대신 커지는 점 다섯 개. 점 지름 8 / 12 / 16 / 20 / 24px, 비선택은 `latte` 점 위 흰 칸과 `kraft-line` 테두리, 라벨 `roast-brown`. 선택 칸은 `espresso-ink` 바탕에 `camel-sleeve` 점, 흰 라벨. 한 번 탭으로 선택된다.

### Cup Mark (Signature)
위에서 본 컵: 테두리 링(두께 = 크기의 11%, 최소 2px) + 지름 42%의 거품 원, 둘 다 `camel-sleeve`. 카멜 바탕 위에서는 흰색으로 그린다. 쉼표의 표식이다.

### Breath Cup (Signature)
숨쉬기 도구의 컵. 248px 거품 원(`cup-white`, 1px `kraft-line` 테두리)이 `latte` 커피 층 안에 있고, 바깥은 10px `camel-sleeve` 테두리 링. 들숨에 거품이 0.62배에서 1배로 차오르고 날숨에 줄어든다(sin in-out, 단계 길이만큼). 단계 글자는 거품 위에 Phase 크기, 항상 `espresso-ink`. 동작 줄이기에서는 크기 대신 투명도가 변한다.

### 3D Scenes (three.js)
도구 화면 세 곳은 설정 '입체 효과'(`effects3d`, 기본 켬)가 켜져 있고 동작 줄이기가 꺼져 있을 때 `src/three/` 의 three.js 장면으로 그린다. 그 밖의 경우, 그리고 WebGL을 쓸 수 없으면 위의 2D 컴포넌트로 돌아간다.
- **거품 컵** (숨쉬기): 위에서 본 정사영. `camel-sleeve` 테두리, 거품색 종이컵 입술, `latte` 커피, shader 거품(작은 기포 무늬, 가장자리 일렁임, 가장자리로 갈수록 카멜 크레마). 거품 반지름은 2D와 같은 0.62~1배, sin in-out.
- **두 손** (곤지곤지): 캡슐로 만든 두 손, `camel-sleeve` 무광 재질. 센 박자에 쥐고(260ms quad in-out) 약한 박자에 펴며, 박자마다 1.08배로 한 번 튄다.
- **김** (명상): 비스듬히 본 컵 위로 김 세 가닥. 라이트는 `camel-sleeve`, 다크는 `steamed-milk`. 재생 중에만 움직인다.
- 공통: 시간은 장면이 세지 않는다. 페이서가 단계를 바꾸는 순간 tween 목표를 주고 장면은 그 값을 그리기만 한다. 30fps 제한, 일시정지·백그라운드에서는 루프를 멈춘다. 지우기 색은 뒤 배경색과 같게 칠한다.

### Tool Route (Signature)
재시도 경로 세 정거장을 한 줄 노선으로. 정거장은 14px 원(2px 테두리), 사이 선은 2px. 지나온 선과 정거장은 `camel-sleeve`, 남은 선은 `kraft-line`, 지금 정거장은 `espresso-ink`로 채우고 라벨을 600 굵기로.

### Progress Bar
8px 알약 트랙(`milk-paper`)에 `deep-camel` 채움.

## Do's and Don'ts

### Do:
- **Do** 화면의 주 행동 하나를 카멜 슬리브 카드(24px, 위아래 흰 접힘선)로 감싸고, 그 안의 버튼은 흰 알약으로 둔다.
- **Do** 도구 화면은 '위에서 본 컵' 하나가 화면을 차지하게 하고 조작은 아래에 모은다.
- **Do** 색은 `useTheme()` 키로, 간격은 `Spacing`, 반경은 `Radius`, 글자는 `AppText` variant로만 지정한다.
- **Do** 다크 모드에서도 카멜 슬리브(`camel-sleeve`)는 같은 값으로 유지하고, 새 화면은 시스템 / 라이트 / 다크 세 설정 모두에서 확인한다.
- **Do** 강도나 단계는 점의 크기처럼 형태 하나로 보여 준다.
- **Do** 모든 터치 대상은 48px 이상으로 둔다.

### Don't:
- **Don't** 녹색·베이지 웰니스 팔레트나 갈색 계열 밖의 색을 쓴다.
- **Don't** 기분이나 상태를 얼굴 이모지로 보여 준다.
- **Don't** 화면 가운데 그라데이션 호흡 구를 쓴다. 숨쉬기는 평면 컵이다.
- **Don't** 카드나 버튼에 그림자를 준다. 그림자는 떠 있는 FAB 하나뿐이다.
- **Don't** 34 / 22 / 17 / 13 밖의 글자 크기를 만든다.
- **Don't** 한 화면에 카멜 슬리브 띠를 두 번 쓴다.
