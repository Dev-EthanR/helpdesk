FROM oven/bun:1

WORKDIR /app

# Install dependencies first (cached layer)
COPY package.json bun.lock ./
COPY core/package.json ./core/
COPY client/package.json ./client/
COPY server/package.json ./server/
COPY e2e/package.json ./e2e/
RUN bun install --frozen-lockfile

# Copy source
COPY . .

# Build React client
RUN bun run build

# Generate Prisma client
RUN cd server && DATABASE_URL="postgresql://build:build@localhost/build" bunx prisma generate

ENV NODE_ENV=production
EXPOSE 3000

CMD ["sh", "-c", "cd /app/server && bunx prisma migrate deploy && bun src/index.ts"]
