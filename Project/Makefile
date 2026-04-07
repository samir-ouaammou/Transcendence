COMPOSE ?= docker compose

.DEFAULT_GOAL := all

all: prisma build start


install:
	@echo "[INFO] Installing dependencies..."
	npm install
	@echo "[INFO] Restarting Docker containers..."
	$(MAKE) restart


up:
	@echo "[INFO] Starting Docker containers..."
	$(COMPOSE) up -d

down:
	@echo "[INFO] Stopping Docker containers and removing volumes..."
	$(COMPOSE) down -v

restart: down up prisma build start

logs:
	$(COMPOSE) logs -f


prisma:
	@echo "[INFO] Running Prisma..."
	npx prisma generate
	npx prisma db push


build:
	@echo "[INFO] Building app..."
	npm run build

start:
	@echo "[INFO] Starting app..."
	npm run start



dev:
	@echo "[INFO] Starting dev server..."
	npm run dev

.PHONY: all install build start dev prisma up down restart logs
