# syntax=docker/dockerfile:1.7
# ---------- build ----------
FROM node:20-alpine AS build
WORKDIR /app

# install deps first for better layer caching
COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .
RUN npm run build && test -f /app/dist/index.html

# ---------- runtime ----------
# nginx-unprivileged runs as UID 101 and binds to :8080 by default
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

# config
COPY --chown=nginx:nginx nginx.conf /etc/nginx/nginx.conf

# static assets
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html

USER 101
EXPOSE 8080

# container-level healthcheck (ECS target group also hits /healthz)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
