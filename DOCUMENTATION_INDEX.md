# Landopsis Documentation Index

## Complete Documentation Guide

Welcome to the Landopsis travel booking platform documentation! This guide helps you navigate all available resources.

---

## 📚 Core Documentation

### 1. **[README.md](README.md)** - Start Here!
**What it covers:**
- Project overview and architecture
- Service descriptions (9 microservices)
- Project structure
- Quick start guide
- Development workflow
- API endpoints summary
- Database schema overview
- Third-party integrations
- FAQ

**When to use:** First read this to understand the overall project

---

### 2. **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Everyday Guide
**What it covers:**
- Project overview (quick)
- Services table
- Directory structure
- Quick start (5 steps)
- Common commands
- Authentication flow (step-by-step)
- API endpoints by service
- Database tables reference
- Security highlights
- Troubleshooting
- Development workflow

**When to use:** Daily reference while developing

---

### 3. **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete API Reference
**What it covers:**
- Base URLs and authentication
- Response format (success/error)
- Error codes and meanings
- **Complete API documentation for all 9 services:**
  - Auth Service (6 endpoints)
  - User Service (7 endpoints)
  - Search Service (2 endpoints)
  - Booking Service (4 endpoints)
  - Payment Service (3 endpoints)
  - Wallet Service (3 endpoints)
  - Notification Service (2 endpoints)
  - Subscription Service (4 endpoints)
  - Concierge Service (5 endpoints)
- Webhook documentation
- Rate limiting
- Pagination
- Common error messages

**When to use:** Building integrations or calling APIs

---

### 4. **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production Deployment
**What it covers:**
- Deployment architecture (local/production/K8s)
- Docker deployment
- Kubernetes deployment (complete manifests)
  - Namespace, ConfigMap, Secrets
  - PostgreSQL StatefulSet
  - Redis Deployment
  - 9 Microservices
  - Kong API Gateway
  - Ingress configuration
- CI/CD pipeline (GitHub Actions)
- Monitoring & logging
- Security best practices
- Rollback & updates
- Backup & disaster recovery
- Troubleshooting

**When to use:** Setting up production environment or Kubernetes

---

### 5. **[SECURITY.md](SECURITY.md)** - Security Deep Dive
**What it covers:**
- Security architecture diagram
- Encryption strategy (at-rest and in-transit)
- Key management
- Authentication & authorization
  - JWT token flow
  - JWT structure
  - Password security
  - Password reset flow
- **PCI-DSS Level 1 Compliance**
  - Payment data flow
  - Tokenization model
  - Compliance checklist
- **GDPR Compliance**
  - Data deletion (right to be forgotten)
  - Data export (portability)
  - Privacy controls
  - Audit logging (7-year retention)
- **OWASP Top 10 Controls**
  - Injection prevention
  - Broken authentication
  - Sensitive data exposure
  - XML/XXE prevention
  - Broken access control
  - Security misconfiguration
  - XSS prevention
  - Insecure deserialization
  - Known vulnerabilities
  - Logging & monitoring
- Rate limiting
- Security headers
- Dependency scanning
- Security checklist

**When to use:** Implementing security features or audit

---

### 6. **[TESTING.md](TESTING.md)** - Testing Strategy
**What it covers:**
- Testing strategy overview
- **Unit Tests (Jest)**
  - Setup
  - Example tests (Auth service)
  - Running tests
- **Integration Tests (Supertest)**
  - Example tests (Auth controller)
  - Running integration tests
- **E2E Tests (Docker Compose)**
  - Complete booking workflow
  - Running E2E tests
- **Load Testing (k6)**
  - Setup
  - Load test scripts
  - Running load tests
  - Expected results
- **Security Testing (OWASP ZAP)**
  - Setup
  - Automated scanning
  - Vulnerabilities checked
- Testing best practices
  - Coverage targets
  - Test organization
  - Test fixtures
  - CI/CD integration
- Testing checklist

**When to use:** Writing tests or verifying code quality

---

### 7. **[DEVELOPMENT.md](DEVELOPMENT.md)** - Development Setup
**What it covers:**
- Prerequisites
- Project setup
- Directory structure
- Running services
- Environment variables
- Adding new features
- Git workflow
- Common issues

**When to use:** Setting up development environment

---

### 8. **[.env.example](infra/docker/.env.example)** - Environment Variables
**What it covers:**
- Node environment
- Database configuration
- Redis configuration
- RabbitMQ configuration
- JWT & security secrets
- Payment gateway credentials
- Third-party service keys
- CORS origins
- Service URLs
- Logging configuration

**When to use:** Configuring environment for local/production

---

## 📋 Quick Navigation Guide

### By Role

#### **New Developer**
1. Start with [README.md](README.md)
2. Read [DEVELOPMENT.md](DEVELOPMENT.md)
3. Follow [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
4. Reference [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

#### **Backend Developer**
1. Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
2. Check [TESTING.md](TESTING.md)
3. Study [SECURITY.md](SECURITY.md)
4. Reference service implementations in [services/](services/)

#### **DevOps Engineer**
1. Start with [DEPLOYMENT.md](DEPLOYMENT.md)
2. Review [SECURITY.md](SECURITY.md) (deployment section)
3. Check [Makefile](Makefile) for commands
4. Reference [infra/kubernetes/](infra/kubernetes/) manifests

#### **QA/Tester**
1. Read [TESTING.md](TESTING.md)
2. Reference [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
3. Check [SECURITY.md](SECURITY.md) (OWASP section)
4. Review [Makefile](Makefile) for test commands

#### **Security Engineer**
1. Read [SECURITY.md](SECURITY.md) (entire document)
2. Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md) (authentication section)
3. Check [TESTING.md](TESTING.md) (security testing section)
4. Reference security implementations in [shared/security/](shared/security/)

#### **System Administrator**
1. Read [DEPLOYMENT.md](DEPLOYMENT.md)
2. Review [infra/docker/docker-compose.yml](infra/docker/docker-compose.yml)
3. Check [infra/kubernetes/](infra/kubernetes/) for K8s setup
4. Reference [Makefile](Makefile) for operations

---

### By Task

#### **Setting Up Local Development**
→ [DEVELOPMENT.md](DEVELOPMENT.md) + [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

#### **Calling an API**
→ [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

#### **Deploying to Production**
→ [DEPLOYMENT.md](DEPLOYMENT.md) + [SECURITY.md](SECURITY.md)

#### **Implementing a Feature**
→ [QUICK_REFERENCE.md](QUICK_REFERENCE.md) (development workflow) + specific service

#### **Writing Tests**
→ [TESTING.md](TESTING.md)

#### **Securing the Application**
→ [SECURITY.md](SECURITY.md) + [TESTING.md](TESTING.md) (security tests)

#### **Troubleshooting Issues**
→ [QUICK_REFERENCE.md](QUICK_REFERENCE.md) (troubleshooting) + [README.md](README.md) (FAQ)

#### **Configuring Environment**
→ [.env.example](infra/docker/.env.example) + [DEVELOPMENT.md](DEVELOPMENT.md)

#### **Understanding Database**
→ [database/schema.sql](database/schema.sql) + [README.md](README.md) (database schema section)

#### **Monitoring & Logging**
→ [DEPLOYMENT.md](DEPLOYMENT.md) (monitoring section)

---

## 🏗️ Architecture References

### Microservices Architecture

| Service | Port | Key Links |
|---------|------|-----------|
| **auth-service** | 3001 | [API Docs](API_DOCUMENTATION.md#auth-service-port-3001) \| [Impl](services/auth-service/) |
| **user-service** | 3002 | [API Docs](API_DOCUMENTATION.md#user-service-port-3002) \| [Impl](services/user-service/) |
| **wallet-service** | 3003 | [API Docs](API_DOCUMENTATION.md#wallet-service-port-3003) \| [Impl](services/wallet-service/) |
| **search-service** | 3004 | [API Docs](API_DOCUMENTATION.md#search-service-port-3004) \| [Impl](services/search-service/) |
| **booking-service** | 3005 | [API Docs](API_DOCUMENTATION.md#booking-service-port-3005) \| [Impl](services/booking-service/) |
| **payment-service** | 3006 | [API Docs](API_DOCUMENTATION.md#payment-service-port-3006) \| [SECURITY](SECURITY.md#4-pci-dss-level-1-compliance) |
| **notification-service** | 3007 | [API Docs](API_DOCUMENTATION.md#notification-service-port-3007) \| [Impl](services/notification-service/) |
| **subscription-service** | 3008 | [API Docs](API_DOCUMENTATION.md#subscription-service-port-3008) \| [Impl](services/subscription-service/) |
| **concierge-service** | 3009 | [API Docs](API_DOCUMENTATION.md#concierge-service-port-3009) \| [Impl](services/concierge-service/) |

---

## 📁 File Organization

```
Documentation Files:
├── README.md                      ← Main overview (START HERE)
├── QUICK_REFERENCE.md             ← Daily reference guide
├── API_DOCUMENTATION.md           ← Complete API reference
├── DEPLOYMENT.md                  ← Production deployment
├── SECURITY.md                    ← Security implementation
├── TESTING.md                     ← Testing strategy
├── DEVELOPMENT.md                 ← Development setup
├── DOCUMENTATION_INDEX.md          ← This file

Code Files:
├── services/                      ← 9 microservices
├── apps/mobile/                   ← React Native frontend
├── shared/                        ← Shared libraries
├── infra/                         ← Docker & Kubernetes
└── database/                      ← SQL schema

Config Files:
├── package.json                   ← Dependencies
├── tsconfig.json                  ← TypeScript config
├── Makefile                       ← Development commands
└── infra/docker/.env.example      ← Environment variables
```

---

## 🔍 Finding Information

### "I need to..."

**...understand the project**
→ [README.md](README.md) → [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

**...call an API**
→ [API_DOCUMENTATION.md](API_DOCUMENTATION.md) → [QUICK_REFERENCE.md](QUICK_REFERENCE.md) (authentication)

**...add a new endpoint**
→ [QUICK_REFERENCE.md](QUICK_REFERENCE.md) (development workflow) → [TESTING.md](TESTING.md)

**...deploy to production**
→ [DEPLOYMENT.md](DEPLOYMENT.md) → [SECURITY.md](SECURITY.md)

**...make it secure**
→ [SECURITY.md](SECURITY.md) → [TESTING.md](TESTING.md) (security testing)

**...write tests**
→ [TESTING.md](TESTING.md)

**...fix a bug**
→ [QUICK_REFERENCE.md](QUICK_REFERENCE.md) (troubleshooting) → Error logs

**...understand the database**
→ [database/schema.sql](database/schema.sql) + [README.md](README.md) (database schema)

**...configure something**
→ [infra/docker/.env.example](infra/docker/.env.example) → [DEVELOPMENT.md](DEVELOPMENT.md)

**...learn about a service**
→ [README.md](README.md) (services table) → [API_DOCUMENTATION.md](API_DOCUMENTATION.md) → Service implementation

---

## 📞 Quick Links

### Documentation
- [Project README](README.md)
- [API Reference](API_DOCUMENTATION.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Security Guide](SECURITY.md)
- [Testing Guide](TESTING.md)
- [Development Setup](DEVELOPMENT.md)
- [Quick Reference](QUICK_REFERENCE.md)

### Code
- [Services](services/)
- [Mobile App](apps/mobile/)
- [Shared Libraries](shared/)
- [Docker Config](infra/docker/)
- [Database Schema](database/schema.sql)

### Configuration
- [Environment Template](infra/docker/.env.example)
- [Docker Compose](infra/docker/docker-compose.yml)
- [Dockerfile](infra/docker/Dockerfile)
- [Makefile](Makefile)

---

## 🎓 Learning Path

### For Complete Understanding (2-3 hours)
1. [README.md](README.md) (20 min)
2. [QUICK_REFERENCE.md](QUICK_REFERENCE.md) (20 min)
3. [API_DOCUMENTATION.md](API_DOCUMENTATION.md) (40 min)
4. [SECURITY.md](SECURITY.md) (30 min)
5. [DEPLOYMENT.md](DEPLOYMENT.md) (30 min)

### For Quick Start (30 minutes)
1. [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
2. [DEVELOPMENT.md](DEVELOPMENT.md)
3. [Makefile](Makefile) commands

### For Security Focus (1 hour)
1. [SECURITY.md](SECURITY.md)
2. [API_DOCUMENTATION.md](API_DOCUMENTATION.md) (authentication section)
3. [TESTING.md](TESTING.md) (security testing)

### For DevOps/Deployment (1.5 hours)
1. [DEPLOYMENT.md](DEPLOYMENT.md)
2. [infra/kubernetes/](infra/kubernetes/) manifests
3. [SECURITY.md](SECURITY.md) (deployment section)

---

## 📊 Documentation Statistics

| Document | Pages | Topics | Time |
|----------|-------|--------|------|
| README.md | 8 | Architecture, setup, API summary | 20 min |
| QUICK_REFERENCE.md | 6 | Daily reference, commands, workflow | 15 min |
| API_DOCUMENTATION.md | 20 | Complete API for 9 services | 1 hour |
| DEPLOYMENT.md | 12 | Docker, K8s, CI/CD, monitoring | 45 min |
| SECURITY.md | 15 | Encryption, auth, PCI-DSS, GDPR, OWASP | 1 hour |
| TESTING.md | 10 | Unit, integration, E2E, load, security | 45 min |
| DEVELOPMENT.md | 5 | Setup, structure, workflow | 15 min |

**Total**: 76 pages, 700+ minutes of documentation

---

## 🔄 Documentation Updates

Documentation is kept in sync with code. Each file links to relevant source code:
- API docs reference service implementations
- Security docs reference security classes
- Deployment docs reference Kubernetes manifests
- Testing docs include real examples

---

## 📝 How to Use This Index

1. **First time?** → Start with [README.md](README.md)
2. **Need quick help?** → Use the "By Task" section above
3. **Looking for specifics?** → Use the "Quick Links" section
4. **Want to learn deeply?** → Follow a "Learning Path"
5. **Can't find something?** → Use Ctrl+F to search

---

## ✅ Documentation Checklist

This project has complete documentation covering:
- ✅ Project overview and architecture
- ✅ All 9 services with APIs
- ✅ Complete authentication flow
- ✅ Database schema with relationships
- ✅ Security implementation (PCI-DSS, GDPR, OWASP)
- ✅ Testing strategy (unit, integration, E2E, security)
- ✅ Docker containerization
- ✅ Kubernetes deployment
- ✅ CI/CD pipeline
- ✅ Development setup
- ✅ Troubleshooting guide
- ✅ Quick reference guide
- ✅ Environment configuration

---

## 🤝 Contributing to Documentation

When updating code:
1. Update relevant documentation files
2. Add examples to API_DOCUMENTATION.md if endpoints change
3. Update SECURITY.md if security changes
4. Update TESTING.md if test approach changes
5. Keep QUICK_REFERENCE.md current

---

**Last Updated**: 2024

For the latest documentation, see individual files above. Each is self-contained and linked to others.
