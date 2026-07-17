# Build stage: compile React frontend
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app

# Copy server config and install all deps (tsx needed to run TS)
COPY server/package.json server/package-lock.json ./
RUN npm ci

# Copy server source
COPY server/src ./src
COPY server/tsconfig.json ./

# Copy built frontend
COPY --from=client-build /app/client/dist ./client/dist

# Persistent volume mount point
RUN mkdir -p /data
ENV DATA_DIR=/data
ENV PORT=8080

EXPOSE 8080

CMD ["npx", "tsx", "src/index.ts"]
