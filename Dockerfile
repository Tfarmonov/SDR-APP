# SDR Command Center — production image.
# Build:  docker build -t sdr-command-center .
# Run:    docker run -p 3000:3000 -e JWT_SECRET=... -e DATABASE_URL=postgres://... sdr-command-center
# Without DATABASE_URL the app uses SQLite at /app/data — mount a volume to persist it:
#         docker run -p 3000:3000 -e JWT_SECRET=... -v sdr-data:/app/data sdr-command-center

# node:20-slim (glibc) so better-sqlite3 installs from prebuilt binaries.
FROM node:20-slim AS deps
WORKDIR /app
COPY package.json ./
RUN npm install

FROM node:20-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_OUTPUT=standalone
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
RUN mkdir -p /app/data
EXPOSE 3000
CMD ["node", "server.js"]
