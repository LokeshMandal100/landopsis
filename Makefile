.PHONY: help install build start stop logs clean test docker-up docker-down

help:
	@echo "Landopsis Development Commands:"
	@echo "  make install       - Install dependencies"
	@echo "  make build         - Build all services"
	@echo "  make start         - Start all services (docker-compose up)"
	@echo "  make stop          - Stop all services (docker-compose down)"
	@echo "  make logs          - View docker logs"
	@echo "  make logs-service  - View specific service logs (e.g., make logs-service SERVICE=auth-service)"
	@echo "  make clean         - Clean all built artifacts"
	@echo "  make test          - Run tests"
	@echo "  make seed-db       - Seed database with sample data"
	@echo "  make reset-db      - Drop and recreate database"
	@echo "  make generate-env  - Generate .env file from .env.example"

install:
	npm install && npm run install:packages

build:
	npm run build

start: docker-up
	@echo "All services started on ports 3001-3009"
	@echo "PostgreSQL: localhost:5432"
	@echo "Redis: localhost:6379"
	@echo "RabbitMQ Management: http://localhost:15672 (guest/guest)"

stop: docker-down
	@echo "All services stopped"

docker-up:
	docker-compose -f infra/docker/docker-compose.yml up -d

docker-down:
	docker-compose -f infra/docker/docker-compose.yml down

logs:
	docker-compose -f infra/docker/docker-compose.yml logs -f

logs-service:
	docker-compose -f infra/docker/docker-compose.yml logs -f $(SERVICE)

clean:
	rm -rf node_modules
	rm -rf dist
	rm -rf coverage
	docker-compose -f infra/docker/docker-compose.yml down -v

test:
	npm run test

seed-db:
	docker-compose -f infra/docker/docker-compose.yml exec postgres psql -U postgres -d landopsis -a -f /docker-entrypoint-initdb.d/seed.sql

reset-db:
	docker-compose -f infra/docker/docker-compose.yml exec postgres psql -U postgres -c "DROP DATABASE landopsis;"
	docker-compose -f infra/docker/docker-compose.yml exec postgres psql -U postgres -c "CREATE DATABASE landopsis;"
	docker-compose -f infra/docker/docker-compose.yml exec postgres psql -U postgres -d landopsis -f /docker-entrypoint-initdb.d/schema.sql

generate-env:
	cp infra/docker/.env.example infra/docker/.env
	@echo "Created .env file from .env.example. Please update with actual values."

.DEFAULT_GOAL := help
