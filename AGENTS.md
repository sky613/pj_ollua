# Repository Guidelines

## Project Structure & Module Organization

OLLUA(OLLUA)는 호흡, 손 운동, 명상으로 긴장 완화를 돕는 Expo / React Native 앱이다. 서버 없이 Native에서는 SQLite, Web에서는 Memory 저장소를 사용한다.

- `src/app/`: Expo Router 화면과 `_layout.tsx`. `(tabs)/`는 탭 화면, `tool/`은 진정 도구 화면이다.
- `src/components/`, `src/hooks/`: 공통 UI와 React Hooks.
- `src/lib/`, `src/pacer/`, `src/haptics/`: 업무 로직, 순수 타이밍 엔진, 진동·안내음.
- `src/db/`: Repo Interface, SQLite·Memory 구현과 통계. 저장소 변경 시 두 구현을 함께 검토한다.
- `src/config/`, `src/constants/`: 콘텐츠, 호흡 패턴, 설정과 공통 상수.
- `assets/`: 이미지·오디오. `scripts/`는 Asset 생성 도구, `tests/`는 자동화 테스트다.

## Build, Test, and Development Commands

Package Manager는 `package.json`에 고정된 pnpm을 사용한다. Docker 개발 환경은 다음과 같다.

```bash
docker compose run --rm app pnpm install  # Dependency 설치
docker compose up                        # Metro 실행, Port 8081
docker compose run --rm app pnpm test     # Node 테스트 실행
docker compose run --rm app pnpm typecheck
docker compose run --rm app pnpm lint
docker compose run --rm app pnpm exec expo export --platform web
```

마지막 명령은 Web Bundle을 검증한다. Host에 Dependency가 설치되어 있으면 `pnpm start`, `pnpm web`과 동일한 검증 명령을 직접 실행할 수 있다. Native Build는 Docker 대신 Host Toolchain 또는 EAS가 필요하다.

## Coding Style & Naming Conventions

TypeScript `strict`를 유지한다. 기존 코드처럼 Space 2칸, Single Quote, Semicolon을 사용한다. Component는 `PascalCase`, Hook은 `useCamelCase`, 함수·변수는 `camelCase`로 작성한다. 화면 파일은 Expo Router Convention을 따른다. 내부 Import에는 `@/` Alias를 재사용한다.

UI 문구, Comment, 문서는 한국어로 작성하고 Identifier는 English를 사용한다. ESLint는 `eslint.config.js`의 `eslint-config-expo/flat`을 따른다. 별도 Prettier 설정은 없다. 화면에 설정값을 Hardcoding하지 말고 기존 Config를 재사용한다.

## Testing Guidelines

테스트는 `node:test`와 `node:assert/strict`를 사용하며 `tests/*.test.ts`로 작성한다. `tests/support/register.mjs`가 TypeScript 실행과 Alias 처리를 연결한다. 고정된 Coverage 기준은 없다.

Bug Fix는 가능하면 재현 테스트부터 추가한다. 상태 전이, 날짜 경계, 저장소 동작을 검증하고 시간은 주입해 결정적으로 유지한다. 코드 변경 후 관련 테스트, Type Check, Lint를 실행한다. 화면·라우팅 변경은 Web Export와 수동 확인도 수행하고, 진동은 실제 기기에서 확인한다.

## Commit & Pull Request Guidelines

최근 Commit은 `feat : <한국어 설명>` 형식이다. 같은 간격과 설명 방식을 유지하고 변경 목적을 구체적으로 적는다. Commit, Push, Branch 생성·전환은 명시적으로 요청받았을 때만 수행한다.

PR에는 변경 목적, 주요 동작, 실행한 검증과 미실행 이유를 적는다. 관련 Issue가 있으면 연결하고 UI 변경에는 Screenshot을 첨부한다. 요청과 무관한 Refactoring이나 기존 작업 변경을 포함하지 않는다.

## Security & Configuration Tips

`.env.example`을 참고해 `.env`의 `HOST_LAN_IP`를 설정한다. Secret이나 개인 기록은 Commit·로그·외부 API에 노출하지 않는다. 새 Package가 필요하면 이유를 먼저 알리고 Expo Package는 `pnpm exec expo install <pkg>`로 설치한다. Native 설정은 생성된 `ios/`·`android/` 대신 `app.json`과 Config Plugin에서 관리한다. Production Resource 변경과 비용 발생 작업은 먼저 승인을 받는다.
