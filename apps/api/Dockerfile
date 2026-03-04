# syntax=docker/dockerfile:1

# Build stage - compile TypeScript to JavaScript
FROM node:24.1.0-alpine3.21 AS builder

# Install pnpm
RUN corepack enable && corepack prepare pnpm@8.15.1 --activate

WORKDIR /app

# Copy workspace configuration and package files first for better layer caching
# This layer only invalidates when dependencies change
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/types/package.json ./packages/types/package.json
COPY packages/tsconfig/package.json ./packages/tsconfig/package.json
COPY apps/api/package.json ./apps/api/package.json

# Install all dependencies (including devDependencies for build)
# Using --filter to only install what's needed for the API and its dependencies
RUN pnpm install --frozen-lockfile --filter api...

# Copy source code (this layer changes more frequently)
COPY packages/types ./packages/types
COPY packages/tsconfig ./packages/tsconfig
COPY apps/api ./apps/api

# Build the API
WORKDIR /app/apps/api
RUN pnpm build

# Prune stage - create a lean production deployment
FROM node:24.1.0-alpine3.21 AS pruner

RUN corepack enable && corepack prepare pnpm@8.15.1 --activate

WORKDIR /app

# Copy workspace files
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/types/package.json ./packages/types/package.json
COPY packages/tsconfig/package.json ./packages/tsconfig/package.json
COPY apps/api/package.json ./apps/api/package.json

# Install only production dependencies for the API
RUN pnpm install --frozen-lockfile --prod --filter api...

# Copy built artifacts from builder
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/types/src ./packages/types/src

# Production stage - minimal runtime image
FROM node:24.1.0-alpine3.21 AS production

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy pruned production dependencies and built code from pruner
COPY --from=pruner /app/node_modules ./node_modules
COPY --from=pruner /app/packages ./packages
COPY --from=pruner /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=pruner /app/apps/api/dist ./apps/api/dist
COPY --from=pruner /app/apps/api/package.json ./apps/api/package.json

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

WORKDIR /app/apps/api

# Expose API port
EXPOSE 3001

# Environment variables
ENV NODE_ENV=production \
    NODE_OPTIONS="--max-old-space-size=512 --enable-source-maps"

# Health check (assuming you have a health endpoint at /health or /api/health)
# Adjust the path based on your actual health check endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3001/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

CMD ["node", "dist/index.js"]
