const GCM_IV_LENGTH = 12;
const GCM_TAG_LENGTH = 128;
const SECRET_KEY = "SOMETHINGSECRET";

/**
 * @param {string} base64Url
 */
function base64UrlToBytes(base64Url) {
  // 1️⃣ Convert Base64URL → Base64
  let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  // 2️⃣ Add padding if missing
  while (base64.length % 4 !== 0) {
    base64 += "=";
  }
  // 3️⃣ Decode Base64 → binary string
  const binary = atob(base64);
  // 4️⃣ Convert binary string → Uint8Array
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * @param {Uint8Array<ArrayBuffer>} bytes
 */
function bytesToBase64Url(bytes) {
  let binary = "";
  for (let b of bytes) binary += String.fromCharCode(b);
  let base64 = btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return base64;
}

async function getKey() {
  const rawKey = base64UrlToBytes(SECRET_KEY);
  return crypto.subtle.importKey("raw", rawKey, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

/**
 * @param {string | undefined} value
 */
export async function encryptJs(value) {
  const key = await getKey();
  const iv = crypto.getRandomValues(new Uint8Array(GCM_IV_LENGTH));
  const encoder = new TextEncoder();
  const data = encoder.encode(value);

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, tagLength: GCM_TAG_LENGTH },
    key,
    data,
  );

  const encryptedBytes = new Uint8Array(encrypted);
  const combined = new Uint8Array(iv.length + encryptedBytes.length);
  combined.set(iv);
  combined.set(encryptedBytes, iv.length);

  return bytesToBase64Url(combined);
}

/**
 * @param {string} value
 */
export async function decryptJs(value) {
  const key = await getKey();
  const decoded = base64UrlToBytes(value);

  const iv = decoded.slice(0, GCM_IV_LENGTH);
  const ciphertext = decoded.slice(GCM_IV_LENGTH);

  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv, tagLength: GCM_TAG_LENGTH },
      key,
      ciphertext,
    );
    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (e) {
    // @ts-ignore
    throw new Error("Decryption failed: " + e.message);
  }
}
