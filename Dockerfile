FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends git ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# 패키지 매니저는 pnpm. 버전은 package.json 의 packageManager 와 맞춘다
RUN npm install -g pnpm@12.26.0

WORKDIR /app

ENV CI=1 \
    EXPO_NO_TELEMETRY=1 \
    CHOKIDAR_USEPOLLING=1 \
    WATCHPACK_POLLING=true

# 실행 명령은 docker-compose.yml 의 command 에서 지정한다
EXPOSE 8081
