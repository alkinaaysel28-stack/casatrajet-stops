# Stage 1: install only what the application needs to run
FROM node:24.24-alpine AS packages
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Stage 2: the final image
FROM node:24.24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=packages /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY public ./public
COPY tools ./tools

ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION

# "node" is a normal user that already exists in this image
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=2s --start-period=10s \
  CMD wget -qO /dev/null http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]
