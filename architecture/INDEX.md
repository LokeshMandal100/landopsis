# LANDOPSIS - Architecture Documentation Index

## Quick Navigation

### For Product Managers & Stakeholders
- Start with: [README.md](../README.md) - Executive summary
- Then: [01_SYSTEM_ARCHITECTURE.md](01_SYSTEM_ARCHITECTURE.md) - High-level overview
- Reference: [Architecture Diagrams](#architecture-diagrams) below

### For Backend Engineers
1. **Microservices Design**: [03_MICROSERVICES.md](03_MICROSERVICES.md)
   - Each service: responsibilities, API endpoints, database schema
   - Technology stack per service
   - Deployment configuration

2. **Data Flows**: [04_DATA_FLOWS.md](04_DATA_FLOWS.md)
   - Auth → Booking → Payment → Ticket flows
   - Detailed request/response examples
   - Event-driven async patterns

3. **Project Structure**: [02_MONOREPO_STRUCTURE.md](02_MONOREPO_STRUCTURE.md)
   - Folder organization
   - File mapping
   - Service entry points

### For DevOps & Infrastructure
- Infrastructure as Code: [01_SYSTEM_ARCHITECTURE.md - Deployment Topology](01_SYSTEM_ARCHITECTURE.md#2-deployment-topology)
- Kubernetes configs: [02_MONOREPO_STRUCTURE.md - Infrastructure](02_MONOREPO_STRUCTURE.md#infrastructure)
- Terraform modules: [02_MONOREPO_STRUCTURE.md - IaC](02_MONOREPO_STRUCTURE.md#infrastructure)

### For Security Engineers
- Complete security guide: [05_SECURITY_COMPLIANCE.md](05_SECURITY_COMPLIANCE.md)
  - OWASP Top 10 (all 10 items with controls)
  - PCI-DSS Level 1 compliance
  - GDPR requirements
  - Incident response procedures
- Pre-deployment security checklist

### For QA & Testing
- Data flows for test cases: [04_DATA_FLOWS.md](04_DATA_FLOWS.md)
- API endpoints per service: [03_MICROSERVICES.md](03_MICROSERVICES.md)
- Database schemas: [03_MICROSERVICES.md](03_MICROSERVICES.md)
- Performance requirements: [README.md - Scalability Metrics](../README.md#scalability-metrics)

---

## Architecture Diagrams

### System Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Mobile)                        │
│  iOS (React Native)  |  Android (React Native)  |  Web Dashboard │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────────────────┐
        │         API GATEWAY + Load Balancer                 │
        │    (Rate Limiting, Auth, CORS, Logging)            │
        └─────────────────────────────────────────────────────┘
                    ↓              ↓              ↓
            ┌────────────┐   ┌────────────┐   ┌────────────┐
            │  Auth      │   │  Booking   │   │  Payment   │
            │ Service    │   │  Service   │   │  Service   │
            └────────────┘   └────────────┘   └────────────┘
                ↓                  ↓                 ↓
         [User DB]       [Booking Service Mesh]  [Payment DB]
                         ├─ Flight Sub-Service
                         ├─ Hotel Sub-Service
                         ├─ Itinerary
                         └─ Inventory
```

### Data Flow (Complete Journey)
```
Signup → Email Verification → Login → MFA → Dashboard
                                                    ↓
Search Flights → Select → Itinerary Builder → Booking Created (2hr expiry)
                                                    ↓
         Select Payment Method → Process Payment → Webhook Confirmation
                                                    ↓
                   (Async) Ticket Generation → Email + SMS + Push
                                                    ↓
                         User Downloads Ticket → Ready for Check-in
```

### Service Communication
```
        Synchronous (REST)
        ┌──────────────────┐
        ↓                  ↓
    API Gateway       Auth Service
        ↓
    [Book, Pay, etc]
        ↓
    Booking Service ──→ User Service (REST call for profile)
        ↓
    Payment Service ──→ Booking Service (REST call for booking details)

        Asynchronous (Event-Driven via RabbitMQ/Kafka)
        ┌──────────────────┐
        ↓                  ↓
    Booking Service   Payment Service
        ↓                  ↓
    payment.succeeded  ticket.generated
        ↓                  ↓
    Ticket Service      Notification Service
```

---

## Key Components Quick Reference

### 1. API Gateway
- **Purpose**: Single entry point, routing, auth, rate limiting
- **Technology**: Express.js / Fastify
- **Endpoints**: 50+ proxied routes
- **File**: `backend/api-gateway/`

### 2. Auth Service
- **Purpose**: User authentication, OAuth, MFA, JWT management
- **Database**: PostgreSQL (users, sessions, audit logs)
- **Endpoints**: 8 major endpoints (register, login, refresh, MFA, etc.)
- **File**: `backend/auth-service/`

### 3. User Service
- **Purpose**: Profile management, document uploads, preferences
- **Database**: PostgreSQL (profiles, documents, addresses, preferences)
- **Endpoints**: 12 endpoints (profile, documents, addresses, preferences)
- **File**: `backend/user-service/`

### 4. Booking Service
- **Purpose**: Flight/hotel search, booking creation, itinerary building
- **Sub-services**: Flight, Hotel, Itinerary, Inventory
- **External APIs**: Amadeus (flights), Booking.com (hotels)
- **Database**: PostgreSQL (bookings, flights, hotels, itineraries)
- **Caching**: Redis (search results, availability)
- **File**: `backend/booking-service/`

### 5. Payment Service
- **Purpose**: Payment processing, webhook handling, refunds
- **Gateways**: Razorpay (INR), Stripe (international)
- **Database**: PostgreSQL (payments, tokens, refunds, audit logs)
- **Compliance**: PCI-DSS Level 1 (tokenized cards)
- **File**: `backend/payment-service/`

### 6. Ticket Service
- **Purpose**: PDF generation, S3 storage, document delivery
- **Output**: Boarding passes, invoices, travel documents
- **Storage**: S3 (encrypted)
- **Technology**: Puppeteer (PDF), QRCode.js
- **File**: `backend/ticket-service/`

### 7. Notification Service
- **Purpose**: Email, SMS, push notifications
- **Channels**: SendGrid (email), Twilio (SMS), Firebase (push)
- **Queue**: RabbitMQ (async consumption)
- **Templates**: Handlebars templates
- **File**: `backend/notification-service/`

### 8. Visa Service
- **Purpose**: Visa requirement lookup, application processing
- **External API**: iVisa
- **Database**: PostgreSQL (requirements, applications, documents)
- **File**: `backend/visa-service/`

### 9. Insurance Service
- **Purpose**: Travel insurance quotes and sales
- **Providers**: Allianz, AIG
- **Database**: PostgreSQL (plans, quotes, policies)
- **File**: `backend/insurance-service/`

---

## Database Schema Overview

### Core Tables
```
users
├─ id (UUID, PK)
├─ email (unique)
├─ passwordHash (bcrypt)
├─ firstName, lastName
├─ phone, country
├─ role (user/admin/support)
├─ mfaEnabled, mfaMethod
├─ createdAt, updatedAt, lastLoginAt

bookings
├─ id (UUID, PK)
├─ bookingReference (unique) -- LD123456
├─ userId (FK)
├─ status (pending/confirmed/cancelled)
├─ totalPrice, currency
├─ expiresAt (2-hour from creation)
├─ createdAt, confirmedAt, cancelledAt

payments
├─ id (UUID, PK)
├─ bookingId (FK)
├─ userId (FK)
├─ amount, currency
├─ paymentGateway (razorpay/stripe)
├─ status (pending/success/failed)
├─ tokenId (encrypted, never raw card)
├─ fraudScore, fraudStatus
├─ createdAt, processedAt

tickets
├─ id (UUID, PK)
├─ bookingId (FK)
├─ ticketNumber (unique)
├─ pnr (from airline)
├─ passengerName
├─ fileUrl (S3 path)
├─ status (issued/used/voided)
├─ generatedAt
```

See [03_MICROSERVICES.md](03_MICROSERVICES.md) for complete schema definitions.

---

## API Endpoints Summary

### Auth Service
```
POST   /api/v1/auth/signup              → Register new user
POST   /api/v1/auth/verify-email        → Email verification
POST   /api/v1/auth/login               → Login with email/password
POST   /api/v1/auth/mfa/setup           → Enable MFA (TOTP)
POST   /api/v1/auth/mfa/verify          → Verify MFA code
POST   /api/v1/auth/refresh             → Refresh JWT token
POST   /api/v1/auth/logout              → Logout user
```

### Booking Service
```
POST   /api/v1/booking/search           → Search flights/hotels
GET    /api/v1/booking/:id              → Get booking details
POST   /api/v1/booking/create           → Create booking
POST   /api/v1/booking/:id/cancel       → Cancel booking
GET    /api/v1/booking                  → List user's bookings
```

### Payment Service
```
POST   /api/v1/payment/initiate         → Start payment process
POST   /api/v1/payment/confirm          → Confirm payment
GET    /api/v1/payment/:id/status       → Check payment status
POST   /api/v1/payment/webhook/*        → Webhook receivers
POST   /api/v1/payment/:id/refund       → Process refund
```

### Ticket Service
```
GET    /api/v1/ticket/:id               → Get ticket
POST   /api/v1/ticket/:id/email         → Email ticket to user
GET    /api/v1/ticket/:id/download      → Download PDF
```

See [03_MICROSERVICES.md](03_MICROSERVICES.md) for complete API reference.

---

## Deployment Checklist

Before production launch, verify:

### Code Quality
- [ ] All tests passing (unit, integration, e2e)
- [ ] Code coverage >80%
- [ ] No hardcoded secrets or API keys
- [ ] Security SAST scan passed
- [ ] Dependency audit clean (no critical vulnerabilities)

### Infrastructure
- [ ] Terraform configs apply without errors
- [ ] Kubernetes manifests validated
- [ ] SSL certificates valid (>30 days validity)
- [ ] Backups configured & tested
- [ ] Disaster recovery plan documented

### Security
- [ ] PCI-DSS compliance verified
- [ ] GDPR compliance verified
- [ ] OWASP Top 10 controls in place
- [ ] Secrets in AWS Secrets Manager
- [ ] Encryption keys rotated
- [ ] Firewall rules applied

### Monitoring
- [ ] Prometheus scraping all services
- [ ] Grafana dashboards created
- [ ] Alerts configured & tested
- [ ] Log aggregation working
- [ ] Jaeger tracing enabled
- [ ] On-call rotation started

### Performance
- [ ] Load testing completed (1000+ concurrent users)
- [ ] Database query optimization done
- [ ] Cache hit ratios verified (>80%)
- [ ] API latency <200ms (p95)
- [ ] CDN configured for static assets

See [05_SECURITY_COMPLIANCE.md - Security Checklist](05_SECURITY_COMPLIANCE.md#5-security-checklist-for-deployment) for detailed checklist.

---

## Development Setup

### Prerequisites
```
- Node.js 18+ LTS
- npm 8+ or pnpm 7+
- Docker & Docker Compose
- AWS CLI (for secrets, S3)
- kubectl (for Kubernetes)
- Terraform 1.5+
```

### Local Development
```
1. Clone repository
   git clone https://github.com/yourcompany/landopsis.git

2. Setup environment
   cp .env.example .env
   # Edit .env with local settings

3. Install dependencies
   pnpm install (or npm install)

4. Start local stack
   docker-compose up -d
   # Starts: PostgreSQL, Redis, RabbitMQ

5. Database setup
   npm run migrate:latest
   npm run seed:dev

6. Start services
   npm run dev:api-gateway
   npm run dev:auth-service
   npm run dev:booking-service
   # ... start other services

7. Run tests
   npm run test
   npm run test:integration
```

### Deployment
```
1. Build Docker images
   docker build -f infrastructure/docker/api-gateway.dockerfile -t api-gateway:latest .

2. Push to registry
   aws ecr push api-gateway:latest

3. Deploy to Kubernetes
   kubectl apply -f infrastructure/kubernetes/

4. Verify deployment
   kubectl get pods
   kubectl logs pod/api-gateway-xyz

5. Monitor
   Check Grafana dashboard at https://grafana.landopsis.com
```

---

## File Size & Complexity

```
01_SYSTEM_ARCHITECTURE.md    ~15 KB   (high-level diagrams, tech stack)
02_MONOREPO_STRUCTURE.md     ~25 KB   (200+ files, folder organization)
03_MICROSERVICES.md          ~80 KB   (9 services, complete API specs, DB schemas)
04_DATA_FLOWS.md             ~60 KB   (complete user journeys with examples)
05_SECURITY_COMPLIANCE.md    ~50 KB   (OWASP, PCI-DSS, GDPR, controls)
README.md                    ~20 KB   (executive summary, timeline, costs)
───────────────────────────────────
Total Documentation          ~250 KB  (production-ready specification)
```

---

## Customization Guide

### If You Need to Change...

**Payment Gateway**
→ Modify: `backend/payment-service/`
→ See: [03_MICROSERVICES.md - Payment Service](03_MICROSERVICES.md#5-payment-service)
→ DTOs in: `backend/payment-service/src/razorpay/` and `stripe/`

**Database Schema**
→ Files: `database/migrations/` & `database/schemas/`
→ Run: `npm run migrate:next` to create new migration
→ See: [03_MICROSERVICES.md](03_MICROSERVICES.md) for entity definitions

**API Endpoints**
→ Controllers: `backend/{service}/src/{feature}/{feature}.controller.ts`
→ DTOs: `backend/{service}/src/{feature}/{feature}.dto.ts`
→ Routes are auto-discovered by NestJS

**Frontend UI**
→ Screens: `frontend/mobile/src/screens/`
→ Components: `frontend/mobile/src/components/`
→ Styling: Dark mode by default in `theme/`

**Infrastructure**
→ Terraform: `infrastructure/terraform/`
→ Kubernetes: `infrastructure/kubernetes/`
→ Docker: `infrastructure/docker/`

---

## Support & Questions

### Architecture Decisions
For "why" questions about architecture decisions, see:
- [01_SYSTEM_ARCHITECTURE.md - Deployment Topology](01_SYSTEM_ARCHITECTURE.md)
- [README.md - Key Architecture Decisions](../README.md#key-architecture-decisions)

### Implementation Details
For "how" questions about implementation, see:
- [03_MICROSERVICES.md](03_MICROSERVICES.md) - Complete service specifications
- [02_MONOREPO_STRUCTURE.md](02_MONOREPO_STRUCTURE.md) - File organization

### Data Flows
For understanding how features work end-to-end:
- [04_DATA_FLOWS.md](04_DATA_FLOWS.md) - Complete flows with request/response examples

### Security
For compliance and security questions:
- [05_SECURITY_COMPLIANCE.md](05_SECURITY_COMPLIANCE.md) - All OWASP/PCI/GDPR controls

---

## Versioning

```
Version 1.0 (Current)
├─ Status: Production-Ready
├─ Date: February 5, 2026
├─ Changes: Initial architecture specification
└─ Next Review: Q2 2026

Future Versions
├─ 1.1: Multi-region deployment guide
├─ 1.2: Mobile app security enhancements
├─ 2.0: GraphQL migration guide
└─ 2.1: Machine learning recommendations
```

---

**Last Updated**: February 5, 2026  
**Maintained By**: Architecture Team  
**Status**: ✓ Approved for Development

