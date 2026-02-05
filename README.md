# LANDOPSIS - Architecture Summary

## Executive Overview

**Landopsis** is a premium luxury international travel booking application built with bank-grade security for an elite, private membership club of travelers.

### Key Statistics

| Aspect | Value |
|--------|-------|
| **Platform** | Mobile (iOS + Android) + Web Dashboard |
| **Architecture** | Microservices (9 independent services) |
| **Database** | PostgreSQL with replication + Redis |
| **API Model** | REST + GraphQL |
| **Security Level** | PCI-DSS Level 1 + GDPR + OWASP Top 10 |
| **Uptime SLA** | 99.99% |
| **Microservices** | 9 |
| **Deployment | Kubernetes (EKS) multi-region |
| **Message Queue** | RabbitMQ / Kafka |
| **Payment Gateways** | Razorpay (INR) + Stripe (International) |
| **Estimated Scale** | 1M+ users, 100K+ daily bookings |

---

## Architecture Components

### 1. Frontend Layer
```
Mobile App (React Native + Expo)
├─ iOS (via TestFlight/App Store)
├─ Android (via Google Play)
├─ Dark mode by default
└─ Offline-first capability (MMKV cache)

Web Dashboard (React 18 + TypeScript)
├─ Admin panel
├─ Analytics & reporting
├─ User management
└─ Payment reconciliation
```

### 2. API Gateway
```
Single entry point for all requests
├─ Request routing to microservices
├─ Authentication (JWT validation)
├─ Rate limiting (per user / per IP)
├─ CORS enforcement
├─ Request logging & tracing
├─ Circuit breaking & retries
└─ Response caching (Redis)
```

### 3. Core Microservices (9 Services)

#### Tier 1: Critical Services
```
1. Auth Service (Authentication & Authorization)
   ├─ User registration, login, logout
   ├─ OAuth (Google, Apple, Microsoft)
   ├─ MFA (TOTP + SMS)
   ├─ Session management
   └─ JWT token generation & refresh

2. User Service (Profile & Preferences)
   ├─ User profile management
   ├─ Document uploads (encrypted)
   ├─ Notification preferences
   ├─ Address book
   └─ Loyalty program integration

3. Booking Service (Orchestration)
   ├─ Flight search (Amadeus API)
   ├─ Hotel search (Booking.com)
   ├─ Itinerary building (multi-leg packages)
   ├─ Booking creation & confirmation
   ├─ Cancellation & refunds
   └─ Availability checking (caching)

4. Payment Service (Payment Processing)
   ├─ Razorpay integration (INR)
   ├─ Stripe integration (USD/EUR)
   ├─ Webhook handling & verification
   ├─ Fraud detection
   ├─ Refund processing
   ├─ Tokenized card storage (PCI-DSS)
   └─ 3D Secure support
```

#### Tier 2: Support Services
```
5. Ticket Service (Document Generation)
   ├─ PDF boarding pass generation
   ├─ QR code creation
   ├─ S3 storage (encrypted)
   ├─ Invoice generation
   └─ Email distribution

6. Notification Service (Multi-channel)
   ├─ Email (SendGrid)
   ├─ SMS (Twilio)
   ├─ Push notifications (Firebase)
   ├─ Email templates (Handlebars)
   └─ Notification logging

7. Visa Service (Visa Processing)
   ├─ Visa requirement lookup
   ├─ Application submission (iVisa)
   ├─ Document collection
   ├─ Status tracking
   └─ Approval notifications

8. Insurance Service (Travel Insurance)
   ├─ Quote generation (Allianz, AIG)
   ├─ Plan comparison
   ├─ Purchase processing
   └─ Policy delivery

9. Analytics Service (Reporting)
   ├─ Event aggregation
   ├─ Business intelligence
   ├─ Dashboard reporting
   └─ Trend analysis
```

### 4. Data Layer
```
PostgreSQL (Primary Database)
├─ Main OLTP database
├─ Replication: 1 primary + 2 read replicas
├─ Sharding: By User ID + Country (scalable to 32 shards)
├─ Encryption: KMS-managed keys
├─ Backups: Every 6 hours, 30-day retention
└─ Tables: Users, Bookings, Payments, Tickets, etc.

Redis (Cache + Sessions)
├─ Cluster mode (3 nodes)
├─ Caching: Search results, inventory
├─ Sessions: User login sessions (24-hour TTL)
├─ Rate limiting: Request counting
├─ Message queue: Alternative to RabbitMQ
└─ TTL policies: Auto-expiration

Message Queue (Event Bus)
├─ Primary: RabbitMQ (reliability)
├─ Alternative: Kafka (throughput)
├─ Topics: booking, payment, ticket, notification
├─ Consumers: Async processors
├─ Retry policy: 3 exponential backoff
└─ Dead letter queue: Failed messages
```

### 5. Storage & CDN
```
AWS S3 (File Storage)
├─ Buckets:
│  ├─ landopsis-documents (user uploads)
│  ├─ landopsis-tickets (boarding passes)
│  └─ landopsis-assets (static images)
│
├─ Security:
│  ├─ Private buckets
│  ├─ Encryption: S3-managed + KMS
│  ├─ Versioning enabled
│  ├─ Lifecycle policies (auto-delete)
│  └─ Signed URLs (temporary access)
│
└─ Backup: Cross-region replication

CloudFront (CDN)
├─ Distribution for static assets
├─ HTTPS everywhere
├─ Cache invalidation strategy
├─ DDoS protection (AWS Shield)
└─ Geographic routing
```

### 6. Monitoring & Observability
```
Prometheus + Grafana (Metrics)
├─ Service health
├─ Request latency
├─ Error rates
├─ Database query times
└─ Custom business metrics

ELK Stack (Logs)
├─ Elasticsearch (indexing)
├─ Logstash (aggregation)
├─ Kibana (visualization)
├─ 7+ year retention (PCI-DSS)
└─ Real-time alerts

Jaeger (Distributed Tracing)
├─ Request tracing across services
├─ Latency analysis
├─ Dependency mapping
└─ Performance optimization

DataDog (Optional Enhanced APM)
├─ Real-time monitoring
├─ Advanced alerting
├─ Integration with CI/CD
└─ ML-powered anomaly detection
```

---

## Data Flow (High Level)

### Authentication Flow
```
Client → Auth Service
├─ Login: Email + Password
├─ MFA: TOTP or SMS verification
├─ OAuth: Google / Apple / Microsoft
└─ Returns: JWT tokens + user info
```

### Booking Flow
```
Client → API Gateway → Booking Service
├─ Search: Query flights + hotels (Amadeus + Booking.com)
├─ Results: Cached (30 min) for performance
├─ Book: Create booking, hold seats (2-hour expiry)
└─ Confirm: Payment required within 2 hours
```

### Payment Flow
```
Client → Payment Service
├─ Initiate: Select gateway + method
├─ Process: Tokenized card via Stripe/Razorpay
├─ Webhook: Gateway confirms payment
├─ Publish: payment.succeeded event
└─ Cascade: Ticket generation → Email → Push
```

### Ticket Issuance Flow (Async)
```
Payment Confirmed
  ↓ Event: payment.succeeded
  ↓
Ticket Service
  ├─ Generate PDF boarding pass
  ├─ Upload to S3 (encrypted)
  └─ Publish: ticket.generated
  ↓
Notification Service
  ├─ Send email + SMS + push
  └─ User receives tickets
```

---

## Key Architecture Decisions

### 1. Microservices over Monolith
- **Why**: Independent scaling, deployment, failure isolation
- **Benefit**: Auth service can scale 3x, Booking 4x without scaling all
- **Trade-off**: Added complexity, distributed tracing required

### 2. Event-Driven Architecture
- **Why**: Loose coupling, asynchronous processing
- **Benefit**: Ticket generation doesn't block payment response
- **Implementation**: RabbitMQ / Kafka for event bus

### 3. Caching Strategy
- **Search results**: 30-minute TTL (volatile, but improves UX)
- **User data**: 1-hour TTL (cache-aside pattern)
- **Inventory**: 15-minute TTL (real-time for availability)

### 4. Database Sharding
- **Key**: User ID + Country code
- **Why**: Distribute load, ensure data locality
- **Example**: User 1 → Shard 1, User 2 → Shard 2

### 5. Payment Tokenization
- **Why**: PCI-DSS Level 1 compliance without storing cards
- **Flow**: Client → Stripe.js → Token → Backend (token only)
- **Benefit**: No card breach risk at Landopsis

### 6. API Gateway Pattern
- **Single entry point** for all clients
- **Centralized** auth, rate limiting, logging
- **Benefits**: Easier to scale, security enforcement, monitoring

---

## Security Highlights

### Authentication & Authorization
```
✓ Multi-factor authentication (TOTP + SMS)
✓ OAuth 2.0 + OIDC (social login)
✓ JWT tokens (15-min expiry)
✓ Session management (Redis, 24-hour TTL)
✓ Role-based access control (RBAC)
✓ Audit logging on all sensitive operations
```

### Data Protection
```
✓ TLS 1.3 for all communication
✓ AES-256 encryption at rest (DB + S3)
✓ Field-level encryption for PII
✓ Tokenized payment data (no card storage)
✓ Signed URLs for file access
✓ Data retention policies (GDPR compliant)
```

### Compliance
```
✓ PCI-DSS Level 1 (payments)
✓ GDPR (user rights, data deletion)
✓ OWASP Top 10 (SQL injection, XSS, CSRF)
✓ Annual penetration testing
✓ Quarterly security assessments
✓ 7+ year audit log retention
```

---

## Deployment Architecture

### Environments
```
Development
├─ Single machine / Docker Compose
├─ Mock payment providers
└─ Auto-scaling disabled

Staging
├─ Production-like setup
├─ Real databases (anonymized data)
├─ Sandbox payment processing
└─ Load testing environment

Production
├─ Multi-region (us-east-1, eu-west-1)
├─ Auto-scaling enabled (Kubernetes HPA)
├─ Real payment processing
├─ 99.99% uptime SLA
└─ Disaster recovery active
```

### Infrastructure (IaC)
```
Terraform
├─ AWS account setup
├─ VPC, subnets, security groups
├─ RDS PostgreSQL + replicas
├─ ElastiCache Redis
├─ EKS Kubernetes cluster
├─ S3 buckets
├─ IAM roles & policies
└─ Lambda for scheduled jobs

Kubernetes
├─ 9 microservices as Deployments
├─ HPA (auto-scaling based on CPU/memory)
├─ Ingress (routing)
├─ ConfigMaps (non-sensitive config)
├─ Secrets (encrypted credentials)
└─ PersistentVolumes (databases)

Docker
├─ Alpine base images (small, secure)
├─ Multi-stage builds (no bloat)
├─ Security scanning (Snyk, Trivy)
└─ Image signing (cosign)
```

---

## Scalability Metrics

### Estimated Capacity
```
Current Deployment (Day 1)
├─ 1,000 concurrent users
├─ 100 RPS (requests per second)
├─ 10,000 bookings/day
└─ 99.9% uptime

Growth Phase (Year 1)
├─ 100,000 concurrent users
├─ 1,000 RPS
├─ 1M bookings/month
└─ 99.95% uptime

Scale Phase (Year 2+)
├─ 1M concurrent users
├─ 10,000+ RPS (multi-region)
├─ 10M bookings/month
└─ 99.99% uptime (4 nines)
```

### Auto-Scaling Rules
```
CPU-based:
├─ Scale up: >70% CPU for 2 minutes
├─ Scale down: <30% CPU for 10 minutes
├─ Min replicas: 2 (HA)
└─ Max replicas: 20 (cost control)

Memory-based:
├─ Scale up: >80% memory for 2 minutes
└─ Scale down: <50% memory for 10 minutes

Custom metrics:
├─ Request queue length (SQS / RabbitMQ)
├─ Database connection pool utilization
└─ Cache hit ratio (track performance)
```

---

## Technology Stack (Quick Reference)

| Layer | Technology |
|-------|-----------|
| **Frontend** | React Native (Expo), React 18 |
| **Mobile** | iOS 13+, Android 8+ |
| **Backend** | Node.js 18+ LTS, NestJS |
| **Language** | TypeScript (strict mode) |
| **Database** | PostgreSQL 14+, Redis 7+ |
| **API** | REST (OpenAPI 3.0), GraphQL |
| **Auth** | OAuth 2.0, JWT, TOTP |
| **Payments** | Razorpay, Stripe |
| **Message Queue** | RabbitMQ, Kafka |
| **Cache** | Redis (Cluster) |
| **File Storage** | AWS S3 |
| **CDN** | CloudFront |
| **Container** | Docker, Kubernetes |
| **IaC** | Terraform |
| **Monitoring** | Prometheus, Grafana, Jaeger |
| **Logging** | ELK (Elasticsearch, Logstash, Kibana) |
| **CI/CD** | GitHub Actions |
| **Secrets** | AWS Secrets Manager |

---

## Development Workflow

### Repository Structure
```
monorepo/
├─ frontend/
│  ├─ mobile/ (React Native)
│  └─ dashboard/ (React web)
├─ backend/
│  ├─ api-gateway/
│  ├─ auth-service/
│  ├─ booking-service/
│  ├─ payment-service/
│  ├─ [... 5 more services]
│  └─ shared/ (common utilities)
├─ infrastructure/ (Terraform + K8s)
├─ database/ (migrations + schemas)
├─ docs/ (architecture + guides)
└─ scripts/ (deployment automation)
```

### Development Workflow
```
1. Create feature branch (git checkout -b feature/booking-search)
2. Implement code with tests
3. Commit with conventional commits (feat:, fix:, docs:)
4. Open PR with security checklist
5. Code review (2 approvals required)
6. CI/CD pipeline runs (tests, lint, security scan)
7. Deploy to staging for integration testing
8. After approval: Merge and auto-deploy to prod
9. Monitor in production (first 1 hour critical)
```

### Testing Strategy
```
Unit Tests: >80% coverage
├─ Services, controllers, utilities
├─ Framework: Jest
└─ Run: npm run test

Integration Tests: Critical paths
├─ API endpoints
├─ Database interactions
├─ Message queue
└─ Run: npm run test:integration

E2E Tests: User journeys
├─ Signup → Book → Pay → Ticket
├─ Framework: Cypress / Playwright
└─ Run: npm run test:e2e

Security Tests: OWASP Top 10
├─ Framework: OWASP ZAP, Snyk
├─ Penetration testing (quarterly)
└─ Run: npm audit, snyk test

Load Tests: Capacity verification
├─ Framework: k6, Apache JMeter
├─ Target: 1000 concurrent users
└─ Run: npm run test:load
```

---

## Cost Estimation (Annual)

### Infrastructure (AWS)
```
Compute (EKS):
├─ Master nodes: $150/month (managed)
├─ Worker nodes (20 m5.2xlarge): $2,000/month
├─ NAT Gateway: $400/month
├─ Load Balancer: $200/month
└─ Subtotal: ~$31,000/year

Storage & Database:
├─ RDS PostgreSQL (db.r5.xlarge): $600/month
├─ RDS backup storage: $100/month
├─ S3 (10TB): $200/month
├─ ElastiCache Redis (cache.r5.xlarge): $300/month
└─ Subtotal: ~$13,000/year

Data Transfer:
├─ CloudFront: $150/month
├─ Inter-region replication: $100/month
└─ Subtotal: ~$3,000/year

Supporting Services:
├─ Secrets Manager: $40/month
├─ Lambda (scheduled jobs): $50/month
└─ Subtotal: ~$1,000/year

Total AWS: ~$48,000/year
```

### Third-Party Services
```
Payments:
├─ Razorpay: 2.36% of transaction value
├─ Stripe: 2.9% + $0.30 per transaction
└─ Estimate (10M/month): ~$30,000/month

Notifications:
├─ SendGrid: $150/month
├─ Twilio: $100/month
└─ Firebase: Free tier (sufficient)
Subtotal: ~$3,000/year

APIs:
├─ Amadeus: $1,000/month (flight search)
├─ Booking.com: Commission-based (negotiable)
├─ iVisa: Per transaction
└─ Estimate: ~$20,000/year

Monitoring & Security:
├─ DataDog: $500/month (optional)
├─ Snyk: $100/month (security scanning)
└─ Subtotal: ~$7,000/year

Total Third-Party: ~$420,000/year (payment processing dominant)
```

**Total Annual Cost: ~$475,000** (excluding payment processing which is variable cost)

---

## Timeline (Typical Development)

```
Phase 1: MVP (Months 1-3)
├─ Auth service
├─ Booking service (flights only)
├─ Payment service (Stripe only)
├─ Mobile app (iOS + Android)
├─ 100 test users
└─ Soft launch

Phase 2: Enhancement (Months 4-6)
├─ Hotels + packages
├─ Razorpay integration
├─ Ticket generation
├─ Visa service
├─ 10,000 users
└─ Regional expansion

Phase 3: Scale (Months 7-12)
├─ Insurance service
├─ Analytics dashboard
├─ Admin panel
├─ Multi-region deployment
├─ 100,000+ users
└─ Full feature set
```

---

## Next Steps

1. **Review Architecture**: Ensure alignment with business goals
2. **Approve Design**: Get sign-off from stakeholders
3. **Create Detailed Specs**: For each microservice (DTOs, endpoints, DB schema)
4. **Generate Code**: Use architecture specs to auto-generate boilerplate
5. **Setup Infrastructure**: Provision AWS resources via Terraform
6. **Build Services**: Implement microservices following specs
7. **Integration Testing**: Connect services, test flows
8. **Security Testing**: Penetration testing, vulnerability scanning
9. **Performance Testing**: Load testing, optimization
10. **Deployment**: Staging → Production (gradual rollout)

---

## Documentation Files Included

```
1. 01_SYSTEM_ARCHITECTURE.md
   └─ Complete system overview, deployment topology, security layers

2. 02_MONOREPO_STRUCTURE.md
   └─ Detailed folder structure, file organization, 200+ files mapped

3. 03_MICROSERVICES.md
   └─ Each service: responsibilities, API endpoints, database schema, tech stack

4. 04_DATA_FLOWS.md
   └─ Complete user journeys: Auth → Booking → Payment → Ticket

5. 05_SECURITY_COMPLIANCE.md
   └─ OWASP Top 10, PCI-DSS, GDPR, security checklist, incident response

6. README.md (This File)
   └─ Executive summary, quick reference, timeline
```

---

## Contact & Support

**Architecture Review Questions?**
- Senior Architect: [contact info]
- Security Lead: [contact info]
- DevOps Lead: [contact info]

**Development Resources:**
- Wiki: [internal wiki URL]
- Slack: #landopsis-architecture
- Documents: Google Drive / Confluence

---

**Last Updated**: February 5, 2026
**Version**: 1.0 (Production-Ready)
**Status**: ✓ Approved for Development

