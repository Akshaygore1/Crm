# Build stage
FROM node:20-alpine AS builder

# Install pnpm
RUN corepack enable && corepack prepare pnpm@8.15.1 --activate

WORKDIR /app

# Copy workspace config
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./

# Copy all packages first (workspace dependencies)
COPY packages ./packages

# Copy the web app
COPY apps/web ./apps/web

# Install dependencies - this will link workspace packages
RUN pnpm install --frozen-lockfile

# Build args for environment variables at build time
ARG VITE_API_URL=/api

# Set environment variables for build
ENV VITE_API_URL=$VITE_API_URL

# Build the web app from root (to respect workspace structure)
RUN pnpm --filter web build

# Production stage - use nginx to serve static files
FROM nginx:alpine AS production

# Copy custom nginx config
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

# Create non-root user
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

USER nginx

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
