# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

OLLUA: an Expo / React Native MVP that helps users calm anxiety in about a minute through breathing, hand squeezing (곤지곤지: clench and open both hands to a haptic beat), and short guided meditations. There is **no server**; all data lives on-device in SQLite. UI text, comments, and docs are written in Korean.

Stack: Expo SDK 58, React Native 0.88, React 19.3, Expo Router (typed routes), TypeScript, Reanimated 4, React Compiler enabled (`app.json` → `experiments`).

## Expo version caveat

Expo ships breaking changes every SDK release. Before touching an Expo/EAS/RN API, check the `expo` major in `package.json` and read the versioned docs (`https://docs.expo.dev/versions/v58.0.0/`) or the index at `https://docs.expo.dev/llms.txt` rather than relying on memory. Add packages with `pnpm exec expo install <pkg>` (never plain `pnpm add <pkg>`) so SDK-compatible versions are chosen. `ios/` and `android/` are generated (CNG) and gitignored: configure native behavior through `app.json` and config plugins only.

## Commands

Development runs in Docker. Metro runs in the container; the app is viewed in Expo Go on a phone or in a browser. `node_modules` lives in a named volume (`pj_ollua_node_modules`), so the host has no usable `node_modules`.

```bash
# .env needs HOST_LAN_IP=<this machine's LAN IP> so Expo Go on a phone can reach Metro
docker compose run --rm app pnpm install         # first time / after dependency changes
docker compose up -d                             # Metro on :8081 (container pj_ollua-metro)
docker compose logs -f app                       # QR code + Metro logs

docker compose run --rm app pnpm typecheck                             # tsc --noEmit
docker compose run --rm app pnpm exec expo lint
docker compose run --rm app pnpm exec expo export --platform web            # bundle sanity check

docker compose down              # stop
docker compose down -v --rmi local   # remove this project's container, network, volumes, image
```

The compose project name `pj_ollua` prefixes every Docker resource and is used as the `com.docker.compose.project` label, to keep it apart from other projects on the machine.

The package manager is pnpm (version pinned in `package.json` `packageManager` and the `Dockerfile`; keep them equal). pnpm 11+ reads its settings from `pnpm-workspace.yaml`, not `.npmrc`: `nodeLinker: hoisted` gives an npm-style flat `node_modules` for React Native compatibility, and `allowBuilds` lists the dependencies allowed to run install scripts. The pnpm store lives inside the `node_modules` volume (`pnpm_config_store_dir` in `docker-compose.yml`) so packages are hard-linked rather than copied.

There is no unit test runner (Jest was removed). Verify changes with typecheck, lint, the web export, and by running the app.

Native builds are not possible in Docker. Use the host (`pnpm exec expo run:ios|android`, needs pnpm on the host) or EAS (`npx eas-cli@latest build --profile development`).

## Architecture

**Routing (`src/app/`).** Expo Router; every file is a screen. The root `_layout.tsx` wraps everything in `SettingsProvider` and renders nothing until settings load. `index.tsx` redirects to onboarding or the home tab. `(tabs)/` holds 홈/진정하기/이겨낸 이야기/나 plus a floating "지금 숨쉬기" button (`components/BreathFab`). Tool screens (`tool/breath`, `tool/gonji`, `tool/meditation/[id]`, `tool/after`, `tool/done`) are stack screens on top of the tabs.

**Session flow.** This is the core loop that spans several screens:
1. Home mood check (1–5) saves a `before` mood row immediately and passes `before` + `checkId` as route params.
2. The tool screen calls `lib/sessionFlow.startSession()`, which creates the session row, attaches or creates the before check, and logs `tool_started` with `secondsSinceOpen` from `lib/appTiming`.
3. On finish → `tool/after` ("조금 나아졌나요?"). The 3-choice answer is converted to a synthetic after level (`config/mood.afterLevelFromAnswer`: before−1 / before / before+1).
4. "더 힘들어요" → `/help`. "아직이요" → `lib/retryRoute` picks the next tool (breath → gonji → meditation) and carries `attempt` forward. Once `attempt >= MAX_RETRY_ATTEMPTS` the user is directed to help.

All route params are strings; `parseToolParams` / `toolParamsForRoute` convert them. Retry routes must keep `attempt` intact. This is why a meditation retry opens `/tool/meditation/[id]` directly instead of the calm tab (which drops params).

**Timing engine (`src/pacer/`).** Pure and UI-free (timers come from an injectable `clock`).
- `scheduler.runSchedule` fires events at absolute offsets from the session start, so there is no drift. It supports pause/resume. Events processed more than `lateToleranceMs` behind schedule are flagged `late`.
- `breathSchedule` rounds a pattern to the nearest whole number of cycles. `gonjiSchedule` decelerates linearly from start to end BPM across the full duration, alternating squeeze (strong `beat`) and release (soft `beatSoft`) on each beat.
- `hooks/useBreathPacer` and `useGonjiPacer` turn schedules into React state. They emit haptic cues and the state change from the same callback, so vibration and animation start together; screens restart `withTiming` on `phaseKey`/`beatKey` changes. Late events update state but skip cues. The hooks auto-pause when the app goes to background (`useSessionLifecycle`). Tool screens keep the screen awake while running (`useKeepAwakeWhile`), because iOS does not play haptics in background.

**Haptics (`src/haptics/`).** iOS only has discrete impact styles and Android cannot control amplitude without native code. So cues are told apart by **rhythm + strength step**, not intensity alone (`haptics.ts` `SPEC`). Optional cue sounds (`cueSounds.ts`, expo-audio) play only when silent mode is off. `hooks/useCuePlayer` applies the user's settings.

**Persistence (`src/db/`).**
- `getRepo()` returns a lazily initialized singleton behind the `Repo` interface. Native uses `SqliteRepo` (expo-sqlite, WAL, schema versioned via `PRAGMA user_version`). Web uses `MemoryRepo`; `sqliteRepo.web.ts` keeps expo-sqlite out of the web bundle.
- Settings are a key/JSON-value table merged over `DEFAULT_SETTINGS`. Meditation resume positions are stored there too.
- `stats.computeStats` is shared by both repos.
- SQLCipher encryption is deferred (`useSQLCipher: false`). The plan is a key in expo-secure-store plus `PRAGMA key`; existing plaintext DBs would then need migrating.

**Config (`src/config/`).** All tunable content lives here: breath patterns and gonji BPM (`tools.ts`), mood labels and recommendation/retry rules (`mood.ts`), the meditation list and audio sources (`meditations.ts`), and helpline numbers plus the medical disclaimer (`helplines.ts`). Edit these instead of hardcoding values in screens.

**Audio assets.** `assets/audio/` holds generated placeholders (`scripts/gen-audio-placeholders.js`): cue sounds are `.wav`, meditation music is AAC `.m4a` (encoding needs `ffmpeg` on PATH). Replace them with files of the same name or update `config/meditations.ts`. Meditation playback uses expo-audio with background playback enabled in `app.json`.

## Platform notes

- Web preview has no vibration and uses in-memory storage. `Alert.alert` does not work on react-native-web, so use `window.confirm` there (see `home.tsx`).
- Tabs use the JS `Tabs` from expo-router, not NativeTabs, for web compatibility and control over overlap with the FAB.
- Reduced motion: breathing animates opacity instead of scale, and gonji skips the pulse.
