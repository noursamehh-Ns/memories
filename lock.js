// قفل وفتح ملفات الشلل: AES-256-GCM، والمفتاح من الباسورد بـ PBKDF2.
// شكل الملف: SHL1 | طول الاسم (2) | الاسم | salt (16) | iv (12) | المحتوى المشفّر
(root => {
  const enc = new TextEncoder(), dec = new TextDecoder(), ROUNDS = 600000;
  // عشان فرق الهمزات والتاء المربوطة والمسافات والأرقام العربي ما يقفلش الباب على صاحبه
  const clean = s => s.normalize("NFKC").toLowerCase().replace(/[\u064B-\u065F\u0640\u200c-\u200f]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s\-_]+/g, " ").trim();
  const key = async (pass, salt) => crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS },
    await crypto.subtle.importKey("raw", enc.encode(clean(pass)), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const join = parts => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

  // photos: [{ w, h, bytes }]
  async function lock(name, pass, info, photos) {
    const n = enc.encode(name), head = join([enc.encode("SHL1"), new Uint8Array([n.length >> 8, n.length & 255]), n]);
    const meta = enc.encode(JSON.stringify({ ...info, photos: photos.map(p => ({ w: p.w, h: p.h, size: p.bytes.length })) }));
    const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, meta.length);
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const body = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: head }, await key(pass, salt), join([len, meta, ...photos.map(p => p.bytes)]));
    return join([head, salt, iv, new Uint8Array(body)]);
  }
  // بيرمي error لو الباسورد غلط أو الملف متغير
  async function unlock(file, pass) {
    if (dec.decode(file.subarray(0, 4)) !== "SHL1") throw new Error("format");
    const h = 6 + file[4] * 256 + file[5], k = await key(pass, file.slice(h, h + 16));
    const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: file.slice(h + 16, h + 28), additionalData: file.slice(0, h) }, k, file.slice(h + 28)));
    const m = new DataView(raw.buffer).getUint32(0), info = JSON.parse(dec.decode(raw.subarray(4, 4 + m))); let o = 4 + m;
    info.photos.forEach(p => { p.bytes = raw.slice(o, o + p.size); o += p.size; });
    return info;
  }
  root.LOCK = { lock, unlock, clean };
})(globalThis);
