import CryptoJS from 'crypto-js';

// Frontend encryption key (Level 1)
const FRONTEND_KEY = process.env.REACT_APP_FRONTEND_KEY || 'frontend-secret-key-2024';

/**
 * Level 1 Encryption: Frontend encrypts data before sending to backend
 */
export const encryptData = (data: string): string => {
  return CryptoJS.AES.encrypt(data, FRONTEND_KEY).toString();
};

/**
 * Level 1 Decryption: Frontend decrypts data received from backend
 * (Backend sends data still encrypted at level 1 after stripping level 2)
 */
export const decryptData = (cipherText: string): string => {
  const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

/**
 * Encrypt an entire object - each field individually encrypted
 */
export const encryptObject = <T extends Record<string, unknown>>(obj: T): Record<string, string> => {
  const encrypted: Record<string, string> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      encrypted[key] = encryptData(String(obj[key]));
    }
  }
  return encrypted;
};

/**
 * Decrypt an entire object - each field individually decrypted
 */
export const decryptObject = (obj: Record<string, string>): Record<string, string> => {
  const decrypted: Record<string, string> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      try {
        decrypted[key] = decryptData(obj[key]);
      } catch {
        decrypted[key] = obj[key]; // fallback if decryption fails
      }
    }
  }
  return decrypted;
};
