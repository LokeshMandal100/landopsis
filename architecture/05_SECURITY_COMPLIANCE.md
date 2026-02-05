# LANDOPSIS - Security & Compliance Architecture

## 1. OWASP TOP 10 MITIGATION STRATEGIES

### A1: Broken Authentication & Session Management

**Controls:**
```
1. Multi-Factor Authentication (MFA)
   ├─ TOTP (RFC 6238) via Google Authenticator
   ├─ SMS OTP (Twilio)
   ├─ Backup codes (10 per user, hashed)
   └─ Enforced for payment operations

2. JWT Token Management
   ├─ Algorithm: HS256 or RS256 (not none)
   ├─ accessToken: 15-minute expiry
   ├─ refreshToken: 7-day expiry
   ├─ Signature verification on every request
   ├─ Token blacklist (Redis) for logout
   └─ Token rotation on every refresh

3. Session Management
   ├─ Redis-backed sessions (encrypted)
   ├─ 24-hour TTL
   ├─ IP binding (optional, strict mode)
   ├─ Device fingerprinting
   ├─ One session per device (invalidate old sessions on new login)
   └─ Auto-logout on suspicious activity

4. Password Policy
   ├─ Minimum 12 characters
   ├─ Requires: uppercase, lowercase, number, special char
   ├─ No dictionary words / common patterns
   ├─ Bcrypt hashing (12 rounds)
   ├─ Password reset: Secure token + email verification
   ├─ Rate limit: 3 login attempts per 5 minutes per email
   └─ Account lockout: 15 minutes after 5 failed attempts

5. OAuth 2.0 / OIDC
   ├─ Supported providers: Google, Apple, Microsoft
   ├─ State parameter validation (CSRF protection)
   ├─ PKCE for mobile (RFC 7636)
   ├─ Scope limitations: profile, email only
   └─ Token exchange via secure backend
```

**Implementation:**
```typescript
// Password Hashing
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash(password, 12);

// JWT Verification
const jwt = require('jsonwebtoken');
const decoded = jwt.verify(token, process.env.JWT_SECRET, {
  algorithms: ['HS256'],
  issuer: 'landopsis',
  audience: 'landopsis-api'
});

// Session Security
app.use(session({
  store: new RedisStore(),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000
  }
}));
```

---

### A2: Injection (SQL, NoSQL, OS, LDAP)

**Controls:**
```
1. SQL Injection Prevention
   ├─ Use parameterized queries ALWAYS
   ├─ ORM: TypeORM with query parameters
   ├─ Never concatenate user input into SQL
   ├─ Input validation before DB queries
   ├─ Least privilege DB user (no admin)
   └─ SQL static analysis tools in CI/CD

2. Input Validation
   ├─ Whitelist approach (only allow known chars)
   ├─ Validation library: Joi / Zod
   ├─ Email: RFC 5322 regex
   ├─ Phone: E.164 format (max 15 chars)
   ├─ Names: Alphanumeric + spaces, max 100 chars
   ├─ Amounts: Decimal with max 12 digits
   ├─ File uploads: Extension + MIME type validation
   └─ Size limits: JSON <5MB, Files <50MB

3. Prepared Statements
   ├─ All queries use parameterized statements
   └─ Example:
      const query = 'SELECT * FROM users WHERE email = $1';
      const result = await db.query(query, [email]);

4. ORM Configuration
   ├─ TypeORM with query builder
   ├─ Escape user input automatically
   ├─ Migrations versioned in git
   └─ No raw SQL in application code

5. NoSQL Injection Prevention
   ├─ Validate ObjectId format
   ├─ Use schema validation (Mongoose schemas)
   └─ Never use user input as query operators
```

**Implementation:**
```typescript
// TypeORM Parameterized Query
const user = await userRepository.find({
  where: { email: email } // Parameterized automatically
});

// Input Validation
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(12).pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])/),
  phone: Joi.string().pattern(/^\+[1-9]\d{1,14}$/)
});

const { error, value } = schema.validate(req.body);
if (error) throw new ValidationException(error);
```

---

### A3: Broken Access Control

**Controls:**
```
1. Role-Based Access Control (RBAC)
   ├─ Roles:
   │  ├─ user (standard traveler)
   │  ├─ admin (internal staff)
   │  ├─ support (customer support)
   │  └─ partner (airline/hotel affiliate)
   │
   ├─ Permissions per role:
   │  └─ user:
   │     ├─ Can create bookings
   │     ├─ Can view own bookings
   │     ├─ Can cancel own bookings
   │     └─ Cannot view other users' data
   │
   └─ Enforcement:
      ├─ @Roles('user') decorator on endpoints
      ├─ Authorization guards check JWT + role
      └─ Every endpoint protected

2. Attribute-Based Access Control (ABAC)
   ├─ Additional rules beyond role
   ├─ Example: Can only cancel booking if:
   │  ├─ User is owner OR
   │  ├─ User is admin OR
   │  ├─ Time < 48 hours before departure
   │
   └─ Policy engine (Open Policy Agent optional)

3. Resource-Level Authorization
   ├─ Every GET/{id} endpoint verifies ownership
   ├─ Cannot access booking {bookingId} unless:
   │  ├─ booking.userId === req.user.id OR
   │  ├─ req.user.role === 'admin'
   │
   └─ Database-level: Use row-level security (optional)

4. Data Isolation
   ├─ Each user sees only their data
   ├─ Queries filtered by userId
   ├─ No direct ID exposure in URLs (use UUIDs)
   └─ Enforce at both API + database layer

5. API Permissions
   ├─ Public endpoints:
   │  ├─ POST /auth/login
   │  ├─ POST /auth/signup
   │  └─ POST /payment/webhook/* (signature verified)
   │
   ├─ Authenticated endpoints (all require JWT):
   │  └─ GET /user/profile, POST /booking/create, etc.
   │
   └─ Admin-only endpoints:
      └─ GET /admin/reports, DELETE /user/{id}, etc.
```

**Implementation:**
```typescript
// RBAC Guard
@Roles('admin', 'support')
@Get('/admin/reports')
getReports() {
  // Only accessible to admin/support
}

// Resource Authorization
@Get('/booking/:id')
async getBooking(@Param('id') bookingId: string, @Req() req) {
  const booking = await bookingService.find(bookingId);
  
  if (booking.userId !== req.user.id && req.user.role !== 'admin') {
    throw new ForbiddenException('Cannot access this booking');
  }
  
  return booking;
}

// Decorator for Custom Permissions
@CheckPermission('booking.cancel')
@Post('/booking/:id/cancel')
async cancelBooking(@Param('id') bookingId: string, @Req() req) {
  // Verified user can cancel this booking
}
```

---

### A4: Insecure Deserialization

**Controls:**
```
1. Input Validation
   ├─ Validate JSON schema before deserialization
   ├─ Use strict typing (TypeScript)
   ├─ Whitelist expected fields
   └─ Reject unknown properties

2. Serialization Libraries
   ├─ Use: class-transformer + class-validator
   ├─ Avoid: eval(), Function(), pickle (Python)
   ├─ Never deserialize untrusted data as objects
   └─ Type checking at compile time (TypeScript)

3. Request/Response Validation
   ├─ DTOs (Data Transfer Objects) for all endpoints
   ├─ Validate incoming request against DTO
   ├─ Validate outgoing response (avoid leaking internals)
   └─ Reject requests with unexpected properties

4. Versioning
   ├─ API version in URL: /api/v1/, /api/v2/
   ├─ Request/response schema versioning
   └─ Backward compatibility testing
```

**Implementation:**
```typescript
// Request DTO
export class CreateBookingDto {
  @IsString()
  @ArrayNotEmpty()
  flightIds: string[];

  @IsDate()
  departureDate: Date;

  @ValidateNested()
  @Type(() => PassengerDto)
  passengers: PassengerDto[];

  @IsString()
  @IsOptional()
  notes?: string;
}

// Validation in controller
@Post('/booking')
async createBooking(
  @Body(new ValidationPipe({ forbidUnknownValues: true }))
  dto: CreateBookingDto
) {
  // Only known properties from DTO are deserialized
}
```

---

### A5: Broken Access Control at API Level

**Controls:**
```
1. Rate Limiting
   ├─ Authenticated users: 500 req/minute per user
   ├─ Unauthenticated: 100 req/minute per IP
   ├─ Search endpoints: 100 req/minute (heavy load)
   ├─ Login attempts: 5 per 5 minutes per email
   ├─ Payment endpoints: 10 per minute
   └─ Use: Redis-backed rate limiter (express-rate-limit)

2. CORS Policy
   ├─ Whitelist allowed origins:
   │  ├─ https://app.landopsis.com
   │  ├─ https://dashboard.landopsis.com
   │  └─ https://landopsis.com
   │
   ├─ Allowed methods: GET, POST, PUT, DELETE
   ├─ Allowed headers: Authorization, Content-Type
   ├─ Credentials: true (cookies for sessions)
   ├─ Preflight cache: 3600 seconds
   └─ No wildcard allowed

3. API Key Management (Partner APIs)
   ├─ Rotate every 90 days
   ├─ Store in AWS Secrets Manager (encrypted)
   ├─ Never commit to git
   ├─ Audit log all API key usage
   └─ Revoke immediately on suspected breach

4. Webhook Security
   ├─ Signature verification (HMAC-SHA256)
   ├─ Timestamp validation (prevent replay)
   ├─ Idempotency keys (prevent duplicates)
   ├─ Whitelist IP ranges (payment gateways)
   └─ Retry logic with exponential backoff
```

---

### A6: Sensitive Data Exposure

**Controls:**
```
1. Encryption in Transit
   ├─ TLS 1.3 for all communication
   ├─ Minimum TLS 1.2 (no SSL 3.0, TLS 1.0, 1.1)
   ├─ Certificate: Signed by trusted CA (Let's Encrypt)
   ├─ HSTS header: max-age=31536000; includeSubDomains
   ├─ Cipher suites: Only AEAD ciphers (no RC4, DES)
   └─ Certificate pinning (mobile apps)

2. Encryption at Rest
   ├─ Database encryption:
   │  ├─ AWS RDS: KMS encryption enabled
   │  ├─ All tables encrypted with master key
   │  └─ Encryption key rotation every 90 days
   │
   ├─ Field-level encryption for PII:
   │  ├─ SSN, passport number, visa details
   │  ├─ Algorithm: AES-256-GCM
   │  ├─ Separate encryption key per field (optional)
   │  └─ Decrypt on read only
   │
   ├─ File storage (S3):
   │  ├─ Server-side encryption: AES-256 (S3-managed)
   │  ├─ Client-side encryption: AES-256 (for most sensitive)
   │  └─ Versioning enabled for audit trail
   │
   └─ Redis cache:
      ├─ In-memory (no disk encryption needed)
      ├─ Use AUTH for access control
      └─ Clear sensitive data on expiry

3. Secrets Management
   ├─ Service: AWS Secrets Manager
   ├─ Secrets stored:
   │  ├─ Database passwords
   │  ├─ API keys (Razorpay, Stripe, Amadeus)
   │  ├─ JWT signing keys
   │  ├─ Encryption keys
   │  └─ Third-party credentials
   │
   ├─ Rotation:
   │  ├─ Automatic rotation every 30 days
   │  ├─ Versioning support (gradual rollover)
   │  └─ No downtime during rotation
   │
   ├─ Access control:
   │  ├─ Only services that need the secret
   │  ├─ IAM policies restrict access
   │  └─ Audit log all access
   │
   └─ Environment variables:
      ├─ Never hardcode in code
      ├─ Load from .env (dev only)
      ├─ Use Secrets Manager in prod
      └─ Validate at startup (fail fast)

4. Payment Data Protection
   ├─ PCI-DSS Level 1 Compliance:
   │  ├─ Never store full card numbers
   │  ├─ Never store CVV
   │  ├─ Tokenize all cards via payment gateway
   │  ├─ Encrypted audit logs (7+ years)
   │  └─ Quarterly security audits
   │
   ├─ Tokenization flow:
   │  ├─ Client: Collect card info via Stripe.js / Razorpay.js
   │  ├─ Gateway: Return token (no raw card data)
   │  ├─ Backend: Store token (encrypted), never raw card
   │  └─ Payments: Use token, not raw card
   │
   └─ Card storage:
      ├─ Last 4 digits only (for display)
      ├─ Brand + expiry month/year (for verification)
      ├─ Token stored with AES-256 encryption
      └─ Token cannot be reversed to card number

5. Data Minimization
   ├─ Collect only necessary data
   ├─ Delete after retention period:
   │  ├─ User data: 30 days after deletion request (GDPR)
   │  ├─ Logs: 90 days (security) / 1 year (audit) / 7 years (PCI)
   │  ├─ Backups: 30-day retention
   │  └─ Analytics: 1 year
   │
   └─ PII handling:
      ├─ Mask in logs: 5555...5555 (cards), *****@example.com (emails)
      ├─ Never log passwords
      ├─ Audit sensitive data access
      └─ Clear from memory after use

6. HTTPS Configuration
   ├─ Redirect HTTP to HTTPS (HTTP 301)
   ├─ HSTS (Strict-Transport-Security) header:
   │  └─ max-age=31536000; includeSubDomains; preload
   │
   ├─ X-Content-Type-Options: nosniff
   ├─ X-Frame-Options: DENY
   ├─ X-XSS-Protection: 1; mode=block
   ├─ Content-Security-Policy: [strict policy]
   └─ Referrer-Policy: no-referrer
```

---

### A7: XML External Entities (XXE)

**Controls:**
```
1. XML Processing
   ├─ Disable DTD processing
   ├─ Disable external entity resolution
   ├─ Disable XML external general entities
   └─ Use safe XML parsers (built-in, not libxml2 defaults)

2. File Upload Validation
   ├─ Check file extension
   ├─ Validate MIME type
   ├─ Scan for viruses (ClamAV)
   ├─ Verify file header (magic bytes)
   └─ No XML/PDF uploads from untrusted users

3. Implementation
   ├─ Disable features in XML parser
   ├─ Use JSON instead of XML where possible
   └─ Validate file size before processing
```

**Implementation:**
```typescript
// Disable XXE in XML parsing
const xml2js = require('xml2js');
const parser = new xml2js.Parser({
  strict: false,
  resolveNamespaces: true,
  attrNameProcessors: [(name) => name],
  valueProcessors: [(value) => value],
  XXE: false // Disable XXE
});

// File upload validation
const fileType = require('file-type');
const fileBuffer = req.file.buffer;
const type = await fileType.fromBuffer(fileBuffer);
if (type?.mime !== 'application/pdf') {
  throw new BadRequestException('Invalid file type');
}
```

---

### A8: Broken Authentication (Continued)

**Controls:**
```
1. Brute Force Protection
   ├─ Rate limiting on login endpoint
   ├─ Progressive delays after failed attempts
   ├─ Account lockout after 5 failed attempts
   ├─ 15-minute lockout duration
   ├─ CAPTCHA on repeated failures
   └─ Email alert to user on suspicious activity

2. Credential Stuffing Prevention
   ├─ Check against known breached password databases (HIBP)
   ├─ Reject passwords found in breaches
   ├─ Notify user if password found in breach
   └─ Force password change

3. Session Fixation Prevention
   ├─ Generate new session ID on login
   ├─ Invalidate old sessions
   ├─ Regenerate after authentication
   └─ Use secure, random session IDs (min 128 bits)

4. Default Credentials
   ├─ No default accounts in production
   ├─ Admin account created during setup
   ├─ Force password change on first login
   └─ Audit logs for admin creation
```

---

### A9: Using Components with Known Vulnerabilities

**Controls:**
```
1. Dependency Management
   ├─ npm audit / yarn audit regularly
   ├─ Dependabot enabled (auto-PR for updates)
   ├─ Security scanning in CI/CD:
   │  ├─ OWASP Dependency-Check
   │  ├─ Snyk for vulnerability scanning
   │  └─ npm audit in pipeline
   │
   ├─ Update strategy:
   │  ├─ Critical: Patch within 24 hours
   │  ├─ High: Patch within 1 week
   │  ├─ Medium: Patch within 1 month
   │  └─ Low: Patch within 3 months
   │
   └─ Monitoring:
      ├─ Automated alerts on new CVEs
      ├─ Regular dependency updates
      └─ Lockfile pinning (package-lock.json)

2. Dependency Audit
   ├─ Use: npm audit, Snyk, GitHub Dependabot
   ├─ Check licenses (avoid GPL in proprietary code)
   ├─ Review transitive dependencies
   └─ Test after updates (no breaking changes)

3. Source Code Analysis
   ├─ SonarQube for code quality + security
   ├─ ESLint with security plugins
   ├─ Static analysis in CI/CD
   └─ Manual code reviews
```

---

### A10: Insufficient Logging & Monitoring

**Controls:**
```
1. Logging Strategy
   ├─ Log levels: ERROR, WARN, INFO, DEBUG
   ├─ What to log:
   │  ├─ Authentication events (success/failure)
   │  ├─ Authorization failures
   │  ├─ Data modifications (create, update, delete)
   │  ├─ High-value transactions (payments > $1000)
   │  ├─ Failed validation
   │  ├─ System errors
   │  └─ Admin actions
   │
   ├─ What NOT to log:
   │  ├─ Passwords
   │  ├─ Full card numbers
   │  ├─ CVV
   │  ├─ API keys
   │  └─ Raw PII (except masked versions)
   │
   └─ Log format:
      {
        "timestamp": "2025-02-15T11:07:00Z",
        "level": "ERROR",
        "service": "payment-service",
        "requestId": "req-uuid-12345",
        "userId": "user-uuid",
        "action": "payment_failed",
        "error": "Card declined",
        "amount": 2500.00,
        "ipAddress": "1.2.3.4",
        "userAgent": "..."
      }

2. Log Aggregation
   ├─ Service: ELK Stack (Elasticsearch + Logstash + Kibana)
   ├─ Log retention:
   │  ├─ Real-time: 30 days
   │  ├─ Warm: 1 year
   │  └─ Archive: 7 years (PCI-DSS)
   │
   ├─ Encryption: TLS in transit, encrypted at rest
   └─ Access control: Only authorized users

3. Monitoring & Alerting
   ├─ Metrics: Prometheus + Grafana
   ├─ Alert triggers:
   │  ├─ High error rate (> 1% of requests)
   │  ├─ Payment failures (5+ in 5 minutes)
   │  ├─ Failed authentication (10+ in 5 minutes)
   │  ├─ Database connection errors
   │  ├─ API gateway timeouts
   │  ├─ Unusual traffic patterns
   │  └─ Disk space below 10%
   │
   ├─ Alerting channels:
   │  ├─ PagerDuty (critical)
   │  ├─ Slack (warnings)
   │  └─ Email (info)
   │
   └─ On-call rotation (24/7 coverage)

4. Security Event Monitoring
   ├─ SIEM: Splunk / Datadog
   ├─ Detect:
   │  ├─ Multiple failed login attempts
   │  ├─ Unauthorized API access
   │  ├─ Large data exports
   │  ├─ Admin privilege escalation
   │  ├─ Configuration changes
   │  └─ Malware signatures
   │
   └─ Incident response:
      ├─ Automated alerts
      ├─ Manual investigation
      ├─ Incident ticket creation
      └─ Post-mortem analysis

5. Audit Logging
   ├─ Immutable logs (append-only)
   ├─ Cryptographic signing (prevent tampering)
   ├─ Centralized audit log service
   ├─ Events tracked:
   │  ├─ User login/logout
   │  ├─ Booking creation/cancellation
   │  ├─ Payment processing
   │  ├─ Admin actions
   │  └─ Sensitive data access
   │
   └─ Retention: 7+ years (compliance)
```

---

## 2. PCI-DSS COMPLIANCE (Level 1)

### Data Security
```
✓ Requirement 1: Install & maintain firewall
  ├─ AWS Security Groups (network isolation)
  ├─ NACLs (subnet-level filtering)
  ├─ WAF (AWS WAF / Cloudflare)
  └─ DDoS protection (AWS Shield)

✓ Requirement 2: Don't use vendor defaults
  ├─ Change all default passwords
  ├─ Disable unnecessary services
  ├─ Custom security group rules
  └─ Documented security configuration

✓ Requirement 3: Protect stored data
  ├─ Encrypt at rest (AES-256)
  ├─ Tokenization for card data
  ├─ Never store CVV
  ├─ Never store PIN
  └─ Data minimization

✓ Requirement 4: Encrypt data in transit
  ├─ TLS 1.3 (minimum 1.2)
  ├─ Valid SSL certificate
  ├─ HSTS enforcement
  └─ No fallback to unencrypted

✓ Requirement 5: Protect systems from malware
  ├─ Antivirus on servers (ClamAV)
  ├─ Regular updates & patches
  ├─ Malware scanning of uploads
  └─ File integrity monitoring (Tripwire)

✓ Requirement 6: Maintain secure development
  ├─ Secure coding practices
  ├─ Code reviews before deployment
  ├─ Static code analysis (SonarQube)
  ├─ Dependency scanning (Snyk)
  └─ Security testing (OWASP ZAP)

✓ Requirement 7: Restrict access by role
  ├─ RBAC implementation
  ├─ Least privilege principle
  ├─ Segregation of duties
  └─ Regular access reviews

✓ Requirement 8: Identify & authenticate
  ├─ Unique user IDs
  ├─ Strong authentication (MFA for admin)
  ├─ Password requirements enforced
  └─ Session timeout

✓ Requirement 9: Restrict access to sensitive data
  ├─ Need-to-know basis
  ├─ Physical security (data center)
  ├─ Network segregation
  └─ Audit trails for access

✓ Requirement 10: Log & monitor access
  ├─ Centralized logging
  ├─ Real-time alerting
  ├─ 7+ year retention
  ├─ Log integrity checks
  └─ Regular log reviews

✓ Requirement 11: Security testing & analysis
  ├─ Vulnerability scanning (quarterly)
  ├─ Penetration testing (annual)
  ├─ Log reviews (weekly)
  └─ Annual compliance assessment

✓ Requirement 12: Security policy
  ├─ Written security policies
  ├─ Annual review & update
  ├─ Staff training & awareness
  └─ Incident response plan
```

### Payment Card Data Flow (Never Touch Raw Cards)
```
┌─────────────────────────────────────────────────────────────┐
│                    USER (Mobile App)                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Stripe.js / Razorpay.js Embedded                       │ │
│  │ (PCI Compliant iframe)                                 │ │
│  │                                                         │ │
│  │ User enters card: 4111 1111 1111 1111                  │ │
│  │ User enters CVV: 123 (NEVER sent to our backend)      │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────┬───────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        ↓                             ↓
   ┌──────────────┐           ┌──────────────┐
   │   Stripe     │           │  Razorpay    │
   │   Servers    │           │  Servers     │
   │ (PCI L1)     │           │ (PCI L1)     │
   │              │           │              │
   │ Tokenize:    │           │ Tokenize:    │
   │ pm_123456    │           │ token_789    │
   └──────┬───────┘           └──────┬───────┘
          │                          │
          └───────────┬──────────────┘
                      │
        ┌─────────────┴──────────────┐
        │                            │
        ↓                            ↓
   ┌──────────────┐          ┌──────────────┐
   │ Stripe Token │          │Razorpay Token│
   │ ONLY sent    │          │  ONLY sent   │
   │ to Backend   │          │  to Backend  │
   └──────┬───────┘          └──────┬───────┘
          │                         │
          └────────────┬────────────┘
                       │
                       ↓
        ┌──────────────────────────────┐
        │   Landopsis Backend           │
        │                              │
        │ Receives: pm_123456 (token)  │
        │ Receives: amount: 2500.00    │
        │ Receives: currency: USD      │
        │                              │
        │ Backend Logic:               │
        │ ├─ Store token in DB (enc)   │
        │ ├─ Process payment via token │
        │ └─ NEVER sees raw card data  │
        │                              │
        │ Database:                    │
        │ {                            │
        │   "paymentId": "uuid",       │
        │   "token": "pm_123456",      │
        │   "last4": "1111",           │
        │   "brand": "Visa",           │
        │   "amount": 2500.00,         │
        │   "status": "success"        │
        │ }                            │
        │                              │
        │ Logs:                        │
        │ "Payment processed"          │
        │ "Amount: 2500.00"            │
        │ "Last4: ****1111"            │
        │ "Status: success"            │
        │ (NO card number, NO CVV)     │
        └──────────────────────────────┘

Key Points:
✓ Landopsis server NEVER sees raw card data
✓ Landopsis server NEVER sees CVV
✓ Landopsis server NEVER handles card encryption
✓ Landopsis stores ONLY tokenized data
✓ Tokens are encrypted before storage
✓ Tokens cannot be reversed to card number
✓ PCI-DSS Level 1 achieved via tokenization
✓ Card data handled by Stripe/Razorpay (their responsibility)
```

---

## 3. GDPR COMPLIANCE

```
✓ Article 5: Lawfulness of Processing
  ├─ Clear legal basis: User consent (opt-in for marketing)
  ├─ Privacy policy accepted before signup
  └─ Specific use cases documented

✓ Article 6: Lawfulness
  ├─ Consent for data processing
  ├─ Contractual necessity (for bookings)
  ├─ Legal obligation (PCI-DSS)
  └─ Legitimate interests documented

✓ Article 13/14: Privacy Information
  ├─ Privacy policy: https://landopsis.com/privacy
  ├─ Data processing notice during signup
  ├─ Consent checkboxes:
  │  ├─ Terms of Service (required)
  │  ├─ Privacy Policy (required)
  │  ├─ Marketing emails (optional)
  │  └─ Analytics tracking (optional)
  └─ Easy opt-out mechanism

✓ Article 17: Right to be Forgotten
  ├─ User account deletion:
  │  ├─ POST /user/account/delete
  │  ├─ 30-day grace period (data still recoverable)
  │  ├─ After 30 days: Permanently deleted
  │  └─ Backups deleted after 30 days
  │
  ├─ Data deletion process:
  │  ├─ Mark user.isDeleted = true
  │  ├─ Anonymize PII (hash email, phone)
  │  ├─ Retain booking history (legal requirement)
  │  ├─ Delete documents from S3
  │  └─ Remove from marketing lists
  │
  └─ Exceptions:
     ├─ Tax records (7 years, legal requirement)
     ├─ Booking history (legal requirement)
     └─ Audit logs (legal requirement)

✓ Article 20: Data Portability
  ├─ User can export all personal data
  ├─ Endpoint: GET /user/data-export (generates zip)
  ├─ Format: JSON + CSV (machine-readable)
  ├─ Includes: Profile, bookings, payments, documents
  └─ Delivery: Email with download link (7-day expiry)

✓ Article 32: Data Protection
  ├─ Encryption at rest (AES-256)
  ├─ Encryption in transit (TLS 1.3)
  ├─ Access controls (RBAC)
  ├─ Audit logging
  └─ Annual security assessments

✓ Article 33: Breach Notification
  ├─ Incident response team (on-call 24/7)
  ├─ Breach detection: Automated + manual
  ├─ Notification to authorities within 72 hours
  ├─ Notification to affected users
  └─ Public disclosure if > 500 users affected

✓ Article 34: Communications with Subjects
  ├─ Email notifications for data processing
  ├─ Clear, plain language
  ├─ Unsubscribe option on all emails
  └─ Do Not Track (DNT) header respected

✓ DPA (Data Processing Agreement)
  ├─ Signed with data processors (cloud providers)
  ├─ Standard Contractual Clauses (SCCs)
  ├─ Processors:
  │  ├─ AWS (data storage)
  │  ├─ SendGrid (email)
  │  ├─ Twilio (SMS)
  │  ├─ Stripe/Razorpay (payments)
  │  └─ Third-party APIs
  │
  └─ Each has DPA + Privacy Shield compliance
```

---

## 4. ADDITIONAL SECURITY MEASURES

### Infrastructure Security
```
Network Architecture:
├─ VPC with private subnets
├─ Public subnet only for ALB
├─ Private subnets for backend services
├─ Database in isolated subnet (no internet)
├─ NAT gateway for outbound traffic
└─ VPC endpoints for AWS services (S3, Secrets Manager)

Firewall Rules:
├─ Inbound: Only HTTPS (443), SSH (22) for admin
├─ Outbound: Only required services (API, databases, SNS)
├─ Default deny (whitelist only required)
└─ Regular review & audit

DDoS Protection:
├─ AWS Shield Standard (automatic)
├─ AWS Shield Advanced (optional, paid)
├─ Rate limiting at ALB
├─ WAF rules to block known attacks
└─ Traffic scrubbing for volumetric attacks
```

### Secrets Rotation
```
API Keys (Razorpay, Stripe, Amadeus):
├─ Rotation: Every 90 days (or on incident)
├─ Process:
│  ├─ Generate new key at provider
│  ├─ Update in AWS Secrets Manager
│  ├─ Deploy code to use new key
│  ├─ Revoke old key at provider
│  └─ Verify in logs (new key used)
│
└─ Automation: AWS Secrets Manager rotation

Database Credentials:
├─ Rotation: Every 90 days
├─ Process: Zero-downtime rotation via Secrets Manager
└─ Separate read/write credentials for least privilege

SSL Certificates:
├─ Auto-renewal via Let's Encrypt (before expiry)
├─ Monitoring: Alerts 30 days before expiry
└─ Backup: Multiple CAs for redundancy
```

### Incident Response
```
Incident Response Plan:
├─ Detection:
│  ├─ Automated alerts (SIEM, monitoring)
│  ├─ User reports
│  └─ Security team audits
│
├─ Response:
│  ├─ Activate incident commander
│  ├─ Assess scope & severity
│  ├─ Contain incident (isolate affected systems)
│  ├─ Investigate root cause
│  ├─ Eradicate threat
│  ├─ Recover systems
│  └─ Communicate with stakeholders
│
├─ Communication:
│  ├─ Internal: Slack, email, call bridge
│  ├─ External: Email, status page, press release
│  ├─ Timing: Immediately for critical incidents
│  └─ Transparency: Honest communication
│
└─ Post-Incident:
   ├─ Root cause analysis (RCA)
   ├─ Action items to prevent recurrence
   ├─ All-hands retrospective
   └─ Public post-mortem (if applicable)

Backup & Disaster Recovery:
├─ Database backups:
│  ├─ Frequency: Every 6 hours (automated)
│  ├─ Retention: 30 days
│  ├─ Storage: S3 (cross-region)
│  ├─ Encryption: KMS
│  └─ Testing: Monthly restore drills
│
├─ RTO (Recovery Time Objective): 1 hour
├─ RPO (Recovery Point Objective): 1 hour
└─ Failover: Automatic to secondary region
```

---

## 5. SECURITY CHECKLIST FOR DEPLOYMENT

```
Before Production Release:
─────────────────────────

Code Security:
☐ No hardcoded secrets, API keys, passwords
☐ All input validated & sanitized
☐ SQL injection prevention (parameterized queries)
☐ XSS prevention (output encoding, CSP headers)
☐ CSRF tokens on state-changing endpoints
☐ No admin endpoints accessible to users
☐ Proper error handling (no stack traces to client)
☐ Logging sanitized (no PII/cards)
☐ All tests passing
☐ Code review approved by 2 senior engineers

Infrastructure:
☐ TLS 1.3 enabled, HTTP → HTTPS redirect
☐ Firewall rules: Default deny
☐ Database: Encrypted, no public access
☐ Secrets in Secrets Manager, rotated
☐ S3 buckets: Private, versioning enabled
☐ Backups: Automated, tested
☐ Monitoring: Alerts configured
☐ Logging: Centralized, retained 7+ years
☐ WAF rules: OWASP Top 10 protected

API Security:
☐ Authentication required on all endpoints
☐ Authorization checks (RBAC)
☐ Rate limiting enabled
☐ CORS configured (no wildcards)
☐ API versioning implemented
☐ Request/response validation (DTOs)
☐ Webhook signature verification
☐ Idempotency keys for mutations
☐ API documentation (OpenAPI/Swagger)
☐ Security headers: HSTS, CSP, X-Frame-Options

Payment Security:
☐ PCI-DSS compliant (tokenization)
☐ No raw card data stored
☐ Webhook signature verification
☐ Payment gateway credentials in Secrets Manager
☐ Fraud detection rules configured
☐ 3D Secure for high-value transactions
☐ Refund logic tested
☐ Reconciliation process verified

Compliance:
☐ Privacy policy published
☐ Data processing notice in signup
☐ Consent checkboxes (ToS, Privacy, Marketing)
☐ Data deletion endpoint working
☐ Data export working
☐ DPA signed with all processors
☐ GDPR & PCI-DSS compliance verified
☐ Incident response plan documented
☐ Legal review completed

Testing:
☐ Unit tests: >80% coverage
☐ Integration tests: Critical paths
☐ Security tests: OWASP ZAP scan
☐ Penetration testing: Scheduled
☐ Load testing: >1000 RPS capacity
☐ Chaos engineering: Failure scenarios
☐ API contract testing
☐ Database migration testing
☐ Backup & restore tested

Documentation:
☐ API documentation complete
☐ Deployment guide written
☐ Runbook for on-call
☐ Incident response plan
☐ Security policies documented
☐ Architecture diagrams
☐ Data flow diagrams
☐ Database schema documented
☐ Troubleshooting guide

Post-Deployment:
☐ Security monitoring active (24/7)
☐ Alerting configured & tested
☐ On-call rotation started
☐ Status page live
☐ User communication sent
☐ Analytics & metrics visible
☐ Performance baselines established
☐ Weekly security log reviews
☐ Monthly security audit
☐ Quarterly penetration testing
```

---

## SUMMARY

Landopsis implements **bank-grade security** with:
- ✓ Multi-factor authentication (TOTP + SMS)
- ✓ End-to-end encryption (TLS 1.3 + AES-256)
- ✓ PCI-DSS Level 1 compliance (tokenized payments)
- ✓ GDPR compliance (data portability, deletion, privacy)
- ✓ OWASP Top 10 protection
- ✓ 24/7 monitoring & incident response
- ✓ Annual penetration testing
- ✓ Immutable audit logs (7+ years)
- ✓ Zero-trust network architecture
- ✓ Automated secret rotation

