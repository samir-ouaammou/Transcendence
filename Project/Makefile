COMPOSE ?= docker compose

.DEFAULT_GOAL := all

all: prisma build start

# Dependencies
install:
	@echo "[INFO] Installing dependencies..."
	npm install
	@echo "[INFO] Restarting Docker containers..."
	$(MAKE) down
	$(MAKE) up

# Docker Compose workflow
up:
	@echo "[INFO] Starting Docker containers..."
	$(COMPOSE) up -d

down:
	@echo "[INFO] Stopping Docker containers and removing volumes..."
	$(COMPOSE) down -v

restart: down up prisma build start

logs:
	$(COMPOSE) logs -f

# Prisma
prisma:
	@echo "[INFO] Running Prisma..."
	npx prisma generate
	npx prisma db push

# Application
build:
	@echo "[INFO] Building app..."
	npm run build

start:
	@echo "[INFO] Starting app..."
	npm run start

# Development
# Optional, kept for convenience.
dev:
	@echo "[INFO] Starting dev server..."
	npm run dev

.PHONY: all install build start dev prisma up down restart logs
