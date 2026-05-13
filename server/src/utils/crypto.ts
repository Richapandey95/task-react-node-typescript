import CryptoJS from 'crypto-js';

// Level 1 key — same as frontend (backend strips this layer when decrypting incoming data)
const FRONTEND_KEY = process.env.FRONTEND_KEY || 'frontend-secret-key-2024';

// Level 2 key — backend-only (adds this layer before storing in MongoDB)
const BACKEND_KEY = process.env.BACKEND_KEY || 'backend-secret-key-2024-super-secure';

// ─── Incoming Data (from Frontend) ───────────────────────────────────────────

/**
 * Step 1 of incoming pipeline:
 * Frontend sent data encrypted with Level 1.
 * Backend decrypts Level 1 to get plaintext.
 */
export const decryptLevel1 = (cipherText: string): string => {
  const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

/**
 * Step 2 of incoming pipeline:
 * Re-encrypt plaintext with Level 2 (backend key) before MongoDB storage.
 */
export const encryptLevel2 = (plainText: string): string => {
  return CryptoJS.AES.encrypt(plainText, BACKEND_KEY).toString();
};

/**
 * Full incoming pipeline: Level1-encrypted → decrypt → re-encrypt with Level2
 * Used when storing data in MongoDB.
 */
export const processIncoming = (level1Encrypted: string): string => {
  const plainText = decryptLevel1(level1Encrypted);
  return encryptLevel2(plainText);
};

// ─── Outgoing Data (to Frontend) ─────────────────────────────────────────────

/**
 * Step 1 of outgoing pipeline:
 * Decrypt Level 2 from MongoDB to get plaintext.
 */
export const decryptLevel2 = (cipherText: string): string => {
  const bytes = CryptoJS.AES.decrypt(cipherText, BACKEND_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

/**
 * Step 2 of outgoing pipeline:
 * Re-encrypt plaintext with Level 1 (frontend key) before sending to client.
 * Frontend can then decrypt with its key.
 */
export const encryptLevel1 = (plainText: string): string => {
  return CryptoJS.AES.encrypt(plainText, FRONTEND_KEY).toString();
};

/**
 * Full outgoing pipeline: Level2-encrypted (MongoDB) → decrypt → re-encrypt with Level1
 * Used when sending data to frontend.
 */
export const processOutgoing = (level2Encrypted: string): string => {
  const plainText = decryptLevel2(level2Encrypted);
  return encryptLevel1(plainText);
};

// ─── Object-level helpers ─────────────────────────────────────────────────────

/**
 * Process an entire object's string values through incoming pipeline
 * (convert frontend Level-1 encryption → backend Level-2 for storage)
 */
export const processObjectIncoming = (
  obj: Record<string, string>,
  skipFields: string[] = []
): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (skipFields.includes(key)) {
        result[key] = obj[key];
      } else {
        result[key] = processIncoming(obj[key]);
      }
    }
  }
  return result;
};

/**
 * Process an entire object's string values through outgoing pipeline
 * (convert backend Level-2 → Level-1 encrypted for frontend)
 */
export const processObjectOutgoing = (
  obj: Record<string, unknown>,
  skipFields: string[] = []
): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (skipFields.includes(key) || typeof obj[key] !== 'string') {
        result[key] = obj[key];
      } else {
        try {
          result[key] = processOutgoing(obj[key] as string);
        } catch {
          result[key] = obj[key];
        }
      }
    }
  }
  return result;
};

/**
 * Decrypt a Level-1 encrypted value directly to plaintext.
 * Used internally (e.g., password comparison).
 */
export const decryptToPlaintext = (level1Encrypted: string): string => {
  return decryptLevel1(level1Encrypted);
};

/**
 * Decrypt a Level-2 encrypted value (from DB) directly to plaintext.
 */
export const decryptFromDb = (level2Encrypted: string): string => {
  return decryptLevel2(level2Encrypted);
};
