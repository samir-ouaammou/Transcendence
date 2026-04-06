FROM node:20-alpine

WORKDIR /app

# Copy and install
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci

# Copy source
COPY . .

# Generate Prisma and build
RUN npx prisma generate

# Set dummy env vars for build (real ones come from .env at runtime)
ENV RESEND_API_KEY=dummy_key
ENV DATABASE_URL=postgresql://dummy:dummy@localhost:5432/dummy
ENV PUSHER_APP_ID=dummy
ENV NEXT_PUBLIC_PUSHER_APP_KEY=dummy
ENV PUSHER_APP_SECRET=dummy
ENV NEXT_PUBLIC_PUSHER_CLUSTER=dummy

# Enable system TLS certs for Google Fonts fetching during build
ENV NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1

RUN npm run build

EXPOSE 3000

# Run migrations and start the app with custom server (includes Socket.IO)
CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
