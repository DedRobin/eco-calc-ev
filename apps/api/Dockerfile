FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS builder
WORKDIR /app
COPY --chown=node:node apps/api/package.json ./apps/api/
COPY --chown=node:node apps/web/package.json ./apps/web/
COPY --chown=node:node packages/shared/package.json ./packages/shared/
COPY --chown=node:node package.json .
COPY --chown=node:node package-lock.json .
RUN npm ci --ignore-scripts
COPY --chown=node:node apps/api/prisma/schema.prisma ./apps/api/prisma/
RUN npm run prisma:generate -w @eco-calc-ev/api
COPY --chown=node:node apps/api ./apps/api/
COPY --chown=node:node packages/shared ./packages/shared/
COPY --chown=node:node tsconfig.base.json .
RUN npm run build -w @eco-calc-ev/shared
RUN npm run build -w @eco-calc-ev/api

FROM builder AS migrator
WORKDIR /app/apps/api
USER node
CMD ["node", "/app/node_modules/prisma/build/index.js", "migrate", "deploy"]

FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS runtime
WORKDIR /app
COPY --chown=node:node apps/api/package.json ./apps/api/
COPY --chown=node:node apps/web/package.json ./apps/web/
COPY --chown=node:node packages/shared/package.json ./packages/shared/
COPY --chown=node:node package.json .
COPY --chown=node:node package-lock.json .
RUN npm ci --omit=dev --ignore-scripts -w @eco-calc-ev/api -w @eco-calc-ev/shared && npm cache clean --force
COPY --chown=node:node --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --chown=node:node --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --chown=node:node --from=builder /app/apps/api/dist ./apps/api/dist/
COPY --chown=node:node --from=builder /app/packages/shared/dist ./packages/shared/dist/
USER node
ENV PORT=3001
ENV NODE_ENV=production
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD wget -qO- http://localhost:3001/health/live || exit 1
CMD ["node", "apps/api/dist/main.js"]

