# Landopsis Quick Reference Guide

## Project Overview

**Landopsis** is a production-grade premium travel booking platform with 9 independent microservices, built with NestJS, React Native, PostgreSQL, Docker, and Kubernetes.

```
Architecture: Microservices (9 independent services)
Frontend: React Native + Expo
Backend: NestJS (TypeScript)
Database: PostgreSQL
Cache: Redis
Message Queue: RabbitMQ
Containerization: Docker + Kubernetes
Security: PCI-DSS Level 1, GDPR, OWASP
```

---

## Services Overview

| Service | Port | Purpose | Key Features |
|---------|------|---------|--------------|
| **auth** | 3001 | Authentication | JWT, OTP, MFA, OAuth 2.0 |
| **user** | 3002 | User management | KYC, GDPR deletion |
| **wallet** | 3003 | Credit balance | Topup, transactions |
| **search** | 3004 | Flight/Train search | Redis caching |
| **booking** | 3005 | Reservations | Refund logic |
| **payment** | 3006 | PCI-DSS payments | Tokenization, Razorpay, Stripe |
| **notification** | 3007 | Alerts | Email, SMS, Push |
| **subscription** | 3008 | Tiers | Silver/Gold/Platinum |
| **concierge** | 3009 | 24/7 support | Tickets, chat |

---

## Directory Structure

```
landopsis/
├── services/                    # 9 microservices
│   ├── auth-service/
│   ├── user-service/
│   ├── wallet-service/
│   ├── search-service/
│   ├── booking-service/
│   ├── payment-service/
│   ├── notification-service/
│   ├── subscription-service/
│   └── concierge-service/
├── apps/mobile/                 # React Native app
├── shared/                      # Shared libraries
│   ├── types/                   # TypeScript interfaces
│   ├── security/                # Encryption, JWT, OTP
│   └── constants/               # Enums, pricing, routes
├── infra/
│   ├── docker/                  # Dockerfile, docker-compose.yml
│   └── kubernetes/              # K8s manifests (to create)
├── database/
│   └── schema.sql               # PostgreSQL DDL
├── README.md                    # Main documentation
├── API_DOCUMENTATION.md         # API reference
├── DEPLOYMENT.md                # Deployment guide
├── SECURITY.md                  # Security implementation
├── TESTING.md                   # Testing guide
└── Makefile                     # Development commands

```

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
npm run install:packages
```

### 2. Configure Environment
```bash
cp infra/docker/.env.example infra/docker/.env
# Edit .env with your API keys
```

### 3. Start All Services
```bash
make start
```

Services running on:
- Auth (3001)
- User (3002)
- Wallet (3003)
- Search (3004)
- Booking (3005)
- Payment (3006)
- Notification (3007)
- Subscription (3008)
- Concierge (3009)
- PostgreSQL (5432)
- Redis (6379)
- RabbitMQ (5672, UI: 15672)

### 4. Test Service
```bash
curl http://localhost:3001/health
```

### 5. Stop Services
```bash
make stop
```

---

## Common Commands

### Development
```bash
make install          # Install dependencies
make build            # Build all services
make start            # Start all services (Docker)
make stop             # Stop all services
make logs             # View logs
make clean            # Clean artifacts
```

### Testing
```bash
npm test              # Run unit tests
npm run test:e2e      # Run E2E tests (requires docker)
npm run test:cov      # Coverage report
```

### Database
```bash
make reset-db         # Drop and recreate database
make seed-db          # Populate test data
```

### Deployment
```bash
docker build -f infra/docker/Dockerfile -t landopsis:auth-service services/auth-service
docker-compose -f infra/docker/docker-compose.yml build
kubectl apply -f infra/kubernetes/
```

---

## Authentication Flow

### Step 1: Signup
```bash
curl -X POST http://localhost:3001/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "phoneNumber": "+91-9876543210",
    "password": "SecurePass123!"
  }'
```

### Step 2: Send OTP
```bash
curl -X POST http://localhost:3001/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+91-9876543210"}'
```

### Step 3: Verify OTP
```bash
curl -X POST http://localhost:3001/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+91-9876543210", "code": "123456"}'
```

### Step 4: Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```
**Response:**
```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "userId": "...", "email": "..." }
  }
}
```

### Step 5: Use Token
```bash
curl -X GET http://localhost:3002/users/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Step 6: Refresh Token
```bash
curl -X POST http://localhost:3001/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "eyJhbGciOiJIUzI1NiIs..."}'
```

---

## API Endpoints by Service

### Auth (3001)
```
POST   /auth/signup
POST   /auth/send-otp
POST   /auth/verify-otp
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /health
```

### User (3002)
```
GET    /users/:id
PUT    /users/:id
GET    /users/:id/preferences
PUT    /users/:id/preferences
POST   /users/:id/kyc-upload
GET    /users/:id/kyc-documents
DELETE /users/:id (GDPR)
```

### Wallet (3003)
```
GET    /wallet/balance
POST   /wallet/topup
GET    /wallet/transactions
```

### Search (3004)
```
GET    /search/flights
GET    /search/trains
```

### Booking (3005)
```
POST   /bookings
GET    /bookings
GET    /bookings/:id
DELETE /bookings/:id
```

### Payment (3006)
```
POST   /payments
GET    /payments/:id
POST   /payments/:id/refund
```

### Notification (3007)
```
POST   /notifications
GET    /notifications
```

### Subscription (3008)
```
GET    /subscriptions/current
GET    /subscriptions/available
POST   /subscriptions/upgrade
DELETE /subscriptions
```

### Concierge (3009)
```
POST   /concierge/requests
GET    /concierge/requests
GET    /concierge/requests/:id
POST   /concierge/requests/:id/messages
```

---

## Database Schema (Quick Reference)

### Core Tables

| Table | Purpose | PII |
|-------|---------|-----|
| `users` | User accounts | email, phone |
| `otp_codes` | Phone verification | encrypted code |
| `user_profiles` | Extended info | name, DOB |
| `kyc_documents` | Identity verification | passport, AADHAR |
| `user_preferences` | Settings | currency, language |
| `wallets` | Credit balance | - |
| `wallet_transactions` | Transaction history | - |
| `payments` | Payment records | NO card data |
| `payment_tokens` | Tokenized cards | last4 digits only |
| `bookings` | Reservations | dates, prices |
| `passengers` | Passenger details | passport |
| `notifications` | Sent alerts | - |
| `subscriptions` | Membership | tier, dates |
| `concierge_requests` | Support tickets | - |
| `audit_logs` | Immutable trail | (7-year retention) |

---

## Security Highlights

### Encryption
- **Passwords**: bcrypt-12 (impossible to brute-force)
- **Sensitive data**: AES-256-GCM
- **Tokens**: HMAC-256
- **Cards**: Tokenization only (NO raw storage)

### Authentication
- **JWT**: 15-min access, 7-day refresh
- **OTP**: 6-digit, 10-min expiry
- **MFA**: Phone verification required
- **Biometric**: Mobile app support

### PCI-DSS
- ✅ No raw card storage
- ✅ Token-only model
- ✅ Webhook signature verification
- ✅ TLS 1.3 encryption

### GDPR
- ✅ Right to be forgotten (DELETE /users/:id)
- ✅ Data portability (export)
- ✅ Privacy controls
- ✅ Audit logging (7 years)

### OWASP
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS prevention (input sanitization)
- ✅ CSRF protection (SameSite cookies)
- ✅ Access control (JWT guards)
- ✅ Secure headers (CSP, HSTS)

---

## Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| Auth | 5 req | 15 min |
| API | 100 req | 1 min |
| Payment | 10 req | 1 min |

---

## Error Codes

```json
400 - Bad Request (validation failed)
401 - Unauthorized (missing/invalid token)
403 - Forbidden (insufficient permissions)
404 - Not Found (resource doesn't exist)
409 - Conflict (duplicate email/phone)
429 - Too Many Requests (rate limited)
500 - Internal Server Error
```

---

## Troubleshooting

### Services not starting
```bash
# Check Docker daemon
docker ps

# View logs
make logs

# Check database
docker exec -it landopsis-postgres psql -U postgres

# Restart all services
make stop && make start
```

### Port already in use
```bash
# Kill process on port
lsof -ti:3001 | xargs kill -9
```

### Database issues
```bash
# Reset database
make reset-db

# View database logs
docker logs landopsis-postgres
```

### JWT authentication failures
```bash
# Check token expiry
# Tokens expire in 15 minutes - use refresh endpoint

# Check environment variables
echo $JWT_SECRET
```

---

## Development Workflow

### Creating a New Endpoint

1. **Define DTO** (Request/Response)
```typescript
// src/dtos/example.dto.ts
export class CreateExampleDto {
  @IsString()
  @MinLength(3)
  name: string;
}
```

2. **Update Service**
```typescript
// src/example.service.ts
async create(dto: CreateExampleDto) {
  // Business logic
}
```

3. **Update Controller**
```typescript
// src/example.controller.ts
@Post()
@UseGuards(JwtAuthGuard)
create(@Body() dto: CreateExampleDto) {
  return this.exampleService.create(dto);
}
```

4. **Add Tests**
```typescript
// src/example.spec.ts
describe('ExampleService', () => {
  it('should create', async () => {
    // Test code
  });
});
```

5. **Test Endpoint**
```bash
curl -X POST http://localhost:3001/example \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "test"}'
```

---

## Performance Tips

### Database Optimization
```sql
-- Index frequently queried columns
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
```

### Caching
```typescript
// Redis caching in search service
const cached = await this.cacheManager.get(key);
if (cached) return cached;

const results = await this.search();
await this.cacheManager.set(key, results, 300000); // 5 min
```

### Query Optimization
```typescript
// Use pagination
const bookings = await this.bookingRepository.find({
  skip: (page - 1) * limit,
  take: limit,
  relations: ['passengers', 'payment'],
});
```

---

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrated
- [ ] Secrets stored in AWS Secrets Manager
- [ ] TLS/SSL configured
- [ ] Load balancer configured
- [ ] CloudWatch monitoring enabled
- [ ] Health checks configured
- [ ] Auto-scaling policies set
- [ ] Backup strategy implemented
- [ ] Disaster recovery plan documented
- [ ] Security scanning passed
- [ ] Performance load testing passed

---

## Useful Resources

- **NestJS**: https://docs.nestjs.com
- **TypeORM**: https://typeorm.io
- **Kubernetes**: https://kubernetes.io/docs
- **PCI-DSS**: https://www.pcisecuritystandards.org
- **GDPR**: https://gdpr-info.eu
- **OWASP**: https://owasp.org/Top10

---

## Support & Issues

### Getting Help
1. Check documentation (README.md, API_DOCUMENTATION.md)
2. Review error logs (make logs)
3. Check GitHub issues
4. Contact team

### Reporting Issues
Include:
- Service/endpoint affected
- Error message
- Steps to reproduce
- Environment (local/staging/prod)
- Logs

---

## Key Contacts

- **Architecture**: Microservices (9 independent services)
- **Security**: PCI-DSS Level 1, GDPR compliant
- **Testing**: Unit, Integration, E2E, Load, Security tests
- **Deployment**: Docker + Kubernetes ready

---

**Last Updated**: 2024

For detailed information, see:
- [README.md](README.md) - Project overview
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Full API reference
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
- [SECURITY.md](SECURITY.md) - Security implementation
- [TESTING.md](TESTING.md) - Testing guide
- [DEVELOPMENT.md](DEVELOPMENT.md) - Development setup
