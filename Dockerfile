# One container = Node backend + built React site + Python ML engine (run as one-shot, no daemon needed).
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY backend/package*.json backend/
RUN cd backend && npm ci --omit=dev
COPY frontend/package*.json frontend/
RUN cd frontend && npm ci

COPY . .
RUN cd frontend && npm run build && rm -rf node_modules

ENV NODE_ENV=production
ENV PORT=10000
EXPOSE 10000
CMD ["node", "backend/src/server.js"]
