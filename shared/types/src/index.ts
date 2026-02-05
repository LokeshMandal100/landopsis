// Core TypeScript type definitions for Landopsis

// User types
export interface User {
  id: string;
  email: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  nationality: string;
  profilePicture?: string;
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  subscriptionTier: 'SILVER' | 'GOLD' | 'PLATINUM';
  createdAt: Date;
  updatedAt: Date;
}

// Auth types
export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface JwtPayload {
  sub: string; // user ID
  email: string;
  iat: number;
  exp: number;
}

// Booking types
export interface Flight {
  id: string;
  airline: string;
  departure: {
    airport: string;
    time: Date;
    terminal?: string;
  };
  arrival: {
    airport: string;
    time: Date;
    terminal?: string;
  };
  duration: number; // minutes
  stops: number;
  price: {
    amount: number;
    currency: 'INR' | 'USD' | 'EUR' | 'GBP';
  };
  available_seats: number;
}

export interface Train {
  id: string;
  operator: string;
  departure: {
    station: string;
    time: Date;
  };
  arrival: {
    station: string;
    time: Date;
  };
  classes: {
    name: string;
    seats: number;
    price: number;
  }[];
}

export interface Booking {
  id: string;
  userId: string;
  flightId?: string;
  trainId?: string;
  passengers: Passenger[];
  status: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
  totalPrice: number;
  currency: string;
  createdAt: Date;
  departureDate: Date;
}

export interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  passportNumber: string;
  passportExpiry: Date;
  nationality: string;
}

// Payment types
export interface Payment {
  id: string;
  bookingId: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  method: 'RAZORPAY' | 'STRIPE';
  transactionId: string;
  createdAt: Date;
}

export interface PaymentToken {
  id: string;
  userId: string;
  cardLast4: string;
  cardBrand: 'VISA' | 'MASTERCARD' | 'AMEX';
  expiryMonth: number;
  expiryYear: number;
  tokenizedValue: string; // Encrypted token, no raw data
  isDefault: boolean;
}

// Wallet types
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  totalEarned: number;
  totalSpent: number;
  lastUpdated: Date;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: 'EMAIL' | 'SMS' | 'PUSH';
  subject: string;
  content: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  sentAt?: Date;
}

// Subscription types
export interface Subscription {
  id: string;
  userId: string;
  tier: 'SILVER' | 'GOLD' | 'PLATINUM';
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  benefits: string[];
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// OTP types
export interface OtpRequest {
  phoneNumber: string;
  type: 'SIGNUP' | 'LOGIN' | 'VERIFICATION';
}

export interface OtpVerification {
  phoneNumber: string;
  code: string;
}

// Audit types
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  changes?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
