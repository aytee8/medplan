// Gemeinsame Verschlüsselung für App (Browser) und Erinnerungsdienst (Node).
// ECDH P-256 mit einmaligem Schlüssel, daraus per SHA-256 ein AES-GCM-Schlüssel.
const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => { let s = ''; new Uint8Array(u).forEach(c => s += String.fromCharCode(c)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function aesKey(bits) {
  const h = await subtle.digest('SHA-256', bits);
  return subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function seal(publicJwk, obj) {
  const server = await subtle.importKey('jwk', publicJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const eph = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'ECDH', public: server }, eph.privateKey, 256);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(bits), enc.encode(JSON.stringify(obj)));
  const epk = await subtle.exportKey('jwk', eph.publicKey);
  return JSON.stringify({ v: 1, epk: { kty: epk.kty, crv: epk.crv, x: epk.x, y: epk.y }, iv: b64(iv), ct: b64(ct) });
}

export async function open(privateJwk, text) {
  const box = JSON.parse(text);
  const priv = await subtle.importKey('jwk', privateJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const epk = await subtle.importKey('jwk', box.epk, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const bits = await subtle.deriveBits({ name: 'ECDH', public: epk }, priv, 256);
  const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await aesKey(bits), unb64(box.ct));
  return JSON.parse(dec.decode(pt));
}

// Gemeinsamer Schlüssel der Handys (steht im Daten-Code) für den Abgleich untereinander.
export function newKey() { return b64(globalThis.crypto.getRandomValues(new Uint8Array(32))); }
const rawKey = k => subtle.importKey('raw', unb64(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function lock(k, obj) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, await rawKey(k), enc.encode(JSON.stringify(obj)));
  return JSON.stringify({ v: 1, iv: b64(iv), ct: b64(ct) });
}
export async function unlock(k, text) {
  const box = JSON.parse(text);
  const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await rawKey(k), unb64(box.ct));
  return JSON.parse(dec.decode(pt));
}
