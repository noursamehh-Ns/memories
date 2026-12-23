const C = window.CONTENT, M = window.MEDIA, D = window.DOODLES, $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const pens = ["var(--yel)", "var(--cya)", "var(--red)", "var(--ora)"]; let pen = 0;
// ==كلام== يبقى هايلايتر
const rich = (tag, cls, text) => {
  const e = el(tag, cls);
  text.split("==").forEach((t, i) => { if (!t) return; if (i % 2) { const m = el("mark", "", t); m.style.setProperty("--m", pens[pen++ % 4]); e.append(m); } else e.append(t); });
  return e;
};
const doodle = (name, size, cls) => { const t = el("template"); t.innerHTML = D[name]; const s = t.content.firstChild; if (size) s.style.setProperty("--s", size + "px"); if (cls) s.classList.add(cls); return s; };
const vars = (e, o) => { for (const k in o) e.style.setProperty("--" + k, o[k]); return e; };
const tilts = [-4, 3, -2, 5, -5, 2, 4, -3], tilt = i => tilts[i % 8] + "deg";
const papers = ["#D9F24B", "#FFD3E0", "#BFEFFA", "#FFE79A", "#DDD0FF"];

document.title = C.title + " " + C.year + "، " + C.ribbon;
const top_ = el("div", "top"); top_.append(doodle("crown", 58, "tilt"), el("div", "ribbon", C.ribbon), doodle("spark", 34));
const h1 = el("h1", "", C.title + " "); h1.append(el("b", "", C.year));
const ed = el("div", "edition"); ed.append(rich("span", "", "==" + C.edition.label + "=="), ...C.edition.scraps.map(s => el("span", "scrap", s)));
$("head").append(top_, h1, ed);
$("hint").append(C.sunHint, doodle("arrow"));
[["star", 44, "right:2%;top:4%"], ["obelisk", 82, "right:-1%;bottom:4%"], ["tulip", 72, "left:0;bottom:6%"]].forEach(([n, s, css]) => { const x = doodle(n, s); x.style.cssText += css; $("wear").append(x); });
$("welcome").replaceWith(rich("p", "welcome", C.welcome));

const notes = el("div", "stickies");
C.letter.text.forEach((t, i) => notes.append(vars(rich("p", "sticky taped", t), { p: papers[i % 5], a: [-3, 2, -1.5][i % 3] + "deg", t: ["#FA9A95cc", "#7DE9F4cc", "#FFC476cc"][i % 3] })));
$("letter").append(el("h2", "", C.letter.heading), notes);

// الصور: كل واحدة بتتلزق بشكل مختلف
const all = [], frames = ["polaroid taped", "corners", "polaroid", "cut", "polaroid taped"];
function photo(p, i, name, frame, set = all) {
  const r = p.w / p.h, b = vars(el("button", "pic " + frame), { r: r.toFixed(3), q: Math.min(1.35, Math.max(.75, Math.sqrt(r))).toFixed(3), a: tilt(i), t: ["#FA9A95cc", "#7DE9F4cc", "#FFEE6Bcc"][i % 3] });
  const img = el("img"); img.loading = "lazy"; img.decoding = "async"; img.src = p.url || p.src + "?v=" + M.v; img.alt = "صورة " + (i + 1) + " من " + name;
  const n = set.push(img) - 1; b.append(img); b.onclick = () => show(n, set); return b;
}
function blank(r, i, frame, dd) {
  const b = vars(el("div", "pic " + frame), { r, q: Math.sqrt(r).toFixed(3), a: tilt(i), t: ["#FA9A95cc", "#7DE9F4cc", "#FFEE6Bcc"][i % 3] });
  const x = vars(el("div", "blank"), { p: papers[i % 5] }); x.append(doodle(dd, 66), "مكان صورة"); b.append(x); return b;
}
const mood = [["cat", "book", "smile"], ["coffee", "bug", "bolt"], ["laptop", "glasses", "bang"], ["bug", "coffee", "star"], ["cap", "heart", "spark"]];
C.years.forEach((y, yi) => {
  const s = el("section", "year" + (y.party ? " party" : "")), head = el("div", "year-top"), board = el("div", "board"), dd = y.doodles || mood[yi % 5];
  head.append(el("h2", "", y.name), doodle(dd[0], 78, "tilt"));
  const pics = M.photos[y.id] || [];
  const items = pics.length ? pics.map((p, i) => photo(p, i, y.name, frames[(i + yi) % 5])) : [1.45, .78, 1, 1.4].map((r, i) => blank(r, i + yi, frames[(i + yi) % 5], dd[i % 3]));
  const extra = (y.notes || []).map((t, i) => { const n = vars(el("div", "note"), { a: [-5, 4][i % 2] + "deg" }); n.append(rich("span", "", t), doodle(i % 2 ? dd[2] : "arrow")); return n; });
  const beads = el("div", "beads"); [...(y.beads || "")].forEach((c, i) => beads.append(vars(el("span", "", c), { m: pens[(i + yi) % 4] })));
  items.forEach((x, i) => {
    board.append(x);
    if (i === 0 && extra[0]) board.append(extra[0]);
    if (i === 1 && y.beads) board.append(beads);
    if (i >= 2 && (i - 2) % 4 === 0) board.append(i === 2 && extra[1] ? extra[1] : doodle(["star", "tulip", "heart", "spark"][(i >> 2) % 4], 60));
  });
  s.append(head, rich("p", "year-text", y.text), board); $("years").append(s);
});

// عرض الصورة كبيرة
let now = 0, album = all; const box = $("box");
function show(n, set = album) {
  album = set; now = (n + album.length) % album.length;
  $("big").src = album[now].src; $("big").alt = album[now].alt;
  $("count").textContent = (now + 1) + " / " + album.length;
  if (!box.open) box.showModal();
}
$("next").onclick = () => show(now + 1); $("prev").onclick = () => show(now - 1); $("close").onclick = () => box.close();
box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(now + 1); if (e.key === "ArrowRight") show(now - 1); });
let sx = null;
$("big").addEventListener("touchstart", e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
$("big").addEventListener("touchend", e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(now + (d > 0 ? 1 : -1)); sx = null; });

// الفيديوهات
const reel = el("div", "reel"); let vi = 0;
const clip = (node, title, to = reel) => { const d = vars(el("div", "clip taped"), { a: [-1.5, 1.5, 1, -1][vi % 4] + "deg", t: ["#7DE9F4cc", "#FA9A95cc"][vi++ % 2] }); d.append(node, el("p", "", title)); to.append(d); };
const tube = (v, to) => {
  const id = (v.url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1]; if (!id) return;
  const b = el("button", "play"); b.append(el("span", "playing", "شغّل"));
  b.setAttribute("aria-label", "شغّل " + v.title); b.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  b.onclick = () => { const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true; f.title = v.title; f.referrerPolicy = "strict-origin-when-cross-origin"; b.replaceWith(f); };
  clip(b, v.title, to);
};
C.youtube.forEach(v => tube(v));
M.videos.forEach(src => { const v = el("video"); v.controls = v.playsInline = true; v.preload = "metadata"; v.src = src + "?v=" + M.v + "#t=0.5"; clip(v, ""); });
if (!vi) for (let i = 0; i < 2; i++) { const p = el("div", "play"); p.append(el("span", "playing", "مكان فيديو")); clip(p, ""); }
$("videos").append(el("h2", "", C.videosHeading), reel);

const list = (id, heading, d, items) => { if (!items.length) return $(id).remove(); const u = el("ul"), h = el("div", "year-top"); h.append(el("h2", "", heading), doodle(d, 74, "tilt")); u.append(...items); $(id).append(h, u); };
list("jokes", C.jokesHeading, "bang", C.jokes.map((j, i) => vars(rich("li", "", j), { a: tilt(i) })));
// حيطة الميمز
if (C.memes) (() => {
  const W = C.memes, root = $("memes"), pics = M.photos.memes || [], board = el("div", "board"), chats = el("div", "chats"), wins = el("ul", "awards");
  const head = el("div", "year-top"); head.append(el("h2", "", W.heading), doodle("laugh", 78, "tilt"));
  const items = pics.length ? pics.map((p, i) => photo(p, i, W.heading, frames[(i + 2) % 5])) : [1, 1.3, .8, 1.2].map((r, i) => blank(r, i + 2, frames[(i + 2) % 5], ["laugh", "cat", "bang", "glasses"][i]));
  items.forEach((x, i) => { board.append(x); if (i % 4 === 1) board.append(doodle(["laugh", "bang", "bolt"][(i >> 2) % 3], 60)); });
  W.chats.forEach((c, i) => {
    const phone = vars(el("div", "chat taped"), { a: [-2, 1.5, -1][i % 3] + "deg", t: ["#FA9A95cc", "#7DE9F4cc", "#FFC476cc"][i % 3] }); phone.append(el("strong", "chat-name", c.group));
    c.messages.forEach((m, k) => {
      const b = el("div", "msg" + (m.me ? " me" : ""));
      if (!m.me && m.from && (k === 0 || c.messages[k - 1].me || c.messages[k - 1].from !== m.from)) b.append(el("small", "", m.from));
      b.append(rich("span", "", m.text)); phone.append(b);
    });
    chats.append(phone);
  });
  W.awards.forEach((a, i) => { const l = vars(el("li"), { a: tilt(i) }); l.append(doodle("cup", 72), el("span", "", a.title), rich("strong", "", "==" + a.winner + "==")); wins.append(l); });
  root.append(head, rich("p", "year-text", W.text), board);
  if (W.chats.length) root.append(chats);
  if (W.awards.length) root.append(el("h2", "sub", W.awardsHeading), wins);
})();

const faces = M.photos.people || [];
list("people", C.peopleHeading, "heart", C.people.map((p, i) => {
  const l = el("li"); l.append(faces[i] ? photo(faces[i], i, C.peopleHeading, frames[i % 5]) : vars(doodle(["smile", "cat", "glasses", "star"][i % 4], 104, "face"), { a: tilt(i) }));
  l.append(rich("strong", "", "==@" + p.name + "=="), el("span", "", p.line || "")); return l;
}));
// لما الدفعة تبقى كبيرة: كروت أصغر وبحث بالاسم
if (C.people.length) {
  const root = $("people"), cards = [...root.querySelectorAll("li")];
  if (C.peopleText) root.querySelector(".year-top").after(rich("p", "year-text", C.peopleText));
  if (cards.length > 12) {
    root.classList.add("many");
    const lab = el("label", "find", "دوّر على اسمك"), inp = el("input"), none = el("p", "none", "مفيش حد بالاسم ده. جرّب جزء من الاسم."); inp.type = "search"; none.hidden = true; lab.append(inp);
    root.querySelector("ul").before(lab, none);
    inp.oninput = () => { const q = LOCK.clean(inp.value); let n = 0; cards.forEach((c, i) => { const hit = LOCK.clean(C.people[i].name).includes(q); c.hidden = !hit; n += hit; }); none.hidden = n > 0; };
  }
}

// هنبقى فين بعد 5 سنين؟
if (C.future) (() => {
  const F = C.future, root = $("future"), list = (M.future || []).length ? M.future : F.samples, STEP = 12;
  const [yy, mm, dd] = F.openOn.split("-").map(Number), due = new Date(yy, mm - 1, dd), days = Math.ceil((due - new Date()) / 864e5), done = days <= 0;
  const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? n + " " + few : n + " " + many;
  const years = Math.floor(days / 365.25), months = Math.floor((days - years * 365.25) / 30.44);
  const left = [years && count(years, "سنة", "سنتين", "سنين", "سنة"), months && count(months, "شهر", "شهرين", "شهور", "شهر"), !years && !months && count(days, "يوم واحد", "يومين", "أيام", "يوم")].filter(Boolean).join(" و");
  const head = el("div", "year-top"); head.append(el("h2", "", done ? F.afterHeading : F.heading), doodle("ball", 80, "tilt"));
  const wall = el("div", "guesses"), tools = el("div", "row"), rand = el("button", "btn", "افتح كارت عشوائي"), more = el("button", "btn light", "وريني الباقي");
  const cards = list.map((p, i) => {
    const b = vars(el("button", "guess"), { a: tilt(i), p: papers[i % 5] }), inner = el("span", "flip"), front = el("span", "side front"), back = el("span", "side back");
    front.append(doodle(["ball", "bolt", "glasses", "star", "coffee"][i % 5], 54), el("strong", "", p.name));
    back.append(el("small", "", p.name), el("span", "", p.text)); back.setAttribute("aria-hidden", "true");
    inner.append(front, back); b.append(inner); b.setAttribute("aria-expanded", "false"); b.hidden = i >= STEP;
    b.onclick = () => turn(b, !b.classList.contains("open")); wall.append(b); return b;
  });
  const turn = (b, open) => { b.classList.toggle("open", open); b.setAttribute("aria-expanded", open); b.querySelector(".back").setAttribute("aria-hidden", !open); b.querySelector(".front").setAttribute("aria-hidden", open); };
  const reveal = () => { more.hidden = cards.every(c => !c.hidden); };
  more.onclick = () => { cards.filter(c => c.hidden).slice(0, STEP * 2).forEach(c => { c.hidden = false; }); reveal(); };
  let last = -1;
  rand.onclick = () => {
    let pool = cards.map((_, i) => i).filter(i => !cards[i].classList.contains("open"));
    if (!pool.length) { cards.forEach(c => turn(c, false)); pool = cards.map((_, i) => i).filter(i => i !== last || cards.length === 1); }
    last = pool[Math.floor(Math.random() * pool.length)]; const c = cards[last]; c.hidden = false; reveal(); turn(c, true); c.scrollIntoView({ block: "center" });
  };
  reveal(); tools.append(rand, more);
  root.append(head, rich("p", "year-text", done ? F.afterText : F.text));
  if (!done) root.append(rich("p", "timer", "فاضل ==" + left + "== على المراجعة"));
  root.append(tools, wall);
})();

// ظروف الشلل: الصور بتتفك في ذاكرة المتصفح بس، وبتتمسح أول ما الظرف يتقفل
(() => {
  const root = $("groups"), G = M.groups || [], wall = el("div", "envs"), room = el("div", "room"), ask = $("ask");
  let current = null, urls = [], busy = 0;
  const head = el("div", "year-top"); head.append(el("h2", "", C.groups.heading), doodle("lock", 78, "tilt"));
  root.append(head, rich("p", "year-text", C.groups.text), wall, room);
  const close = () => { if (box.open) box.close(); $("big").removeAttribute("src"); album = all; room.replaceChildren(); urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
  const env = (name, i) => { const b = vars(el(G.length ? "button" : "div", "env"), { p: papers[i % 5], a: tilt(i) }); b.append(doodle("lock", 46), el("strong", "", name)); wall.append(b); return b; };
  if (!G.length) return ["مكان شلة", "مكان شلة", "مكان شلة"].forEach(env);
  G.forEach((g, i) => { env(g.name, i).onclick = () => { current = g; $("ask-name").textContent = g.name; $("ask-pass").value = $("ask-msg").textContent = ""; ask.showModal(); $("ask-pass").focus(); }; });
  $("ask-see").onchange = e => { $("ask-pass").type = e.target.checked ? "text" : "password"; };
  $("ask-no").onclick = () => ask.close();
  ask.onclose = () => { busy++; $("ask-pass").value = ""; $("ask-go").disabled = false; };
  $("ask-form").onsubmit = async e => {
    e.preventDefault(); const g = current, me = ++busy, say = t => { $("ask-msg").textContent = t; };
    if (!crypto.subtle) return say("افتح الموقع من لينك بيبدأ بـ https.");
    $("ask-go").disabled = true; say("بفتح الظرف...");
    let file, info;
    try { const r = await fetch(g.src + "?v=" + M.v); if (!r.ok) throw 0; file = new Uint8Array(await r.arrayBuffer()); }
    catch { if (me === busy) { $("ask-go").disabled = false; say("الظرف ما حمّلش. اتأكد من النت وجرّب تاني."); } return; }
    try { info = await LOCK.unlock(file, $("ask-pass").value); }
    catch { if (me === busy) { $("ask-go").disabled = false; say("الباسورد مش مظبوط. جرّب تاني."); $("ask-pass").select(); } return; }
    if (me !== busy) return;
    ask.close(); close();
    const set = [], board = el("div", "board"), films = el("div", "reel"), top = el("div", "year-top"), shut = el("button", "btn light", "اقفل الظرف");
    info.photos.forEach((p, i) => {
      p.url = URL.createObjectURL(new Blob([p.bytes], { type: "image/jpeg" })); urls.push(p.url);
      board.append(photo(p, i, g.name, frames[i % 5], set)); if (i % 4 === 2) board.append(doodle(["heart", "star", "spark"][(i >> 2) % 3], 60));
    });
    (info.links || []).forEach(url => tube({ url, title: "" }, films));
    top.append(el("h2", "", g.name), doodle("heart", 70, "tilt")); room.append(top);
    if (info.note) room.append(vars(el("p", "sticky taped", info.note), { p: papers[1], a: "-1.5deg" }));
    room.append(board, films, shut); shut.onclick = () => { close(); root.scrollIntoView(); };
    room.scrollIntoView();
  };
})();

const r1 = el("div", "row"); r1.append(...["star", "cap", "star"].map((n, i) => doodle(n, i === 1 ? 110 : 60)));
$("end").append(r1, el("h2", "", C.end.heading), rich("p", "", C.end.text));

// مربعات الـ QR بتتحول لشمس في نصها عين
(() => {
  const N = 41, cv = $("sky"), g = cv.getContext("2d"), sun = [], qr = [];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - 20, dy = y - 20, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / (Math.PI / 6);
    const eye = Math.abs(dx) < 9.5 && Math.abs(dy) < 5.4 * (1 - (dx / 9.5) ** 2), pupil = r < 2.7;
    const ray = r > 14.2 && r < 20.4 && Math.abs(a - Math.round(a)) * r * Math.PI / 6 < 1.15;
    if ((r < 12.4 && (!eye || pupil)) || ray) sun.push([x, y]);
  }
  const Q = 33, o = 4; // شكل QR زخرفي، مش كود حقيقي
  for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) {
    const fx = x < 8 ? x : x > Q - 9 ? Q - 1 - x : -1, fy = y < 8 ? y : y > Q - 9 ? Q - 1 - y : -1;
    const corner = fx >= 0 && fy >= 0 && !(x > Q - 9 && y > Q - 9);
    const on = corner ? fx < 7 && fy < 7 && Math.max(Math.abs(fx - 3), Math.abs(fy - 3)) !== 2 : rnd() < .5;
    if (on) qr.push([x + o, y + o]);
  }
  const P = Math.max(sun.length, qr.length), dots = [];
  const mix = a => a.map(v => [rnd(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const A = mix(qr), B = mix(sun);
  for (let i = 0; i < P; i++) dots.push({ a: A[i % A.length], b: B[i % B.length], d: rnd() * .45, s: rnd() - .5 });
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let t = still ? 1 : 0, goal = t, last = 0, run = false;
  function draw() {
    const w = cv.width, u = w / N; g.clearRect(0, 0, w, w);
    for (const p of dots) {
      let k = Math.min(1, Math.max(0, (t - p.d) / .55)); k = k * k * (3 - 2 * k);
      const arc = Math.sin(k * Math.PI) * p.s * 14, x = p.a[0] + (p.b[0] - p.a[0]) * k + arc, y = p.a[1] + (p.b[1] - p.a[1]) * k - Math.abs(arc) * .5;
      g.fillStyle = `rgb(255,${255 - 56 * k | 0},${255 - 224 * k | 0})`;
      g.fillRect(Math.round(x * u), Math.round(y * u), Math.ceil(u), Math.ceil(u));
    }
  }
  function tick(ms) {
    const dt = Math.min(250, ms - last) / 1900; last = ms;
    t = goal > t ? Math.min(goal, t + dt) : Math.max(goal, t - dt); draw();
    if (t !== goal) requestAnimationFrame(tick); else run = false;
  }
  const go = to => { goal = to; if (still) { t = to; return draw(); } if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
  const size = () => { cv.width = cv.height = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio)); draw(); };
  addEventListener("resize", size); size();
  if (!still) setTimeout(() => go(1), 900);
  $("sun").onclick = () => go(goal ? 0 : 1);
})();
