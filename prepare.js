const $ = id => document.getElementById(id), say = t => { $("msg").textContent = t; };
const pick = n => { const max = 2 ** 32 - 2 ** 32 % n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= max); return a[0] % n; };
const suggest = () => { $("pass").value = Array.from({ length: 5 }, () => WORDS[pick(WORDS.length)]).join(" ") + " " + (100 + pick(900)); };
$("gen").onclick = suggest; suggest();

// بيصغّر الصورة، وده كمان بيشيل مكان التصوير المتسجل جواها
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;
  try { await img.decode(); } catch { throw new Error("مش قادر أفتح الصورة " + file.name + ". حوّلها لـ JPG وجرّب تاني."); }
  const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .8)), out = { w: c.width, h: c.height, bytes: new Uint8Array(await blob.arrayBuffer()) };
  c.width = c.height = 0; return out;
}
$("form").onsubmit = async e => {
  e.preventDefault();
  const name = $("name").value.trim(), pass = $("pass").value, p = LOCK.clean(pass), files = [...$("files").files];
  const links = $("links").value.split(/\s+/).filter(Boolean), bad = links.find(l => !/(youtu\.be\/|v=|shorts\/|embed\/)[\w-]{11}/.test(l));
  if (!name) return say("اكتب اسم الشلة.");
  if (files.length > 30) return say("اخترت " + files.length + " صورة. الحد الأقصى 30.");
  if (bad) return say("اللينك ده مش لينك يوتيوب: " + bad);
  if (p.length < 14 || new Set(p).size < 7) return say("الباسورد سهل يتخمّن. استخدم الاقتراح، أو اكتب 4 كلمات على الأقل مالهمش علاقة ببعض.");
  if (!crypto.subtle) return say("افتح الصفحة من لينك الموقع اللي بيبدأ بـ https.");
  $("go").disabled = true;
  try {
    const photos = [];
    for (const f of files) { say("بجهّز صورة " + (photos.length + 1) + " من " + files.length); photos.push(await shrink(f)); }
    say("بقفل الظرف...");
    const out = await LOCK.lock(name, pass, { note: $("note").value.trim(), links }, photos);
    if ((await LOCK.unlock(out, pass)).photos.length !== photos.length) throw new Error("الظرف ما اتقفلش صح. جرّب تاني.");
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([out], { type: "application/octet-stream" }));
    a.href = url; a.download = name.replace(/[\\/:*?"<>|]/g, "-") + ".shilla"; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    say("الظرف نزل (" + (out.length / 1048576).toFixed(1) + " ميجا). ابعت الملف للي عامل الموقع، وما تبعتش الباسورد معاه.");
  } catch (err) { say(err.message); }
  $("go").disabled = false;
};
