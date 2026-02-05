# LANDOPSIS - Visual Architecture Guide

## System Architecture at a Glance

### Tier 1: Client Layer
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  🍎 iOS App        🤖 Android App       💻 Web Dashboard       │
│  (React Native)    (React Native)       (React 18)             │
│                                                                 │
│  Dark Mode by Default | Navy + Gold UI | Luxury Design        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                        HTTPS / TLS 1.3
```

### Tier 2: API Gateway (Single Entry Point)
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  🚪 API GATEWAY                                                │
│                                                                 │
│  Functions:                                                     │
│  ✓ Request Routing (50+ endpoints)                            │
│  ✓ JWT Authentication (signature verification)                │
│  ✓ Rate Limiting (500 req/min per user)                       │
│  ✓ Request Validation & Transformation                        │
│  ✓ CORS Enforcement (whitelist origins)                       │
│  ✓ Request Logging (request IDs for tracing)                  │
│  ✓ Circuit Breaking (fallback on timeout)                     │
│  ✓ Response Caching (Redis, 30-min TTL)                       │
│                                                                 │
│  Load Balancer: AWS ALB                                        │
│  Replicas: 5 (auto-scaling based on CPU)                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Tier 3: Microservices (9 Independent Services)

#### Critical Path Services (High Traffic)
```
┌──────────────────────────────────────────────────────────────────────┐
│                     CRITICAL SERVICES (24/7)                         │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  🔐 Auth Service          📖 Booking Service      💳 Payment Service│
│  ├─ Login/Signup          ├─ Search flights/hotels ├─ Razorpay      │
│  ├─ OAuth (SSO)           ├─ Itinerary building    ├─ Stripe        │
│  ├─ MFA (TOTP + SMS)      ├─ Booking creation      ├─ Tokenization  │
│  ├─ JWT tokens            ├─ Price calculation     ├─ Webhooks      │
│  ├─ Session mgmt          ├─ Cancellation logic    ├─ Fraud detect  │
│  ├─ Audit logging         ├─ Cache (Redis)         ├─ Refunds       │
│  └─ 3 replicas            └─ 4 replicas            └─ 3 replicas    │
│                                                                      │
│  👤 User Service                                                     │
│  ├─ Profile management                                              │
│  ├─ Document uploads (S3)                                           │
│  ├─ Preferences (airlines, meals, etc)                              │
│  ├─ Address book                                                     │
│  └─ 2 replicas                                                       │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

#### Support Services (Async Processing)
```
┌──────────────────────────────────────────────────────────────────────┐
│               SUPPORT SERVICES (Background Workers)                  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  🎫 Ticket Service      📨 Notification Service  ✈️ Visa Service    │
│  ├─ PDF generation      ├─ Email (SendGrid)     ├─ Requirements    │
│  ├─ QR codes            ├─ SMS (Twilio)         ├─ Applications    │
│  ├─ Boarding passes     ├─ Push (Firebase)      ├─ Documents       │
│  ├─ S3 upload (encrypt) ├─ Templates            ├─ Status track    │
│  ├─ Email + SMS         └─ 2 replicas           └─ 1 replica       │
│  └─ 2 replicas                                                       │
│                                                                      │
│  🛡️ Insurance Service           📊 Analytics Service                 │
│  ├─ Quote generation            ├─ Event aggregation                │
│  ├─ Plan comparison             ├─ Business metrics                 │
│  ├─ Policy delivery             ├─ Dashboard reports                │
│  └─ 1 replica                   └─ 1 replica                        │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### Tier 4: Data Layer
```
┌──────────────────────────────────────────────────────────────────────┐
│                        DATA & CACHE LAYER                            │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  🗄️ PostgreSQL (Primary OLTP)                                        │
│  ├─ Main Database (Write)                                           │
│  ├─ Read Replica 1 (Analytics queries)                              │
│  ├─ Read Replica 2 (Backup/DR)                                      │
│  ├─ Sharding: By User ID + Country (8 shards, extensible to 32)   │
│  ├─ Encryption: KMS-managed AES-256                                 │
│  ├─ Backups: Every 6 hours, 30-day retention                        │
│  └─ Retention: 7+ years (PCI-DSS)                                   │
│                                                                      │
│  ⚡ Redis (Cache + Sessions)                                         │
│  ├─ Search Results (30-min TTL)                                     │
│  ├─ Inventory (15-min TTL)                                          │
│  ├─ User Sessions (24-hour TTL)                                     │
│  ├─ Rate Limiting (counters)                                        │
│  ├─ Cluster: 3 nodes (HA + replication)                             │
│  └─ Encryption: TLS in transit, AUTH token required                 │
│                                                                      │
│  📬 Message Queue (Event Bus)                                        │
│  ├─ RabbitMQ (reliability) OR Kafka (throughput)                    │
│  ├─ Topics: booking, payment, ticket, notification                  │
│  ├─ Fanout: Multiple consumers per event                            │
│  ├─ Dead Letter Queue: Failed messages                              │
│  └─ Retry: 3 exponential backoff attempts                           │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### Tier 5: External Integrations
```
┌──────────────────────────────────────────────────────────────────────┐
│                    THIRD-PARTY INTEGRATIONS                          │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ✈️ Airlines                💳 Payment Gateways     🏨 Hotels        │
│  ├─ Amadeus (GDS)           ├─ Razorpay (INR)       ├─ Booking.com   │
│  ├─ Sabre (Fallback)        ├─ Stripe (Int'l)       ├─ Expedia       │
│  └─ Real-time seat avail.   └─ PCI-DSS compliance   └─ Direct B2B    │
│                                                                      │
│  📄 Visa Services            📱 Notifications       📍 Maps & Geo     │
│  ├─ iVisa (processing)       ├─ SendGrid (email)    ├─ Google Maps   │
│  └─ Document collection      ├─ Twilio (SMS)        ├─ IP2Location   │
│                              └─ Firebase (push)     └─ Weather API   │
│                                                                      │
│  🛡️ Insurance                  📊 Analytics                           │
│  ├─ Allianz                  ├─ Segment (CDP)                       │
│  └─ AIG                      ├─ Amplitude (funnels)                 │
│                              └─ Mixpanel (events)                   │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### Tier 6: Storage & CDN
```
┌──────────────────────────────────────────────────────────────────────┐
│                    STORAGE & CONTENT DELIVERY                        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  📁 AWS S3 (File Storage)           🌐 CloudFront (CDN)              │
│  ├─ Bucket 1: Documents             ├─ Static assets (JS, CSS)      │
│  │  ├─ Passports, visas, insurance │  ├─ Global edge locations      │
│  │  └─ Encryption: AES-256         │  ├─ HTTPS only                 │
│  │                                 │  ├─ Cache: 1 hour              │
│  ├─ Bucket 2: Tickets              │  └─ DDoS protection            │
│  │  ├─ Boarding passes (encrypted) │                                 │
│  │  ├─ Invoices                    │                                 │
│  │  └─ Signed URLs (15-min expiry) │                                 │
│  │                                                                  │
│  ├─ Bucket 3: Assets                                                │
│  │  ├─ Images, logos                                                │
│  │  └─ Mobile app icons                                             │
│  │                                                                  │
│  └─ Cross-region replication                                         │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### Tier 7: Monitoring & Observability
```
┌──────────────────────────────────────────────────────────────────────┐
│              MONITORING, LOGGING & ALERTING (24/7)                   │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  📊 Metrics                    📝 Logs                   🚨 Alerts    │
│  ├─ Prometheus                 ├─ Elasticsearch         ├─ PagerDuty │
│  ├─ Grafana dashboards         ├─ Logstash              ├─ Slack     │
│  ├─ Service health             ├─ Kibana               ├─ Email     │
│  ├─ Request latency            ├─ 7+ year retention    ├─ SMS (crit)│
│  ├─ Error rates                ├─ Encrypted            └─ Phone call│
│  ├─ Database queries           └─ Audit logging                     │
│  ├─ Cache hit ratio                                                  │
│  └─ Business KPIs              🔍 Tracing                             │
│                                ├─ Jaeger                            │
│                                ├─ Request path tracking              │
│  📈 APM (Performance)          ├─ Latency visualization              │
│  ├─ DataDog (optional)         └─ Dependency analysis                │
│  ├─ Real-time monitoring                                             │
│  ├─ Custom metrics                                                   │
│  └─ ML-powered anomaly detection                                     │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Security Architecture (Defense Layers)

```
┌─────────────────────────────────────────────────────────────────┐
│                 🔒 ZERO-TRUST SECURITY MODEL                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Layer 1: Network                                               │
│  ├─ AWS WAF (OWASP Top 10 rules)                               │
│  ├─ DDoS Protection (AWS Shield)                               │
│  └─ VPC with private subnets + security groups                 │
│                                                                 │
│  Layer 2: API Gateway                                           │
│  ├─ TLS 1.3 enforcement                                        │
│  ├─ CORS strict policies                                       │
│  ├─ Rate limiting (500 req/min)                                │
│  └─ Request signing & validation                               │
│                                                                 │
│  Layer 3: Authentication                                        │
│  ├─ OAuth 2.0 + OIDC (Google, Apple, Microsoft)               │
│  ├─ MFA: TOTP (Google Authenticator) + SMS                    │
│  ├─ JWT tokens (15-min expiry)                                 │
│  └─ Session binding (device, IP)                               │
│                                                                 │
│  Layer 4: Authorization                                         │
│  ├─ RBAC (user, admin, support)                               │
│  ├─ ABAC (attribute-based policies)                            │
│  ├─ Resource-level checks (booking ownership)                  │
│  └─ Audit logging on access                                    │
│                                                                 │
│  Layer 5: Data Protection                                       │
│  ├─ AES-256 encryption at rest                                 │
│  ├─ TLS 1.3 in transit                                         │
│  ├─ Field-level encryption (SSN, passport)                     │
│  ├─ Tokenization (payment cards)                               │
│  └─ Signed file URLs                                           │
│                                                                 │
│  Layer 6: Application Security                                  │
│  ├─ Input validation & sanitization                            │
│  ├─ SQL injection prevention (parameterized)                   │
│  ├─ XSS prevention (CSP headers)                               │
│  ├─ CSRF protection (SameSite cookies)                         │
│  └─ Dependency scanning (Dependabot)                           │
│                                                                 │
│  Layer 7: Monitoring & Response                                 │
│  ├─ Real-time alerts (anomaly detection)                       │
│  ├─ Intrusion detection (IDS/IPS)                              │
│  ├─ Security audit trails                                      │
│  ├─ Incident response (24/7)                                   │
│  └─ Penetration testing (quarterly)                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Visualization

### Auth Flow (Signup → Login → MFA)
```
User Signup
    ↓
Auth Service
├─ Hash password (bcrypt)
├─ Create user record
├─ Send verification email (SendGrid)
└─ Email Verification Link
    ↓
User clicks link
    ↓
Auth Service
├─ Verify token
├─ Mark email as verified
└─ Ready for Login
    ↓
User Login (Email + Password)
    ↓
Auth Service
├─ Find user by email
├─ Verify password (bcrypt.compare)
├─ If MFA enabled:
│  ├─ Generate OTP
│  ├─ Send SMS (Twilio)
│  └─ Wait for verification
└─ If MFA not enabled:
   ├─ Generate JWT tokens
   ├─ Create session (Redis)
   └─ Return to client
    ↓
Client stores tokens securely
├─ accessToken → Keychain/Keystore
└─ refreshToken → Encrypted storage
```

### Booking → Payment → Ticket Flow
```
User Search
    ↓
Booking Service (search endpoint)
├─ Check Redis cache (30-min TTL)
├─ If cache miss:
│  ├─ Call Amadeus API (flights)
│  ├─ Call Booking.com (hotels)
│  └─ Cache results in Redis
└─ Return results to client
    ↓
User selects flights + hotel
    ↓
POST /booking/create
    ↓
Booking Service
├─ Validate selections
├─ Call Amadeus: Create PNR (holds seats, 2-hour TTL)
├─ Create booking record (DB)
├─ Publish event: booking.created
└─ Return bookingId (LD123456)
    ↓
User initiates payment
    ↓
Payment Service
├─ Validate amount vs booking
├─ Run fraud checks (velocity, anomaly)
├─ Select gateway (INR → Razorpay, USD → Stripe)
├─ Create payment intent
└─ Return to client for tokenization
    ↓
Client (Stripe.js / Razorpay.js)
├─ Never sees raw card data
├─ Tokenizes card
└─ Sends token to backend
    ↓
Backend receives token
├─ Store token (encrypted, never raw card)
├─ Process payment
└─ Wait for webhook
    ↓
Payment Gateway (Razorpay / Stripe)
├─ Process payment
├─ Send webhook to backend
└─ Status: success / failed
    ↓
Webhook Handler
├─ Verify signature (HMAC-SHA256)
├─ Update payment status
├─ Update booking status: CONFIRMED
└─ Publish event: payment.succeeded
    ↓
Event: payment.succeeded
├─ Ticket Service (consumes)
│  ├─ Generate PDF boarding pass
│  ├─ Upload to S3 (encrypted)
│  ├─ Create ticket record (DB)
│  └─ Publish event: ticket.generated
│
└─ Analytics Service (consumes)
    ├─ Log metrics
    └─ Update dashboard
    ↓
Event: ticket.generated
├─ Notification Service (consumes)
│  ├─ Send email (SendGrid)
│  │  ├─ Subject: "Your Boarding Pass"
│  │  ├─ Body: HTML template
│  │  └─ Attachment: PDF
│  │
│  ├─ Send SMS (Twilio)
│  │  └─ "Boarding pass ready. Download from app."
│  │
│  └─ Send push notification (Firebase)
│     ├─ Title: "Ticket Ready"
│     └─ Deep link: app://tickets/:id
    ↓
User receives notifications
    ↓
User opens app
├─ See push notification
├─ Navigate to tickets
├─ View/download boarding pass
└─ Ready for check-in at airport
```

---

## Deployment Topology (Production)

```
┌──────────────────────────────────────────────────────────────┐
│                   GLOBAL INFRASTRUCTURE                      │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Route 53 (DNS)                                             │
│  ├─ api.landopsis.com → API Gateway ALB                   │
│  ├─ app.landopsis.com → CloudFront (S3)                   │
│  └─ dashboard.landopsis.com → React dashboard             │
│                                                              │
│  Primary Region (us-east-1)                                │
│  ├─ VPC with 3 availability zones                          │
│  ├─ EKS Cluster (3 master nodes, 20+ worker nodes)        │
│  ├─ RDS PostgreSQL (primary + 2 read replicas)            │
│  ├─ ElastiCache Redis (cluster mode, 3 nodes)            │
│  ├─ RabbitMQ (managed service or self-hosted)            │
│  ├─ S3 buckets (documents, tickets, assets)              │
│  └─ CloudFront (CDN, global distribution)                │
│                                                              │
│  Secondary Region (eu-west-1) - Disaster Recovery         │
│  ├─ EKS Cluster (standby, can be activated)              │
│  ├─ RDS Replica (read-only, can be promoted)             │
│  ├─ S3 replication (async cross-region)                  │
│  └─ Automatic failover on us-east-1 outage               │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Development to Production Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│              CI/CD PIPELINE (GitHub Actions)                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Developer commits code to feature branch               │
│  ├─ Pre-commit hooks: lint, format                        │
│  └─ Push to GitHub                                         │
│                                                             │
│  2. GitHub Actions Triggered                               │
│  ├─ Unit tests (Jest, >80% coverage)                      │
│  ├─ Integration tests (critical paths)                    │
│  ├─ Security scan (SAST: SonarQube, Snyk)                 │
│  ├─ Dependency audit (npm audit, Snyk)                    │
│  ├─ Lint & format check (ESLint, Prettier)               │
│  ├─ Type checking (TypeScript strict)                     │
│  └─ Build Docker images                                    │
│                                                             │
│  3. Code Review & Approval                                 │
│  ├─ 2 senior engineers review code                        │
│  ├─ Security checklist verified                           │
│  └─ Approval to merge                                      │
│                                                             │
│  4. Merge to Main Branch                                   │
│  ├─ GitHub Actions re-runs tests                          │
│  ├─ Push Docker images to ECR                             │
│  └─ Deploy to Staging environment                         │
│                                                             │
│  5. Staging Deployment                                     │
│  ├─ Helm charts deploy to EKS (staging)                  │
│  ├─ Smoke tests (critical endpoints)                      │
│  ├─ E2E tests (user journeys)                            │
│  ├─ Performance tests (load testing)                      │
│  └─ Security tests (OWASP ZAP)                           │
│                                                             │
│  6. Manual Production Approval                             │
│  ├─ Staging results reviewed                              │
│  ├─ Release notes prepared                                │
│  ├─ Deployment checklist verified                         │
│  └─ Go/No-go decision                                      │
│                                                             │
│  7. Canary Deployment to Production                        │
│  ├─ Deploy to 10% of traffic                              │
│  ├─ Monitor: error rate, latency, custom metrics         │
│  ├─ Automated rollback if error rate > 1%                 │
│  └─ After 30 min: gradually increase to 100%             │
│                                                             │
│  8. Post-Deployment Monitoring                             │
│  ├─ Continuous monitoring (first 2 hours critical)       │
│  ├─ Alert on anomalies                                    │
│  ├─ On-call team ready for rollback                      │
│  └─ After 24h: mark as stable release                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Service Dependency Map

```
                    ┌─────────────────┐
                    │  API Gateway    │
                    │  (Routing)      │
                    └────────┬────────┘
                             │
            ┌────────────────┼────────────────┐
            ↓                ↓                ↓
        ┌────────┐      ┌────────┐      ┌────────┐
        │  Auth  │      │ Booking│      │Payment │
        │Service │      │Service │      │Service │
        └───┬────┘      └───┬────┘      └───┬────┘
            │               │                │
      ┌─────┴──────────┐    │          ┌────┴──────┐
      ↓                ↓    ↓          ↓           ↓
   ┌───────────┐  ┌─────────────┐  ┌───────────┐
   │   User    │  │ Booking DB  │  │ Payment   │
   │ Service   │  │             │  │ DB        │
   └───────────┘  │ (PostgreSQL)│  │           │
                  └─────────────┘  └───────────┘
                        │
            ┌───────────┬┴──────────────────┐
            ↓           ↓                   ↓
        ┌────────┐  ┌────────┐     ┌────────────┐
        │ Ticket │  │Notify. │     │ Visa/Ins.  │
        │Service │  │Service │     │ Services   │
        └────────┘  └────────┘     └────────────┘
            ↓           ↓
        ┌────────┐  ┌────────┐
        │   S3   │  │SendGrid│
        │ (Files)│  │ SMS/Push
        └────────┘  └────────┘
```

---

## Key Metrics & Monitoring

```
Performance Metrics
├─ API Latency: < 200ms (p95)
├─ Database Query Time: < 100ms (p95)
├─ Cache Hit Ratio: > 80%
├─ Error Rate: < 0.1%
└─ Availability: 99.99% uptime

Business Metrics
├─ Bookings/day: Track trending
├─ Payment Success Rate: > 99%
├─ Average Order Value (AOV)
├─ Customer Acquisition Cost (CAC)
└─ Net Revenue Retention (NRR)

Security Metrics
├─ Failed Login Attempts: Alert on > 10/5min
├─ Unusual Payment Patterns: Fraud detection
├─ Data Breach Incidents: Track trends
├─ Vulnerability Disclosures: Track and patch
└─ Compliance Audit Score: Quarterly reviews
```

---

## Quick Reference: Files to Modify

```
When you need to...

Add a new booking field
→ File: backend/booking-service/src/entities/booking.entity.ts
→ Also: database/migrations/[number]_add_booking_field.sql

Add a new API endpoint
→ File: backend/{service}/src/{feature}/{feature}.controller.ts
→ Also: backend/{service}/src/{feature}/{feature}.dto.ts

Add a new payment gateway
→ File: backend/payment-service/src/{gateway}/{gateway}.adapter.ts
→ Also: backend/payment-service/src/{gateway}/{gateway}.webhook.ts

Add a new notification channel
→ File: backend/notification-service/src/{channel}/{channel}.service.ts
→ Also: backend/notification-service/src/templates/

Change the database schema
→ File: database/schemas/{table}.schema.sql
→ Also: database/migrations/[number]_change_schema.sql

Update infrastructure
→ File: infrastructure/terraform/modules/{component}/main.tf
→ Also: infrastructure/kubernetes/{service}.yaml

Change frontend design
→ File: frontend/mobile/src/theme/
→ Also: frontend/mobile/src/screens/
```

---

**This visual guide complements the detailed architecture documentation.**  
**For specific implementation details, refer to the numbered documents.**

