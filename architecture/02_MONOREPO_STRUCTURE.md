# LANDOPSIS - Monorepo Folder Structure

## Complete Directory Tree

```
landopsis/
├── .github/
│   ├── workflows/
│   │   ├── mobile-ci.yml              # React Native build & test for iOS/Android
│   │   ├── backend-ci.yml             # NestJS microservices build & test
│   │   ├── dashboard-ci.yml           # React dashboard build & deployment
│   │   ├── security-scan.yml          # OWASP scan, dependency check, SAST
│   │   └── deploy-prod.yml            # Multi-region deployment pipeline
│   ├── CODEOWNERS                     # Enforce code review by team
│   └── PULL_REQUEST_TEMPLATE.md       # PR template with security checklist
│
├── frontend/                          # Client-side applications
│   ├── mobile/                        # React Native Expo app
│   │   ├── src/
│   │   │   ├── screens/               # UI screens (Auth, Booking, Trips, Payment)
│   │   │   │   ├── auth/
│   │   │   │   │   ├── LoginScreen.tsx
│   │   │   │   │   ├── SignupScreen.tsx
│   │   │   │   │   ├── MFAScreen.tsx
│   │   │   │   │   └── BiometricScreen.tsx
│   │   │   │   ├── booking/
│   │   │   │   │   ├── SearchScreen.tsx
│   │   │   │   │   ├── FlightDetailsScreen.tsx
│   │   │   │   │   ├── HotelDetailsScreen.tsx
│   │   │   │   │   ├── ItineraryBuilderScreen.tsx
│   │   │   │   │   └── BookingConfirmationScreen.tsx
│   │   │   │   ├── payment/
│   │   │   │   │   ├── PaymentMethodScreen.tsx
│   │   │   │   │   ├── CardInputScreen.tsx
│   │   │   │   │   └── PaymentStatusScreen.tsx
│   │   │   │   ├── trips/
│   │   │   │   │   ├── MyTripsScreen.tsx
│   │   │   │   │   ├── TripDetailScreen.tsx
│   │   │   │   │   └── DocumentsScreen.tsx
│   │   │   │   ├── profile/
│   │   │   │   │   ├── ProfileScreen.tsx
│   │   │   │   │   ├── PreferencesScreen.tsx
│   │   │   │   │   └── SettingsScreen.tsx
│   │   │   │   └── home/
│   │   │   │       └── HomeScreen.tsx
│   │   │   ├── components/            # Reusable UI components
│   │   │   │   ├── Navigation/        # Bottom tab navigator
│   │   │   │   ├── Card/              # Luxury card components
│   │   │   │   ├── Button/            # Custom button variants
│   │   │   │   ├── Input/             # Secure input fields
│   │   │   │   ├── Modal/             # Modal dialogs
│   │   │   │   └── Loading/           # Loading indicators
│   │   │   ├── navigation/
│   │   │   │   ├── RootNavigator.tsx  # Root navigation stack
│   │   │   │   ├── AuthNavigator.tsx  # Auth flow navigation
│   │   │   │   └── AppNavigator.tsx   # Main app navigation
│   │   │   ├── services/              # API & local services
│   │   │   │   ├── api/
│   │   │   │   │   ├── client.ts      # Axios instance with interceptors
│   │   │   │   │   ├── auth.ts        # Auth API calls
│   │   │   │   │   ├── booking.ts     # Booking API calls
│   │   │   │   │   ├── payment.ts     # Payment API calls
│   │   │   │   │   └── user.ts        # User API calls
│   │   │   │   ├── storage/
│   │   │   │   │   ├── secureStorage.ts    # AsyncStorage + encryption
│   │   │   │   │   └── mmkvStorage.ts      # Fast MMKV storage for cache
│   │   │   │   ├── auth/
│   │   │   │   │   ├── authService.ts      # Auth logic (login, logout, refresh)
│   │   │   │   │   └── tokenService.ts     # JWT token management
│   │   │   │   └── notification/
│   │   │   │       └── notificationService.ts  # Push notifications (FCM)
│   │   │   ├── state/                # Redux state management
│   │   │   │   ├── store.ts          # Redux store configuration
│   │   │   │   ├── auth/
│   │   │   │   │   ├── authSlice.ts  # Auth reducer + actions
│   │   │   │   │   └── authSelectors.ts
│   │   │   │   ├── booking/
│   │   │   │   │   ├── bookingSlice.ts
│   │   │   │   │   └── bookingSelectors.ts
│   │   │   │   ├── payment/
│   │   │   │   │   ├── paymentSlice.ts
│   │   │   │   │   └── paymentSelectors.ts
│   │   │   │   └── user/
│   │   │   │       ├── userSlice.ts
│   │   │   │       └── userSelectors.ts
│   │   │   ├── hooks/                # Custom React hooks
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── useBooking.ts
│   │   │   │   ├── usePayment.ts
│   │   │   │   ├── useApi.ts
│   │   │   │   ├── useBiometric.ts
│   │   │   │   └── useNotification.ts
│   │   │   ├── theme/                # Design system
│   │   │   │   ├── colors.ts         # Navy + Gold palette
│   │   │   │   ├── typography.ts
│   │   │   │   ├── spacing.ts
│   │   │   │   └── darkMode.ts
│   │   │   ├── utils/                # Utility functions
│   │   │   │   ├── validators.ts     # Input validation
│   │   │   │   ├── formatters.ts     # Date, currency formatting
│   │   │   │   ├── encryption.ts     # Local encryption utilities
│   │   │   │   └── errorHandler.ts   # Error handling & logging
│   │   │   ├── types/                # TypeScript type definitions
│   │   │   │   ├── user.types.ts
│   │   │   │   ├── booking.types.ts
│   │   │   │   ├── payment.types.ts
│   │   │   │   └── api.types.ts
│   │   │   ├── constants/            # App-wide constants
│   │   │   │   ├── api.constants.ts
│   │   │   │   ├── colors.constants.ts
│   │   │   │   └── errors.constants.ts
│   │   │   └── App.tsx               # Root component
│   │   ├── __tests__/                # Unit & integration tests
│   │   ├── app.json                  # Expo configuration
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── .env.example
│   │   └── eas.json                  # Expo Application Services config
│   │
│   └── dashboard/                    # React web admin dashboard
│       ├── src/
│       │   ├── pages/                # Page components
│       │   │   ├── dashboard/
│       │   │   ├── users/
│       │   │   ├── bookings/
│       │   │   ├── payments/
│       │   │   ├── analytics/
│       │   │   ├── disputes/
│       │   │   ├── settings/
│       │   │   └── audit-logs/
│       │   ├── components/
│       │   │   ├── Layout/
│       │   │   ├── Sidebar/
│       │   │   ├── Charts/
│       │   │   ├── Tables/
│       │   │   └── Forms/
│       │   ├── services/             # API calls for dashboard
│       │   │   ├── adminApi.ts
│       │   │   ├── analyticsApi.ts
│       │   │   ├── usersApi.ts
│       │   │   └── bookingsApi.ts
│       │   ├── hooks/
│       │   ├── types/
│       │   ├── utils/
│       │   └── App.tsx
│       ├── __tests__/
│       ├── package.json
│       ├── tsconfig.json
│       └── .env.example
│
├── backend/                          # Microservices backend
│   ├── services/
│   │
│   ├── api-gateway/                  # API Gateway (Kong / Express)
│   │   ├── src/
│   │   │   ├── main.ts               # Entry point
│   │   │   ├── gateway.module.ts     # NestJS module
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts        # JWT validation
│   │   │   │   ├── rateLimit.middleware.ts  # Rate limiting
│   │   │   │   ├── requestLogging.middleware.ts
│   │   │   │   ├── errorHandler.middleware.ts
│   │   │   │   └── cors.middleware.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt.guard.ts
│   │   │   │   ├── roles.guard.ts
│   │   │   │   └── permission.guard.ts
│   │   │   ├── filters/
│   │   │   │   └── http-exception.filter.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── logging.interceptor.ts
│   │   │   │   ├── transform.interceptor.ts
│   │   │   │   └── error.interceptor.ts
│   │   │   ├── config/
│   │   │   │   ├── app.config.ts
│   │   │   │   └── service.discovery.ts
│   │   │   └── utils/
│   │   │       └── request.utils.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── auth-service/                # Authentication & Authorization
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.ts       # Endpoints: login, signup, refresh
│   │   │   │   ├── auth.service.ts         # Business logic
│   │   │   │   ├── auth.guard.ts           # JWT/OAuth guard
│   │   │   │   ├── jwt.strategy.ts         # Passport JWT strategy
│   │   │   │   ├── oauth.strategy.ts       # Passport OAuth strategy (Google)
│   │   │   │   └── auth.dto.ts             # DTOs: LoginDto, SignupDto
│   │   │   ├── mfa/
│   │   │   │   ├── mfa.service.ts          # TOTP + SMS
│   │   │   │   ├── mfa.controller.ts
│   │   │   │   └── mfa.dto.ts
│   │   │   ├── rbac/
│   │   │   │   ├── roles.decorator.ts      # @Roles() decorator
│   │   │   │   ├── permission.service.ts
│   │   │   │   └── permission.decorator.ts
│   │   │   ├── entities/
│   │   │   │   ├── user.entity.ts
│   │   │   │   ├── session.entity.ts
│   │   │   │   └── auditLog.entity.ts
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   ├── config/
│   │   │   │   ├── jwt.config.ts
│   │   │   │   ├── oauth.config.ts
│   │   │   │   └── database.config.ts
│   │   │   └── utils/
│   │   │       ├── jwt.utils.ts            # Token generation
│   │   │       └── password.utils.ts       # Hashing (bcrypt)
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── user-service/                # User Profile & Preferences
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── user.module.ts
│   │   │   ├── user/
│   │   │   │   ├── user.controller.ts      # Endpoints: profile, preferences, documents
│   │   │   │   ├── user.service.ts        # Business logic
│   │   │   │   └── user.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── userProfile.entity.ts
│   │   │   │   ├── userPreference.entity.ts
│   │   │   │   ├── userDocument.entity.ts
│   │   │   │   └── notification.entity.ts
│   │   │   ├── documents/
│   │   │   │   ├── document.service.ts    # Upload, validate, scan (virus)
│   │   │   │   └── document.controller.ts
│   │   │   ├── preferences/
│   │   │   │   ├── preference.service.ts  # Store user preferences
│   │   │   │   └── preference.controller.ts
│   │   │   ├── notifications/
│   │   │   │   ├── notification.service.ts  # Email, SMS, push
│   │   │   │   └── notification.controller.ts
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   └── config/
│   │   │       └── database.config.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── booking-service/            # Flight, Hotel, Package Booking Orchestration
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── booking.module.ts
│   │   │   ├── booking/
│   │   │   │   ├── booking.controller.ts   # Endpoints: search, book, cancel
│   │   │   │   ├── booking.service.ts     # Orchestration logic
│   │   │   │   └── booking.dto.ts
│   │   │   ├── flight/
│   │   │   │   ├── flight.service.ts      # Amadeus API calls
│   │   │   │   ├── flight.controller.ts
│   │   │   │   └── flight.dto.ts
│   │   │   ├── hotel/
│   │   │   │   ├── hotel.service.ts       # Booking.com API calls
│   │   │   │   ├── hotel.controller.ts
│   │   │   │   └── hotel.dto.ts
│   │   │   ├── itinerary/
│   │   │   │   ├── itinerary.service.ts   # Multi-leg itinerary building
│   │   │   │   ├── itinerary.controller.ts
│   │   │   │   └── itinerary.dto.ts
│   │   │   ├── inventory/
│   │   │   │   ├── inventory.service.ts   # Check availability & prices
│   │   │   │   ├── inventory.controller.ts
│   │   │   │   └── caching.service.ts
│   │   │   ├── entities/
│   │   │   │   ├── booking.entity.ts
│   │   │   │   ├── flightBooking.entity.ts
│   │   │   │   ├── hotelBooking.entity.ts
│   │   │   │   └── itinerary.entity.ts
│   │   │   ├── events/
│   │   │   │   ├── booking.events.ts      # Domain events
│   │   │   │   └── eventEmitter.service.ts
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   ├── config/
│   │   │   │   ├── amadeus.config.ts
│   │   │   │   ├── booking.config.ts
│   │   │   │   └── database.config.ts
│   │   │   ├── queue/
│   │   │   │   └── booking.queue.ts       # RabbitMQ/Kafka consumers
│   │   │   └── utils/
│   │   │       ├── fare.calculator.ts
│   │   │       └── availability.checker.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── payment-service/            # Payment Processing (Razorpay + Stripe)
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── payment.module.ts
│   │   │   ├── payment/
│   │   │   │   ├── payment.controller.ts  # Endpoints: initiate, confirm, status
│   │   │   │   ├── payment.service.ts    # Payment orchestration
│   │   │   │   ├── payment.dto.ts
│   │   │   │   └── payment.events.ts
│   │   │   ├── razorpay/
│   │   │   │   ├── razorpay.adapter.ts    # Razorpay integration
│   │   │   │   ├── razorpay.webhook.ts   # Webhook listener (signature verification)
│   │   │   │   └── razorpay.dto.ts
│   │   │   ├── stripe/
│   │   │   │   ├── stripe.adapter.ts      # Stripe integration
│   │   │   │   ├── stripe.webhook.ts     # Webhook listener
│   │   │   │   └── stripe.dto.ts
│   │   │   ├── tokenization/
│   │   │   │   ├── tokenization.service.ts  # Vault payment data
│   │   │   │   ├── encryption.service.ts
│   │   │   │   └── tokenization.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── payment.entity.ts
│   │   │   │   ├── transaction.entity.ts
│   │   │   │   └── paymentToken.entity.ts
│   │   │   ├── compliance/
│   │   │   │   ├── pci.validator.ts       # PCI-DSS validation
│   │   │   │   ├── fraud.detector.ts     # Fraud detection logic
│   │   │   │   └── 3ds.service.ts        # 3D Secure integration
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   ├── config/
│   │   │   │   ├── razorpay.config.ts
│   │   │   │   ├── stripe.config.ts
│   │   │   │   ├── payment.config.ts
│   │   │   │   └── database.config.ts
│   │   │   ├── queue/
│   │   │   │   ├── payment.queue.ts       # Async payment processing
│   │   │   │   ├── settlement.queue.ts    # Settlement & reconciliation
│   │   │   │   └── webhook.queue.ts
│   │   │   ├── utils/
│   │   │   │   ├── payment.validator.ts
│   │   │   │   ├── refund.calculator.ts
│   │   │   │   └── webhook.verifier.ts    # Signature verification
│   │   │   └── vault/
│   │   │       └── vault.service.ts       # AWS Secrets Manager integration
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── ticket-service/             # Ticketing & Document Generation
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── ticket.module.ts
│   │   │   ├── ticket/
│   │   │   │   ├── ticket.controller.ts   # Endpoints: generate, download, email
│   │   │   │   ├── ticket.service.ts
│   │   │   │   └── ticket.dto.ts
│   │   │   ├── generation/
│   │   │   │   ├── pdf.generator.ts       # PDF generation (puppeteer)
│   │   │   │   ├── qrcode.generator.ts    # QR code for mobile boarding passes
│   │   │   │   └── template.service.ts
│   │   │   ├── storage/
│   │   │   │   ├── s3.service.ts          # AWS S3 upload & download
│   │   │   │   ├── signedUrl.service.ts   # Temporary download links
│   │   │   │   └── encryption.service.ts
│   │   │   ├── entities/
│   │   │   │   ├── ticket.entity.ts
│   │   │   │   └── boardingPass.entity.ts
│   │   │   ├── database/
│   │   │   │   └── migrations/
│   │   │   ├── config/
│   │   │   │   ├── s3.config.ts
│   │   │   │   └── database.config.ts
│   │   │   ├── queue/
│   │   │   │   ├── ticket.queue.ts        # Async ticket generation
│   │   │   │   └── email.queue.ts         # SendGrid email delivery
│   │   │   └── utils/
│   │   │       └── template.utils.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── notification-service/       # Email, SMS, Push Notifications
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── notification.module.ts
│   │   │   ├── email/
│   │   │   │   ├── email.service.ts       # SendGrid integration
│   │   │   │   ├── email.controller.ts
│   │   │   │   ├── email.template.ts      # Handlebars templates
│   │   │   │   └── email.dto.ts
│   │   │   ├── sms/
│   │   │   │   ├── sms.service.ts         # Twilio integration
│   │   │   │   ├── sms.controller.ts
│   │   │   │   └── sms.dto.ts
│   │   │   ├── push/
│   │   │   │   ├── push.service.ts        # Firebase Cloud Messaging
│   │   │   │   ├── push.controller.ts
│   │   │   │   └── push.dto.ts
│   │   │   ├── queue/
│   │   │   │   ├── email.queue.ts
│   │   │   │   ├── sms.queue.ts
│   │   │   │   └── push.queue.ts
│   │   │   ├── templates/
│   │   │   │   ├── booking-confirmation.hbs
│   │   │   │   ├── payment-receipt.hbs
│   │   │   │   ├── ticket-issued.hbs
│   │   │   │   ├── otp.hbs
│   │   │   │   └── welcome.hbs
│   │   │   ├── config/
│   │   │   │   ├── sendgrid.config.ts
│   │   │   │   ├── twilio.config.ts
│   │   │   │   ├── fcm.config.ts
│   │   │   │   └── notification.config.ts
│   │   │   ├── entities/
│   │   │   │   └── notificationLog.entity.ts
│   │   │   └── database/
│   │   │       └── migrations/
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── visa-service/               # Visa Processing & Document Handling
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── visa.module.ts
│   │   │   ├── visa/
│   │   │   │   ├── visa.controller.ts
│   │   │   │   ├── visa.service.ts        # Visa requirement logic
│   │   │   │   └── visa.dto.ts
│   │   │   ├── processing/
│   │   │   │   ├── iVisa.adapter.ts       # iVisa API integration
│   │   │   │   ├── processing.service.ts  # Visa application workflow
│   │   │   │   └── processing.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── visaApplication.entity.ts
│   │   │   │   ├── visaRequirement.entity.ts
│   │   │   │   └── documentCollection.entity.ts
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   ├── config/
│   │   │   │   └── ivisa.config.ts
│   │   │   └── utils/
│   │   │       └── requirement.checker.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── insurance-service/          # Travel Insurance
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── insurance.module.ts
│   │   │   ├── insurance/
│   │   │   │   ├── insurance.controller.ts
│   │   │   │   ├── insurance.service.ts
│   │   │   │   └── insurance.dto.ts
│   │   │   ├── providers/
│   │   │   │   ├── allianz.adapter.ts
│   │   │   │   ├── aig.adapter.ts
│   │   │   │   └── provider.interface.ts
│   │   │   ├── entities/
│   │   │   │   ├── insurancePlan.entity.ts
│   │   │   │   └── insuranceQuote.entity.ts
│   │   │   ├── database/
│   │   │   │   └── migrations/
│   │   │   └── config/
│   │   │       └── provider.config.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── analytics-service/          # User Analytics & Reporting
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── analytics.module.ts
│   │   │   ├── events/
│   │   │   │   ├── event.listener.ts      # Consume domain events
│   │   │   │   └── event.processor.ts
│   │   │   ├── reports/
│   │   │   │   ├── report.controller.ts
│   │   │   │   ├── report.service.ts      # Generate reports
│   │   │   │   └── report.dto.ts
│   │   │   ├── database/
│   │   │   │   └── migrations/
│   │   │   ├── queue/
│   │   │   │   └── analytics.queue.ts
│   │   │   └── config/
│   │   │       └── analytics.config.ts
│   │   ├── test/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   └── shared/                     # Shared utilities & libraries
│       ├── src/
│       │   ├── dto/                 # Common DTOs
│       │   ├── entities/            # Base entities
│       │   ├── enums/               # Shared enums
│       │   ├── exceptions/
│       │   │   ├── http.exception.ts
│       │   │   └── business.exception.ts
│       │   ├── guards/
│       │   │   └── jwt.guard.ts
│       │   ├── interceptors/
│       │   │   ├── logging.interceptor.ts
│       │   │   └── transform.interceptor.ts
│       │   ├── utils/
│       │   │   ├── crypto.utils.ts      # AES-256 encryption/decryption
│       │   │   ├── jwt.utils.ts
│       │   │   ├── validator.utils.ts
│       │   │   ├── logger.utils.ts
│       │   │   └── database.utils.ts
│       │   ├── middleware/
│       │   │   ├── requestId.middleware.ts  # Request tracing
│       │   │   ├── logging.middleware.ts
│       │   │   └── errorHandler.middleware.ts
│       │   ├── types/
│       │   │   ├── common.types.ts
│       │   │   ├── api.types.ts
│       │   │   └── database.types.ts
│       │   ├── database/
│       │   │   ├── postgres.config.ts
│       │   │   ├── redis.config.ts
│       │   │   └── typeorm.config.ts
│       │   ├── messaging/
│       │   │   ├── rabbitmq.config.ts     # Message queue setup
│       │   │   ├── kafka.config.ts        # Alternative message broker
│       │   │   └── message.publisher.ts
│       │   ├── cache/
│       │   │   ├── redis.cache.ts         # Cache abstraction
│       │   │   └── cache.keys.ts
│       │   └── constants/
│       │       ├── error.constants.ts
│       │       ├── http.constants.ts
│       │       └── business.constants.ts
│       ├── package.json
│       └── tsconfig.json
│
├── infrastructure/                 # Infrastructure as Code
│   ├── terraform/
│   │   ├── environments/
│   │   │   ├── dev/
│   │   │   │   └── terraform.tfvars
│   │   │   ├── staging/
│   │   │   │   └── terraform.tfvars
│   │   │   └── prod/
│   │   │       └── terraform.tfvars
│   │   ├── modules/
│   │   │   ├── vpc/
│   │   │   │   ├── main.tf
│   │   │   │   ├── variables.tf
│   │   │   │   └── outputs.tf
│   │   │   ├── eks/
│   │   │   │   ├── main.tf
│   │   │   │   ├── variables.tf
│   │   │   │   └── outputs.tf
│   │   │   ├── rds/
│   │   │   │   ├── main.tf
│   │   │   │   ├── variables.tf
│   │   │   │   └── outputs.tf
│   │   │   ├── redis/
│   │   │   │   ├── main.tf
│   │   │   │   ├── variables.tf
│   │   │   │   └── outputs.tf
│   │   │   ├── s3/
│   │   │   │   ├── main.tf
│   │   │   │   ├── variables.tf
│   │   │   │   └── outputs.tf
│   │   │   ├── iam/
│   │   │   │   ├── main.tf
│   │   │   │   ├── variables.tf
│   │   │   │   └── outputs.tf
│   │   │   └── waf/
│   │   │       ├── main.tf
│   │   │       ├── variables.tf
│   │   │       └── outputs.tf
│   │   └── main.tf
│   │
│   ├── kubernetes/
│   │   ├── namespaces/
│   │   │   ├── api-gateway.yaml
│   │   │   ├── auth-service.yaml
│   │   │   ├── booking-service.yaml
│   │   │   ├── payment-service.yaml
│   │   │   └── [other-services].yaml
│   │   ├── configmaps/
│   │   │   └── [service-configs].yaml
│   │   ├── secrets/
│   │   │   └── [encrypted-secrets].yaml (gitignored)
│   │   ├── deployments/
│   │   │   └── [service-deployments].yaml
│   │   ├── services/
│   │   │   └── [service-networks].yaml
│   │   ├── ingress/
│   │   │   └── main-ingress.yaml
│   │   ├── hpa/
│   │   │   └── [autoscaling].yaml
│   │   └── monitoring/
│   │       ├── prometheus.yaml
│   │       └── grafana.yaml
│   │
│   └── docker/
│       ├── api-gateway.dockerfile
│       ├── auth-service.dockerfile
│       ├── booking-service.dockerfile
│       ├── payment-service.dockerfile
│       ├── ticket-service.dockerfile
│       ├── notification-service.dockerfile
│       ├── visa-service.dockerfile
│       ├── insurance-service.dockerfile
│       ├── analytics-service.dockerfile
│       └── postgres.dockerfile (custom with pgvector)
│
├── database/                       # Database schemas & migrations
│   ├── migrations/
│   │   ├── 001_init_users_table.sql
│   │   ├── 002_init_bookings_table.sql
│   │   ├── 003_init_payments_table.sql
│   │   ├── 004_init_tickets_table.sql
│   │   ├── 005_create_indexes.sql
│   │   └── [...]_[description].sql
│   ├── schemas/
│   │   ├── users.schema.sql
│   │   ├── bookings.schema.sql
│   │   ├── payments.schema.sql
│   │   ├── tickets.schema.sql
│   │   └── analytics.schema.sql
│   ├── seeds/
│   │   ├── countries.seed.sql
│   │   ├── airlines.seed.sql
│   │   └── hotel-chains.seed.sql
│   ├── backups/
│   │   └── [automated-backups]
│   └── scripts/
│       ├── backup.sh
│       ├── restore.sh
│       ├── verify-integrity.sh
│       └── replication-setup.sh
│
├── monitoring/                     # Observability
│   ├── prometheus/
│   │   ├── prometheus.yml
│   │   └── rules/
│   │       ├── alerts.yml
│   │       └── recording.yml
│   ├── grafana/
│   │   ├── dashboards/
│   │   │   ├── system-overview.json
│   │   │   ├── service-health.json
│   │   │   ├── payment-metrics.json
│   │   │   └── security-events.json
│   │   └── provisioning/
│   ├── jaeger/
│   │   └── jaeger-config.yml
│   ├── elk/
│   │   ├── elasticsearch.yml
│   │   ├── logstash.conf
│   │   └── kibana.yml
│   └── datadog/
│       └── datadog.yml
│
├── security/                       # Security configurations
│   ├── ssl/
│   │   ├── tls.cert
│   │   ├── tls.key
│   │   └── ca-bundle.crt
│   ├── policies/
│   │   ├── network-policies.yaml    # Kubernetes network policies
│   │   ├── pod-security-policies.yaml
│   │   └── rbac-policies.yaml
│   ├── secrets/
│   │   ├── vault-config.json (gitignored)
│   │   └── kms-keys.json (gitignored)
│   └── certs/
│       └── [certificate-renewal-scripts]
│
├── docs/                           # Documentation
│   ├── ARCHITECTURE.md             # Overall architecture
│   ├── API.md                      # API specifications (OpenAPI/Swagger)
│   ├── DEPLOYMENT.md               # Deployment guide
│   ├── SECURITY.md                 # Security policies
│   ├── DATABASE.md                 # Database schema & relationships
│   ├── MICROSERVICES.md            # Service documentation
│   ├── INTEGRATION.md              # Third-party integrations
│   ├── TROUBLESHOOTING.md          # Common issues & solutions
│   ├── CONTRIBUTING.md             # Development guidelines
│   ├── ONBOARDING.md               # New developer guide
│   └── openapi/
│       └── [service-specs].yaml
│
├── scripts/                        # Utility scripts
│   ├── setup.sh                    # Initial setup
│   ├── dev-setup.sh                # Development environment
│   ├── docker-build.sh             # Build all Docker images
│   ├── deploy.sh                   # Deployment script
│   ├── health-check.sh             # Service health checks
│   ├── seed-data.sh                # Database seeding
│   └── migration.sh                # Database migrations
│
├── .github/
│   ├── CODEOWNERS
│   └── workflows/
│       ├── mobile-ci.yml
│       ├── backend-ci.yml
│       ├── security-scan.yml
│       └── deploy.yml
│
├── .gitignore
├── .env.example
├── docker-compose.yml              # Local development stack
├── package.json                    # Monorepo root
├── tsconfig.base.json              # Shared TypeScript config
├── nx.json                         # Nx monorepo configuration (optional)
├── lerna.json                      # Lerna monorepo config (alternative)
├── pnpm-workspace.yaml             # PNPM monorepo config
├── turbo.json                      # Turbo build cache config
├── README.md
├── CHANGELOG.md
└── LICENSE

```

---

## Folder Structure Breakdown

### `/frontend/mobile`
React Native + Expo mobile application for iOS & Android with dark mode by default.

### `/frontend/dashboard`
Admin dashboard (React) for staff to manage users, bookings, payments, disputes, and analytics.

### `/backend/api-gateway`
Central API Gateway handling routing, auth, rate limiting, and request transformation. Single entry point for all clients.

### `/backend/auth-service`
User authentication (login/signup), OAuth, MFA (TOTP/SMS), JWT token management, and session management.

### `/backend/user-service`
User profiles, preferences, notification settings, document uploads, and preference management.

### `/backend/booking-service`
Orchestrates flight/hotel/package searches and bookings. Integrates with GDS (Amadeus), Booking.com, and manages itineraries.

### `/backend/payment-service`
Handles payment initiation, processing, webhooks for Razorpay and Stripe. PCI-DSS compliant token vault.

### `/backend/ticket-service`
Generates boarding passes, invoices, and travel documents. Stores on S3 with encryption.

### `/backend/notification-service`
Sends emails (SendGrid), SMS (Twilio), and push notifications (Firebase) asynchronously.

### `/backend/visa-service`
Manages visa requirements, applications, and document collection via iVisa API.

### `/backend/insurance-service`
Travel insurance quotes and policies from providers (Allianz, AIG).

### `/backend/analytics-service`
Aggregates user events and generates business analytics and reports.

### `/backend/shared`
Shared utilities, base entities, guards, middleware, encryption, logger, database config.

### `/infrastructure`
Terraform IaC for AWS (VPC, EKS, RDS, Redis, S3), Kubernetes manifests, Docker files.

### `/database`
SQL migrations, schema definitions, seed data, and backup scripts.

### `/monitoring`
Prometheus, Grafana dashboards, Jaeger traces, ELK logs, Datadog configs.

### `/docs`
Architecture, API specs (OpenAPI), deployment, security policies, troubleshooting guides.

---

## Key Architectural Decisions

1. **Monorepo**: Single repository with frontend, backend, infra via pnpm/Lerna/Nx
2. **Microservices**: 9 independent services (auth, user, booking, payment, ticket, notification, visa, insurance, analytics)
3. **Message Queue**: RabbitMQ/Kafka for async: payments, ticketing, emails, analytics events
4. **Database**: PostgreSQL primary + replicas. Sharded by user ID + country for scale
5. **Security**: TLS 1.3, AES-256, JWT + OAuth, MFA, PCI-DSS compliance, vault for secrets
6. **Scalability**: Kubernetes auto-scaling, Redis caching, CDN for static assets

