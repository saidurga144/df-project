export function toUint32LE(val: number) {
  const b = new Uint8Array(4);
  const v = val >>> 0;
  b[0] = v & 0xff;
  b[1] = (v >>> 8) & 0xff;
  b[2] = (v >>> 16) & 0xff;
  b[3] = (v >>> 24) & 0xff;
  return b;
}

export function concatArrays(...arrays: Uint8Array[]) {
  const total = arrays.reduce((n, a) => n + a.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const a of arrays) { out.set(a, off); off += a.length; }
  return out;
}

export function crc32(buf: Uint8Array) {
  let table = (crc32 as any).table as Uint32Array | undefined;
  if (!table) {
    table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c >>> 0;
    }
    (crc32 as any).table = table;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ (-1)) >>> 0;
}

export function makeHeader(command: number, arg0: number, arg1: number, dataLen: number, dataCrc: number) {
  const header = new Uint8Array(24);
  header.set(toUint32LE(command), 0);
  header.set(toUint32LE(arg0 >>> 0), 4);
  header.set(toUint32LE(arg1 >>> 0), 8);
  header.set(toUint32LE(dataLen >>> 0), 12);
  header.set(toUint32LE(dataCrc >>> 0), 16);
  header.set(toUint32LE((command ^ 0xffffffff) >>> 0), 20);
  return header;
}

export function b64FromArrayBuffer(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export async function getOrCreateAdbKey() {
  const existingPub = localStorage.getItem("adb.pub.spki.b64");
  const existingPriv = localStorage.getItem("adb.priv.pkcs8.b64");
  if (existingPub && existingPriv) {
    const pubKey = await crypto.subtle.importKey(
      "spki",
      Uint8Array.from(atob(existingPub), c => c.charCodeAt(0)),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-1" },
      true,
      ["verify"]
    );
    const privKey = await crypto.subtle.importKey(
      "pkcs8",
      Uint8Array.from(atob(existingPriv), c => c.charCodeAt(0)),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-1" },
      true,
      ["sign"]
    );
    return { pubKey, privKey } as const;
  }
  const key = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-1",
    },
    true,
    ["sign", "verify"]
  );
  const spki = await crypto.subtle.exportKey("spki", key.publicKey);
  const pkcs8 = await crypto.subtle.exportKey("pkcs8", key.privateKey);
  const spkiB64 = b64FromArrayBuffer(spki);
  const pkcs8B64 = b64FromArrayBuffer(pkcs8);
  localStorage.setItem("adb.pub.spki.b64", spkiB64);
  localStorage.setItem("adb.priv.pkcs8.b64", pkcs8B64);
  return { pubKey: key.publicKey, privKey: key.privateKey } as const;
}
