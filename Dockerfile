FROM node:24.24.0-alpine3.24 AS build
WORKDIR /app
# Corepack fetches the pnpm version that package.json names, without asking.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM caddy:2.11.9-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
# Caddy's local admin endpoint answers whatever the site address is.
HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:2019/config/ || exit 1
