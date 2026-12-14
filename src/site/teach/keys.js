/**
 * The teacher's grading key, in the teacher's browser.
 *
 * The private key is made here and never leaves in a form anyone else can use:
 *   - it is kept in this browser's IndexedDB as a key the page can use but cannot export;
 *   - two locked copies go to the server, one locked with the grading passphrase and one with
 *     the recovery code (PBKDF2-SHA256, 600,000 rounds, then AES-256-GCM). The server stores
 *     them and cannot open them.
 * Results are opened here, with that key. See docs/STEP-2-TEACHERS.md.
 */
const { subtle } = window.crypto || {};
const enc = new TextEncoder();
const dec = new TextDecoder();
const ROUNDS = 600000;
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };

const b64 = (buf) => { let s = ''; new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const canDoCrypto = () => !!(subtle && window.indexedDB);

/** A new key pair: the public half as a JWK, and the private half as bytes to lock and to remember. */
export async function makeKey() {
  const pair = await subtle.generateKey({ ...RSA, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['wrapKey', 'unwrapKey']);
  return { publicJwk: await subtle.exportKey('jwk', pair.publicKey), pkcs8: await subtle.exportKey('pkcs8', pair.privateKey) };
}

/** The private key as this page may hold it: usable for opening results, not exportable. */
export const usable = (pkcs8) => subtle.importKey('pkcs8', pkcs8, RSA, false, ['unwrapKey']);

async function secretKey(secret, salt, rounds, use) {
  const base = await subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: rounds, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, [use]);
}

/** Lock the private key with a passphrase or recovery code. The answer is text the server can store and not read. */
export async function lock(pkcs8, secret) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, await secretKey(secret, salt, ROUNDS, 'encrypt'), pkcs8);
  return JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', rounds: ROUNDS, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}

/** Open a locked copy. Throws if the passphrase or code is wrong. */
export async function unlock(blob, secret) {
  const o = JSON.parse(blob);
  const pkcs8 = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, await secretKey(secret, unb64(o.salt), o.rounds, 'decrypt'), unb64(o.ct));
  return usable(pkcs8);
}

/** A recovery code: 20 characters from an alphabet with no look-alikes, about 100 bits. */
export function newRecoveryCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const out = [];
  while (out.length < 20) {
    const [n] = crypto.getRandomValues(new Uint8Array(1));
    if (n < 248) out.push(alphabet[n % alphabet.length]);   // 248 = 8 x 31: no value is favoured
  }
  return out.join('').replace(/(.{4})(?=.)/g, '$1-');
}
export const tidyRecoveryCode = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{4})(?=.)/g, '$1-');

/* ---- this browser's memory of the key (IndexedDB) ---- */
function store(mode) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('wyzcon-teacher', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('keys');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => resolve(open.result.transaction('keys', mode).objectStore('keys'));
  });
}
const done = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });

export async function remember(kid, privateKey) { try { await done((await store('readwrite')).put(privateKey, kid)); } catch { /* still usable until the page closes */ } }
export async function recall(kid) { try { return (await done((await store('readonly')).get(kid))) || null; } catch { return null; } }
export async function forgetAll() { try { await done((await store('readwrite')).clear()); } catch { /* nothing kept */ } }

/* ---- opening a result ---- */
const SEALED = new Set(['key', 'iv', 'data', 'keep', 'keepIv']);

/** Open one sealed result with the private key. Throws if it was not sealed to this key or was changed. */
export async function openResult(envelope, privateKey) {
  const header = {};
  Object.keys(envelope).forEach((k) => { if (!SEALED.has(k)) header[k] = envelope[k]; });   // same fields, same order as when it was sealed
  const aes = await subtle.unwrapKey('raw', unb64(envelope.key), privateKey, { name: 'RSA-OAEP' }, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(envelope.iv), additionalData: enc.encode(JSON.stringify(header)) }, aes, unb64(envelope.data));
  return JSON.parse(dec.decode(plain));
}
