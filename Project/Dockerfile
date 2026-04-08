FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci

COPY . .

RUN npx prisma generate

ENV RESEND_API_KEY=dummy_key
ENV DATABASE_URL=postgresql://dummy:dummy@localhost:5432/dummy
ENV PUSHER_APP_ID=dummy
ENV NEXT_PUBLIC_PUSHER_APP_KEY=dummy
ENV PUSHER_APP_SECRET=dummy
ENV NEXT_PUBLIC_PUSHER_CLUSTER=dummy

ENV NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "if [ -d prisma/migrations ] && [ \"$(ls -A prisma/migrations 2>/dev/null)\" ]; then npx prisma migrate deploy; else npx prisma db push; fi && node server.js"]
