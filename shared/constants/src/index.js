"use strict";
// Application constants
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENV_VARS = exports.ERROR_CODES = exports.API_ROUTES = exports.TravelClass = exports.OtpType = exports.NotificationType = exports.KycStatus = exports.BookingStatus = exports.PaymentStatus = exports.PaymentGateway = exports.SUPPORTED_CURRENCIES = exports.SUBSCRIPTION_PRICING = exports.SUBSCRIPTION_BENEFITS = exports.SubscriptionTier = exports.APP_VERSION = exports.APP_NAME = void 0;
exports.APP_NAME = 'Landopsis';
exports.APP_VERSION = '1.0.0';
// Subscription tiers
var SubscriptionTier;
(function (SubscriptionTier) {
    SubscriptionTier["SILVER"] = "SILVER";
    SubscriptionTier["GOLD"] = "GOLD";
    SubscriptionTier["PLATINUM"] = "PLATINUM";
})(SubscriptionTier || (exports.SubscriptionTier = SubscriptionTier = {}));
// Subscription benefits
exports.SUBSCRIPTION_BENEFITS = {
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
exports.SUBSCRIPTION_PRICING = {
    [SubscriptionTier.SILVER]: 99,
    [SubscriptionTier.GOLD]: 299,
    [SubscriptionTier.PLATINUM]: 999,
};
// Supported currencies
exports.SUPPORTED_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];
// Payment gateways
var PaymentGateway;
(function (PaymentGateway) {
    PaymentGateway["RAZORPAY"] = "RAZORPAY";
    PaymentGateway["STRIPE"] = "STRIPE";
})(PaymentGateway || (exports.PaymentGateway = PaymentGateway = {}));
// Payment status
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "PENDING";
    PaymentStatus["SUCCESS"] = "SUCCESS";
    PaymentStatus["FAILED"] = "FAILED";
    PaymentStatus["REFUNDED"] = "REFUNDED";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
// Booking status
var BookingStatus;
(function (BookingStatus) {
    BookingStatus["CONFIRMED"] = "CONFIRMED";
    BookingStatus["PENDING"] = "PENDING";
    BookingStatus["CANCELLED"] = "CANCELLED";
    BookingStatus["REFUNDED"] = "REFUNDED";
})(BookingStatus || (exports.BookingStatus = BookingStatus = {}));
// KYC status
var KycStatus;
(function (KycStatus) {
    KycStatus["PENDING"] = "PENDING";
    KycStatus["VERIFIED"] = "VERIFIED";
    KycStatus["REJECTED"] = "REJECTED";
})(KycStatus || (exports.KycStatus = KycStatus = {}));
// Notification types
var NotificationType;
(function (NotificationType) {
    NotificationType["EMAIL"] = "EMAIL";
    NotificationType["SMS"] = "SMS";
    NotificationType["PUSH"] = "PUSH";
    NotificationType["IN_APP"] = "IN_APP";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
// OTP types
var OtpType;
(function (OtpType) {
    OtpType["SIGNUP"] = "SIGNUP";
    OtpType["LOGIN"] = "LOGIN";
    OtpType["VERIFICATION"] = "VERIFICATION";
    OtpType["PASSWORD_RESET"] = "PASSWORD_RESET";
})(OtpType || (exports.OtpType = OtpType = {}));
// Travel class types
var TravelClass;
(function (TravelClass) {
    TravelClass["ECONOMY"] = "ECONOMY";
    TravelClass["PREMIUM_ECONOMY"] = "PREMIUM_ECONOMY";
    TravelClass["BUSINESS"] = "BUSINESS";
    TravelClass["FIRST"] = "FIRST";
})(TravelClass || (exports.TravelClass = TravelClass = {}));
// Routes
exports.API_ROUTES = {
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
exports.ERROR_CODES = {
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
exports.ENV_VARS = {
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
//# sourceMappingURL=index.js.map