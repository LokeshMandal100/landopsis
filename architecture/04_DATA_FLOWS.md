# LANDOPSIS - Data Flows & User Journeys

## 1. AUTHENTICATION FLOW (Signup → Login → MFA)

### User Signup Flow
```
User (Client)
  ↓ POST /api/v1/auth/signup
  │ { email, password, firstName, lastName, phone, country }
  ↓
API Gateway
  ├─ Rate limit check (5 requests/5 minutes per email)
  ├─ Input validation (email format, password strength, phone format)
  ├─ CORS validation
  └─ Request logging (request ID)
  ↓
Auth Service
  ├─ Check if email already exists (PostgreSQL query)
  ├─ Hash password (bcrypt, 12 rounds)
  ├─ Generate verification token
  ├─ Store user in database (status: inactive)
  ├─ Publish event: user.registered
  └─ Send verification email (async via Notification Service)
  ↓
Notification Service (Async via RabbitMQ)
  ├─ Consume event: user.registered
  ├─ Render email template (Handlebars)
  └─ Send via SendGrid
  ↓
Auth Service Response
  └─ HTTP 201 Created
    {
      "userId": "uuid",
      "message": "Verification email sent",
      "verificationEmailSent": true
    }
  ↓
User (Client)
  └─ Checks email for verification link
```

### Email Verification
```
User clicks link in email
  ↓ GET /api/v1/auth/verify-email?email=user@example.com&token=abc123
  ↓
Auth Service
  ├─ Validate token expiry (24-hour TTL)
  ├─ Match token with stored token
  ├─ Update user.emailVerified = true
  ├─ Delete verification token
  ├─ Publish event: user.email_verified
  └─ Return HTTP 200 OK with redirect to login
  ↓
User → Proceeds to Login
```

### User Login Flow
```
User (Client)
  ↓ POST /api/v1/auth/login
  │ { email, password, deviceId, platform (ios/android) }
  ↓
API Gateway
  ├─ Rate limit: 5 failed attempts per 5 minutes per email
  └─ Request logging
  ↓
Auth Service
  ├─ Find user by email (PostgreSQL)
  ├─ Check if email verified
  │  └─ If not verified: Return error (verify email first)
  ├─ Verify password (bcrypt.compare)
  │  └─ If incorrect: Increment failedLoginAttempts, return error
  │              (if 5+ attempts: lock account for 15 min)
  ├─ Check if MFA enabled
  │  └─ If yes: Generate OTP (6-digit), send SMS, return mfaRequired
  │            (password check success, but MFA pending)
  │  └─ If no: Proceed to token generation
  ├─ Create session in Redis:
  │  {
  │    "userId": "uuid",
  │    "deviceId": "device-id",
  │    "ipAddress": "1.2.3.4",
  │    "userAgent": "...",
  │    "createdAt": "2025-01-15T10:00:00Z",
  │    "expiresAt": "2025-01-16T10:00:00Z" (24 hours)
  │  }
  ├─ Generate JWT tokens:
  │  - accessToken (15-minute expiry, HS256)
  │  - refreshToken (7-day expiry, HS256)
  ├─ Update user.lastLoginAt
  ├─ Log login attempt (success)
  └─ Return tokens + user info
  ↓
Auth Service Response
  └─ HTTP 200 OK
    {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc...",
      "user": {
        "id": "uuid",
        "email": "user@example.com",
        "firstName": "John",
        "role": "user"
      },
      "mfaRequired": false
    }
  ↓
Client (Mobile App)
  ├─ Store accessToken in Keychain (iOS) / Keystore (Android)
  ├─ Store refreshToken in secure storage (encrypted)
  ├─ Save user session state (Redux)
  └─ Redirect to Home screen
```

### Multi-Factor Authentication (MFA) Flow
```
Scenario 1: TOTP Setup (First Time)
──────────────────────────────────────

User (Client)
  ↓ POST /api/v1/auth/mfa/setup
  │ Requires: JWT (authenticated user)
  ↓
Auth Service
  ├─ Check if user.mfaEnabled = false
  ├─ Generate TOTP secret (Base32)
  ├─ Generate QR code (qrcode.js)
  ├─ Generate backup codes (10 codes, store hashed)
  ├─ Store secret in memory (not yet confirmed)
  └─ Return QR code + backup codes
  ↓
Auth Service Response
  {
    "qrCode": "data:image/png;base64,...",
    "secret": "JBSWY3DPBLBXYTPO",
    "backupCodes": ["code-1", "code-2", ...]
  }
  ↓
User (Client)
  ├─ Scans QR code with Google Authenticator
  ├─ Enters code from app to confirm
  ├─ Saves backup codes securely
  ↓ POST /api/v1/auth/mfa/confirm
  │ { code }
  ↓
Auth Service
  ├─ Validate code (speakeasy)
  ├─ If valid: Set user.mfaEnabled = true, user.mfaMethod = 'totp'
  ├─ Store secret in encrypted field
  └─ Return success
  ↓
User MFA is now enabled


Scenario 2: Login with MFA
───────────────────────────

User
  ↓ POST /api/v1/auth/login
  │ (password correct)
  ↓
Auth Service
  ├─ user.mfaEnabled = true
  ├─ Generate MFA session (short-lived, 5-minute TTL)
  └─ Return { mfaRequired: true, mfaSessionId }
  ↓
User sees MFA prompt
  ↓ POST /api/v1/auth/mfa/verify
  │ { code, mfaSessionId }
  ↓
Auth Service
  ├─ Validate MFA session (not expired)
  ├─ Validate TOTP code against user.secret
  ├─ If valid:
  │  ├─ Invalidate MFA session
  │  ├─ Create full session (24 hours)
  │  ├─ Generate JWT tokens (15-min & 7-day)
  │  ├─ Update user.lastLoginAt
  │  ├─ Log event: mfa_verified (success)
  │  └─ Return tokens + user
  │
  └─ If invalid:
     ├─ Increment failedMfaAttempts
     ├─ If 5+ attempts: Lock account for 15 min
     ├─ Log event: mfa_verified (failure)
     └─ Return error
  ↓
User → Home screen (authenticated)
```

### Token Refresh Flow
```
Mobile App (Background)
  ├─ Detect: accessToken about to expire (< 5 minutes)
  ├─ Still has valid refreshToken
  ↓ POST /api/v1/auth/refresh
  │ { refreshToken }
  ↓
API Gateway
  ├─ No rate limit for refresh (trusted endpoint)
  └─ Request logging
  ↓
Auth Service
  ├─ Decode refreshToken (JWT)
  ├─ Verify signature (HS256)
  ├─ Check token not in blacklist (Redis)
  ├─ Check token not expired
  ├─ Validate user still exists & not suspended
  ├─ Generate new accessToken (15-minute TTL)
  ├─ Generate new refreshToken (7-day TTL)
  └─ Return both tokens
  ↓
Auth Service Response
  {
    "accessToken": "new-jwt-token",
    "refreshToken": "new-refresh-token"
  }
  ↓
Mobile App
  ├─ Store new tokens
  └─ Continue operation
```

### Logout Flow
```
User clicks "Logout"
  ↓ POST /api/v1/auth/logout
  │ Requires: JWT (accessToken)
  ↓
Auth Service
  ├─ Extract userId from JWT
  ├─ Delete session from Redis (userId + sessionId)
  ├─ Add accessToken + refreshToken to blacklist (Redis, 7-day TTL)
  ├─ Log event: logout (success)
  └─ Return HTTP 200 OK
  ↓
Mobile App
  ├─ Clear tokens from Keychain/Keystore
  ├─ Clear user state (Redux)
  ├─ Redirect to Login screen
  ├─ Unregister push device (optional)
  └─ Confirm logout
```

---

## 2. BOOKING FLOW (Search → Select → Confirm)

### Flight Search Flow
```
User (Mobile App)
  ↓ POST /api/v1/booking/search
  │ {
  │   "origin": "DEL",
  │   "destination": "JFK",
  │   "departureDate": "2025-02-20",
  │   "returnDate": "2025-03-05",
  │   "passengers": [{ type: "adult", count: 2 }, { type: "child", count: 1 }],
  │   "cabin": "economy"
  │ }
  ↓
API Gateway
  ├─ Request validation (airport codes, dates, passenger count)
  ├─ Rate limiting: 100 searches per user per minute
  └─ Request caching check (Redis, 30-minute TTL)
  ↓
Booking Service
  ├─ Check Redis cache for same search
  │  └─ If found: Return cached results (fast path)
  │
  └─ If cache miss:
     ├─ Call Flight Sub-Service (Amadeus API)
     │  ├─ POST https://api.amadeus.com/v2/shopping/flight-offers
     │  ├─ Query params: origin, destination, dates, passengers
     │  └─ Response: 20+ flight options with prices
     │
     ├─ Call Inventory Sub-Service
     │  ├─ For each flight: Check seat availability
     │  ├─ Validate pricing
     │  └─ Add surcharges (fuel, taxes, airport fees)
     │
     ├─ Sort results by price (default) / duration / departure time
     ├─ Cache results in Redis (30-minute TTL)
     │  Key: search:{origin}:{destination}:{date}:{passengers}:{cabin}
     │  Value: [{ flightId, airline, price, ... }]
     │
     └─ Return to client
  ↓
Booking Service Response
  └─ HTTP 200 OK
    {
      "searchId": "search-uuid",
      "results": [
        {
          "flightId": "amadeus-flight-123",
          "airline": "UA",
          "flightNumber": "UA9073",
          "departure": {
            "airport": "DEL",
            "time": "2025-02-20T08:00:00Z",
            "terminal": "3"
          },
          "arrival": {
            "airport": "JFK",
            "time": "2025-02-20T21:30:00Z",
            "terminal": "4"
          },
          "duration": "PT16H30M",
          "stops": 0,
          "baseFare": 450.00,
          "taxes": 120.00,
          "totalPrice": 570.00,
          "availableSeats": 42,
          "cabinClass": "economy"
        },
        ...
      ],
      "expiresAt": "2025-02-15T11:30:00Z" (30 minutes)
    }
  ↓
Mobile App
  ├─ Display search results to user
  ├─ Cache results locally (MMKV storage)
  └─ Show loading indicators while fetching hotel results (parallel)
```

### Flight Selection & Itinerary Building
```
User
  ├─ Selects outbound flight
  ├─ Selects return flight
  ├─ Adds hotel (optional)
  ├─ Adds insurance (optional)
  ↓ POST /api/v1/booking/create
  │ {
  │   "searchId": "search-uuid",
  │   "flightIds": ["amadeus-flight-123", "amadeus-flight-456"],
  │   "hotelId": "booking.com-hotel-789",
  │   "insuranceId": "insurance-plan-001",
  │   "passengers": [
  │     { name: "John Doe", type: "adult", email: "john@example.com" },
  │     { name: "Jane Doe", type: "adult", email: "jane@example.com" },
  │     { name: "Jack Doe", type: "child", dateOfBirth: "2015-05-10" }
  │   ],
  │   "contactEmail": "john@example.com",
  │   "specialRequests": "vegetarian meals, wheelchair accessible"
  │ }
  ↓
API Gateway
  ├─ Request validation
  ├─ Verify user is authenticated (JWT)
  └─ Payload size check (<5MB)
  ↓
Booking Service (Orchestrator)
  ├─ Validate flight/hotel selections exist
  ├─ Check availability (real-time)
  │
  ├─ Call Flight Sub-Service
  │  ├─ POST https://api.amadeus.com/v1/booking/flight-orders
  │  ├─ Request: {flightOfferIds, travelers}
  │  ├─ Amadeus response:
  │  │  {
  │  │    "id": "amadeus-booking-123",
  │  │    "queuingOfficeId": "NCE1A0950",
  │  │    "travellerInfo": [...],
  │  │    "ticketingAgreement": { "option": "DELAY_TO_CANCEL" }
  │  │  }
  │  └─ Creates PNR at airline
  │
  ├─ Call Hotel Sub-Service (if hotel included)
  │  ├─ POST https://api.booking.com/v1/order
  │  ├─ Hotel confirmation
  │
  ├─ Create Booking Record in PostgreSQL
  │  {
  │    "id": "booking-uuid",
  │    "bookingReference": "LD123456",
  │    "userId": "user-uuid",
  │    "status": "pending",
  │    "totalPrice": 2500.00,
  │    "currency": "USD",
  │    "expiresAt": "2025-02-15T13:00:00Z" (2 hours)
  │  }
  │
  ├─ Create Flight Booking Records
  │  {
  │    "bookingId": "booking-uuid",
  │    "pnr": "ABC123",
  │    "flightNumber": "UA9073",
  │    "airline": "UA",
  │    "seats": ["12A", "12B", "12C"],
  │    "baseFare": 450.00,
  │    "taxes": 120.00,
  │    "status": "booked"
  │  }
  │
  ├─ Create Hotel Booking Records (if applicable)
  │
  ├─ Create Itinerary
  │  {
  │    "bookingId": "booking-uuid",
  │    "startDate": "2025-02-20",
  │    "endDate": "2025-03-05",
  │    "destinations": ["Delhi", "New York"],
  │    "segments": [
  │      { type: "flight", from: "DEL", to: "JFK", date: "2025-02-20" },
  │      { type: "hotel", city: "New York", from: "2025-02-20", to: "2025-03-03" },
  │      { type: "flight", from: "JFK", to: "DEL", date: "2025-03-05" }
  │    ]
  │  }
  │
  ├─ Publish event: booking.created
  │  {
  │    "bookingId": "booking-uuid",
  │    "userId": "user-uuid",
  │    "totalPrice": 2500.00,
  │    "timestamp": "2025-02-15T11:00:00Z"
  │  }
  │
  └─ Return Booking Confirmation
  ↓
Booking Service Response
  └─ HTTP 201 Created
    {
      "bookingId": "booking-uuid",
      "bookingReference": "LD123456",
      "status": "pending",
      "totalPrice": 2500.00,
      "currency": "USD",
      "expiresAt": "2025-02-15T13:00:00Z",
      "flights": [
        { flightNumber: "UA9073", seats: ["12A", "12B", "12C"] },
        ...
      ],
      "nextStep": "Payment required to confirm booking"
    }
  ↓
Mobile App
  └─ Show booking confirmation summary
     User must complete payment within 2 hours or booking expires
```

### Booking Expiration
```
Booking created with 2-hour TTL
  ↓
Background Job (Scheduler)
  ├─ Every 5 minutes: Query bookings with status = 'pending' AND expiresAt < now()
  ├─ For each expired booking:
  │  ├─ Call Amadeus API: Delete PNR (release reservation)
  │  ├─ Update booking.status = 'expired'
  │  ├─ Publish event: booking.expired
  │  └─ Send notification to user
  └─ Log action
```

---

## 3. PAYMENT FLOW (Initiate → Process → Confirm)

### Payment Initiation (Gateway Selection)
```
User (Mobile App)
  ├─ Views booking confirmation
  ├─ Selects payment method:
  │  ├─ Credit Card
  │  ├─ Debit Card
  │  ├─ Net Banking (only in Razorpay)
  │  ├─ UPI (only in Razorpay)
  │  └─ Saved Card (from previous bookings)
  │
  ↓ POST /api/v1/payment/initiate
  │ {
  │   "bookingId": "booking-uuid",
  │   "paymentGateway": "razorpay" OR "stripe",
  │   "amount": 2500.00,
  │   "currency": "INR",
  │   "paymentMethod": "card" / "netbanking" / "upi",
  │   "cardTokenId": null OR "token-from-previous-save" (optional),
  │   "deviceId": "device-uuid",
  │   "ipAddress": "1.2.3.4"
  │ }
  ↓
API Gateway
  ├─ Request validation
  ├─ Verify user is authenticated (JWT)
  ├─ Validate booking exists & belongs to user
  └─ Verify amount matches booking total
  ↓
Payment Service
  ├─ Verify booking is still valid (not expired)
  │
  ├─ FRAUD DETECTION:
  │  ├─ Velocity check: Has user made 3+ failed payments in last 15 min?
  │  │  └─ If yes: Block payment, return error
  │  ├─ Amount anomaly: Is amount 5x more than user's average?
  │  │  └─ If yes: Flag for review (manual_review status)
  │  ├─ IP geolocation check: Is IP same country as booking destination?
  │  │  └─ If not: Flag for review
  │  └─ Device fingerprint: Is device known to user?
  │     └─ If not: May require 3D Secure
  │
  ├─ Select gateway based on currency + country:
  │  ├─ If INR + India: Use Razorpay
  │  ├─ If USD/EUR + International: Use Stripe
  │  └─ Support fallback (Razorpay → Stripe if first fails)
  │
  ├─ CREATE PAYMENT RECORD (DB):
  │  {
  │    "id": "payment-uuid",
  │    "bookingId": "booking-uuid",
  │    "userId": "user-uuid",
  │    "amount": 2500.00,
  │    "currency": "INR",
  │    "paymentGateway": "razorpay",
  │    "status": "pending",
  │    "fraudScore": 0.15,
  │    "fraudStatus": "approved",
  │    "ipAddress": "1.2.3.4",
  │    "userAgent": "...",
  │    "createdAt": "2025-02-15T11:05:00Z"
  │  }
  │
  └─ RAZORPAY PATH (if INR):
     │
     ├─ POST https://api.razorpay.com/v1/orders
     │  {
     │    "amount": 250000, (in paise)
     │    "currency": "INR",
     │    "receipt": "payment-uuid",
     │    "notes": { "bookingId": "booking-uuid" }
     │  }
     │
     ├─ Response:
     │  {
     │    "id": "order_LD12345",
     │    "amount": 250000,
     │    "currency": "INR",
     │    "status": "created"
     │  }
     │
     ├─ Return to client:
     │  {
     │    "paymentId": "payment-uuid",
     │    "razorpayOrderId": "order_LD12345",
     │    "amount": 2500.00,
     │    "currency": "INR",
     │    "clientId": "rzp_live_...",
     │    "redirectUrl": "app://payment-success",
     │    "paymentMethods": ["card", "netbanking", "upi"]
     │  }
     │
     └─ Client (Mobile App):
        ├─ Opens Razorpay.js checkout
        ├─ User selects payment method
        └─ User completes payment

  OR

  └─ STRIPE PATH (if USD/EUR):
     │
     ├─ POST https://api.stripe.com/v1/payment_intents
     │  {
     │    "amount": 250000, (in cents)
     │    "currency": "usd",
     │    "metadata": { "bookingId": "booking-uuid" },
     │    "payment_method": "pm_1234567890", (if saved card)
     │    "off_session": true,
     │    "confirm": true (auto-confirm if saved card)
     │  }
     │
     ├─ Response:
     │  {
     │    "id": "pi_1234567890",
     │    "status": "requires_action" OR "succeeded",
     │    "client_secret": "pi_...secret",
     │    "next_action": {
     │      "type": "use_stripe_sdk" OR "redirect_to_url"
     │    }
     │  }
     │
     ├─ If requires_action (3D Secure):
     │  └─ Return clientSecret to client for additional auth
     │
     ├─ Return to client:
     │  {
     │    "paymentId": "payment-uuid",
     │    "stripePaymentIntentId": "pi_1234567890",
     │    "clientSecret": "pi_...secret",
     │    "amount": 2500.00,
     │    "currency": "USD",
     │    "requiresAction": true OR false
     │  }
     │
     └─ Client (Mobile App):
        ├─ If requiresAction: Handle 3D Secure auth
        ├─ Confirm payment intent via Stripe SDK
        └─ Wait for webhook confirmation
```

### Payment Processing (Server-Side)

#### Razorpay Webhook Path
```
Razorpay Webhook Handler
  ↓ POST https://api.landopsis.com/api/v1/payment/webhook/razorpay
  │ {
  │   "event": "order.paid",
  │   "payload": {
  │     "order": { "entity": "order", "id": "order_LD12345" },
  │     "payment": {
  │       "entity": "payment",
  │       "id": "pay_1234567890",
  │       "status": "authorized",
  │       "amount": 250000,
  │       "currency": "INR"
  │     }
  │   },
  │   "created_at": 1234567890
  │ }
  ↓
API Gateway
  ├─ No authentication (Razorpay is unauthenticated)
  └─ Request logging
  ↓
Payment Service
  ├─ WEBHOOK VERIFICATION:
  │  ├─ Verify signature (HMAC-SHA256)
  │  │  const signature = crypto
  │  │    .createHmac('sha256', webhookSecret)
  │  │    .update(req.rawBody)
  │  │    .digest('hex')
  │  │  if (signature !== req.header('x-razorpay-signature'))
  │  │    return error (invalid signature)
  │  │
  │  ├─ Check webhook not already processed (idempotency)
  │  │  Payment with gatewayTransactionId = pay_1234567890 exists?
  │  │  └─ If yes: Return HTTP 200 (already processed)
  │  │
  │  └─ Webhook is valid & new
  │
  ├─ Extract payment details
  │  {
  │    "razorpayPaymentId": "pay_1234567890",
  │    "razorpayOrderId": "order_LD12345",
  │    "amount": 250000,
  │    "currency": "INR",
  │    "status": "authorized"
  │  }
  │
  ├─ Find Payment record in DB (by razorpayOrderId)
  │  payment = Payment.find({ razorpayOrderId })
  │
  ├─ CAPTURE PAYMENT:
  │  ├─ POST https://api.razorpay.com/v1/payments/{id}/capture
  │  │  { amount: 250000 }
  │  │
  │  └─ Response: Payment captured
  │
  ├─ Update Payment Record:
  │  {
  │    "status": "success",
  │    "gatewayTransactionId": "pay_1234567890",
  │    "last4Digits": "4111",
  │    "cardBrand": "Visa",
  │    "processedAt": "2025-02-15T11:07:00Z"
  │  }
  │
  ├─ Update Booking Status:
  │  booking.status = "confirmed"
  │  booking.paymentStatus = "paid"
  │  booking.confirmedAt = now()
  │
  ├─ PUBLISH EVENT: payment.succeeded
  │  {
  │    "paymentId": "payment-uuid",
  │    "bookingId": "booking-uuid",
  │    "amount": 2500.00,
  │    "timestamp": "2025-02-15T11:07:00Z"
  │  }
  │
  ├─ Log transaction in AuditLog
  │  {
  │    "paymentId": "payment-uuid",
  │    "action": "payment_captured",
  │    "details": { "razorpayPaymentId": "pay_..." },
  │    "createdAt": now()
  │  }
  │
  └─ Return HTTP 200 OK (acknowledge webhook)
  ↓
Event Bus (RabbitMQ)
  └─ Publish: payment.succeeded
    ↓
Ticket Service (Async Consumer)
  ├─ Consume event: payment.succeeded
  ├─ Retrieve booking + flight info
  ├─ Generate PDF boarding pass
  ├─ Upload to S3 (encrypted)
  ├─ Create Ticket record
  │  {
  │    "id": "ticket-uuid",
  │    "bookingId": "booking-uuid",
  │    "ticketNumber": "LD123456000001",
  │    "pnr": "ABC123",
  │    "fileUrl": "https://s3.../ticket.pdf",
  │    "status": "issued"
  │  }
  │
  ├─ Publish event: ticket.generated
  │
  └─ Log action
    ↓
Notification Service (Async Consumer)
  ├─ Consume event: ticket.generated
  ├─ Fetch user email from User Service
  ├─ Render email template
  ├─ Attach ticket PDF
  ├─ Send via SendGrid
  │  POST https://api.sendgrid.com/v3/mail/send
  │  {
  │    "to": [{ "email": "user@example.com" }],
  │    "from": { "email": "tickets@landopsis.com" },
  │    "subject": "Your Boarding Pass - Booking LD123456",
  │    "html": "...",
  │    "attachments": [{
  │      "content": "base64-encoded-pdf",
  │      "filename": "boarding-pass.pdf",
  │      "type": "application/pdf"
  │    }]
  │  }
  │
  ├─ Log email send
  └─ Done

Mobile App (User)
  ├─ Periodically polls: GET /api/v1/payment/{paymentId}/status
  ├─ Receives: status = "success"
  ├─ Receives push notification: "Booking Confirmed! Tickets sent to email"
  ├─ Updates UI: Show booking confirmation + ticket download button
  └─ User can view/download ticket in app
```

#### Stripe Webhook Path (Similar)
```
Stripe Webhook Handler
  ↓ POST https://api.landopsis.com/api/v1/payment/webhook/stripe
  │ {
  │   "type": "payment_intent.succeeded",
  │   "data": {
  │     "object": {
  │       "id": "pi_1234567890",
  │       "status": "succeeded",
  │       "amount_received": 250000,
  │       "currency": "usd",
  │       "charges": {
  │         "data": [{ "id": "ch_..." }]
  │       }
  │     }
  │   }
  │ }
  ↓
Payment Service
  ├─ WEBHOOK VERIFICATION:
  │  const signature = req.header('stripe-signature')
  │  const event = stripe.webhooks.constructEvent(
  │    req.rawBody,
  │    signature,
  │    webhookSecret
  │  )
  │
  ├─ Extract charge ID: ch_1234567890
  ├─ Find Payment record by chargeId
  ├─ Update to success + store charge ID
  ├─ Publish event: payment.succeeded
  └─ Return HTTP 200 OK
  ↓
Same async flow as Razorpay (Ticket + Notification)
```

### Payment Status Check
```
Mobile App
  ↓ GET /api/v1/payment/{paymentId}/status
  │ Requires: JWT
  ↓
Payment Service
  ├─ Fetch Payment record
  ├─ Return:
  │  {
  │    "paymentId": "payment-uuid",
  │    "status": "success" OR "pending" OR "failed",
  │    "amount": 2500.00,
  │    "currency": "INR",
  │    "bookingId": "booking-uuid",
  │    "processedAt": "2025-02-15T11:07:00Z"
  │  }
  └─ HTTP 200 OK
```

### Payment Failure & Retry
```
Payment Processing Fails
  ↓
Razorpay/Stripe Webhook
  {
    "event": "payment.failed" OR "payment_intent.payment_failed",
    "payload": { "error": "Card declined" }
  }
  ↓
Payment Service
  ├─ Update Payment.status = "failed"
  ├─ Increment failedAttempts counter
  ├─ Publish event: payment.failed
  ├─ Log error with reason
  └─ Send notification to user (SMS + email)
  ↓
Notification Service
  ├─ Send SMS: "Payment failed: Card declined. Retry?"
  ├─ Send email: "Your payment could not be processed."
  └─ Include retry link in app
  ↓
User
  ├─ Receives notification
  ├─ Opens app
  └─ Clicks "Retry Payment"
     ↓ POST /api/v1/payment/initiate (new payment)
```

### Refund Flow (Post-Booking)
```
User requests cancellation
  ↓ POST /api/v1/booking/{bookingId}/cancel
  │ { reason: "Personal reasons" }
  ↓
Booking Service
  ├─ Validate booking exists & is cancellable
  ├─ Calculate refund amount:
  │  ├─ Full refund: If cancelled < 48 hours before departure
  │  ├─ 75% refund: If cancelled 48-72 hours before departure
  │  ├─ 50% refund: If cancelled > 72 hours before departure
  │  └─ No refund: If cancelled after departure
  │
  ├─ Create Cancellation record:
  │  {
  │    "id": "cancellation-uuid",
  │    "bookingId": "booking-uuid",
  │    "reason": "Personal reasons",
  │    "refundAmount": 1875.00,
  │    "cancellationFee": 625.00,
  │    "refundStatus": "pending",
  │    "createdAt": now()
  │  }
  │
  ├─ Call Amadeus API: Cancel PNR
  │  DELETE https://api.amadeus.com/v1/booking/flight-orders/{orderId}
  │
  ├─ Call Booking.com API: Cancel hotel (if applicable)
  │
  ├─ Update booking.status = "cancelled"
  │
  ├─ Publish event: booking.cancelled
  │
  └─ Return cancellation details
  ↓
Event Bus
  └─ Publish: booking.cancelled
    ↓
Payment Service (Async Consumer)
  ├─ Consume event: booking.cancelled
  ├─ Create Refund record:
  │  {
  │    "id": "refund-uuid",
  │    "paymentId": "payment-uuid",
  │    "amount": 1875.00,
  │    "reason": "booking_cancellation",
  │    "status": "pending",
  │    "createdAt": now()
  │  }
  │
  ├─ RAZORPAY REFUND:
  │  POST https://api.razorpay.com/v1/refunds
  │  {
  │    "payment_id": "pay_1234567890",
  │    "amount": 187500, (in paise)
  │    "notes": { "cancellationId": "cancellation-uuid" }
  │  }
  │
  │  Response:
  │  {
  │    "id": "rfnd_...",
  │    "status": "processed",
  │    "amount": 187500
  │  }
  │
  ├─ Update Refund.status = "processed"
  ├─ Update Payment.status = "refunded"
  ├─ Update Cancellation.refundStatus = "processed"
  ├─ Log refund transaction
  └─ Publish event: refund.processed
    ↓
Notification Service
  ├─ Send email: "Your refund of $1,875 has been processed"
  ├─ Include refund details + expected settlement date
  └─ Provide next steps
    ↓
User receives email with refund confirmation
```

---

## 4. TICKET ISSUANCE FLOW (Async)

```
Payment Confirmed
  ↓ Publish: payment.succeeded (RabbitMQ)
  ↓
Ticket Service (Async Consumer)
  ├─ Consume event: payment.succeeded
  ├─ Retrieve booking from Booking Service (cache check first)
  ├─ Retrieve flight details from Booking Service
  ├─ For each passenger + flight:
  │  ├─ Fetch passenger info from User Service
  │  ├─ Generate PDF:
  │  │  ├─ Use Handlebars template
  │  │  ├─ Input: airline, flight, pnr, seat, passenger name, departure, arrival
  │  │  ├─ Generate QR code (PNR + Ticket Number)
  │  │  ├─ Render HTML via template
  │  │  └─ Convert to PDF (Puppeteer)
  │  │
  │  ├─ Encrypt PDF:
  │  │  ├─ Generate AES-256 key
  │  │  ├─ Encrypt PDF file
  │  │  └─ Store key in vault
  │  │
  │  ├─ Upload to S3:
  │  │  ├─ Bucket: landopsis-tickets-prod
  │  │  ├─ Key: {year}/{month}/{bookingId}/{passengerName}-{ticketNumber}.pdf
  │  │  ├─ Encryption: S3-managed (AES-256)
  │  │  ├─ Metadata: {ticketNumber, pnr, passengerEmail}
  │  │  └─ ACL: Private
  │  │
  │  ├─ Create Ticket record:
  │  │  {
  │  │    "id": "ticket-uuid",
  │  │    "bookingId": "booking-uuid",
  │  │    "flightBookingId": "flight-booking-uuid",
  │  │    "ticketNumber": "LD123456000001",
  │  │    "pnr": "ABC123",
  │  │    "passengerName": "John Doe",
  │  │    "fileName": "john-doe-ld123456.pdf",
  │  │    "fileUrl": "s3://landopsis-tickets-prod/2025/02/booking-uuid/john-doe.pdf",
  │  │    "status": "issued",
  │  │    "validFrom": "2025-02-20",
  │  │    "validUntil": "2025-02-20",
  │  │    "generatedAt": now()
  │  │  }
  │  │
  │  └─ Publish event: ticket.generated
  │
  └─ Log ticket generation
  ↓
Event Bus
  └─ Publish: ticket.generated
    ↓
Notification Service (Async Consumer)
  ├─ Consume event: ticket.generated
  ├─ Fetch user email
  ├─ Fetch ticket S3 URL
  ├─ Generate signed download URL (15-minute expiry)
  ├─ Render email template:
  │  "Your boarding pass for flight UA9073 is ready!
  │   Departure: 2025-02-20 at 08:00 AM
  │   From: Delhi (DEL) → New York (JFK)
  │   Download: [signed-url]"
  │
  ├─ Send email via SendGrid:
  │  ├─ To: passenger email
  │  ├─ Subject: "Your Boarding Pass - Booking LD123456"
  │  ├─ Attachment: PDF (base64)
  │  └─ Unsubscribe link: false (mandatory email)
  │
  ├─ Send SMS via Twilio:
  │  └─ "Your boarding pass is ready. Download from the Landopsis app."
  │
  ├─ Send push notification:
  │  {
  │    "title": "Ticket Ready",
  │    "body": "Your boarding pass for UA9073 is ready",
  │    "deepLink": "app://tickets/booking-uuid",
  │    "data": { "ticketId": "ticket-uuid" }
  │  }
  │
  ├─ Create NotificationLog record
  └─ Done
  ↓
Mobile App
  ├─ Receives push notification
  ├─ User taps notification
  ├─ Navigates to Tickets screen
  ├─ Fetches ticket: GET /api/v1/ticket/{ticketId}
  ├─ Returns ticket content (PDF in base64 or URL)
  ├─ User can:
  │  ├─ View PDF (in-app)
  │  ├─ Download PDF
  │  ├─ Share via email/WhatsApp
  │  ├─ Screenshot (advised against for security)
  │  └─ Show at airport check-in
  └─ QR code is scannable by airline systems
```

---

## 5. COMPLETE END-TO-END JOURNEY

```
┌─────────────────────────────────────────────────────────────────┐
│ USER JOURNEY: Sign Up → Book → Pay → Get Ticket                │
└─────────────────────────────────────────────────────────────────┘

Day 1: Account Creation
  ├─ User downloads Landopsis app
  ├─ Clicks "Sign Up"
  ├─ Enters email + password + personal info
  ├─ System sends verification email
  ├─ User clicks link, email verified
  └─ Auth service creates user account

Day 2: Booking
  ├─ User logs in
  ├─ Searches: DEL → JFK, Feb 20-Mar 5, 2 adults + 1 child
  ├─ API Gateway validates, queries cache
  ├─ Booking Service calls Amadeus (cache miss)
  ├─ Returns 20 flight options sorted by price
  ├─ User selects flights + hotel
  ├─ System creates booking (2-hour expiry)
  ├─ Booking reference: LD123456
  ├─ Total price: $2,500
  └─ Status: PENDING (payment required)

Day 3: Payment
  ├─ User sees payment screen
  ├─ Selects "Credit Card"
  ├─ Enters card info (via Stripe.js, not touching raw data)
  ├─ Initiates payment
  ├─ Payment Service runs fraud checks (OK)
  ├─ Creates PaymentIntent with Stripe
  ├─ Stripe returns clientSecret
  ├─ User confirms payment (3D Secure if needed)
  ├─ Stripe processes, card authorized
  ├─ Webhook sent to backend: payment.succeeded
  ├─ Payment Service captures charge
  ├─ Booking status updated: CONFIRMED
  ├─ Publishes event: payment.succeeded
  └─ Total time: ~30 seconds

Async (Background):
  ├─ Ticket Service:
  │  ├─ Receives event: payment.succeeded
  │  ├─ Generates boarding pass PDF
  │  ├─ Uploads to S3 (encrypted)
  │  ├─ Creates ticket records
  │  └─ Publishes: ticket.generated
  │
  ├─ Notification Service:
  │  ├─ Receives event: ticket.generated
  │  ├─ Sends email + SMS + push to user
  │  └─ User receives: "Booking confirmed! Ticket ready."
  │
  ├─ Analytics Service:
  │  ├─ Receives events: booking.created, payment.succeeded, ticket.generated
  │  ├─ Aggregates metrics
  │  └─ Updates dashboard
  │
  └─ Total time: ~10 seconds

User Experience:
  ├─ Day 3, 5 minutes later:
  │  └─ User receives email: "Confirm Your Booking"
  │     Includes: Itinerary, hotel confirmation, insurance details
  │
  ├─ Day 3, 10 minutes later:
  │  └─ User receives SMS: "Booking LD123456 confirmed! Ticket sent."
  │
  ├─ Day 3, 15 minutes later:
  │  └─ User receives push: "Tap to view boarding pass"
  │     Opens app → Downloads ticket PDF
  │
  └─ Day 20 (2 days before departure):
     ├─ User receives push: "Check-in opens in 24 hours"
     ├─ Day 20, next day:
     │  └─ Push: "Check-in opens now! Tap to check in online"
     │
     └─ Day 22 (departure):
        ├─ User at airport
        ├─ Opens Landopsis app
        ├─ Shows boarding pass with QR code
        ├─ Scans at kiosk/gate
        └─ Flight departs successfully
```

---

## SUMMARY

All flows are:
- **Secure**: End-to-end encryption, JWT auth, PCI-DSS compliant
- **Resilient**: Retry logic, idempotency keys, failure handling
- **Observable**: Request IDs, detailed logging, audit trails
- **Asynchronous**: Heavy lifting in background workers
- **User-Centric**: Clear feedback, push notifications, email confirmations

