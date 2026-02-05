# LANDOPSIS - System Architecture Documentation

## 1. OVERALL SYSTEM ARCHITECTURE

### High-Level Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Mobile)                        │
│  ┌─────────────────────┬───────────────────────┬──────────────┐ │
│  │ iOS (React Native)  │ Android (React Native)│ Web Dashboard│ │
│  │     via Expo        │     via Expo          │  (React)     │ │
│  └─────────────────────┴───────────────────────┴──────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
        ┌─────────────────────────────────────────────────────┐
        │         API GATEWAY + Load Balancer                 │
        │    (AWS ALB / Nginx / Kong / AWS API Gateway)      │
        │  - Rate limiting (500 req/min per user)            │
        │  - DDoS protection                                  │
        │  - Request validation & compression                │
        └─────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ↓                     ↓                     ↓
    ┌────────────┐     ┌────────────┐     ┌────────────┐
    │  Auth      │     │  Booking   │     │  Payment   │
    │ Service    │     │  Service   │     │  Service   │
    └────────────┘     ┌────────────┘     └────────────┘
        │              │ (orchestrates        │
        │              │  sub-services)       │
        │              │                      │
        ├──────────┐   │                      ├────────────┐
        │          │   │                      │            │
        ↓          ↓   ↓                      ↓            ↓
    ┌────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
    │User    │ │Itinerary │ │Inventory │ │Razorpay  │ │ Stripe   │
    │Service │ │Service   │ │Service   │ │Adapter   │ │ Adapter  │
    └────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
        │          │          │              │            │
        └──────────┴──────────┴──────────────┴────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ↓                     ↓                     ↓
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │ PostgreSQL   │  │    Redis     │  │   Message    │
    │  (Primary DB)│  │   (Cache +   │  │   Queue      │
    │              │  │   Sessions)  │  │  (RabbitMQ/  │
    │ Replication: │  │              │  │   Kafka)     │
    │ - Main       │  │ Cluster:     │  │              │
    │ - Replica 1  │  │ - Primary    │  │ For async:   │
    │ - Replica 2  │  │ - Replica 1  │  │ - Payments   │
    │              │  │ - Replica 2  │  │ - Ticketing  │
    │ Sharding:    │  │              │  │ - Emails     │
    │ - By User ID │  │ TTL Policies │  │ - Analytics  │
    │ - By Country │  │ - 24hr users │  │              │
    │              │  │ - 7d booking │  │              │
    └──────────────┘  └──────────────┘  └──────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ↓                     ↓                     ↓
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │ AWS S3       │  │   Vault      │  │  CDN         │
    │ (Document    │  │ (Secrets)    │  │ (CloudFront) │
    │  Storage)    │  │              │  │              │
    │              │  │ - API Keys   │  │ - Static     │
    │ - Passports  │  │ - JWT Seeds  │  │   Assets     │
    │ - Visas      │  │ - DB Creds   │  │ - Images     │
    │ - Insurance  │  │ - Encryption │  │              │
    │ - Invoices   │  │   Keys       │  │              │
    └──────────────┘  └──────────────┘  └──────────────┘
```

### Architecture Principles
1. **Microservices**: Independent, deployable services per domain
2. **Event-Driven**: Async communication via message queues
3. **API-First**: RESTful + GraphQL endpoints
4. **Security-First**: Zero-trust, encryption everywhere
5. **Scalability**: Horizontal scaling, multi-region ready
6. **Observability**: Centralized logging, tracing, monitoring

---

## 2. DEPLOYMENT TOPOLOGY

### Infrastructure Stack
- **Cloud Provider**: AWS (primary) / GCP (multi-region option)
- **Container Orchestration**: Kubernetes (EKS) or Docker Swarm
- **CI/CD**: GitHub Actions / GitLab CI
- **IaC**: Terraform / CloudFormation
- **Monitoring**: Prometheus + Grafana + DataDog
- **Logging**: ELK Stack (Elasticsearch + Logstash + Kibana)
- **APM**: New Relic / Datadog / Jaeger

### Environment Strategy
```
Development (dev)
├─ Shared infrastructure
├─ Auto-scaling disabled
└─ Mock payment providers

Staging (staging)
├─ Production-like setup
├─ Real DB replicas
├─ Sandbox payment processing
└─ Load testing environment

Production (prod)
├─ Multi-region deployment
├─ Auto-scaling enabled
├─ Real payment processing
├─ Disaster recovery active
└─ 99.99% uptime SLA
```

### Database Replication Strategy
```
Primary Database (Write)
├─ Replica 1 (Read, Primary Region)
├─ Replica 2 (Read, Secondary Region - async)
└─ Replica 3 (Analytics, Read-only)

Sharding Strategy:
- Shard Key: User ID + Country Code
- Shard Count: 8 initial (easily extensible to 16, 32)
- Rebalancing: Zero-downtime via migration services
```

---

## 3. SECURITY ARCHITECTURE

### Defense Layers (Zero-Trust Model)
```
Layer 1: Network
├─ WAF (AWS WAF / Cloudflare)
├─ DDoS Protection (AWS Shield)
├─ VPC with private subnets
└─ Network segmentation by service

Layer 2: API Gateway
├─ Rate limiting (per user, per IP)
├─ Request signing (AWS SigV4)
├─ TLS 1.3 enforcement
└─ CORS strict policies

Layer 3: Authentication
├─ OAuth 2.0 + OIDC (Google, Apple, Microsoft)
├─ MFA (TOTP + SMS)
├─ Session management (Redis-backed)
└─ Token rotation every 15 minutes

Layer 4: Authorization
├─ Role-Based Access Control (RBAC)
├─ Attribute-Based Access Control (ABAC)
├─ Policy-based access decisions
└─ Audit logging on all access

Layer 5: Data Protection
├─ AES-256 encryption at rest
├─ TLS 1.3 in transit
├─ Field-level encryption for PII
├─ Tokenization for payment data
└─ Database encryption (AWS RDS encryption)

Layer 6: Application
├─ Input validation & sanitization
├─ SQL injection prevention (parameterized queries)
├─ XSS prevention (CSP headers)
├─ CSRF protection (SameSite cookies)
└─ Dependency scanning (Dependabot)

Layer 7: Monitoring
├─ Real-time security alerts
├─ Intrusion detection (IDS/IPS)
├─ Log aggregation & SIEM
├─ Automated incident response
└─ Security audit trails
```

### Payment Data Security (PCI-DSS Level 1)
```
Payment Flow (PCI-Compliant)
├─ Client collects: Never touches raw card data
├─ Tokenization: Via Stripe.js / Razorpay.js
├─ Backend processes: Only tokens, never raw data
├─ Encryption: AES-256 for stored tokens
├─ Isolation: Payment service in separate VPC
└─ Audit: Every transaction logged & encrypted

Compliance Checklist:
✓ No storage of full PAN (Primary Account Number)
✓ No storage of CVV
✓ TLS 1.3 for all transmission
✓ Regular penetration testing
✓ Quarterly security assessments
✓ Encrypted audit logs (7+ years retention)
```

---

## 4. EXTERNAL INTEGRATIONS

### Payment Gateways
```
Razorpay (India)
├─ Primary for INR transactions
├─ Webhook listener with signature verification
├─ Retry logic (3 exponential backoff attempts)
├─ Settlement: 24-48 hours to bank account
└─ Support: Payment links, subscriptions, route optimization

Stripe (International)
├─ Primary for USD/EUR/GBP transactions
├─ Webhook listener with idempotency keys
├─ 3D Secure for higher-value transactions
├─ Settlement: Daily to linked bank account
└─ Support: Connected accounts for partner payouts
```

### Third-Party APIs
```
Airlines (GDS Integration)
├─ Amadeus API (Flight search, booking, ticketing)
├─ Sabre API (Fallback provider)
└─ Connection: Direct SFTP for batch feeds

Hotels & Accommodation
├─ Booking.com Affiliate API
├─ Expedia Affiliate Network
└─ Direct B2B integrations with luxury hotel chains

Visa/Document Services
├─ iVisa API (Visa processing, tracking)
├─ TravelDocs API (Document collection)
└─ Government portals via web scraping (with permission)

Insurance Partners
├─ Allianz API (Travel insurance)
├─ AIG API (Premium coverage)
└─ Backup: Manual integration

SMS/Email Gateway
├─ Twilio (SMS, WhatsApp)
├─ SendGrid (Email transactional)
├─ Fallback: AWS SES
└─ Purpose: OTP, booking confirmations, alerts

Analytics & Monitoring
├─ Segment (Event tracking, CDP)
├─ Amplitude (User analytics)
├─ Mixpanel (Funnel analysis)
└─ Internal: Custom events to data warehouse

Geolocation & Maps
├─ Google Maps API (Distance, routes, weather)
├─ Mapbox (Rich mapping, offline support)
└─ IP2Location (User location detection)
```

---

## 5. TECHNOLOGY STACK SUMMARY

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React Native + Expo | Mobile (iOS/Android) |
| Web Dashboard | React 18 + TypeScript | Admin/User portal |
| Backend Runtime | Node.js (v18+ LTS) | API server |
| Framework | NestJS | Microservices framework |
| Database | PostgreSQL 14+ | Primary OLTP database |
| Cache/Session | Redis 7+ | Caching, sessions, real-time |
| Message Queue | RabbitMQ / Kafka | Async event processing |
| API Protocol | REST + GraphQL | Client communication |
| Authentication | OAuth 2.0 + JWT | Identity management |
| Secrets Management | AWS Secrets Manager / Vault | Credential storage |
| File Storage | AWS S3 | Documents, images |
| CDN | CloudFront / Cloudflare | Static asset delivery |
| Containerization | Docker | Microservice deployment |
| Orchestration | Kubernetes (EKS) | Container management |
| CI/CD | GitHub Actions | Automated deployment |
| Monitoring | Prometheus + Grafana | Metrics visualization |
| Logging | ELK Stack + Datadog | Log aggregation |
| APM | Datadog / New Relic | Performance monitoring |

