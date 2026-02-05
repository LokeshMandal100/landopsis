# Landopsis API Documentation

## Base URL

```
Production: https://api.landopsis.com
Development: http://localhost:3000 (via API Gateway)
Service URLs: http://localhost:300X (direct service access)
```

## Authentication

All endpoints except `/auth/signup`, `/auth/send-otp`, `/auth/verify-otp` require JWT Bearer token.

```bash
Authorization: Bearer <access_token>
```

**Token Expiry**: 15 minutes (refresh using `/auth/refresh`)

## Response Format

### Success Response (2xx)

```json
{
  "data": { /* response payload */ },
  "message": "Operation successful",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Error Response (4xx, 5xx)

```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request (validation failed) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found (resource doesn't exist) |
| 409 | Conflict (duplicate email/phone) |
| 429 | Too Many Requests (rate limited) |
| 500 | Internal Server Error |

---

## Auth Service (Port 3001)

### 1. User Signup

```
POST /auth/signup
```

**Request Body**
```json
{
  "email": "user@example.com",
  "phoneNumber": "+91-9876543210",
  "password": "SecurePass123!"
}
```

**Validation Rules**
- `email`: Valid email format
- `phoneNumber`: E.164 format (e.g., +91-9876543210)
- `password`: Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char

**Response (201 Created)**
```json
{
  "data": {
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com"
  },
  "message": "User registered successfully"
}
```

**Errors**
- 400: Invalid email/password format
- 409: Email already exists

---

### 2. Send OTP

```
POST /auth/send-otp
```

**Request Body**
```json
{
  "phoneNumber": "+91-9876543210"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "expiresIn": 600
  },
  "message": "OTP sent successfully"
}
```

**Errors**
- 404: Phone number not registered

---

### 3. Verify OTP

```
POST /auth/verify-otp
```

**Request Body**
```json
{
  "phoneNumber": "+91-9876543210",
  "code": "123456"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "isPhoneVerified": true
  },
  "message": "Phone verified successfully"
}
```

**Errors**
- 400: Invalid OTP format (not 6 digits)
- 401: OTP invalid or expired

---

### 4. Login

```
POST /auth/login
```

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "user": {
      "userId": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "phoneNumber": "+91-9876543210",
      "kycStatus": "PENDING",
      "subscriptionTier": "SILVER"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

**Errors**
- 400: Email/password missing
- 401: Invalid credentials
- 404: User not found

---

### 5. Refresh Token

```
POST /auth/refresh
```

**Request Body**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK)**
```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  },
  "message": "Token refreshed successfully"
}
```

**Errors**
- 401: Invalid or expired refresh token

---

### 6. Logout

```
POST /auth/logout
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {},
  "message": "Logged out successfully"
}
```

---

## User Service (Port 3002)

### 1. Get User Profile

```
GET /users/:userId
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "user": {
      "userId": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "phoneNumber": "+91-9876543210",
      "profile": {
        "firstName": "John",
        "lastName": "Doe",
        "dateOfBirth": "1990-01-15",
        "nationality": "IN",
        "bio": "Travel enthusiast",
        "profilePicture": "https://..."
      }
    }
  }
}
```

**Errors**
- 401: Unauthorized
- 404: User not found

---

### 2. Update User Profile

```
PUT /users/:userId
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-15",
  "nationality": "IN",
  "bio": "Avid traveler"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "profile": { /* updated profile */ }
  },
  "message": "Profile updated successfully"
}
```

---

### 3. Upload KYC Document

```
POST /users/:userId/kyc-upload
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Form Data**
```
documentType: PASSPORT (enum: PASSPORT, AADHAR, DRIVER_LICENSE, NATIONAL_ID)
documentNumber: AB1234567
file: [binary file data]
documentExpiry: 2025-12-31
```

**Response (201 Created)**
```json
{
  "data": {
    "documentId": "456f7890-a1b2-34cd-ef56-789012345678",
    "documentType": "PASSPORT",
    "documentNumber": "AB1234567",
    "status": "PENDING",
    "uploadedAt": "2024-01-15T10:30:00Z"
  },
  "message": "Document uploaded successfully"
}
```

**Errors**
- 400: Invalid document type
- 413: File too large

---

### 4. Get KYC Documents

```
GET /users/:userId/kyc-documents
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "documents": [
      {
        "documentId": "456f7890-a1b2-34cd-ef56-789012345678",
        "documentType": "PASSPORT",
        "documentNumber": "AB1234567",
        "status": "VERIFIED",
        "documentUrl": "https://s3.amazonaws.com/...",
        "uploadedAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

### 5. Get User Preferences

```
GET /users/:userId/preferences
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "currency": "INR",
    "language": "en",
    "darkMode": true,
    "theme": "navy-gold",
    "notifications": {
      "emailNotifications": true,
      "smsNotifications": true,
      "pushNotifications": true,
      "bookingUpdates": true,
      "promotionalEmails": false
    }
  }
}
```

---

### 6. Update User Preferences

```
PUT /users/:userId/preferences
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "currency": "USD",
  "language": "es",
  "darkMode": false,
  "notifications": {
    "emailNotifications": false,
    "smsNotifications": true,
    "pushNotifications": true,
    "bookingUpdates": true,
    "promotionalEmails": false
  }
}
```

**Response (200 OK)**
```json
{
  "data": { /* updated preferences */ },
  "message": "Preferences updated successfully"
}
```

---

### 7. Delete User (GDPR)

```
DELETE /users/:userId
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "confirmationCode": "DELETE_12345"
}
```

**Response (200 OK)**
```json
{
  "data": {},
  "message": "User account and all associated data deleted successfully"
}
```

**Note**: This operation cascades to delete all user data (profile, KYC, bookings, payments, etc.). This is irreversible.

---

## Search Service (Port 3004)

### 1. Search Flights

```
GET /search/flights?origin=DEL&destination=BOM&departureDate=2024-02-15&returnDate=2024-02-20&passengers=2
Authorization: Bearer <access_token>
```

**Query Parameters**
- `origin`: IATA code (e.g., DEL)
- `destination`: IATA code (e.g., BOM)
- `departureDate`: YYYY-MM-DD
- `returnDate`: YYYY-MM-DD (optional, for round-trip)
- `passengers`: Number of passengers (1-9)
- `cabin`: Economy, Premium Economy, Business, First (optional)

**Response (200 OK)**
```json
{
  "data": {
    "flights": [
      {
        "flightId": "IN-001-2024-02-15",
        "airline": "IndiGo",
        "flightNumber": "6E-123",
        "origin": "DEL",
        "destination": "BOM",
        "departureTime": "2024-02-15T06:00:00Z",
        "arrivalTime": "2024-02-15T08:30:00Z",
        "duration": 150,
        "stops": 0,
        "cabin": "Economy",
        "price": 3500,
        "currency": "INR",
        "seatsAvailable": 45
      }
    ],
    "totalResults": 12,
    "cachedResult": false
  }
}
```

**Errors**
- 400: Invalid dates or parameters
- 404: No flights found

---

### 2. Search Trains

```
GET /search/trains?origin=DEL&destination=BOM&departureDate=2024-02-15&passengers=2
Authorization: Bearer <access_token>
```

**Query Parameters**
- `origin`: Station code
- `destination`: Station code
- `departureDate`: YYYY-MM-DD
- `passengers`: 1-9
- `class`: SL, 3AC, 2AC, 1AC (optional)

**Response (200 OK)**
```json
{
  "data": {
    "trains": [
      {
        "trainId": "19015-2024-02-15",
        "trainName": "Rajdhani Express",
        "trainNumber": "19015",
        "origin": "DEL",
        "destination": "BOM",
        "departureTime": "2024-02-15T22:15:00Z",
        "arrivalTime": "2024-02-16T08:35:00Z",
        "duration": 605,
        "class": "2AC",
        "price": 2400,
        "currency": "INR",
        "seatsAvailable": 28
      }
    ],
    "totalResults": 8
  }
}
```

---

## Booking Service (Port 3005)

### 1. Create Booking

```
POST /bookings
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "flightId": "IN-001-2024-02-15",
  "passengers": [
    {
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-01-15",
      "passportNumber": "AB1234567",
      "passportExpiry": "2030-06-20",
      "nationality": "IN"
    }
  ],
  "totalPrice": 3500,
  "currency": "INR"
}
```

**Response (201 Created)**
```json
{
  "data": {
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "bookingReference": "LOP-ABC123",
    "status": "PENDING",
    "passengers": [
      {
        "passengerId": "p1",
        "firstName": "John",
        "lastName": "Doe",
        "seatNumber": "12A"
      }
    ],
    "totalPrice": 3500,
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "message": "Booking created successfully"
}
```

**Errors**
- 400: Invalid passenger data
- 409: Seats unavailable

---

### 2. Get Booking Details

```
GET /bookings/:bookingId
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "bookingReference": "LOP-ABC123",
    "status": "CONFIRMED",
    "flightDetails": {
      "flightNumber": "6E-123",
      "airline": "IndiGo",
      "departureTime": "2024-02-15T06:00:00Z",
      "arrivalTime": "2024-02-15T08:30:00Z"
    },
    "passengers": [ /* ... */ ],
    "totalPrice": 3500,
    "currency": "INR",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 3. List Bookings

```
GET /bookings?page=1&limit=10&status=CONFIRMED
Authorization: Bearer <access_token>
```

**Query Parameters**
- `page`: Default 1
- `limit`: Default 10, Max 100
- `status`: PENDING, CONFIRMED, CANCELLED, REFUNDED (optional)

**Response (200 OK)**
```json
{
  "data": {
    "bookings": [
      {
        "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
        "bookingReference": "LOP-ABC123",
        "status": "CONFIRMED",
        "departureDate": "2024-02-15",
        "totalPrice": 3500,
        "currency": "INR"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalRecords": 25,
      "totalPages": 3
    }
  }
}
```

---

### 4. Cancel Booking

```
DELETE /bookings/:bookingId
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "cancellationReason": "Personal reasons"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "status": "CANCELLED",
    "refundAmount": 2625,
    "refundPercentage": 75,
    "refundPolicy": "Cancellation within 24-72 hours: 75% refund"
  },
  "message": "Booking cancelled successfully. Refund will be processed within 5-7 business days."
}
```

**Refund Policy**
- >72 hours before departure: 100%
- 24-72 hours before departure: 75%
- <24 hours before departure: 25%
- After departure: 0%

---

## Payment Service (Port 3006)

### 1. Create Payment

```
POST /payments
Authorization: Bearer <access_token>
```

**Request Body** (Option 1: Use existing token)
```json
{
  "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
  "paymentTokenId": "token_123",
  "amount": 3500,
  "currency": "INR"
}
```

**Request Body** (Option 2: New card)
```json
{
  "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
  "cardNumber": "4111111111111111",
  "cardExpiry": "12/25",
  "cardCvv": "123",
  "cardholderName": "John Doe",
  "amount": 3500,
  "currency": "INR",
  "saveCard": true
}
```

**Response (201 Created)**
```json
{
  "data": {
    "paymentId": "pay_123456789",
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "amount": 3500,
    "currency": "INR",
    "status": "SUCCESS",
    "gateway": "RAZORPAY",
    "transactionId": "RZP-1234567890",
    "processedAt": "2024-01-15T10:30:00Z"
  },
  "message": "Payment processed successfully"
}
```

**Errors**
- 400: Invalid card data (note: card is never stored)
- 402: Payment declined
- 429: Too many payment attempts

---

### 2. Get Payment Status

```
GET /payments/:paymentId
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "paymentId": "pay_123456789",
    "status": "SUCCESS",
    "amount": 3500,
    "currency": "INR",
    "gateway": "RAZORPAY",
    "transactionId": "RZP-1234567890",
    "processedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 3. Refund Payment

```
POST /payments/:paymentId/refund
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "refundAmount": 2625,
  "reason": "Customer requested cancellation"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "refundId": "refund_123",
    "paymentId": "pay_123456789",
    "amount": 2625,
    "status": "INITIATED",
    "refundedAt": "2024-01-15T10:30:00Z"
  },
  "message": "Refund initiated. You will receive the amount in 5-7 business days."
}
```

---

## Wallet Service (Port 3003)

### 1. Get Wallet Balance

```
GET /wallet/balance
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "walletId": "wallet_123",
    "balance": 5000,
    "currency": "INR",
    "totalEarned": 10000,
    "totalSpent": 5000,
    "lastUpdated": "2024-01-15T10:30:00Z"
  }
}
```

---

### 2. Topup Wallet

```
POST /wallet/topup
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "amount": 1000,
  "currency": "INR",
  "paymentMethod": "RAZORPAY",
  "paymentTokenId": "token_123"
}
```

**Response (201 Created)**
```json
{
  "data": {
    "transactionId": "txn_456",
    "amount": 1000,
    "status": "PENDING",
    "newBalance": 6000
  },
  "message": "Topup initiated. Amount will be credited once payment is confirmed."
}
```

---

### 3. Get Transaction History

```
GET /wallet/transactions?page=1&limit=20&type=TOPUP
Authorization: Bearer <access_token>
```

**Query Parameters**
- `page`: Default 1
- `limit`: Default 20, Max 100
- `type`: TOPUP, CREDIT, DEBIT, REFUND (optional)

**Response (200 OK)**
```json
{
  "data": {
    "transactions": [
      {
        "transactionId": "txn_456",
        "type": "TOPUP",
        "amount": 1000,
        "currency": "INR",
        "description": "Wallet topup via Razorpay",
        "status": "COMPLETED",
        "timestamp": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalRecords": 45,
      "totalPages": 3
    }
  }
}
```

---

## Notification Service (Port 3007)

### 1. Send Notification

```
POST /notifications
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "type": "EMAIL",
  "subject": "Booking Confirmation",
  "content": "Your booking LOP-ABC123 has been confirmed.",
  "recipientEmail": "user@example.com",
  "recipientPhone": "+91-9876543210"
}
```

**Response (201 Created)**
```json
{
  "data": {
    "notificationId": "notif_123",
    "type": "EMAIL",
    "status": "SENT",
    "sentAt": "2024-01-15T10:30:00Z"
  },
  "message": "Notification sent successfully"
}
```

---

### 2. Get Notifications

```
GET /notifications?page=1&limit=20&type=EMAIL
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "notifications": [
      {
        "notificationId": "notif_123",
        "type": "EMAIL",
        "subject": "Booking Confirmation",
        "status": "SENT",
        "sentAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalRecords": 100,
      "totalPages": 5
    }
  }
}
```

---

## Subscription Service (Port 3008)

### 1. Get Current Subscription

```
GET /subscriptions/current
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "subscription": {
      "subscriptionId": "sub_123",
      "tier": "GOLD",
      "status": "ACTIVE",
      "startDate": "2024-01-01",
      "endDate": "2024-04-01",
      "daysRemaining": 77,
      "autoRenew": true,
      "benefits": {
        "discountPercentage": 15,
        "priorityConcierge": true,
        "loungeAccess": true,
        "freeCancellation": true
      }
    }
  }
}
```

---

### 2. Get Available Tiers

```
GET /subscriptions/available
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "tiers": [
      {
        "tier": "SILVER",
        "price": 99,
        "currency": "USD",
        "benefits": {
          "discountPercentage": 5,
          "priorityConcierge": false,
          "loungeAccess": false,
          "freeCancellation": false
        }
      },
      {
        "tier": "GOLD",
        "price": 299,
        "currency": "USD",
        "benefits": {
          "discountPercentage": 15,
          "priorityConcierge": true,
          "loungeAccess": true,
          "freeCancellation": true
        }
      },
      {
        "tier": "PLATINUM",
        "price": 999,
        "currency": "USD",
        "benefits": {
          "discountPercentage": 30,
          "priorityConcierge": true,
          "loungeAccess": true,
          "freeCancellation": true,
          "personalAssistant": true
        }
      }
    ]
  }
}
```

---

### 3. Upgrade Subscription

```
POST /subscriptions/upgrade
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "newTier": "PLATINUM"
}
```

**Response (200 OK)**
```json
{
  "data": {
    "subscriptionId": "sub_124",
    "tier": "PLATINUM",
    "status": "ACTIVE",
    "startDate": "2024-01-15",
    "endDate": "2024-04-15",
    "upgradeCharge": 500,
    "message": "You have been upgraded to PLATINUM. The charge of $500 is for the remaining days."
  }
}
```

---

### 4. Cancel Subscription

```
DELETE /subscriptions
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "subscriptionId": "sub_123",
    "status": "CANCELLED",
    "cancelledAt": "2024-01-15T10:30:00Z",
    "message": "Subscription cancelled. You will have access until 2024-04-01."
  }
}
```

---

## Concierge Service (Port 3009)

### 1. Create Support Request

```
POST /concierge/requests
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "category": "FLIGHT_CHANGE",
  "title": "Need to change flight date",
  "description": "I need to change my flight from Feb 15 to Feb 20",
  "priority": "NORMAL"
}
```

**Response (201 Created)**
```json
{
  "data": {
    "requestId": "req_123",
    "ticketNumber": "LOP-ABC123DEF",
    "status": "OPEN",
    "category": "FLIGHT_CHANGE",
    "priority": "NORMAL",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "message": "Support request created. Our team will respond shortly."
}
```

---

### 2. Get Support Requests

```
GET /concierge/requests?page=1&limit=10&status=OPEN
Authorization: Bearer <access_token>
```

**Query Parameters**
- `page`: Default 1
- `limit`: Default 10
- `status`: OPEN, REOPENED, AWAITING_USER_RESPONSE, AWAITING_AGENT_RESPONSE, CLOSED (optional)

**Response (200 OK)**
```json
{
  "data": {
    "requests": [
      {
        "requestId": "req_123",
        "ticketNumber": "LOP-ABC123DEF",
        "category": "FLIGHT_CHANGE",
        "status": "AWAITING_AGENT_RESPONSE",
        "priority": "NORMAL",
        "createdAt": "2024-01-15T10:30:00Z",
        "lastUpdated": "2024-01-15T11:45:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalRecords": 3,
      "totalPages": 1
    }
  }
}
```

---

### 3. Get Request Details

```
GET /concierge/requests/:requestId
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "request": {
      "requestId": "req_123",
      "ticketNumber": "LOP-ABC123DEF",
      "category": "FLIGHT_CHANGE",
      "status": "AWAITING_AGENT_RESPONSE",
      "priority": "NORMAL",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "messages": [
      {
        "messageId": "msg_1",
        "senderType": "USER",
        "senderName": "John Doe",
        "content": "I need to change my flight from Feb 15 to Feb 20",
        "timestamp": "2024-01-15T10:30:00Z"
      },
      {
        "messageId": "msg_2",
        "senderType": "AGENT",
        "senderName": "Sarah (Support Agent)",
        "content": "I can help you with that. Let me check availability.",
        "timestamp": "2024-01-15T10:35:00Z"
      }
    ]
  }
}
```

---

### 4. Send Message

```
POST /concierge/requests/:requestId/messages
Authorization: Bearer <access_token>
```

**Request Body**
```json
{
  "content": "Any flights available on Feb 20 from Delhi to Mumbai?"
}
```

**Response (201 Created)**
```json
{
  "data": {
    "messageId": "msg_3",
    "content": "Any flights available on Feb 20 from Delhi to Mumbai?",
    "senderType": "USER",
    "timestamp": "2024-01-15T10:45:00Z"
  },
  "message": "Message sent successfully"
}
```

---

### 5. Close Request

```
DELETE /concierge/requests/:requestId
Authorization: Bearer <access_token>
```

**Response (200 OK)**
```json
{
  "data": {
    "requestId": "req_123",
    "status": "CLOSED",
    "closedAt": "2024-01-15T12:00:00Z"
  },
  "message": "Support request closed."
}
```

---

## Rate Limiting

All endpoints are rate-limited to prevent abuse:

| Endpoint Category | Limit | Window |
|------------------|-------|--------|
| Authentication | 5 requests | 15 minutes |
| API (General) | 100 requests | 1 minute |
| Payment | 10 requests | 1 minute |
| Search | 50 requests | 1 minute |

When rate-limited, you'll receive a 429 response with headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1705317000
```

---

## Pagination

List endpoints support pagination with these query parameters:

- `page`: Page number (default: 1)
- `limit`: Records per page (default: varies, max: 100)
- `sortBy`: Field to sort by (default: createdAt)
- `sortOrder`: ASC or DESC (default: DESC)

Example:
```
GET /bookings?page=2&limit=20&sortBy=createdAt&sortOrder=DESC
```

Response includes:
```json
{
  "data": { /* ... */ },
  "pagination": {
    "page": 2,
    "limit": 20,
    "totalRecords": 450,
    "totalPages": 23
  }
}
```

---

## Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| Invalid email format | Email validation failed | Check email format (test@example.com) |
| Password too weak | Password doesn't meet requirements | Use 8+ chars, uppercase, lowercase, number, special char |
| OTP expired | OTP is older than 10 minutes | Request a new OTP |
| Insufficient funds | Wallet balance too low | Topup wallet before booking |
| Duplicate email | Email already registered | Use a different email or login |
| Unauthorized | Missing or invalid JWT token | Include valid Bearer token in Authorization header |
| Forbidden | User doesn't have permission | Ensure you own the resource you're accessing |
| Not Found | Resource doesn't exist | Check the resource ID |
| Too Many Requests | Rate limit exceeded | Wait before retrying |

---

## Webhooks

Payment Service sends webhooks to your configured endpoint for payment events:

### Webhook Signature Verification

All webhooks include an HMAC-SHA256 signature in the `X-Signature` header:

```bash
# Verify signature
SIGNATURE=$(echo -n "$REQUEST_BODY" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" | cut -d' ' -f2)
# Compare with X-Signature header
```

### Payment Events

#### payment.success

```json
{
  "event": "payment.success",
  "data": {
    "paymentId": "pay_123456789",
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "amount": 3500,
    "currency": "INR",
    "gateway": "RAZORPAY",
    "transactionId": "RZP-1234567890",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

#### payment.failed

```json
{
  "event": "payment.failed",
  "data": {
    "paymentId": "pay_123456789",
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "amount": 3500,
    "currency": "INR",
    "reason": "Card declined",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

#### payment.refunded

```json
{
  "event": "payment.refunded",
  "data": {
    "refundId": "refund_123",
    "paymentId": "pay_123456789",
    "bookingId": "789a1234-b5c6-7d8e-f9a0-bcdef1234567",
    "refundAmount": 2625,
    "reason": "Booking cancelled",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

## Additional Resources

- [Swagger UI](http://localhost:3001/api) - Interactive API documentation per service
- [Database Schema](database/schema.sql) - SQL schema with relationships
- [Architecture Guide](DEVELOPMENT.md) - System design and deployment guide

---

**Last Updated**: 2024-01-15
