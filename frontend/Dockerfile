# ============================================================================
# Frontend - multi-stage production Dockerfile
#   Build context : ./frontend
#   Builder       : Node 20 (Debian slim) -> Vite production build
#   Runtime       : nginx (Alpine), SPA routing + API proxy
# ============================================================================

# ---------------------------------------------------------------- build stage
FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Install dependencies first (layer caching)
COPY package.json package-lock.json ./
RUN npm install --include=optional --no-audit --no-fund

# Install platform-specific optional dependencies
RUN npm install @rollup/rollup-linux-x64-gnu @tailwindcss/oxide-linux-x64-gnu lightningcss-linux-x64-gnu @napi-rs/lzma-linux-x64-gnu --no-save --no-audit --no-fund

# Copy configuration files
COPY tsconfig.json vite.config.ts index.html ./

# Copy source code
COPY src/ src/

# Copy public assets (LOCAL assets only - no external downloads)
COPY public/ public/

# Build the Vite application
# Note: We do NOT run npm run download-assets here because:
# - All local assets already exist in public/assets/
# - We don't depend on external image URLs
# - Production builds must not depend on network downloads
RUN npm run build

# --------------------------------------------------------------- runtime stage
FROM nginx:alpine

# Copy the built application from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration (SPA routing + API proxy)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 5173

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:5173/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
