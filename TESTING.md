# Landopsis Testing Guide

## Testing Strategy

```
Unit Tests (Jest)
    │
    ├─ Services (business logic)
    ├─ Guards (authorization)
    ├─ Pipes (validation)
    └─ Utilities (helpers)

Integration Tests (Supertest + Docker)
    │
    ├─ HTTP endpoints
    ├─ Database operations
    ├─ External API calls (mocked)
    └─ Error handling

E2E Tests (Docker Compose)
    │
    ├─ Full user workflows
    ├─ Multi-service interactions
    ├─ Payment flows
    └─ Notification delivery

Load Tests (k6)
    │
    ├─ Concurrent users
    ├─ Response time
    └─ Database capacity

Security Tests (OWASP ZAP)
    │
    ├─ SQL Injection
    ├─ XSS
    ├─ CSRF
    └─ Sensitive data exposure
```

---

## 1. Unit Tests

### Setup

```bash
# Install Jest
npm install --save-dev @nestjs/testing jest ts-jest @types/jest

# Create jest.config.ts
```

### Example: Auth Service Unit Test

```typescript
// src/auth/auth.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { UserEntity } from './entities/user.entity';
import { OtpEntity } from './entities/otp.entity';
import { PasswordService } from '@shared/security/password.service';
import { TokenService } from '@shared/security/token.service';
import { OtpService } from '@shared/security/otp.service';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: any;
  let otpRepository: any;
  let passwordService: PasswordService;
  let tokenService: TokenService;
  let otpService: OtpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(OtpEntity),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: PasswordService,
          useValue: {
            hashPassword: jest.fn(),
            verifyPassword: jest.fn(),
          },
        },
        {
          provide: TokenService,
          useValue: {
            generateToken: jest.fn(),
            verifyToken: jest.fn(),
          },
        },
        {
          provide: OtpService,
          useValue: {
            generateOtp: jest.fn(),
            verifyOtp: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get(getRepositoryToken(UserEntity));
    otpRepository = module.get(getRepositoryToken(OtpEntity));
    passwordService = module.get<PasswordService>(PasswordService);
    tokenService = module.get<TokenService>(TokenService);
    otpService = module.get<OtpService>(OtpService);
  });

  describe('signup', () => {
    it('should create a new user with hashed password', async () => {
      const signupDto = {
        email: 'test@example.com',
        phoneNumber: '+91-9876543210',
        password: 'SecurePass123!',
      };

      const hashedPassword = '$2b$12$R9h7cIPz0gi...';
      jest.spyOn(passwordService, 'hashPassword').mockResolvedValue(hashedPassword);
      
      const newUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: signupDto.email,
        phoneNumber: signupDto.phoneNumber,
        passwordHash: hashedPassword,
      };
      
      jest.spyOn(userRepository, 'create').mockReturnValue(newUser);
      jest.spyOn(userRepository, 'save').mockResolvedValue(newUser);

      const result = await service.signup(signupDto);

      expect(result).toEqual({
        userId: newUser.id,
        email: newUser.email,
      });
      expect(passwordService.hashPassword).toHaveBeenCalledWith(signupDto.password);
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('should throw error if email already exists', async () => {
      const signupDto = {
        email: 'existing@example.com',
        phoneNumber: '+91-9876543210',
        password: 'SecurePass123!',
      };

      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        id: '123',
        email: signupDto.email,
      });

      await expect(service.signup(signupDto)).rejects.toThrow(
        'Email already exists'
      );
    });

    it('should reject weak passwords', async () => {
      const signupDto = {
        email: 'test@example.com',
        phoneNumber: '+91-9876543210',
        password: 'weak', // Too short
      };

      await expect(service.signup(signupDto)).rejects.toThrow(
        'Password does not meet requirements'
      );
    });
  });

  describe('login', () => {
    it('should return tokens on successful login', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'SecurePass123!',
      };

      const user = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: loginDto.email,
        passwordHash: '$2b$12$R9h7cIPz0gi...',
      };

      jest.spyOn(userRepository, 'findOne').mockResolvedValue(user);
      jest.spyOn(passwordService, 'verifyPassword').mockResolvedValue(true);
      jest.spyOn(tokenService, 'generateToken').mockReturnValue('access_token_xyz');

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user).toEqual({
        userId: user.id,
        email: user.email,
      });
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'WrongPassword123!',
      };

      const user = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: loginDto.email,
        passwordHash: '$2b$12$R9h7cIPz0gi...',
      };

      jest.spyOn(userRepository, 'findOne').mockResolvedValue(user);
      jest.spyOn(passwordService, 'verifyPassword').mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        'Invalid credentials'
      );
    });
  });

  describe('refreshToken', () => {
    it('should generate new access token', async () => {
      const refreshToken = 'refresh_token_xyz';
      const payload = {
        userId: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
      };

      jest.spyOn(tokenService, 'verifyToken').mockReturnValue(payload);
      jest.spyOn(tokenService, 'generateToken').mockReturnValue('new_access_token');

      const result = await service.refreshToken(refreshToken);

      expect(result).toHaveProperty('accessToken', 'new_access_token');
      expect(tokenService.verifyToken).toHaveBeenCalledWith(refreshToken);
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      const invalidToken = 'invalid_token';

      jest.spyOn(tokenService, 'verifyToken').mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(service.refreshToken(invalidToken)).rejects.toThrow();
    });
  });
});
```

### Run Unit Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests for specific file
npm test -- auth.service.spec.ts

# Generate coverage report
npm test -- --coverage

# Coverage thresholds (required)
# - Lines: 70%
# - Functions: 70%
# - Branches: 70%
# - Statements: 70%
```

---

## 2. Integration Tests

### Example: Auth Controller Integration Test

```typescript
// src/auth/auth.integration.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth.module';
import { UserEntity } from './entities/user.entity';
import { OtpEntity } from './entities/otp.entity';

describe('Auth Controller Integration Tests', () => {
  let app: INestApplication;
  let testToken: string;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_HOST || 'localhost',
          port: parseInt(process.env.DB_PORT) || 5432,
          username: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || 'password',
          database: process.env.DB_NAME + '_test',
          entities: [UserEntity, OtpEntity],
          synchronize: true,
          dropSchema: true,
        }),
        AuthModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/signup', () => {
    it('should register a new user successfully', async () => {
      const signupDto = {
        email: 'test@example.com',
        phoneNumber: '+91-9876543210',
        password: 'SecurePass123!',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupDto)
        .expect(201);

      expect(response.body).toHaveProperty('data.userId');
      expect(response.body.data.email).toBe(signupDto.email);
      expect(response.body.message).toBe('User registered successfully');
      testUserId = response.body.data.userId;
    });

    it('should reject invalid email', async () => {
      const signupDto = {
        email: 'invalid-email',
        phoneNumber: '+91-9876543211',
        password: 'SecurePass123!',
      };

      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupDto)
        .expect(400);
    });

    it('should reject duplicate email', async () => {
      const signupDto = {
        email: 'test@example.com',
        phoneNumber: '+91-9876543212',
        password: 'SecurePass123!',
      };

      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupDto)
        .expect(409);
    });
  });

  describe('POST /auth/login', () => {
    it('should login user with correct credentials', async () => {
      // First verify OTP (simplified)
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'SecurePass123!',
        })
        .expect(200);

      expect(response.body).toHaveProperty('data.accessToken');
      expect(response.body).toHaveProperty('data.refreshToken');
      expect(response.body.data.user).toHaveProperty('userId', testUserId);
      testToken = response.body.data.accessToken;
    });

    it('should reject invalid password', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'WrongPassword123!',
        })
        .expect(401);
    });
  });

  describe('GET /health', () => {
    it('should return service health status', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('service', 'auth-service');
    });
  });
});
```

### Run Integration Tests

```bash
# Run integration tests
npm test -- --testPathPattern=.integration

# Run specific service tests
npm test -- services/auth-service

# With coverage
npm test -- --coverage --testPathPattern=.integration
```

---

## 3. E2E Tests

### Full User Booking Workflow

```typescript
// e2e/booking.e2e.spec.ts
import axios from 'axios';

const API_URL = 'http://localhost:3000';

describe('E2E: Complete Booking Workflow', () => {
  let authToken: string;
  let userId: string;
  let bookingId: string;
  let walletBalance: number;

  it('1. User signup and login', async () => {
    // Signup
    const signupRes = await axios.post(`${API_URL}/auth/signup`, {
      email: 'e2e-test@example.com',
      phoneNumber: '+91-9876543210',
      password: 'TestPass123!',
    });
    userId = signupRes.data.data.userId;

    // Verify OTP (mock)
    await axios.post(`${API_URL}/auth/verify-otp`, {
      phoneNumber: '+91-9876543210',
      code: '000000',
    });

    // Login
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'e2e-test@example.com',
      password: 'TestPass123!',
    });
    authToken = loginRes.data.data.accessToken;

    expect(authToken).toBeTruthy();
  });

  it('2. Topup wallet with payment', async () => {
    const walletRes = await axios.get(`${API_URL}/wallet/balance`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const initialBalance = walletRes.data.data.balance;

    // Topup wallet
    const topupRes = await axios.post(
      `${API_URL}/wallet/topup`,
      {
        amount: 5000,
        currency: 'INR',
        paymentMethod: 'RAZORPAY',
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );

    expect(topupRes.data.data).toHaveProperty('transactionId');

    // Verify balance increased
    const newBalanceRes = await axios.get(`${API_URL}/wallet/balance`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(newBalanceRes.data.data.balance).toBeGreaterThan(initialBalance);
    walletBalance = newBalanceRes.data.data.balance;
  });

  it('3. Search for flights', async () => {
    const searchRes = await axios.get(`${API_URL}/search/flights`, {
      params: {
        origin: 'DEL',
        destination: 'BOM',
        departureDate: '2024-02-15',
        passengers: 1,
      },
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(searchRes.data.data.flights).toHaveLength(5);
    expect(searchRes.data.data.flights[0]).toHaveProperty('flightId');
  });

  it('4. Create booking', async () => {
    const searchRes = await axios.get(`${API_URL}/search/flights`, {
      params: {
        origin: 'DEL',
        destination: 'BOM',
        departureDate: '2024-02-15',
        passengers: 1,
      },
      headers: { Authorization: `Bearer ${authToken}` },
    });

    const selectedFlight = searchRes.data.data.flights[0];

    const bookingRes = await axios.post(
      `${API_URL}/bookings`,
      {
        flightId: selectedFlight.flightId,
        passengers: [
          {
            firstName: 'John',
            lastName: 'Doe',
            dateOfBirth: '1990-01-15',
            passportNumber: 'AB1234567',
            passportExpiry: '2030-06-20',
            nationality: 'IN',
          },
        ],
        totalPrice: selectedFlight.price,
        currency: 'INR',
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );

    expect(bookingRes.data.data).toHaveProperty('bookingReference');
    expect(bookingRes.data.data.status).toBe('PENDING');
    bookingId = bookingRes.data.data.bookingId;
  });

  it('5. Process payment for booking', async () => {
    const paymentRes = await axios.post(
      `${API_URL}/payments`,
      {
        bookingId: bookingId,
        amount: 3500,
        currency: 'INR',
        paymentMethod: 'WALLET',
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );

    expect(paymentRes.data.data.status).toBe('SUCCESS');
    expect(paymentRes.data.data).toHaveProperty('transactionId');
  });

  it('6. Verify booking confirmed', async () => {
    const bookingRes = await axios.get(`${API_URL}/bookings/${bookingId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(bookingRes.data.data.status).toBe('CONFIRMED');
    expect(bookingRes.data.data.passengers).toHaveLength(1);
  });

  it('7. Cancel booking and verify refund', async () => {
    const cancelRes = await axios.delete(
      `${API_URL}/bookings/${bookingId}`,
      {
        data: { cancellationReason: 'Personal reasons' },
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    expect(cancelRes.data.data.status).toBe('CANCELLED');
    expect(cancelRes.data.data).toHaveProperty('refundAmount');
    expect(cancelRes.data.data.refundPercentage).toBeGreaterThan(0);
  });

  it('8. Verify refund processed to wallet', async () => {
    const transactionsRes = await axios.get(
      `${API_URL}/wallet/transactions`,
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    const refundTransaction = transactionsRes.data.data.transactions.find(
      (txn: any) => txn.type === 'REFUND'
    );

    expect(refundTransaction).toBeTruthy();
  });

  it('9. Update subscription tier', async () => {
    const currentSubRes = await axios.get(`${API_URL}/subscriptions/current`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(currentSubRes.data.data.subscription.tier).toBe('SILVER');

    const upgradeRes = await axios.post(
      `${API_URL}/subscriptions/upgrade`,
      { newTier: 'GOLD' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );

    expect(upgradeRes.data.data.tier).toBe('GOLD');
  });

  it('10. Delete user data (GDPR)', async () => {
    const deleteRes = await axios.delete(`${API_URL}/users/${userId}`, {
      data: { confirmationCode: 'DELETE_' + userId.slice(0, 5) },
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(deleteRes.data.message).toContain('deleted successfully');

    // Verify user is deleted
    await expect(
      axios.get(`${API_URL}/users/${userId}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })
    ).rejects.toThrow('404');
  });
});
```

### Run E2E Tests

```bash
# Start docker-compose first
docker-compose -f infra/docker/docker-compose.yml up -d

# Wait for services to be ready
npm run test:e2e

# View results
npm run test:e2e -- --verbose

# Cleanup
docker-compose -f infra/docker/docker-compose.yml down
```

---

## 4. Load Testing (k6)

### Setup

```bash
# Install k6
# macOS
brew install k6

# Linux
apt-get install k6

# Windows
choco install k6
```

### Load Test Script

```javascript
// tests/load/booking-load.test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');
const authTokens = [];

export const options = {
  stages: [
    { duration: '30s', target: 10 }, // Ramp up to 10 users
    { duration: '1m30s', target: 50 }, // Ramp up to 50 users
    { duration: '1m', target: 0 }, // Ramp down to 0
  ],
  thresholds: {
    'http_req_duration': ['p(95)<500'], // 95% of requests must complete below 500ms
    'errors': ['rate<0.1'], // Error rate must be below 10%
  },
};

export function setup() {
  // Login all users
  for (let i = 0; i < 50; i++) {
    const loginRes = http.post('http://localhost:3001/auth/login', {
      email: `user${i}@example.com`,
      password: 'TestPass123!',
    });

    const token = loginRes.json('data.accessToken');
    authTokens.push(token);
  }
}

export default function (data) {
  const userIndex = Math.floor(__VU % authTokens.length);
  const token = authTokens[userIndex];

  // Search flights
  const searchRes = http.get('http://localhost:3004/search/flights', {
    params: {
      origin: 'DEL',
      destination: 'BOM',
      departureDate: '2024-02-15',
      passengers: 1,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  check(searchRes, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  }) || errorRate.add(1);

  sleep(1);
}
```

### Run Load Tests

```bash
# Run load test
k6 run tests/load/booking-load.test.js

# Generate HTML report
k6 run tests/load/booking-load.test.js --out=html=report.html

# View report
open report.html
```

### Expected Results

```
Metrics:
  http_req_duration: 
    - p(50): 245ms (median)
    - p(95): 450ms (95th percentile)
    - p(99): 680ms (99th percentile)
  errors: 2% (acceptable)
  http_reqs: 450 (total requests)
```

---

## 5. Security Testing (OWASP ZAP)

### Setup

```bash
# Docker
docker pull owasp/zap2docker-stable

# Standalone
https://www.zaproxy.org/download/
```

### Automated Security Scan

```bash
# Run baseline scan
docker run -t owasp/zap2docker-stable zap-baseline.py \
  -t http://localhost:3001 \
  -r security-report.html

# Run full scan (slower, more thorough)
docker run -t owasp/zap2docker-stable zap-full-scan.py \
  -t http://localhost:3001 \
  -r security-report.html
```

### Common Vulnerabilities Checked

- SQL Injection
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF)
- Broken Authentication
- Sensitive Data Exposure
- XML External Entities (XXE)
- Broken Access Control
- Security Misconfiguration

---

## 6. Testing Best Practices

### Test Coverage Targets

| Component | Coverage | Priority |
|-----------|----------|----------|
| Services | 80%+ | HIGH |
| Controllers | 70%+ | HIGH |
| Guards | 90%+ | CRITICAL |
| DTOs | 60%+ | MEDIUM |
| Entities | 40%+ | LOW |
| Utilities | 85%+ | HIGH |

### Test Organization

```
services/
├── auth-service/
│   ├── src/
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   └── ...
│   └── test/
│       ├── auth.service.spec.ts (unit)
│       ├── auth.controller.spec.ts (unit)
│       ├── auth.integration.spec.ts (integration)
│       └── fixtures/
│           ├── users.fixture.ts
│           └── tokens.fixture.ts
```

### Test Fixtures

```typescript
// services/auth-service/test/fixtures/users.fixture.ts
export const testUsers = {
  validUser: {
    email: 'test@example.com',
    phoneNumber: '+91-9876543210',
    password: 'SecurePass123!',
  },
  invalidUser: {
    email: 'invalid-email',
    phoneNumber: 'invalid-phone',
    password: 'weak',
  },
  existingUser: {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'existing@example.com',
    phoneNumber: '+91-9876543211',
    passwordHash: '$2b$12$R9h7cIPz0gi...',
  },
};
```

### Continuous Integration

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm run test -- --coverage --testPathPattern=.spec.ts
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info

  integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: password
          POSTGRES_DB: landopsis_test
      redis:
        image: redis:7
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm test -- --testPathPattern=.integration

  security-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm audit --audit-level=moderate
      - uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

---

## Testing Checklist

### Before Merging PR

- [ ] All unit tests pass (npm test)
- [ ] Code coverage >70%
- [ ] No security vulnerabilities (npm audit)
- [ ] Integration tests pass
- [ ] No console errors/warnings
- [ ] API endpoints tested
- [ ] Error handling tested
- [ ] Authorization tested
- [ ] Input validation tested
- [ ] Database operations tested

### Before Production Release

- [ ] All tests pass (unit + integration + e2e)
- [ ] Load testing completed (99th percentile <1000ms)
- [ ] Security scanning passed (ZAP)
- [ ] Database migrations tested
- [ ] Rollback plan tested
- [ ] Staging environment tested
- [ ] Performance baselines established

---

**Last Updated**: 2024
