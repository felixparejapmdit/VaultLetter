import { CanaryToken, EncryptedPayload } from '../types/letter';

const PBKDF2_ITERATIONS = 100_000;
const KEY_LENGTH = 256; // bits
const SENTINEL_PHRASE = 'VAULTLETTER_ZERO_KNOWLEDGE_CANARY_VERIFIED_v1';

// Helper utilities for ArrayBuffer <-> Base64
export function arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

export function base64ToArrayBuffer(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function generateSalt(length = 16): Uint8Array {
  const salt = new Uint8Array(length);
  window.crypto.getRandomValues(salt);
  return salt;
}

export function generateIV(length = 12): Uint8Array {
  const iv = new Uint8Array(length);
  window.crypto.getRandomValues(iv);
  return iv;
}

/**
 * Derives a 256-bit AES-GCM CryptoKey from a user passphrase and salt using PBKDF2.
 */
export async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passphraseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    passphraseKey,
    { name: 'AES-GCM', length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts an arbitrary JSON-serializable object into an AES-GCM EncryptedPayload.
 */
export async function encryptData<T>(
  data: T,
  key: CryptoKey,
  salt?: Uint8Array
): Promise<EncryptedPayload> {
  const encoder = new TextEncoder();
  const encodedData = encoder.encode(JSON.stringify(data));
  const iv = generateIV(12);
  const activeSalt = salt || generateSalt(16);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as unknown as ArrayBuffer,
    },
    key,
    encodedData
  );

  return {
    cipherText: arrayBufferToBase64(encryptedBuffer),
    iv: arrayBufferToBase64(iv),
    salt: arrayBufferToBase64(activeSalt),
  };
}

/**
 * Decrypts an AES-GCM EncryptedPayload back into the original object.
 */
export async function decryptData<T>(payload: EncryptedPayload, key: CryptoKey): Promise<T> {
  const decoder = new TextDecoder();
  const encryptedBuffer = base64ToArrayBuffer(payload.cipherText);
  const iv = base64ToArrayBuffer(payload.iv);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as unknown as ArrayBuffer,
    },
    key,
    encryptedBuffer as unknown as ArrayBuffer
  );

  const jsonString = decoder.decode(decryptedBuffer);
  return JSON.parse(jsonString) as T;
}

/**
 * Encrypts binary Blob data using AES-GCM.
 */
export async function encryptBlob(
  blob: Blob,
  key: CryptoKey
): Promise<{ encryptedBlob: Blob; iv: string }> {
  const arrayBuffer = await blob.arrayBuffer();
  const iv = generateIV(12);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as unknown as ArrayBuffer,
    },
    key,
    arrayBuffer
  );

  return {
    encryptedBlob: new Blob([encryptedBuffer], { type: 'application/octet-stream' }),
    iv: arrayBufferToBase64(iv),
  };
}

/**
 * Decrypts an encrypted binary Blob back to its original MIME type.
 */
export async function decryptBlob(
  encryptedBlob: Blob,
  ivBase64: string,
  key: CryptoKey,
  targetMimeType: string
): Promise<Blob> {
  const encryptedBuffer = await encryptedBlob.arrayBuffer();
  const iv = base64ToArrayBuffer(ivBase64);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as unknown as ArrayBuffer,
    },
    key,
    encryptedBuffer
  );

  return new Blob([decryptedBuffer], { type: targetMimeType });
}

/**
 * Creates a verification Canary Token to check if a passphrase is valid without decrypting all data.
 */
export async function createCanary(key: CryptoKey, salt: Uint8Array): Promise<CanaryToken> {
  return encryptData({ sentinel: SENTINEL_PHRASE }, key, salt);
}

/**
 * Validates whether the supplied CryptoKey can decrypt the Canary Token.
 */
export async function verifyCanary(canary: CanaryToken, key: CryptoKey): Promise<boolean> {
  try {
    const result = await decryptData<{ sentinel: string }>(canary, key);
    return result?.sentinel === SENTINEL_PHRASE;
  } catch {
    return false;
  }
}
