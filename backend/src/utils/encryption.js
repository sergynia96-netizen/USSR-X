// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Encryption Service (A02)                             ║
// ║              Bcrypt, AES-256-GCM, HMAC, Secure Tokens                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const SALT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10); // Высокая защита

class EncryptionService {
  constructor() {
    // Generate or load encryption key from env
    const keyHex = process.env.ENCRYPTION_KEY;
    
    if (keyHex) {
      this.encryptionKey = Buffer.from(keyHex, 'hex');
      if (this.encryptionKey.length !== KEY_LENGTH) {
        throw new Error('ENCRYPTION_KEY must be 64 hex characters (32 bytes)');
      }
    } else {
      this.encryptionKey = crypto.randomBytes(KEY_LENGTH);
      console.warn('[WARNING] ENCRYPTION_KEY not set, using random key');
      console.warn('[WARNING] Data will not be recoverable after restart');
    }
  }

  /**
   * Hash password with bcrypt (for user passwords)
   */
  async hashPassword(password) {
    if (!password || typeof password !== 'string') {
      throw new Error('Password must be a non-empty string');
    }
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hash = await bcrypt.hash(password, salt);
    return hash;
  }

  /**
   * Verify password
   */
  async verifyPassword(password, hash) {
    if (!password || !hash) {
      return false;
    }
    return bcrypt.compare(password, hash);
  }

  /**
   * Encrypt sensitive data (AES-256-GCM)
   */
  encrypt(text) {
    try {
      if (typeof text !== 'string') {
        text = JSON.stringify(text);
      }

      const iv = crypto.randomBytes(IV_LENGTH);
      const cipher = crypto.createCipheriv(ALGORITHM, this.encryptionKey, iv);

      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const tag = cipher.getAuthTag();

      // Format: iv:encrypted:tag (all hex)
      return `${iv.toString('hex')}:${encrypted}:${tag.toString('hex')}`;
    } catch (error) {
      console.error('[ENCRYPTION ERROR]', error);
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt sensitive data
   */
  decrypt(encryptedText) {
    try {
      const parts = encryptedText.split(':');
      if (parts.length !== 3) {
        throw new Error('Invalid encrypted format');
      }

      const [ivHex, encrypted, tagHex] = parts;

      const iv = Buffer.from(ivHex, 'hex');
      const tag = Buffer.from(tagHex, 'hex');

      const decipher = crypto.createDecipheriv(ALGORITHM, this.encryptionKey, iv);
      decipher.setAuthTag(tag);

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('[DECRYPTION ERROR]', error);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Generate secure random token
   */
  generateToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Hash data with SHA-256 (for checksums)
   */
  hash(data) {
    if (typeof data !== 'string') {
      data = JSON.stringify(data);
    }
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generate HMAC signature
   */
  sign(data, secret) {
    if (typeof data !== 'string') {
      data = JSON.stringify(data);
    }
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
  }

  /**
   * Verify HMAC signature (timing-safe)
   */
  verifySignature(data, signature, secret) {
    const expectedSignature = this.sign(data, secret);
    
    if (signature.length !== expectedSignature.length) {
      return false;
    }
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Generate secure random bytes
   */
  randomBytes(length) {
    return crypto.randomBytes(length);
  }
}

export default new EncryptionService();

