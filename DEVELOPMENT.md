# Landopsis - Premium Luxury Travel Booking Platform

Production-ready monorepo with 9 microservices, React Native frontend, and bank-grade security.

## Folder Structure

```
landopsis/
├── apps/
│   └── mobile/              # React Native app (Expo)
├── services/                # Backend microservices
│   ├── auth-service/
│   ├── user-service/
│   ├── wallet-service/
│   ├── search-service/
│   ├── booking-service/
│   ├── payment-service/
│   ├── notification-service/
│   ├── subscription-service/
│   └── concierge-service/
├── shared/                  # Shared packages
│   ├── types/               # TypeScript types
│   ├── security/            # Security utilities
│   ├── constants/           # App constants
│   └── utils/               # Common utilities
├── infra/                   # Infrastructure
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
└── docs/                    # Architecture documentation
```

## Tech Stack

- **Frontend**: React Native + Expo + TypeScript
- **Backend**: Node.js + NestJS + TypeScript
- **Database**: PostgreSQL (per-service DB)
- **Cache**: Redis
- **Messaging**: RabbitMQ
- **Payments**: Razorpay (India) + Stripe (International)
- **Deployment**: Docker + Kubernetes

## Security

- PCI-DSS Level 1 aligned
- GDPR compliant
- OWASP Top 10 controls
- JWT + OTP authentication
- Rate limiting & input validation
- TLS 1.3 encryption in transit
- AES-256 encryption at rest

## Getting Started

```bash
# Install dependencies
npm install

# Run all services in development
npm run dev

# Build all packages
npm run build

# Run tests
npm run test
```

## Services Overview

| Service | Purpose | Port |
|---------|---------|------|
| auth-service | OAuth 2.0, JWT, MFA | 3001 |
| user-service | Profiles, KYC, preferences | 3002 |
| wallet-service | Credit balance, payment methods | 3003 |
| search-service | Flight/train search | 3004 |
| booking-service | Bookings, itineraries | 3005 |
| payment-service | Razorpay + Stripe | 3006 |
| notification-service | Email, SMS, push | 3007 |
| subscription-service | Membership tiers | 3008 |
| concierge-service | 24/7 support, requests | 3009 |

## Development

See [Architecture Documentation](./docs/) for detailed specifications.
