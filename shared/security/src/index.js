"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogger = exports.DEFAULT_RATE_LIMITS = exports.getSecureHeaders = exports.ValidationService = exports.OtpService = exports.TokenService = exports.PasswordService = exports.EncryptionService = void 0;
const crypto = __importStar(require("crypto"));
const jwt = __importStar(require("jsonwebtoken"));
/**
 * Security utilities for Landopsis
 * Implements PCI-DSS Level 1 and GDPR compliance
 */
// Encryption/Decryption with AES-256-GCM
class EncryptionService {
    constructor() {
        this.algorithm = 'aes-256-gcm';
        this.encryptionKey = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key-change-in-production').slice(0, 32); // Ensure 32 bytes for AES-256
    }
    encrypt(plaintext) {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv);
        let encrypted = cipher.update(plaintext, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag();
        return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
    }
    decrypt(encryptedData) {
        const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
        const iv = Buffer.from(ivHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');
        const decipher = crypto.createDecipheriv(this.algorithm, this.encryptionKey, iv);
        decipher.setAuthTag(authTag);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
}
exports.EncryptionService = EncryptionService;
// Password hashing with bcrypt
class PasswordService {
    async hashPassword(password) {
        const bcrypt = require('bcrypt');
        const saltRounds = 12;
        return bcrypt.hash(password, saltRounds);
    }
    async verifyPassword(password, hash) {
        const bcrypt = require('bcrypt');
        return bcrypt.compare(password, hash);
    }
}
exports.PasswordService = PasswordService;
// JWT token management
class TokenService {
    constructor() {
        this.secretKey = process.env.JWT_SECRET || 'default-secret-change-in-production';
        this.refreshSecretKey = process.env.JWT_REFRESH_SECRET || 'default-refresh-secret';
    }
    generateAccessToken(userId, email, expiresIn = '15m') {
        return jwt.sign({ sub: userId, email }, this.secretKey, { expiresIn, algorithm: 'HS256' });
    }
    generateRefreshToken(userId, expiresIn = '7d') {
        return jwt.sign({ sub: userId }, this.refreshSecretKey, { expiresIn, algorithm: 'HS256' });
    }
    verifyAccessToken(token) {
        try {
            return jwt.verify(token, this.secretKey, { algorithms: ['HS256'] });
        }
        catch (error) {
            throw new Error('Invalid or expired access token');
        }
    }
    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, this.refreshSecretKey, { algorithms: ['HS256'] });
        }
        catch (error) {
            throw new Error('Invalid or expired refresh token');
        }
    }
}
exports.TokenService = TokenService;
// OTP generation and verification
class OtpService {
    generateOtp(length = 6) {
        const digits = '0123456789';
        let otp = '';
        for (let i = 0; i < length; i++) {
            otp += digits[Math.floor(Math.random() * 10)];
        }
        return otp;
    }
    generateSecureOtp(length = 6) {
        return crypto.randomInt(Math.pow(10, length - 1), Math.pow(10, length)).toString();
    }
}
exports.OtpService = OtpService;
// Input validation and sanitization
class ValidationService {
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    isValidPhoneNumber(phoneNumber) {
        // Supports international format
        const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
        return phoneRegex.test(phoneNumber.replace(/\s/g, ''));
    }
    isValidPassport(passportNumber) {
        // Basic passport validation (format varies by country)
        return passportNumber.length >= 6 && passportNumber.length <= 20;
    }
    sanitizeInput(input) {
        // Remove HTML/script tags
        return input
            .replace(/<[^>]*>/g, '')
            .replace(/[&<>"']/g, (char) => {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;',
            };
            return map[char];
        });
    }
    validateCreditCard(cardNumber) {
        // Luhn algorithm
        const sanitized = cardNumber.replace(/\D/g, '');
        if (sanitized.length < 13 || sanitized.length > 19)
            return false;
        let sum = 0;
        let isEven = false;
        for (let i = sanitized.length - 1; i >= 0; i--) {
            let digit = parseInt(sanitized[i], 10);
            if (isEven) {
                digit *= 2;
                if (digit > 9)
                    digit -= 9;
            }
            sum += digit;
            isEven = !isEven;
        }
        return sum % 10 === 0;
    }
}
exports.ValidationService = ValidationService;
// CORS security headers
const getSecureHeaders = () => ({
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'",
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
});
exports.getSecureHeaders = getSecureHeaders;
exports.DEFAULT_RATE_LIMITS = {
    auth: { maxRequests: 5, windowMs: 15 * 60 * 1000 }, // 5 requests per 15 min
    api: { maxRequests: 100, windowMs: 60 * 1000 }, // 100 requests per minute
    payment: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 requests per minute
};
class AuditLogger {
    log(entry) {
        // Implementation would send to audit database/service
        console.log('[AUDIT]', JSON.stringify(entry));
    }
}
exports.AuditLogger = AuditLogger;
//# sourceMappingURL=index.js.map