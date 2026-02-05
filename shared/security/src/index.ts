import * as crypto from 'crypto';
import * as jwt from 'jsonwebtoken';

/**
 * Security utilities for Landopsis
 * Implements PCI-DSS Level 1 and GDPR compliance
 */

// Encryption/Decryption with AES-256-GCM
export class EncryptionService {
  private algorithm = 'aes-256-gcm';
  private encryptionKey = Buffer.from(
    process.env.ENCRYPTION_KEY || 'default-key-change-in-production'
  ).slice(0, 32); // Ensure 32 bytes for AES-256

  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv) as any;
    
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag() as Buffer;
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  decrypt(encryptedData: string): string {
    const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = crypto.createDecipheriv(this.algorithm, this.encryptionKey, iv) as any;
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

// Password hashing with bcrypt
export class PasswordService {
  async hashPassword(password: string): Promise<string> {
    const bcrypt = require('bcrypt');
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    const bcrypt = require('bcrypt');
    return bcrypt.compare(password, hash);
  }
}

// JWT token management
export class TokenService {
  private secretKey = process.env.JWT_SECRET || 'default-secret-change-in-production';
  private refreshSecretKey = process.env.JWT_REFRESH_SECRET || 'default-refresh-secret';

  generateAccessToken(
    userId: string,
    email: string,
    expiresIn = '15m'
  ): string {
    return jwt.sign(
      { sub: userId, email },
      this.secretKey,
      { expiresIn, algorithm: 'HS256' }
    );
  }

  generateRefreshToken(userId: string, expiresIn = '7d'): string {
    return jwt.sign(
      { sub: userId },
      this.refreshSecretKey,
      { expiresIn, algorithm: 'HS256' }
    );
  }

  verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, this.secretKey, { algorithms: ['HS256'] });
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): any {
    try {
      return jwt.verify(token, this.refreshSecretKey, { algorithms: ['HS256'] });
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }
}

// OTP generation and verification
export class OtpService {
  generateOtp(length = 6): string {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
      otp += digits[Math.floor(Math.random() * 10)];
    }
    return otp;
  }

  generateSecureOtp(length = 6): string {
    return crypto.randomInt(Math.pow(10, length - 1), Math.pow(10, length)).toString();
  }
}

// Input validation and sanitization
export class ValidationService {
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidPhoneNumber(phoneNumber: string): boolean {
    // Supports international format
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return phoneRegex.test(phoneNumber.replace(/\s/g, ''));
  }

  isValidPassport(passportNumber: string): boolean {
    // Basic passport validation (format varies by country)
    return passportNumber.length >= 6 && passportNumber.length <= 20;
  }

  sanitizeInput(input: string): string {
    // Remove HTML/script tags
    return input
      .replace(/<[^>]*>/g, '')
      .replace(/[&<>"']/g, (char) => {
        const map: Record<string, string> = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#039;',
        };
        return map[char];
      });
  }

  validateCreditCard(cardNumber: string): boolean {
    // Luhn algorithm
    const sanitized = cardNumber.replace(/\D/g, '');
    if (sanitized.length < 13 || sanitized.length > 19) return false;

    let sum = 0;
    let isEven = false;

    for (let i = sanitized.length - 1; i >= 0; i--) {
      let digit = parseInt(sanitized[i], 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }
}

// CORS security headers
export const getSecureHeaders = () => ({
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'",
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
});

// Rate limiting data structure
export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // in milliseconds
}

export const DEFAULT_RATE_LIMITS: Record<string, RateLimitConfig> = {
  auth: { maxRequests: 5, windowMs: 15 * 60 * 1000 }, // 5 requests per 15 min
  api: { maxRequests: 100, windowMs: 60 * 1000 }, // 100 requests per minute
  payment: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 requests per minute
};

// Audit logging
export interface AuditLogEntry {
  userId: string;
  action: string;
  resource: string;
  changes?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}

export class AuditLogger {
  log(entry: AuditLogEntry): void {
    // Implementation would send to audit database/service
    console.log('[AUDIT]', JSON.stringify(entry));
  }
}
