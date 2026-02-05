export declare const APP_NAME = "Landopsis";
export declare const APP_VERSION = "1.0.0";
export declare enum SubscriptionTier {
    SILVER = "SILVER",
    GOLD = "GOLD",
    PLATINUM = "PLATINUM"
}
export declare const SUBSCRIPTION_BENEFITS: Record<SubscriptionTier, string[]>;
export declare const SUBSCRIPTION_PRICING: Record<SubscriptionTier, number>;
export declare const SUPPORTED_CURRENCIES: readonly ["INR", "USD", "EUR", "GBP"];
export type Currency = typeof SUPPORTED_CURRENCIES[number];
export declare enum PaymentGateway {
    RAZORPAY = "RAZORPAY",
    STRIPE = "STRIPE"
}
export declare enum PaymentStatus {
    PENDING = "PENDING",
    SUCCESS = "SUCCESS",
    FAILED = "FAILED",
    REFUNDED = "REFUNDED"
}
export declare enum BookingStatus {
    CONFIRMED = "CONFIRMED",
    PENDING = "PENDING",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED"
}
export declare enum KycStatus {
    PENDING = "PENDING",
    VERIFIED = "VERIFIED",
    REJECTED = "REJECTED"
}
export declare enum NotificationType {
    EMAIL = "EMAIL",
    SMS = "SMS",
    PUSH = "PUSH",
    IN_APP = "IN_APP"
}
export declare enum OtpType {
    SIGNUP = "SIGNUP",
    LOGIN = "LOGIN",
    VERIFICATION = "VERIFICATION",
    PASSWORD_RESET = "PASSWORD_RESET"
}
export declare enum TravelClass {
    ECONOMY = "ECONOMY",
    PREMIUM_ECONOMY = "PREMIUM_ECONOMY",
    BUSINESS = "BUSINESS",
    FIRST = "FIRST"
}
export declare const API_ROUTES: {
    auth: {
        signup: string;
        login: string;
        logout: string;
        refresh: string;
        verifyOtp: string;
        sendOtp: string;
    };
    user: {
        profile: string;
        updateProfile: string;
        documents: string;
        uploadDocument: string;
    };
    search: {
        flights: string;
        trains: string;
    };
    booking: {
        create: string;
        list: string;
        detail: string;
        cancel: string;
        tickets: string;
    };
    payment: {
        create: string;
        verify: string;
        methods: string;
        addMethod: string;
    };
    wallet: {
        balance: string;
        transactions: string;
        topup: string;
    };
    subscription: {
        current: string;
        available: string;
        upgrade: string;
        cancel: string;
    };
    notification: {
        list: string;
        markAsRead: string;
        delete: string;
    };
    concierge: {
        chat: string;
        requests: string;
        createRequest: string;
    };
};
export declare const ERROR_CODES: {
    UNAUTHORIZED: string;
    FORBIDDEN: string;
    NOT_FOUND: string;
    VALIDATION_ERROR: string;
    PAYMENT_FAILED: string;
    INSUFFICIENT_BALANCE: string;
    DUPLICATE_EMAIL: string;
    INVALID_OTP: string;
    OTP_EXPIRED: string;
    BOOKING_NOT_FOUND: string;
    PAYMENT_GATEWAY_ERROR: string;
    INTERNAL_SERVER_ERROR: string;
};
export declare const ENV_VARS: {
    NODE_ENV: string;
    PORT: number;
    DB_HOST: string;
    DB_PORT: number;
    DB_NAME: string;
    DB_USER: string;
    DB_PASSWORD: string;
    REDIS_URL: string;
    RABBITMQ_URL: string;
    JWT_SECRET: string;
    JWT_REFRESH_SECRET: string;
    ENCRYPTION_KEY: string;
    RAZORPAY_KEY_ID: string | undefined;
    RAZORPAY_KEY_SECRET: string | undefined;
    STRIPE_API_KEY: string | undefined;
    STRIPE_WEBHOOK_SECRET: string | undefined;
    TWILIO_ACCOUNT_SID: string | undefined;
    TWILIO_AUTH_TOKEN: string | undefined;
    TWILIO_PHONE_NUMBER: string | undefined;
    SENDGRID_API_KEY: string | undefined;
    FIREBASE_PROJECT_ID: string | undefined;
};
//# sourceMappingURL=index.d.ts.map