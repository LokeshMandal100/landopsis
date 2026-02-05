/**
 * Security utilities for Landopsis
 * Implements PCI-DSS Level 1 and GDPR compliance
 */
export declare class EncryptionService {
    private algorithm;
    private encryptionKey;
    encrypt(plaintext: string): string;
    decrypt(encryptedData: string): string;
}
export declare class PasswordService {
    hashPassword(password: string): Promise<string>;
    verifyPassword(password: string, hash: string): Promise<boolean>;
}
export declare class TokenService {
    private secretKey;
    private refreshSecretKey;
    generateAccessToken(userId: string, email: string, expiresIn?: string): string;
    generateRefreshToken(userId: string, expiresIn?: string): string;
    verifyAccessToken(token: string): any;
    verifyRefreshToken(token: string): any;
}
export declare class OtpService {
    generateOtp(length?: number): string;
    generateSecureOtp(length?: number): string;
}
export declare class ValidationService {
    isValidEmail(email: string): boolean;
    isValidPhoneNumber(phoneNumber: string): boolean;
    isValidPassport(passportNumber: string): boolean;
    sanitizeInput(input: string): string;
    validateCreditCard(cardNumber: string): boolean;
}
export declare const getSecureHeaders: () => {
    'Content-Security-Policy': string;
    'Strict-Transport-Security': string;
    'X-Content-Type-Options': string;
    'X-Frame-Options': string;
    'X-XSS-Protection': string;
    'Referrer-Policy': string;
    'Permissions-Policy': string;
};
export interface RateLimitConfig {
    maxRequests: number;
    windowMs: number;
}
export declare const DEFAULT_RATE_LIMITS: Record<string, RateLimitConfig>;
export interface AuditLogEntry {
    userId: string;
    action: string;
    resource: string;
    changes?: Record<string, any>;
    ipAddress: string;
    userAgent: string;
    timestamp: Date;
}
export declare class AuditLogger {
    log(entry: AuditLogEntry): void;
}
//# sourceMappingURL=index.d.ts.map