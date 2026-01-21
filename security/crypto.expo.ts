import {AES} from "@stablelib/aes";
import {GCM} from "@stablelib/gcm";
import {SHA256} from "@stablelib/sha256";
import * as ExpoCrypto from "expo-crypto";

const SECRET_KEY = "BHF567890#$";

const GCM_IV_LENGTH = 12; // bytes (96-bit)
const GCM_TAG_LENGTH = 16; // bytes (128-bit)

function deriveKey(): Uint8Array {
    const encoder = new TextEncoder();
    const hash = new SHA256();
    hash.update(encoder.encode(SECRET_KEY));
    return hash.digest(); // 32 bytes
}

export async function encryptTs(plainText: string): Promise<string> {
    // ✅ Expo-recommended secure RNG
    const iv = await ExpoCrypto.getRandomBytesAsync(GCM_IV_LENGTH);

    const key = deriveKey();
    const aes = new AES(key);
    const gcm = new GCM(aes);

    const data = new TextEncoder().encode(plainText);
    const encrypted = gcm.seal(iv, data);

    const cipherText = encrypted.slice(0, encrypted.length - GCM_TAG_LENGTH);
    const tag = encrypted.slice(encrypted.length - GCM_TAG_LENGTH);

    return JSON.stringify({
        iv: Array.from(iv),
        data: Array.from(cipherText),
        tag: Array.from(tag),
    });
}

export function decryptTs(payload: string): string {
    const parsed = JSON.parse(payload);

    const iv = new Uint8Array(parsed.iv);
    const data = new Uint8Array(parsed.data);
    const tag = new Uint8Array(parsed.tag);

    const key = deriveKey();
    const aes = new AES(key);
    const gcm = new GCM(aes);

    const encrypted = new Uint8Array(data.length + tag.length);
    encrypted.set(data);
    encrypted.set(tag, data.length);

    const decrypted = gcm.open(iv, encrypted);

    if (!decrypted) {
        throw new Error("Decryption failed (tampered data)");
    }

    return new TextDecoder().decode(decrypted);
}

