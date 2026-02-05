// Application constants

export const APP_NAME = 'Landopsis';
export const APP_VERSION = '1.0.0';

// Subscription tiers
export enum SubscriptionTier {
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
}

// Subscription benefits
export const SUBSCRIPTION_BENEFITS: Record<SubscriptionTier, string[]> = {
  [SubscriptionTier.SILVER]: [
    'Priority booking',
    '5% discount on flights',
    'Monthly travel insurance',
  ],
  [SubscriptionTier.GOLD]: [
    'Priority booking',
    '10% discount on flights and trains',
    'Monthly travel insurance',
    'Concierge support (email)',
    '2 free cancellations per month',
  ],
  [SubscriptionTier.PLATINUM]: [
    'Priority booking',
    '15% discount on flights and trains',
    'Monthly travel insurance',
    '24/7 concierge support',
    'Unlimited free cancellations',
    'Exclusive lounge access',
    'Personal travel assistant',
  ],
};

// Subscription pricing (in USD)
export const SUBSCRIPTION_PRICING: Record<SubscriptionTier, number> = {
  [SubscriptionTier.SILVER]: 99,
  [SubscriptionTier.GOLD]: 299,
  [SubscriptionTier.PLATINUM]: 999,
};

// Supported currencies
export const SUPPORTED_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'] as const;
export type Currency = typeof SUPPORTED_CURRENCIES[number];

// Payment gateways
export enum PaymentGateway {
  RAZORPAY = 'RAZORPAY',
  STRIPE = 'STRIPE',
}

// Payment status
export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

// Booking status
export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

// KYC status
export enum KycStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

// Notification types
export enum NotificationType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

// OTP types
export enum OtpType {
  SIGNUP = 'SIGNUP',
  LOGIN = 'LOGIN',
  VERIFICATION = 'VERIFICATION',
  PASSWORD_RESET = 'PASSWORD_RESET',
}

// Travel class types
export enum TravelClass {
  ECONOMY = 'ECONOMY',
  PREMIUM_ECONOMY = 'PREMIUM_ECONOMY',
  BUSINESS = 'BUSINESS',
  FIRST = 'FIRST',
}

// Routes
export const API_ROUTES = {
  auth: {
    signup: '/auth/signup',
    login: '/auth/login',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    verifyOtp: '/auth/verify-otp',
    sendOtp: '/auth/send-otp',
  },
  user: {
    profile: '/users/profile',
    updateProfile: '/users/profile',
    documents: '/users/documents',
    uploadDocument: '/users/documents/upload',
  },
  search: {
    flights: '/search/flights',
    trains: '/search/trains',
  },
  booking: {
    create: '/bookings',
    list: '/bookings',
    detail: '/bookings/:id',
    cancel: '/bookings/:id/cancel',
    tickets: '/bookings/:id/tickets',
  },
  payment: {
    create: '/payments',
    verify: '/payments/:id/verify',
    methods: '/payments/methods',
    addMethod: '/payments/methods',
  },
  wallet: {
    balance: '/wallet/balance',
    transactions: '/wallet/transactions',
    topup: '/wallet/topup',
  },
  subscription: {
    current: '/subscriptions/current',
    available: '/subscriptions',
    upgrade: '/subscriptions/upgrade',
    cancel: '/subscriptions/cancel',
  },
  notification: {
    list: '/notifications',
    markAsRead: '/notifications/:id/read',
    delete: '/notifications/:id',
  },
  concierge: {
    chat: '/concierge/chat',
    requests: '/concierge/requests',
    createRequest: '/concierge/requests',
  },
};

// Error codes
export const ERROR_CODES = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  DUPLICATE_EMAIL: 'DUPLICATE_EMAIL',
  INVALID_OTP: 'INVALID_OTP',
  OTP_EXPIRED: 'OTP_EXPIRED',
  BOOKING_NOT_FOUND: 'BOOKING_NOT_FOUND',
  PAYMENT_GATEWAY_ERROR: 'PAYMENT_GATEWAY_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
};

// Environment variables
export const ENV_VARS = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000'),
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: parseInt(process.env.DB_PORT || '5432'),
  DB_NAME: process.env.DB_NAME || 'landopsis',
  DB_USER: process.env.DB_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || 'password',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  RABBITMQ_URL: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
  JWT_SECRET: process.env.JWT_SECRET || 'default-secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'default-encryption-key',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  STRIPE_API_KEY: process.env.STRIPE_API_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER,
  SENDGRID_API_KEY: process.env.SENDGRID_API_KEY,
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
};
