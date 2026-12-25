FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS builder
WORKDIR /app
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
COPY package.json .
COPY package-lock.json .
RUN npm ci --ignore-scripts
COPY apps/web ./apps/web/
COPY packages/shared ./packages/shared/
COPY tsconfig.base.json .
ARG NEXT_PUBLIC_API_URL
RUN npm run build -w @eco-calc-ev/shared
RUN npm run build -w @eco-calc-ev/web

FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS runtime
WORKDIR /app
COPY --chown=node:node apps/api/package.json ./apps/api/
COPY --chown=node:node apps/web/package.json ./apps/web/
COPY --chown=node:node packages/shared/package.json ./packages/shared/
COPY --chown=node:node package.json .
COPY --chown=node:node package-lock.json .
RUN npm ci --omit=dev --ignore-scripts -w @eco-calc-ev/web -w @eco-calc-ev/shared && npm cache clean --force
COPY --from=builder --chown=node:node /app/apps/web/.next ./apps/web/.next/
COPY --chown=node:node apps/web/next.config.ts ./apps/web/
COPY --from=builder --chown=node:node /app/packages/shared/dist ./packages/shared/dist/
USER node
ENV PORT=3000
EXPOSE 3000
ENV NODE_ENV=production
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD wget -qO- http://localhost:3000/health/live || exit 1
CMD ["node", "node_modules/next/dist/bin/next", "start", "apps/web"]
