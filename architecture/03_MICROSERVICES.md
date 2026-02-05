# LANDOPSIS - Microservices Architecture

## Overview
9 independent, deployable microservices with event-driven communication via message queues.

---

## 1. API GATEWAY SERVICE

### Purpose
Central entry point for all client requests. Handles routing, authentication, rate limiting, request validation, and response transformation.

### Key Responsibilities
- **Request Routing**: Forward requests to appropriate microservices
- **Authentication**: Validate JWT tokens from API Gateway middleware
- **Rate Limiting**: 500 requests/min per user, 10,000 requests/min per IP
- **Request Logging**: Log all requests with request ID for tracing
- **CORS**: Enforce origin whitelist
- **Compression**: GZIP response compression
- **Caching**: Cache GET responses (configurable TTL)
- **Circuit Breaking**: Fallback when downstream services fail
- **Load Balancing**: Round-robin across service replicas

### Endpoints (Proxy Routes)
```
POST   /api/v1/auth/login           → auth-service
POST   /api/v1/auth/signup          → auth-service
POST   /api/v1/auth/refresh         → auth-service
POST   /api/v1/auth/mfa/verify      → auth-service

GET    /api/v1/user/profile         → user-service
PUT    /api/v1/user/profile         → user-service
POST   /api/v1/user/documents       → user-service
PUT    /api/v1/user/preferences     → user-service

POST   /api/v1/booking/search       → booking-service
GET    /api/v1/booking/:id          → booking-service
POST   /api/v1/booking/create       → booking-service
POST   /api/v1/booking/:id/cancel   → booking-service

POST   /api/v1/payment/initiate     → payment-service
POST   /api/v1/payment/confirm      → payment-service
GET    /api/v1/payment/:id/status   → payment-service
POST   /api/v1/payment/webhook      → payment-service (public)

GET    /api/v1/tickets/:id          → ticket-service
POST   /api/v1/tickets/:id/email    → ticket-service

GET    /api/v1/visa/requirements    → visa-service
POST   /api/v1/visa/apply           → visa-service

POST   /api/v1/insurance/quote      → insurance-service
POST   /api/v1/insurance/purchase   → insurance-service
```

### Technology Stack
- Framework: Express.js / Fastify
- Service Discovery: Consul / Kubernetes DNS
- Load Balancer: AWS ALB / Nginx
- Rate Limiter: Redis-based
- Middleware: Custom auth, logging, error handling

### Deployment
- Replica Count: 3-5 (auto-scale)
- Resource: 500MB RAM, 0.25 CPU
- Health Check: Readiness + Liveness probes every 10s

---

## 2. AUTH SERVICE

### Purpose
Centralized authentication and authorization. Manages user sessions, JWT tokens, OAuth providers, and MFA.

### Key Responsibilities
- **User Registration**: Email verification, password hashing (bcrypt), KYC validation
- **Login**: Email + password validation, session creation, JWT token generation
- **OAuth Integration**: Google, Apple, Microsoft logins
- **MFA**: TOTP (Google Authenticator) + SMS verification
- **Token Management**: JWT generation, refresh, revocation
- **Session Management**: Redis-backed sessions with 24-hour TTL
- **Logout**: Session invalidation, token blacklist
- **Password Reset**: Secure token generation, email verification
- **Audit Logging**: All auth events logged with IP, location, device

### Database Schema
```sql
users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  firstName VARCHAR(100),
  lastName VARCHAR(100),
  phone VARCHAR(20),
  country VARCHAR(2),
  role ENUM('user', 'admin', 'support'),
  status ENUM('active', 'inactive', 'suspended'),
  emailVerified BOOLEAN DEFAULT false,
  kycVerified BOOLEAN DEFAULT false,
  kycExpiry TIMESTAMP,
  mfaEnabled BOOLEAN DEFAULT false,
  mfaMethod ENUM('totp', 'sms'),
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP,
  lastLoginAt TIMESTAMP,
  isDeleted BOOLEAN DEFAULT false
);

sessions (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  token VARCHAR(500),
  expiresAt TIMESTAMP,
  ipAddress VARCHAR(45),
  userAgent TEXT,
  deviceId VARCHAR(255),
  createdAt TIMESTAMP,
  isRevoked BOOLEAN DEFAULT false
);

auditLogs (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  action VARCHAR(100), -- 'login', 'logout', 'mfa_verify', 'password_reset'
  status ENUM('success', 'failure'),
  ipAddress VARCHAR(45),
  userAgent TEXT,
  errorMessage TEXT,
  createdAt TIMESTAMP
);
```

### API Endpoints
```
POST   /auth/register
  Body: { email, password, firstName, lastName, phone, country }
  Returns: { userId, message, verificationEmailSent }

POST   /auth/verify-email
  Body: { email, token }
  Returns: { success }

POST   /auth/login
  Body: { email, password }
  Returns: { accessToken, refreshToken, user, mfaRequired }

POST   /auth/mfa/setup
  Requires: JWT
  Returns: { qrCode, secret, backupCodes }

POST   /auth/mfa/verify
  Body: { userId, code, method }
  Returns: { success, accessToken, refreshToken }

POST   /auth/refresh
  Body: { refreshToken }
  Returns: { accessToken, refreshToken }

POST   /auth/logout
  Requires: JWT
  Returns: { success }

POST   /auth/password-reset
  Body: { email }
  Returns: { message }

POST   /auth/password-reset/confirm
  Body: { token, newPassword }
  Returns: { success }

GET    /auth/validate
  Requires: JWT
  Returns: { valid, user, permissions }
```

### Security Measures
- Password: Bcrypt with 12 rounds, minimum 12 characters
- JWT: HS256/RS256, 15-minute expiry
- Refresh Token: Separate, stored in secure httpOnly cookie, 7-day expiry
- MFA: TOTP (RFC 6238) + SMS verification
- Session: Redis, 24-hour TTL, IP binding (optional)
- Audit: All auth events logged, suspicious activity alerts
- Rate Limiting: 5 login attempts/5 minutes per email

### Technology Stack
- JWT Library: jsonwebtoken
- Password Hashing: bcrypt
- TOTP: speakeasy
- SMS: Twilio
- Email: SendGrid
- Session Store: Redis

### Deployment
- Replica Count: 2-3
- Resource: 400MB RAM, 0.25 CPU
- Health Check: JWT validation endpoint

---

## 3. USER SERVICE

### Purpose
Manages user profiles, preferences, notification settings, and document uploads.

### Key Responsibilities
- **Profile Management**: Get, update user info, avatar upload
- **Preferences**: Store travel preferences (airlines, seat type, meal, etc.)
- **Document Management**: Upload passport, visa, driver's license, insurance documents
- **Notification Settings**: Email, SMS, push notification preferences
- **Address Book**: Save favorite addresses, hotels
- **Loyalty Programs**: Store airline/hotel loyalty IDs
- **KYC Documents**: Verify identity documents
- **Account Deletion**: GDPR-compliant user data deletion

### Database Schema
```sql
userProfiles (
  id UUID PRIMARY KEY,
  userId UUID UNIQUE REFERENCES users(id),
  dateOfBirth DATE,
  gender ENUM('male', 'female', 'other'),
  nationality VARCHAR(2),
  passportNumber VARCHAR(50),
  passportCountry VARCHAR(2),
  passportExpiry DATE,
  profilePictureUrl VARCHAR(500),
  phone VARCHAR(20),
  emergencyContactName VARCHAR(100),
  emergencyContactPhone VARCHAR(20),
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

userPreferences (
  id UUID PRIMARY KEY,
  userId UUID UNIQUE REFERENCES users(id),
  preferredAirlines TEXT[], -- ['AA', 'BA', 'SQ']
  preferredSeatType ENUM('window', 'aisle', 'any'),
  preferredMealType ENUM('vegetarian', 'vegan', 'halal', 'kosher', 'any'),
  mealAllegies TEXT,
  wheelchairAccessible BOOLEAN,
  unaccompaniedMinor BOOLEAN,
  frequentFlyerNumbers JSONB, -- { 'AA': 'ABC123', 'BA': 'XYZ789' }
  hotelLoyaltyNumbers JSONB,
  language VARCHAR(5) DEFAULT 'en',
  currency VARCHAR(3) DEFAULT 'USD',
  timezone VARCHAR(50),
  notificationPreferences JSONB, -- { email: true, sms: true, push: true }
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

userDocuments (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  documentType ENUM('passport', 'visa', 'driver_license', 'insurance'),
  fileName VARCHAR(255),
  fileUrl VARCHAR(500), -- S3 URL
  expiryDate DATE,
  status ENUM('pending', 'verified', 'rejected'),
  uploadedAt TIMESTAMP,
  verifiedAt TIMESTAMP,
  isDeleted BOOLEAN DEFAULT false
);

userAddresses (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  type ENUM('home', 'work', 'other'),
  street VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(100),
  zipCode VARCHAR(20),
  country VARCHAR(2),
  isDefault BOOLEAN DEFAULT false,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

### API Endpoints
```
GET    /user/profile
  Requires: JWT
  Returns: { id, email, firstName, lastName, phone, ... }

PUT    /user/profile
  Requires: JWT
  Body: { firstName, lastName, phone, timezone, ... }
  Returns: { updatedProfile }

PUT    /user/profile/avatar
  Requires: JWT, multipart/form-data
  Body: { file }
  Returns: { avatarUrl }

GET    /user/preferences
  Requires: JWT
  Returns: { preferredAirlines, seatType, mealType, ... }

PUT    /user/preferences
  Requires: JWT
  Body: { preferredAirlines, seatType, ... }
  Returns: { updatedPreferences }

POST   /user/documents
  Requires: JWT, multipart/form-data
  Body: { documentType, file, expiryDate }
  Returns: { documentId, uploadedAt }

GET    /user/documents
  Requires: JWT
  Returns: [{ id, type, fileName, status, expiryDate }]

DELETE /user/documents/:id
  Requires: JWT
  Returns: { success }

POST   /user/addresses
  Requires: JWT
  Body: { type, street, city, state, zipCode, country, isDefault }
  Returns: { addressId }

GET    /user/addresses
  Requires: JWT
  Returns: [{ id, type, street, city, ... }]

PUT    /user/addresses/:id
  Requires: JWT
  Body: { type, street, city, ... }
  Returns: { updatedAddress }

DELETE /user/addresses/:id
  Requires: JWT
  Returns: { success }

PUT    /user/notification-settings
  Requires: JWT
  Body: { email, sms, push, emailFrequency }
  Returns: { updatedSettings }

POST   /user/account/delete
  Requires: JWT
  Body: { password, reason }
  Returns: { message, deleteScheduledAt }
```

### Security Measures
- Document Upload: File type validation (PDF, JPEG, PNG), virus scan, encryption
- Storage: AWS S3 with encryption, private bucket, signed URLs
- PII Protection: Encrypt sensitive fields (SSN, passport number)
- GDPR: 30-day deletion grace period, data export capability
- Audit: All document uploads logged

### Technology Stack
- File Upload: Multer + S3
- Encryption: crypto (Node.js built-in)
- Virus Scanning: ClamAV API
- Document Verification: AWS Rekognition (optional)

### Deployment
- Replica Count: 2
- Resource: 300MB RAM, 0.25 CPU
- Health Check: Profile endpoint

---

## 4. BOOKING SERVICE

### Purpose
Orchestrates flight, hotel, and package bookings. Integrates with GDS providers, manages itineraries, and handles cancellations.

### Key Responsibilities
- **Search**: Query flights (Amadeus), hotels (Booking.com)
- **Availability**: Check real-time inventory and pricing
- **Itinerary Building**: Create multi-leg, multi-hotel packages
- **Booking Creation**: Reserve flights, hotels, create booking record
- **Booking Management**: View, modify, cancel bookings
- **Pricing**: Calculate fares, taxes, fees
- **Cancellation**: Handle refunds, rebooking logic
- **Audit Trail**: Track all booking changes

### Microservices
```
Booking Service (Orchestrator)
├── Flight Sub-Service (Amadeus integration)
├── Hotel Sub-Service (Booking.com integration)
├── Itinerary Sub-Service (Multi-leg package building)
└── Inventory Sub-Service (Cache & availability checking)
```

### Database Schema
```sql
bookings (
  id UUID PRIMARY KEY,
  bookingReference VARCHAR(10) UNIQUE, -- 'LD123456'
  userId UUID REFERENCES users(id),
  status ENUM('pending', 'confirmed', 'cancelled', 'completed'),
  bookingType ENUM('flight', 'hotel', 'package'),
  totalPrice DECIMAL(12, 2),
  currency VARCHAR(3),
  taxAmount DECIMAL(10, 2),
  discountAmount DECIMAL(10, 2),
  paymentStatus ENUM('unpaid', 'paid', 'refunded', 'partial_refunded'),
  createdAt TIMESTAMP,
  confirmedAt TIMESTAMP,
  cancelledAt TIMESTAMP,
  expiresAt TIMESTAMP,
  notes TEXT
);

flightBookings (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  pnr VARCHAR(6), -- From airline
  airline VARCHAR(3),
  departureAirport VARCHAR(3),
  arrivalAirport VARCHAR(3),
  departureTime TIMESTAMP,
  arrivalTime TIMESTAMP,
  flightNumber VARCHAR(10),
  aircraft VARCHAR(10),
  seatNumber VARCHAR(10),
  className ENUM('economy', 'business', 'first'),
  baseFare DECIMAL(10, 2),
  fuel DECIMAL(10, 2),
  taxes DECIMAL(10, 2),
  status ENUM('booked', 'checked_in', 'completed', 'cancelled')
);

hotelBookings (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  confirmationNumber VARCHAR(50),
  hotelId VARCHAR(100),
  hotelName VARCHAR(255),
  checkInDate DATE,
  checkOutDate DATE,
  numberOfNights INT,
  roomType VARCHAR(100),
  numberOfRooms INT,
  numberOfGuests INT,
  roomRate DECIMAL(10, 2),
  status ENUM('reserved', 'confirmed', 'checked_in', 'completed', 'cancelled')
);

itineraries (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  segments JSON, -- Array of flight/hotel segments
  startDate DATE,
  endDate DATE,
  destinations VARCHAR(500)[],
  itineraryUrl VARCHAR(500), -- Shareable itinerary URL
  createdAt TIMESTAMP
);

cancellations (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  reason TEXT,
  refundAmount DECIMAL(12, 2),
  cancellationFee DECIMAL(10, 2),
  refundStatus ENUM('pending', 'processed', 'failed'),
  refundedAt TIMESTAMP,
  createdAt TIMESTAMP
);
```

### API Endpoints
```
POST   /booking/search
  Body: { origin, destination, departureDate, returnDate, passengers, class }
  Returns: [{ flightId, airline, price, departure, arrival, ... }]

GET    /booking/search/:id
  Returns: { flightDetails, availability }

POST   /booking/create
  Requires: JWT
  Body: { flightIds, hotelIds, passengers, contactEmail }
  Returns: { bookingId, bookingReference, totalPrice, expiresAt }

GET    /booking/:id
  Requires: JWT
  Returns: { bookingReference, status, flights, hotels, passengers, ... }

GET    /booking?userId=:userId
  Requires: JWT
  Returns: [{ bookingReference, status, createdAt, totalPrice }]

PUT    /booking/:id/modify
  Requires: JWT
  Body: { changes } -- Limited to date/seat changes
  Returns: { updatedBooking, priceChange }

POST   /booking/:id/cancel
  Requires: JWT
  Body: { reason }
  Returns: { cancellationId, refundAmount, refundStatus }

GET    /booking/:id/cancellation/:cancellationId
  Returns: { status, refundAmount, refundedAt }

POST   /booking/:id/email-itinerary
  Requires: JWT
  Body: { recipientEmail }
  Returns: { success }

POST   /booking/validate
  Body: { flightIds, hotelIds, passengers, dates }
  Returns: { valid, errors[] }
```

### Third-Party Integration
```
Amadeus API (Flights)
├─ Flight Search: GET /v2/shopping/flight-offers
├─ Booking: POST /v1/booking/flight-orders
├─ PNR Retrieval: GET /v2/booking/flight-orders/:id
└─ Pricing: POST /v1/shopping/flight-offers/pricing

Booking.com Affiliate API (Hotels)
├─ Hotel Search: GET /properties/json
├─ Availability: GET /getHotels
├─ Rate Details: GET /getAvailability
└─ Booking Ref: POST /order

Sabre (Fallback GDS)
└─ SFTP feed for inventory
```

### Caching Strategy
- Flight Search Results: 30 minutes (Redis)
- Hotel Availability: 15 minutes (Redis)
- Pricing Cache: 5 minutes (Redis)
- Invalidate: On booking confirmation, price update

### Technology Stack
- Amadeus SDK: amadeus-node
- RabbitMQ: amqplib
- Redis: ioredis
- Calculation: decimal.js (arbitrary precision)

### Deployment
- Replica Count: 3
- Resource: 512MB RAM, 0.5 CPU
- Health Check: Search endpoint

---

## 5. PAYMENT SERVICE

### Purpose
PCI-DSS compliant payment processing with support for Razorpay (INR) and Stripe (international).

### Key Responsibilities
- **Payment Initiation**: Create payment intent, generate payment links
- **Payment Processing**: Tokenize, process, handle 3D Secure
- **Webhook Handling**: Receive and validate webhooks from gateways
- **Reconciliation**: Match payments with bookings
- **Refunds**: Process refunds, handle partial refunds
- **Tokenization**: Store payment methods securely (PCI-compliant)
- **Fraud Detection**: Basic fraud checks, velocity checks
- **Settlement**: Track settlement to merchant account
- **Audit Logging**: Every transaction logged and encrypted

### Database Schema
```sql
payments (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  userId UUID REFERENCES users(id),
  amount DECIMAL(12, 2),
  currency VARCHAR(3),
  paymentGateway ENUM('razorpay', 'stripe'),
  gatewayTransactionId VARCHAR(255),
  status ENUM('pending', 'processing', 'success', 'failed', 'refunded'),
  paymentMethod ENUM('card', 'netbanking', 'upi', 'wallet'),
  cardTokenId VARCHAR(255), -- Tokenized, not full card
  last4Digits VARCHAR(4),
  cardBrand VARCHAR(20),
  fraudScore DECIMAL(3, 2),
  fraudStatus ENUM('approved', 'manual_review', 'rejected'),
  ipAddress VARCHAR(45),
  userAgent TEXT,
  errorCode VARCHAR(50),
  errorMessage TEXT,
  createdAt TIMESTAMP,
  processedAt TIMESTAMP,
  isDeleted BOOLEAN DEFAULT false
);

paymentTokens (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  token VARCHAR(500), -- Vault token (never raw card)
  paymentGateway ENUM('razorpay', 'stripe'),
  last4Digits VARCHAR(4),
  cardBrand VARCHAR(20),
  expiryMonth INT,
  expiryYear INT,
  isDefault BOOLEAN DEFAULT false,
  isDeleted BOOLEAN DEFAULT false,
  createdAt TIMESTAMP,
  deletedAt TIMESTAMP
);

refunds (
  id UUID PRIMARY KEY,
  paymentId UUID REFERENCES payments(id),
  amount DECIMAL(12, 2),
  reason ENUM('booking_cancellation', 'user_request', 'system_refund'),
  status ENUM('pending', 'processed', 'failed'),
  gatewayRefundId VARCHAR(255),
  createdAt TIMESTAMP,
  processedAt TIMESTAMP
);

paymentAuditLogs (
  id UUID PRIMARY KEY,
  paymentId UUID REFERENCES payments(id),
  action VARCHAR(100), -- 'initiated', 'processed', 'webhook_received', 'refunded'
  details JSONB,
  ipAddress VARCHAR(45),
  createdAt TIMESTAMP
);
```

### Razorpay Integration
```
Payment Flow:
1. Mobile App: Collect payment method via Razorpay.js (no raw card data)
2. App sends: tokenId to backend
3. Backend: Create payment order via Razorpay API
4. App: Shows Razorpay checkout (if needed for UPI/netbanking)
5. Razorpay: Sends webhook to backend
6. Backend: Verify webhook signature, update booking status
7. Send: Confirmation to client

Razorpay API Calls:
├─ POST /api/orders (create order)
├─ POST /api/payments/{id}/capture (capture payment)
├─ GET /api/payments/{id} (payment status)
├─ POST /api/refunds (initiate refund)
└─ POST /api/tokens (tokenize card)

Webhook:
└─ payment.authorized, payment.failed, payment.captured, refund.processed
```

### Stripe Integration
```
Payment Flow:
1. Mobile App: Collect payment via Stripe SDK (Elements)
2. App sends: paymentMethodId to backend
3. Backend: Create PaymentIntent via Stripe API
4. If 3D Secure needed: Return clientSecret to app
5. App: Confirm payment (may require 3DS auth)
6. Stripe: Sends webhook to backend
7. Backend: Verify, update booking
8. Send: Confirmation

Stripe API Calls:
├─ POST /v1/payment_intents (create intent)
├─ POST /v1/payment_intents/{id}/confirm (confirm)
├─ GET /v1/payment_intents/{id} (status)
├─ POST /v1/refunds (refund)
└─ POST /v1/payment_methods (tokenize)

Webhook:
└─ payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
```

### API Endpoints
```
POST   /payment/initiate
  Requires: JWT
  Body: { bookingId, amount, currency, paymentGateway, paymentMethodId }
  Returns: { paymentId, clientSecret (Stripe), orderUrl (Razorpay) }

POST   /payment/confirm
  Requires: JWT
  Body: { paymentId, paymentIntentId (Stripe) }
  Returns: { success, paymentId, bookingId, status }

GET    /payment/:id/status
  Requires: JWT
  Returns: { paymentId, status, amount, bookingId }

POST   /payment/webhook/razorpay
  Body: { event, payload, signature }
  Returns: { success } (HTTP 200 to acknowledge)

POST   /payment/webhook/stripe
  Body: Raw event from Stripe
  Header: x-stripe-signature
  Returns: { success } (HTTP 200 to acknowledge)

GET    /payment/transactions
  Requires: JWT
  Query: { userId, limit, offset, status }
  Returns: [{ paymentId, status, amount, createdAt }]

POST   /payment/:id/refund
  Requires: JWT + Admin role
  Body: { amount, reason }
  Returns: { refundId, status, processedAt }

GET    /payment/:id/refund/:refundId
  Returns: { refundId, status, amount, processedAt }

POST   /payment/tokens
  Requires: JWT
  Body: { paymentMethodId, isDefault }
  Returns: { tokenId, last4Digits, cardBrand }

GET    /payment/tokens
  Requires: JWT
  Returns: [{ tokenId, last4Digits, cardBrand, expiryMonth, isDefault }]

DELETE /payment/tokens/:id
  Requires: JWT
  Returns: { success }
```

### Security Measures
- **PCI-DSS Level 1 Compliance**:
  - Never store full card data
  - Tokenize all cards via payment gateway
  - Encrypt stored tokens (AES-256)
  - No card data in logs
  - Secure channels (TLS 1.3)
  
- **Fraud Detection**:
  - Velocity checks (max 3 failed attempts/15 min)
  - Amount anomaly detection
  - IP geolocation checks
  - Device fingerprinting
  - 3D Secure for high-value transactions (>$500)

- **Webhook Security**:
  - Signature verification (HMAC-SHA256)
  - Idempotency checks (prevent duplicate processing)
  - Request timeout & retry logic
  - Encrypted audit logs (7-year retention)

### Technology Stack
- Razorpay SDK: razorpay
- Stripe SDK: stripe
- Encryption: crypto + @aws-sdk/client-secrets-manager
- Fraud Detection: custom logic
- Message Queue: RabbitMQ (async refunds, settlement)

### Deployment
- Replica Count: 3
- Resource: 512MB RAM, 0.5 CPU
- Health Check: Payment status endpoint
- Secrets: AWS Secrets Manager (auto-rotated)

---

## 6. TICKET SERVICE

### Purpose
Generates, stores, and distributes boarding passes, invoices, and travel documents.

### Key Responsibilities
- **Ticket Generation**: Generate PDF boarding passes from booking data
- **QR Code**: Create scannable QR codes for check-in
- **Invoice Generation**: Create PDF invoices
- **Storage**: Upload to S3 with encryption
- **Distribution**: Email tickets to users
- **Retrieval**: Provide download links (signed S3 URLs)
- **Mobile Display**: Return base64 encoded tickets for app display

### Database Schema
```sql
tickets (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  flightBookingId UUID REFERENCES flightBookings(id),
  ticketNumber VARCHAR(50),
  pnr VARCHAR(6),
  passengerName VARCHAR(255),
  fileName VARCHAR(255),
  fileUrl VARCHAR(500), -- S3 URL
  encryptionKey VARCHAR(255), -- AES key
  status ENUM('generated', 'issued', 'used', 'voided'),
  generatedAt TIMESTAMP,
  validFrom DATE,
  validUntil DATE,
  isDeleted BOOLEAN DEFAULT false
);

invoices (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  invoiceNumber VARCHAR(50) UNIQUE,
  amount DECIMAL(12, 2),
  currency VARCHAR(3),
  fileName VARCHAR(255),
  fileUrl VARCHAR(500), -- S3 URL
  status ENUM('draft', 'issued', 'sent'),
  issuedAt TIMESTAMP,
  isDeleted BOOLEAN DEFAULT false
);
```

### API Endpoints
```
POST   /ticket/generate
  Requires: JWT + Admin role (triggered by payment service)
  Body: { bookingId, flightBookingId, passengerName }
  Returns: { ticketId, fileUrl, qrCode }

GET    /ticket/:id
  Requires: JWT
  Returns: { ticketId, ticketNumber, pnr, fileUrl, base64Content }

GET    /ticket/:id/download
  Requires: JWT
  Response: PDF file (signed S3 URL)

POST   /ticket/:id/email
  Requires: JWT
  Body: { recipientEmail }
  Returns: { success, sentAt }

POST   /invoice/generate
  Requires: JWT + Admin role
  Body: { bookingId }
  Returns: { invoiceId, fileUrl, invoiceNumber }

GET    /invoice/:id
  Requires: JWT
  Returns: { invoiceId, invoiceNumber, amount, fileUrl }
```

### PDF Template (Handlebars)
```handlebars
BOARDING PASS
Airline: {{airline}}
Flight: {{flightNumber}} | {{departureDate}} {{departureTime}}
From: {{departure}} → {{arrival}}
Seat: {{seatNumber}}
Passenger: {{passengerName}}
PNR: {{pnr}}
{{qrCode}}
```

### Technology Stack
- PDF Generation: Puppeteer / PDFKit
- QR Code: qrcode.js
- S3 Upload: @aws-sdk/client-s3
- Encryption: crypto (AES-256)
- Email: SendGrid (async via queue)
- Template: Handlebars

### Deployment
- Replica Count: 2
- Resource: 1GB RAM, 0.5 CPU (memory-intensive for PDF)
- Health Check: Ticket retrieval endpoint

---

## 7. NOTIFICATION SERVICE

### Purpose
Sends emails, SMS, and push notifications across all channels.

### Key Responsibilities
- **Email**: Transactional emails (SendGrid)
- **SMS**: OTP, alerts (Twilio)
- **Push Notifications**: iOS/Android (Firebase Cloud Messaging)
- **Template Management**: Store email & SMS templates
- **Batch Sending**: Handle bulk notifications
- **Logging**: Track all sent notifications
- **Unsubscribe**: Respect user preferences

### Channels
```
Email (SendGrid)
├─ Booking Confirmation
├─ Payment Receipt
├─ Ticket Issuance
├─ Cancellation Confirmation
├─ Promotion/Newsletter
└─ Account Alerts

SMS (Twilio)
├─ OTP
├─ Booking Status
├─ Payment Status
├─ Check-in Reminder
└─ Urgent Alerts

Push (Firebase)
├─ Booking Confirmation
├─ Check-in Reminder (24h, 6h, 2h before)
├─ Flight Delay/Cancellation
├─ Itinerary Updates
└─ Promotional Offers
```

### Database Schema
```sql
notificationLogs (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  type ENUM('email', 'sms', 'push'),
  channel VARCHAR(50), -- 'sendgrid', 'twilio', 'fcm'
  recipient VARCHAR(255), -- email, phone, or deviceId
  subject VARCHAR(255),
  template VARCHAR(100),
  templateData JSONB,
  status ENUM('queued', 'sent', 'failed', 'bounced'),
  retryCount INT DEFAULT 0,
  errorMessage TEXT,
  sentAt TIMESTAMP,
  createdAt TIMESTAMP
);

notificationTemplates (
  id UUID PRIMARY KEY,
  name VARCHAR(100) UNIQUE,
  type ENUM('email', 'sms', 'push'),
  subject VARCHAR(255),
  body TEXT, -- Handlebars template
  variables VARCHAR(500)[],
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

pushDevices (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  deviceId VARCHAR(255),
  fcmToken VARCHAR(255) UNIQUE,
  platform ENUM('ios', 'android'),
  isActive BOOLEAN DEFAULT true,
  registeredAt TIMESTAMP,
  lastUsedAt TIMESTAMP
);
```

### Message Queue Events
```
Events consumed from RabbitMQ/Kafka:

booking.confirmed → Send email + SMS + push
payment.succeeded → Send email + SMS
ticket.generated → Send email + SMS + push
booking.cancelled → Send email + SMS
support.reply → Send email + SMS + push
```

### API Endpoints
```
POST   /notification/email
  Requires: JWT + Admin role
  Body: { userId, template, templateData, subject }
  Returns: { notificationId, status }

POST   /notification/sms
  Requires: JWT + Admin role
  Body: { userId, template, templateData }
  Returns: { notificationId, status }

POST   /notification/push
  Requires: JWT + Admin role
  Body: { userId, title, body, deepLink }
  Returns: { notificationId, status }

GET    /notification/logs
  Requires: JWT
  Query: { userId, type, status, limit, offset }
  Returns: [{ notificationId, type, status, sentAt }]

PUT    /notification/preferences
  Requires: JWT
  Body: { email: true, sms: true, push: true, unsubscribeAll: false }
  Returns: { updatedPreferences }

POST   /notification/device/register
  Requires: JWT
  Body: { fcmToken, platform }
  Returns: { deviceId }

DELETE /notification/device/:deviceId
  Requires: JWT
  Returns: { success }
```

### Technology Stack
- Email: SendGrid API + Handlebars templates
- SMS: Twilio SDK
- Push: Firebase Admin SDK
- Message Queue: RabbitMQ (amqplib)
- Template Engine: Handlebars

### Deployment
- Replica Count: 2
- Resource: 256MB RAM, 0.25 CPU
- Health Check: Template retrieval endpoint

---

## 8. VISA SERVICE

### Purpose
Manages visa requirements, applications, and document collection for travel.

### Key Responsibilities
- **Requirement Lookup**: Determine visa requirements (origin → destination)
- **Application Processing**: Submit visa applications via iVisa API
- **Document Collection**: Request & collect required documents
- **Status Tracking**: Track application status
- **Approval Notifications**: Notify on approval/rejection

### Database Schema
```sql
visaRequirements (
  id UUID PRIMARY KEY,
  originCountry VARCHAR(2),
  destinationCountry VARCHAR(2),
  requiresVisa BOOLEAN,
  processingDaysMin INT,
  processingDaysMax INT,
  requiredDocuments VARCHAR(500)[],
  applicableNationalities VARCHAR(2)[],
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

visaApplications (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  userId UUID REFERENCES users(id),
  originCountry VARCHAR(2),
  destinationCountry VARCHAR(2),
  status ENUM('pending', 'submitted', 'approved', 'rejected', 'expired'),
  iVisaApplicationId VARCHAR(255),
  submittedAt TIMESTAMP,
  approvedAt TIMESTAMP,
  expiresAt TIMESTAMP,
  rejectionReason TEXT,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

visaDocuments (
  id UUID PRIMARY KEY,
  visaApplicationId UUID REFERENCES visaApplications(id),
  documentType VARCHAR(100), -- 'passport', 'bank_statement', etc.
  status ENUM('pending', 'submitted', 'verified'),
  fileUrl VARCHAR(500),
  submittedAt TIMESTAMP,
  verifiedAt TIMESTAMP
);
```

### API Endpoints
```
GET    /visa/requirements
  Query: { originCountry, destinationCountry }
  Returns: { requiresVisa, processingDays, requiredDocuments }

POST   /visa/apply
  Requires: JWT
  Body: { bookingId, originCountry, destinationCountry }
  Returns: { visaApplicationId, requiredDocuments[], documentDeadline }

GET    /visa/application/:id
  Requires: JWT
  Returns: { visaApplicationId, status, documents[], submittedAt, approvedAt }

POST   /visa/document/:applicationId
  Requires: JWT, multipart/form-data
  Body: { documentType, file }
  Returns: { documentId, documentType, status }

GET    /visa/document/:applicationId
  Requires: JWT
  Returns: [{ documentType, status, fileUrl, submittedAt }]
```

### Technology Stack
- iVisa API Integration: axios
- Document Storage: S3
- Cron: node-cron (daily status check)

### Deployment
- Replica Count: 1 (low traffic)
- Resource: 256MB RAM, 0.25 CPU

---

## 9. INSURANCE SERVICE

### Purpose
Quotes and sells travel insurance from partners (Allianz, AIG).

### Key Responsibilities
- **Quote Generation**: Query insurance providers for quotes
- **Plan Comparison**: Show plan options to users
- **Purchase**: Process insurance purchases
- **Policy Delivery**: Issue policy documents

### Database Schema
```sql
insurancePlans (
  id UUID PRIMARY KEY,
  provider VARCHAR(50), -- 'allianz', 'aig'
  name VARCHAR(255),
  coverageType VARCHAR(50), -- 'medical', 'cancellation', 'baggage'
  minAmount DECIMAL(12, 2),
  maxAmount DECIMAL(12, 2),
  premiumPerDay DECIMAL(8, 2),
  currency VARCHAR(3),
  features TEXT[],
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

insurancePolicies (
  id UUID PRIMARY KEY,
  bookingId UUID REFERENCES bookings(id),
  userId UUID REFERENCES users(id),
  planId UUID REFERENCES insurancePlans(id),
  policyNumber VARCHAR(50),
  premium DECIMAL(10, 2),
  coverageAmount DECIMAL(12, 2),
  startDate DATE,
  endDate DATE,
  status ENUM('active', 'expired', 'claimed'),
  policyUrl VARCHAR(500), -- S3 URL
  createdAt TIMESTAMP
);
```

### API Endpoints
```
POST   /insurance/quote
  Body: { destinationCountry, tripStartDate, tripEndDate, coverageAmount }
  Returns: [{ planId, planName, premium, coverage, features }]

POST   /insurance/purchase
  Requires: JWT
  Body: { bookingId, planId }
  Returns: { policyId, policyNumber, premium, policyUrl }

GET    /insurance/policy/:id
  Requires: JWT
  Returns: { policyId, policyNumber, coverage, startDate, endDate }
```

### Technology Stack
- Allianz/AIG API: Custom adapters
- Document Generation: Handlebars

### Deployment
- Replica Count: 1
- Resource: 256MB RAM, 0.25 CPU

---

## ANALYTICS SERVICE (EVENT PROCESSOR)

### Purpose
Consumes domain events and generates business intelligence data.

### Key Responsibilities
- **Event Consumption**: Receive events from message queue
- **Aggregation**: Aggregate metrics (bookings, revenue, users)
- **Reporting**: Generate reports for dashboard
- **Insights**: Trend analysis

### Events Consumed
```
booking.created
booking.confirmed
booking.cancelled
payment.succeeded
payment.failed
ticket.generated
user.registered
user.deleted
visa.approved
insurance.purchased
```

### Deployment
- Replica Count: 1 (can scale if needed)
- Resource: 512MB RAM, 0.5 CPU
- Storage: Analytics database (separate PostgreSQL instance)

---

## INTER-SERVICE COMMUNICATION

### Event-Driven (Async)
```
Booking Service creates booking
  ↓ Publishes event: booking.created
  ↓
Payment Service receives event
  ↓ Triggers payment initiation
  ↓
Payment Service processes payment
  ↓ Publishes event: payment.succeeded
  ↓
Ticket Service receives event
  ↓ Generates ticket
  ↓ Publishes event: ticket.generated
  ↓
Notification Service receives event
  ↓ Sends confirmation email/SMS
```

### Synchronous (REST)
```
API Gateway
  ├─ Auth Service: Validate JWT tokens
  ├─ User Service: Fetch user profile
  ├─ Booking Service: Check availability
  └─ Payment Service: Get transaction status
```

### Message Queue (RabbitMQ/Kafka)
- **Topic Exchange**: booking, payment, ticket, notification
- **Queue Names**: 
  - booking.queue
  - payment.queue
  - ticket.queue
  - notification.queue
  - analytics.queue
- **Retry Policy**: 3 exponential backoff attempts
- **Dead Letter Queue**: Failed messages for manual review

---

## DEPLOYMENT & SCALING

### Service Replicas
```
Production Environment:
├─ API Gateway: 5 replicas (high traffic)
├─ Auth Service: 3 replicas
├─ Booking Service: 4 replicas
├─ Payment Service: 3 replicas (critical)
├─ User Service: 2 replicas
├─ Ticket Service: 2 replicas
├─ Notification Service: 2 replicas
├─ Visa Service: 1 replica
├─ Insurance Service: 1 replica
└─ Analytics Service: 1 replica

Staging Environment:
└─ All services: 1 replica each (dev-size)
```

### Health Checks
```
Readiness Probe:
  PATH: /health/ready
  Interval: 10s
  Timeout: 5s
  Success Threshold: 2
  Failure Threshold: 3

Liveness Probe:
  PATH: /health/live
  Interval: 30s
  Timeout: 5s
  Failure Threshold: 3
```

---

## SUMMARY TABLE

| Service | Type | Role | Replicas | DB | Queue |
|---------|------|------|----------|-------|-------|
| API Gateway | Core | Routing | 5 | Redis | - |
| Auth | Core | Identity | 3 | PostgreSQL | RabbitMQ |
| User | Core | Profile | 2 | PostgreSQL | RabbitMQ |
| Booking | Core | Orchestration | 4 | PostgreSQL | RabbitMQ |
| Payment | Core | Payments | 3 | PostgreSQL | RabbitMQ |
| Ticket | Worker | Document Gen | 2 | PostgreSQL | RabbitMQ |
| Notification | Worker | Notifications | 2 | PostgreSQL | RabbitMQ |
| Visa | Optional | Visa | 1 | PostgreSQL | RabbitMQ |
| Insurance | Optional | Insurance | 1 | PostgreSQL | RabbitMQ |
| Analytics | Worker | Reporting | 1 | PostgreSQL | Kafka |

