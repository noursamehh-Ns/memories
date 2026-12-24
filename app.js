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
const top_ = el("div", "top"); top_.append(doodle("crown", 58, "tilt"), el("div", "ribbon", C.ribbon + " " + C.year.replace("#", "")), doodle("spark", 34));
$("head").append(top_, el("h1", "", C.title));
$("hint").append(C.sunHint, doodle("arrow"));
[["star", 46, "right:3%;top:2%"]].forEach(([n, s, css]) => { const x = doodle(n, s); x.style.cssText += css; $("wear").append(x); });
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
// شريط فيلم بيتحرك لوحده، وينفع يتسحب بالإيد. الصور بتتكرر عشان اللفة تبان متصلة
const films = [], calm = matchMedia("(prefers-reduced-motion:reduce)").matches; let filmsOff = calm;
function film(r, ri, yearName, dd) {
  const pics = M.photos[r.id] || [], name = yearName + "، " + r.name, set = [];
  const wrap = el("div", "film-wrap" + (ri % 2 ? " flip-cam" : "")), strip = el("div", "film"), tape = el("div", "film-in");
  const src = pics.length ? pics : [.8, 1.4, 1, .75, 1.4, .8, 1.3, 1].map(w => ({ w, h: 1, empty: true }));
  pics.forEach((p, i) => set.push({ src: p.src + "?v=" + M.v, alt: "صورة " + (i + 1) + " من " + name }));
  const cell = (p, i, copy) => {
    const c = vars(el(p.empty ? "div" : "button", "frame"), { r: Math.min(1.5, Math.max(.7, p.w / p.h)).toFixed(3) });
    if (p.empty) { const x = vars(el("div", "blank"), { p: papers[(i + ri * 2) % 5] }); x.append(doodle(dd[(i + ri) % 3], 52), "مكان صورة"); c.append(x); }
    else { const g = el("img"); g.loading = "lazy"; g.decoding = "async"; g.src = set[i].src; g.alt = copy ? "" : set[i].alt; c.append(g); c.onclick = () => show(i, set); }
    if (copy) { c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; }
    return c;
  };
  const once = Math.max(1, Math.ceil(16 / src.length)), lap = once * src.length;
  for (let k = 0; k < once * 2; k++) src.forEach((p, i) => tape.append(cell(p, i, k > 0)));
  strip.append(tape); wrap.append(rich("h3", "film-name", "==" + r.name + "=="), strip, doodle("camera", 0, "film-cam"));
  const f = { strip, dir: ri % 2 ? -1 : 1, pos: 0, hold: 0, over: false, seen: false, len: 0 };
  f.measure = () => { f.len = tape.children[lap].offsetLeft - tape.children[0].offsetLeft; };
  strip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") f.over = true; });
  strip.addEventListener("pointerleave", () => { f.over = false; });
  strip.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) f.over = true; });
  strip.addEventListener("focusout", () => { f.over = false; });
  strip.addEventListener("touchstart", () => { f.hold = Infinity; }, { passive: true });
  ["touchend", "touchcancel"].forEach(n => strip.addEventListener(n, () => { f.hold = performance.now() + 1800; }));
  strip.addEventListener("scroll", () => {
    if (Math.abs(strip.scrollLeft - f.pos) < 2) return;
    f.pos = strip.scrollLeft; if (f.hold !== Infinity) f.hold = performance.now() + 1800;
  }, { passive: true });
  films.push(f); return wrap;
}
function runFilms() {
  if (!films.length) return;
  const measure = () => films.forEach(f => f.measure());
  measure(); addEventListener("resize", measure);
  films.forEach(f => { f.pos = f.dir < 0 ? f.len - 1 : 1; f.strip.scrollLeft = f.pos; });
  let last = 0, on = false;
  const step = ms => {
    const dt = Math.min(60, ms - last); last = ms;
    films.forEach(f => {
      if (!f.seen || f.over || f.off || (filmsOff && !f.own) || box.open || ms < f.hold) return;
      f.pos += f.dir * dt * .038;
      if (f.pos >= f.len) f.pos -= f.len; else if (f.pos <= 0) f.pos += f.len;
      f.strip.scrollLeft = f.pos;
    });
    if (films.some(f => f.seen)) requestAnimationFrame(step); else on = false;
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => { films.find(f => f.strip === e.target).seen = e.isIntersecting; });
    if (!on && !calm && films.some(f => f.seen)) { on = true; last = performance.now(); requestAnimationFrame(step); }
  });
  films.forEach(f => io.observe(f.strip));
}
// تعليقات السنة وكلمتها في صف واحد
const midRow = (y, shift) => {
  const mid = el("div", "film-mid"), word = el("div", "beads"), says = (y.notes || []).map((t, i) => { const n = vars(el("div", "note"), { a: [-5, 4][i % 2] + "deg" }); n.append(rich("span", "", t)); return n; });
  [...(y.beads || "")].forEach((c, i) => word.append(vars(el("span", "", c), { m: pens[(i + shift) % 4] })));
  mid.append(...[says[0], word, says[1]].filter(Boolean)); return mid;
};
// تذكرة الأكتيفيتي وتحتها الفيديو والصور
const eventFilms = [];
function ticket(v, i, no) {
  const STEP = 15, pics = M.photos[v.id] || [], set = [], box_ = el("div", "event" + (i % 2 ? " other" : ""));
  const card = vars(el("div", "ticket"), { p: papers[(i * 2 + 1) % 5], a: [-1.6, 1.4][i % 2] + "deg" }), stub = el("div", "stub"), info = el("div", "ticket-info");
  stub.append(doodle(v.doodle || "star", 64)); info.append(el("small", "", v.tag || "ACTIVITY " + String(no).padStart(2, "0")), el("h3", "", v.name)); if (v.line) info.append(rich("p", "", v.line));
  card.append(info, stub);
  const shots = el("div", "shots"), more = el("button", "btn light", "وريني الباقي"), row = el("div", "row film-stop");
  const cells = (pics.length ? pics : [1.4, .8, 1, .8, 1.5, 1.1].map(w => ({ w, h: 1, empty: true }))).map((p, k) => {
    const c = vars(el(p.empty ? "div" : "button", "shot"), { r: Math.min(1.8, Math.max(.7, p.w / p.h)).toFixed(3), a: [-1, .8, -.5, 1.1][k % 4] + "deg" });
    if (p.empty) { const x = vars(el("div", "blank"), { p: papers[(k + i) % 5] }); x.append(doodle(v.doodle || "star", 38), "مكان صورة"); c.append(x); }
    else {
      const g = el("img"); g.loading = "lazy"; g.decoding = "async"; g.src = p.src + "?v=" + M.v; g.alt = "صورة " + (k + 1) + " من " + v.name;
      set.push({ src: g.src, alt: g.alt }); c.append(g); c.onclick = () => show(k, set);
    }
    c.hidden = k >= STEP; shots.append(c); return c;
  });
  const reveal = () => { row.hidden = cells.every(c => !c.hidden); };
  more.onclick = () => { cells.filter(c => c.hidden).slice(0, STEP).forEach(c => { c.hidden = false; }); reveal(); };
  const films_ = el("div", "reel event-reel"); eventFilms.push({ v, to: films_ });
  row.append(more); reveal(); box_.append(card, films_, shots, row); return box_;
}
// محادثة الـ vibe coding، ورسومات الـ AI agents
const bots = ["robot", "agent", "prompt", "chip", "chat", "wand"];
function vibe([ask_, reply], i) {
  const w = el("div", "vibe" + (i % 2 ? " other" : "")), talk = el("div", "talk"), me = el("div", "msg me"), bot = el("div", "msg");
  me.append(rich("span", "", ask_)); bot.append(el("small", "", "AI agent"), rich("span", "", reply)); talk.append(me, bot);
  w.append(doodle(bots[i % 2], 104, "tilt"), talk, doodle(bots[2 + i % 4], 66, "extra")); return w;
}
// كاميرا بشاشة بتقلّب الصور، وجنبها الصور مطبوعة. كل 10 صور مع بعض
const cams = [];
const tri = (label, path) => { const b = el("button", "cam-btn"); b.setAttribute("aria-label", label); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`; return b; };
function camera(r, ri) {
  const PAGE = 10, set = (M.photos[r.id] || []).map((p, i) => ({ src: p.src + "?v=" + M.v, alt: "صورة " + (i + 1) + " من " + r.name }));
  const vids = [...((M.clips || {})[r.id] || []).map(s => ({ film: s + "?v=" + M.v + "#t=0.5" })), ...(r.youtube || []).map(u => ({ tube: (u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1] })).filter(v => v.tube)];
  // الفيديوهات بتتوزع وسط الصور
  const all_ = set.map((p, i) => ({ photo: i }));
  vids.forEach((v, i) => all_.splice(Math.min(all_.length, 2 + i * 4), 0, v));
  const real = all_.length > 0, list = real ? all_ : Array.from({ length: PAGE }, (_, i) => ({ empty: true, vid: i % 4 === 2 })), N = list.length;
  const isVid = x => !!(x.film || x.tube || x.vid);
  const wrap = el("div", "cam-row" + (ri % 2 ? " other" : "")), body = vars(el("div", "cam"), { p: ["#7DE9F4", "#FFB3C7", "#D9F24B"][ri % 3], a: [-1.5, 1.5][ri % 2] + "deg" });
  const lcd = el("div", "lcd"), osd = el("span", "osd"), prints = el("div", "prints");
  const PLAY = "M7 4 20 12 7 20Z", PAUSE = "M7 5H9V19H7ZM15 5H17V19H15Z";
  const prev = tri("الصورة السابقة", "M9 4 17 12 9 20"), next = tri("الصورة التالية", "M15 4 7 12 15 20"), auto = tri("", PLAY), keys = el("div", "cam-keys");
  let cur = 0, busy = false; const st = { wrap, seen: false, on: !calm };
  const img = el("img"), open = el("button", "lcd-open"); img.loading = "lazy"; img.decoding = "async"; open.append(img); open.onclick = () => show(list[cur].photo, set);
  const blankOf = (i, size) => { const x = vars(el("div", "blank"), { p: papers[(i + ri * 2) % 5] }); x.append(doodle(r.doodle || "camera", size), list[i].vid ? "مكان فيديو" : "مكان صورة"); return x; };
  // اللي بيظهر على الشاشة: صورة، أو فيديو، أو يوتيوب
  const view = i => {
    const x = list[i];
    if (x.empty) return blankOf(i, 70);
    if (x.film) { const v = el("video"); v.controls = v.playsInline = true; v.preload = "metadata"; v.src = x.film; v.onplay = () => { busy = true; play(false); }; v.onpause = () => { busy = false; }; return v; }
    if (x.tube) {
      const b = el("button", "lcd-tube"); b.append(el("span", "playing", "شغّل")); b.setAttribute("aria-label", "شغّل الفيديو"); b.style.backgroundImage = `url(https://i.ytimg.com/vi/${x.tube}/hqdefault.jpg)`;
      b.onclick = () => { play(false); const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${x.tube}?autoplay=1`; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true; f.title = r.name; f.referrerPolicy = "strict-origin-when-cross-origin"; b.replaceWith(f); };
      return b;
    }
    img.src = set[x.photo].src; img.alt = set[x.photo].alt; return open;
  };
  const items = Array.from({ length: N }, (_, i) => {
    const b = vars(el("button", "print"), { a: [-7, 4, -3, 8, -5, 6, -8, 3, -4, 7][i % 10] + "deg" }); const x_ = list[i]; b.setAttribute("aria-label", "وريني " + (isVid(x_) ? "فيديو " : "صورة ") + (i + 1) + " على الكاميرا");
    if (x_.empty) { const x = blankOf(i, 34); x.lastChild.remove(); b.append(x); }
    else if (x_.film) { const v = el("video"); v.muted = v.playsInline = true; v.preload = "metadata"; v.tabIndex = -1; v.src = x_.film; b.append(v); }
    else { const g = el("img"); g.loading = "lazy"; g.decoding = "async"; g.src = x_.tube ? `https://i.ytimg.com/vi/${x_.tube}/hqdefault.jpg` : set[x_.photo].src; g.alt = ""; b.append(g); }
    if (isVid(x_)) b.append(el("span", "is-vid"));
    b.onclick = () => { play(false); go(i, true); }; prints.append(b); return b;
  });
  const go = (n, flash) => {
    cur = (n + N) % N; busy = false;
    const old = lcd.firstChild; if (old && old !== osd) { if (old.pause) old.pause(); old.remove(); }
    lcd.prepend(view(cur));
    osd.textContent = (cur + 1) + " / " + N;
    const page = Math.floor(cur / PAGE);
    items.forEach((b, i) => { b.hidden = Math.floor(i / PAGE) !== page; b.classList.toggle("on", i === cur); if (i === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    if (flash && !calm) { lcd.classList.remove("flash"); void lcd.offsetWidth; lcd.classList.add("flash"); }
  };
  const play = on => { st.on = on; auto.setAttribute("aria-label", on ? "وقّف العرض" : "شغّل العرض"); auto.querySelector("path").setAttribute("d", on ? PAUSE : PLAY); };
  prev.classList.add("line"); next.classList.add("line");
  prev.onclick = () => { play(false); go(cur - 1, true); }; next.onclick = () => { play(false); go(cur + 1, true); }; auto.onclick = () => play(!st.on);
  st.tick = () => { if (st.on && !busy && st.seen && !box.open && !document.hidden) go(cur + 1); };
  lcd.append(osd); osd.dir = "ltr"; keys.append(prev, auto, next);
  const top = el("div", "cam-top"), foot = el("div", "cam-foot"); top.append(el("i", "shutter"), el("i", "flashlight")); foot.append(el("h3", "", r.name), keys);
  body.append(top, lcd, foot); wrap.append(body, prints); play(st.on); go(0); cams.push(st); return wrap;
}
function runCams() {
  if (!cams.length) return;
  const io = new IntersectionObserver(es => es.forEach(e => { cams.find(c => c.wrap === e.target).seen = e.isIntersecting; }), { threshold: .25 });
  cams.forEach((c, i) => { io.observe(c.wrap); setTimeout(() => setInterval(c.tick, 2800), i * 1400); });
}
// Fun Day: مشهد الصحرا، وموزاييك الصور والفيديوهات على الرمل
const ytId = u => (u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
const powder = ["#FF6FA3", "#35C9DD", "#FFD21F", "#8F6BFF", "#5FCB4B", "#FF8A3D"];
function desertScene(hint) {
  const b = el("button", "scene"); b.setAttribute("aria-label", hint);
  const puff = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-30 4Q-34 -14 -18 -18Q-10 -34 6 -26Q24 -30 26 -12Q40 -2 28 12Q20 26 4 20Q-12 28 -20 16Q-30 14 -30 4Z"/><circle cx="-38" cy="-16" r="4"/><circle cx="38" cy="-20" r="5"/><circle cx="34" cy="24" r="3"/><circle cx="-26" cy="28" r="4"/></g>`;
  const man = (x, y, c, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-8 -36H9L11 -14H-9Z" fill="${c}"/><circle cy="-47" r="9" fill="#fff"/><path d="M-8 -36H9L11 -14H-9ZM-8 -34-22 -54M9 -34 24 -56M-5 -14-14 2-20 0M6 -14 13 0 20 -3M-4 -45Q0 -40 5 -45"/><circle cy="-47" r="9"/></g>`;
  b.innerHTML = `<svg viewBox="0 0 800 290" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${puff(250, 62, 1.25, powder[0])}${puff(352, 98, .95, powder[1])}${puff(470, 60, 1.2, powder[3])}${puff(120, 90, 1.2, powder[4])}${puff(700, 66, 1.3, powder[5])}${puff(420, 128, .6, powder[2])}
    <g fill="none" stroke="#15151B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="566" cy="104" r="40" fill="#FFEE6B" stroke="none"/><path d="M562 60A40 40 0 1 1 561 60M562 44V34M604 62 611 54M622 103H633M520 62 513 54M502 103H491"/>
    <path fill="#FFC476" d="M-5 205Q110 130 250 188Q390 226 520 172Q650 126 805 196V300H-5Z"/>
    <path stroke-width="18" d="M658 180H636Q628 180 628 170V156M658 168H680Q690 168 690 158V146"/><path stroke="#8FD46A" stroke-width="11" d="M658 180H636Q628 180 628 170V156M658 168H680Q690 168 690 158V146"/><path fill="#8FD46A" d="M647 206V132Q647 119 658 119Q669 119 669 132V206Z"/>
    <path fill="#FA9A95" d="M178 224 236 142 300 224Z"/><path fill="#fff" d="M236 142 218 224H258Z"/><path d="M236 142V124L254 130 236 136"/>
    <path fill="#E9A95B" d="M438 230 440 192Q436 176 450 172Q456 146 470 168Q482 144 496 168Q510 172 514 160L520 134Q522 120 538 124L554 130Q558 140 546 142L536 144 530 178Q526 194 514 196L516 230M452 198V230M502 198V230M438 180 430 198M530 124 528 116M539 132h1"/>
    ${man(334, 232, "#7DE9F4")}${man(394, 238, "#FFEE6B", -1)}${man(600, 234, "#FF9CC0")}${man(130, 236, "#CDBBFF")}
    <path fill="#F9D99A" d="M-5 246Q140 204 330 240Q540 276 805 226V300H-5Z"/><path d="M90 258Q120 250 150 258M610 262Q640 254 668 260M330 266Q350 260 372 266"/></g></svg>`;
  b.append(el("span", "throw", hint));
  let k = 0;
  b.onclick = e => {
    const box_ = b.getBoundingClientRect(), key = !e.clientX && !e.clientY, x0 = key ? box_.width * (.2 + .6 * Math.random()) : e.clientX - box_.left, y0 = key ? box_.height * .35 : e.clientY - box_.top;
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * 6.28, far = i ? 18 + Math.random() * 62 : 0, d = i ? 8 + Math.random() * 26 : 74;
      const p = vars(el("i", "puff"), { x: x0 + Math.cos(a) * far + "px", y: y0 + Math.sin(a) * far + "px", d: d + "px", c: powder[(k + (i > 5)) % 6] }); b.append(p);
    }
    k++; const old = b.querySelectorAll(".puff"); for (let i = 0; i < old.length - 90; i++) old[i].remove();
  };
  return b;
}
function mosaic(y) {
  const STEP = 30, set = (M.photos[y.id] || []).map((p, i) => ({ src: p.src + "?v=" + M.v, alt: "صورة " + (i + 1) + " من " + y.name, r: p.w / p.h }));
  const vids = [...((M.clips || {})[y.id] || []).map(film => ({ film })), ...(y.youtube || []).map(u => ({ tube: ytId(u) })).filter(v => v.tube)];
  let list = set.map((p, i) => ({ photo: i, size: p.r > 1.25 ? "wide" : p.r < .8 ? "tall" : i % 7 === 3 ? "big" : "" }));
  vids.forEach((v, i) => list.splice(Math.min(list.length, i * 6), 0, { ...v, size: "big" }));
  if (!list.length) list = ["big", "", "tall", "", "wide", "", "", "big", "wide", "", "tall", "", "wide", "", "", "big", "", ""].map(size => ({ empty: true, size, vid: size === "big" }));
  const zone = el("div", "sand"), grid = el("div", "mosaic"), more = el("button", "btn light", "وريني الباقي"), row = el("div", "row film-stop");
  const tiles = list.map((x, i) => {
    const t = vars(el(x.photo === undefined ? "div" : "button", "tile " + x.size), { c: powder[i % 6], a: [-1.2, .9, -.6, 1.3, -.9][i % 5] + "deg" });
    if (x.empty) { const e = vars(el("div", "blank"), { p: papers[i % 5] }); e.append(doodle(x.vid ? "music" : ["camera", "balloon", "heart"][i % 3], x.vid ? 60 : 34), x.vid ? "مكان فيديو" : "مكان صورة"); t.append(e); }
    else if (x.film) { const v = el("video"); v.controls = v.playsInline = true; v.preload = "metadata"; v.src = x.film + "?v=" + M.v + "#t=0.5"; t.append(v); }
    else if (x.tube) {
      const b = el("button", "lcd-tube"); b.append(el("span", "playing", "شغّل")); b.setAttribute("aria-label", "شغّل الفيديو"); b.style.backgroundImage = `url(https://i.ytimg.com/vi/${x.tube}/hqdefault.jpg)`;
      b.onclick = () => { const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${x.tube}?autoplay=1`; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true; f.title = y.name; f.referrerPolicy = "strict-origin-when-cross-origin"; b.replaceWith(f); }; t.append(b);
    } else { const g = el("img"); g.loading = "lazy"; g.decoding = "async"; g.src = set[x.photo].src; g.alt = set[x.photo].alt; t.append(g); t.onclick = () => show(x.photo, set); }
    t.hidden = i >= STEP; grid.append(t); return t;
  });
  const reveal = () => { row.hidden = tiles.every(t => !t.hidden); };
  more.onclick = () => { tiles.filter(t => t.hidden).slice(0, STEP).forEach(t => { t.hidden = false; }); reveal(); };
  row.append(more); reveal(); zone.append(grid, row); return zone;
}
// التخرج: مسرح بيترمي عليه الكابات، وكاميرا الصور بتتحرك جواها، وبراويز السينيورز
const CAP = `<path d="M26 36V54Q50 68 74 54V36" fill="#36406F"/><path d="M50 8 96 28 50 48 4 28Z" fill="#15151B"/><path d="M50 28 86 37V54M81 54H91L89 68H83Z" fill="none"/>`;
const capSvg = cls => { const t = el("template"); t.innerHTML = `<svg class="${cls}" viewBox="0 0 100 74" fill="none" stroke="#FFD75E" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${CAP}</svg>`; return t.content.firstChild; };
function gradScene(o) {
  const b = el("button", "grad-scene"); b.setAttribute("aria-label", o.throwHint);
  const grad = (x, y, c, k, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-15 -62H15L27 0H-27Z" fill="${c}"/><path d="M0 -62V0M-6 -62 0 -46 6 -62"/>${k ? '<path d="M-15 -58-36 -88M15 -58 36 -90"/>' : '<path d="M-15 -58-34 -86M15 -58 34 -40"/><path d="M27 -44 45 -34 41 -27 23 -37Z" fill="#FBFAF4"/>'}<circle cy="-78" r="14" fill="#FFD9B0"/><path stroke="#232C57" stroke-width="2.6" d="M-6 -75Q0 -68 6 -75M-5 -82v1M5 -82v1"/></g>`;
  const cap = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-50 -37)" stroke="#FFD75E" stroke-width="4">${CAP}</g>`;
  const flags = Array.from({ length: 13 }, (_, i) => { const x = i * 62 + 12, y = 14 + Math.sin((i + .5) / 13 * Math.PI) * 26; return `<path stroke="none" fill="${powder[i % 6]}" d="M${x} ${y}h36l-18 30z"/>`; }).join("");
  const star = (x, y, s) => `<path stroke="#15151B" stroke-width="2" fill="#FFD75E" transform="translate(${x} ${y}) scale(${s * 1.25})" d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z"/>`;
  b.innerHTML = `<svg viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="none" stroke="#15151B" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-5 12Q400 72 805 12"/>${flags}
    ${star(70, 120, 1.3)}${star(200, 96, .8)}${star(330, 150, 1)}${star(505, 104, 1.2)}${star(640, 150, .8)}${star(735, 104, 1.4)}
    ${cap(250, 128, .56, -18)}${cap(400, 104, .68, 9)}${cap(560, 134, .52, 24)}${cap(130, 168, .46, 14)}${cap(680, 172, .48, -16)}
    <path d="M236 160 240 172M262 158 264 170M392 140V152M414 139 416 151M552 164 550 176M574 164 575 176"/>
    ${grad(210, 296, "#8F6BFF", 1)}${grad(305, 300, "#FF6FA3", 0)}${grad(400, 296, "#35C9DD", 1)}${grad(495, 300, "#5FCB4B", 0, -1)}${grad(590, 296, "#FF8A3D", 1)}${grad(110, 302, "#FF6FA3", 1)}${grad(690, 302, "#35C9DD", 1)}
    <path fill="#E9B878" d="M-5 298Q400 288 805 298V345H-5Z"/></g></svg>`;
  b.append(el("span", "throw", o.throwHint));
  b.onclick = () => {
    if (b.querySelectorAll(".flying").length > 60) return;
    const drop = (e, life) => { b.append(e); setTimeout(() => e.remove(), life); };
    for (let i = 0; i < 9; i++) drop(vars(capSvg("flying"), { x: 6 + i * 10.5 + Math.random() * 4 + "%", h: -(150 + Math.random() * 110) + "px", r: (Math.random() * 2 - 1) * 420 + "deg", d: Math.random() * .25 + "s" }), calm ? 900 : 2300);
    for (let i = 0; i < 26; i++) drop(vars(el("i", "confetti flying"), { x: Math.random() * 100 + "%", h: -(120 + Math.random() * 170) + "px", r: Math.random() * 900 + "deg", d: Math.random() * .4 + "s", c: powder[i % 6] }), calm ? 900 : 2500);
  };
  return b;
}
function bigCamera(y, title) {
  // نفس محرك الشرايط، بس الشريط جوه شاشة الكاميرا
  const strip = film({ id: y.id, name: title }, 0, y.name, ["cap", "heart", "camera"]).querySelector(".film"), f = films[films.length - 1]; f.own = true;
  const body = el("div", "bigcam"), lcd = el("div", "lcd"), view = el("div", "finder"), foot = el("div", "cam-foot"), keys = el("div", "cam-keys"), snap = el("button", "snap"), stop = el("button", "btn light", "وقّف");
  const top = el("div", "cam-top"); top.append(el("i", "shutter"), el("i", "flashlight"));
  view.append(el("b", "", "REC")); lcd.append(strip, view); snap.setAttribute("aria-label", "صوّر: افتح الصورة اللي في النص");
  snap.append(doodle("camera", 40), el("span", "", "صوّر!"));
  snap.onclick = () => {
    if (!calm) { lcd.classList.remove("flash"); void lcd.offsetWidth; lcd.classList.add("flash"); }
    const r = lcd.getBoundingClientRect(), mid = r.left + r.width / 2, hit = [...strip.querySelectorAll("button.frame")].find(c => { const q = c.getBoundingClientRect(); return q.left <= mid && q.right >= mid; });
    if (hit) setTimeout(() => hit.click(), calm ? 0 : 260);
  };
  stop.onclick = () => { f.off = !f.off; stop.textContent = f.off ? "شغّل" : "وقّف"; };
  keys.append(snap); if (!calm) keys.append(stop); foot.append(el("h3", "", title), keys); body.append(top, lcd, foot); return body;
}
function seniorWall(title) {
  const STEP = 24, set = (M.photos.seniors || []).map((p, i) => ({ src: p.src + "?v=" + M.v, alt: "صورة سينيور " + (i + 1) }));
  const box_ = el("div", "seniors"), wall = el("div", "senior-wall"), more = el("button", "btn light", "وريني الباقي"), row = el("div", "row film-stop");
  const cells = (set.length ? set : Array(12).fill(null)).map((p, i) => {
    const c = vars(el(p ? "button" : "div", "senior"), { a: [-2, 1.5, -1, 2.2][i % 4] + "deg", c: powder[i % 6] }), arch = el("span", "arch");
    if (p) { const g = el("img"); g.loading = "lazy"; g.decoding = "async"; g.src = p.src; g.alt = p.alt; arch.append(g); c.onclick = () => show(i, set); }
    else { const x = vars(el("div", "blank"), { p: papers[i % 5] }); x.append(doodle("smile", 40), "سينيور"); arch.append(x); }
    c.append(arch, capSvg("senior-cap")); c.hidden = i >= STEP; wall.append(c); return c;
  });
  const reveal = () => { row.hidden = cells.every(c => !c.hidden); };
  more.onclick = () => { cells.filter(c => c.hidden).slice(0, STEP).forEach(c => { c.hidden = false; }); reveal(); };
  row.append(more); reveal(); box_.append(el("h3", "gold", title), wall, row); return box_;
}
const mood = [["cat", "book", "smile"], ["coffee", "bug", "bolt"], ["laptop", "glasses", "bang"], ["bug", "coffee", "star"], ["cap", "heart", "spark"]];
C.years.forEach((y, yi) => {
  const s = el("section", "year" + (y.party ? " party" : "")), head = el("div", "year-top"), board = el("div", "board"), dd = y.doodles || mood[yi % 5];
  head.append(el("h2", "", y.name), doodle(dd[0], 78, "tilt"));
  const pics = M.photos[y.id] || [];
  if (y.reels) {
    const mid = midRow(y, 0), stop = el("button", "btn light", "وقّف الشرايط");
    s.append(head, rich("p", "year-text", y.text));
    y.reels.forEach((r, i) => { if (i === 1) s.append(mid); s.append(film(r, i, y.name, dd)); });
    stop.onclick = () => { filmsOff = !filmsOff; stop.textContent = filmsOff ? "شغّل الشرايط" : "وقّف الشرايط"; };
    if (!calm) { const row = el("div", "row film-stop"); row.append(stop); s.append(row); }
    // صور مشتركة في فولدر السنة نفسه (اختياري) بتظهر تحت الشريطين
    pics.forEach((p, i) => board.append(photo(p, i, y.name, frames[i % 5])));
    if (pics.length) s.append(board);
    return $("years").append(s);
  }
  if (y.chain) {
    const STEP = 24, set = [], list = el("div", "chain"), mid = midRow(y, 1), more = el("button", "btn light", "وريني الباقي"), row = el("div", "row film-stop");
    const nodes = (pics.length ? pics : Array(14).fill(null)).map((p, i) => {
      const n = el(p ? "button" : "div", "node"), foot = el("span", "node-foot"); foot.append(el("b", "", "[" + i + "]"), el("i", "", "next"));
      foot.setAttribute("aria-hidden", "true");
      if (p) {
        const g = el("img"); g.loading = "lazy"; g.decoding = "async"; g.src = p.src + "?v=" + M.v; g.alt = "صورة " + (i + 1) + " من " + y.name;
        set.push({ src: g.src, alt: g.alt }); n.append(g); n.onclick = () => show(i, set);
      } else { const x = vars(el("div", "blank"), { p: papers[i % 5] }); x.append(doodle(dd[i % 3], 38), "مكان صورة"); n.append(x); }
      n.append(foot); n.hidden = i >= STEP; list.append(n); return n;
    });
    const end = el("div", "node-null", "NULL"); end.setAttribute("aria-hidden", "true"); list.append(end);
    const reveal = () => { row.hidden = nodes.every(n => !n.hidden); end.hidden = !row.hidden; };
    more.onclick = () => { nodes.filter(n => n.hidden).slice(0, STEP).forEach(n => { n.hidden = false; }); reveal(); };
    row.append(more); reveal();
    s.append(head, rich("p", "year-text", y.text), mid, list, row);
    return $("years").append(s);
  }
  if (y.stage) {
    const night = el("div", "night"), reel_ = el("div", "reel event-reel"), vids = el("div");
    vids.append(el("h3", "gold", y.stage.videos), reel_); eventFilms.push({ v: { id: y.id, video: "", youtube: y.youtube, slots: 2 }, to: reel_ });
    night.append(gradScene(y.stage), bigCamera(y, y.stage.camera), seniorWall(y.stage.seniors), vids);
    s.classList.add("grad"); s.append(head, rich("p", "year-text", y.text), midRow(y, 2), night); return $("years").append(s);
  }
  if (y.desert) { s.classList.add("desert"); s.append(head, rich("p", "year-text", y.text), midRow(y, 1), desertScene(y.throwHint), mosaic(y)); return $("years").append(s); }
  if (y.cams) {
    s.append(head, rich("p", "year-text", y.text));
    y.cams.forEach((r, i) => { if (i === 1) s.append(midRow(y, 3)); s.append(camera(r, i)); });
    // صور عامة من فولدر السنة نفسه (اختياري)
    pics.forEach((p, i) => board.append(photo(p, i, y.name, frames[i % 5])));
    if (pics.length) s.append(board);
    if (y.ending) { const e = el("div", "rec"); e.append(el("b", "", "REC"), rich("span", "", y.ending)); s.append(e); }
    return $("years").append(s);
  }
  if (y.events) {
    let no = 0; s.append(head, rich("p", "year-text", y.text));
    if (y.agents) {
      const crew = el("div", "crew");
      y.agents.forEach((n, i) => crew.append(doodle(bots[i % 6], 62, i % 2 ? "" : "tilt"), vars(el("span", "tool", n), { p: papers[i % 5], a: tilt(i) })));
      s.append(crew);
    }
    y.events.forEach((v, i) => {
      if (i && i === y.events.length - 1) s.append(midRow(y, 2));
      if (i && (y.vibes || [])[i - 1]) s.append(vibe(y.vibes[i - 1], i - 1));
      const t = ticket(v, i, v.tag ? 0 : ++no);
      if (y.agents) { const side = el("div", "aside"); side.append(doodle(bots[(i * 2 + 1) % 6], 76), doodle(bots[(i * 2 + 4) % 6], 58, "tilt")); t.prepend(side); }
      s.append(t);
    });
    // صور عامة من فولدر السنة نفسه (اختياري)
    pics.forEach((p, i) => board.append(photo(p, i, y.name, frames[i % 5])));
    if (pics.length) s.append(board);
    return $("years").append(s);
  }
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
runFilms(); runCams();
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
const upload = src => { const v = el("video"); v.controls = v.playsInline = true; v.preload = "metadata"; v.src = src + "?v=" + M.v + "#t=0.5"; return v; };
const clip = (node, title, to = reel) => { const d = vars(el("div", "clip taped"), { a: [-1.5, 1.5, 1, -1][vi % 4] + "deg", t: ["#7DE9F4cc", "#FA9A95cc"][vi++ % 2] }); d.append(node, el("p", "", title)); to.append(d); };
const tube = (v, to) => {
  const id = (v.url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1]; if (!id) return;
  const b = el("button", "play"); b.append(el("span", "playing", "شغّل"));
  b.setAttribute("aria-label", "شغّل " + v.title); b.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  b.onclick = () => { const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true; f.title = v.title; f.referrerPolicy = "strict-origin-when-cross-origin"; b.replaceWith(f); };
  clip(b, v.title, to);
};
// تليفزيون قديم: زرار بيجيب فيديو عشوائي، وشرايط للي عايز يختار
(() => {
  const real = [...C.youtube.map(v => ({ tube: ytId(v.url), title: v.title })).filter(v => v.tube), ...M.videos.map(film => ({ film }))];
  const list = real.length ? real : Array.from({ length: 8 }, () => ({})), N = list.length, STEP = 12;
  const tv = el("div", "tv"), set = el("div", "tv-set"), lcd = el("div", "lcd"), osd = el("span", "osd"), snow = el("i", "snow"), side = el("div", "tv-side"), knobs = el("div", "cam-keys"), dice = el("button", "dice"), tapes = el("div", "tapes"), more = el("button", "btn light", "وريني الباقي"), row = el("div", "row film-stop");
  const back = tri("القناة السابقة", "M9 4 17 12 9 20"), next = tri("القناة التالية", "M15 4 7 12 15 20"); back.classList.add("line"); next.classList.add("line");
  let cur = 0, bag = [];
  const name = i => list[i].title || "شريط " + (i + 1);
  const view = (i, go) => {
    const x = list[i];
    if (x.film) { const v = upload(x.film); if (go) v.play().catch(() => {}); return v; }
    if (x.tube) {
      const frame = () => { const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${x.tube}?autoplay=1`; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true; f.title = name(i); f.referrerPolicy = "strict-origin-when-cross-origin"; return f; };
      if (go) return frame();
      const b = el("button", "lcd-tube"); b.append(el("span", "playing", "شغّل")); b.setAttribute("aria-label", "شغّل " + name(i)); b.style.backgroundImage = `url(https://i.ytimg.com/vi/${x.tube}/hqdefault.jpg)`; b.onclick = () => b.replaceWith(frame()); return b;
    }
    const e = vars(el("div", "blank"), { p: papers[i % 5] }); e.append(doodle(["laugh", "cat", "music", "bang"][i % 4], 92), "مكان فيديو"); return e;
  };
  const cases = list.map((_, i) => {
    const b = vars(el("button", "tape"), { a: tilt(i), c: powder[i % 6] }), tag = el("span", "tape-tag", name(i)); b.append(tag, el("span", "reels")); b.setAttribute("aria-label", "شغّل " + name(i));
    b.onclick = () => { tune(i, true); set.scrollIntoView({ block: "center" }); }; b.hidden = i >= STEP; tapes.append(b); return b;
  });
  const reveal = () => { row.hidden = cases.every(c => !c.hidden); };
  function tune(i, go) {
    cur = (i + N) % N; const old = lcd.firstChild; if (old && old !== snow) { if (old.pause) old.pause(); old.remove(); }
    lcd.prepend(view(cur, go)); osd.textContent = "CH " + String(cur + 1).padStart(2, "0");
    cases.forEach((c, k) => { c.classList.toggle("on", k === cur); if (k === cur) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current"); });
    if (go && !calm) { snow.classList.remove("go"); void snow.offsetWidth; snow.classList.add("go"); }
  }
  // كل الفيديوهات بتيجي مرة قبل ما أي واحد يتكرر
  dice.onclick = () => {
    if (!bag.length) bag = list.map((_, i) => i).filter(i => i !== cur || N === 1).sort(() => Math.random() - .5);
    let n = bag.pop(); if (n === cur && bag.length) n = bag.pop(); tune(n, true);
  };
  back.onclick = () => tune(cur - 1, true); next.onclick = () => tune(cur + 1, true);
  more.onclick = () => { cases.filter(c => c.hidden).slice(0, STEP).forEach(c => { c.hidden = false; }); reveal(); };
  dice.innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="8" y="8" width="44" height="44" rx="10" fill="#fff" stroke="#15151B" stroke-width="4"/><g fill="#15151B"><circle cx="20" cy="20" r="4.4"/><circle cx="40" cy="20" r="4.4"/><circle cx="30" cy="30" r="4.4"/><circle cx="20" cy="40" r="4.4"/><circle cx="40" cy="40" r="4.4"/></g></svg>';
  dice.append(el("span", "", "فاجئني!"));
  const ant = el("template"); ant.innerHTML = '<svg class="antenna" viewBox="0 0 200 90" fill="none" stroke="#15151B" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M92 88 44 14M108 88 166 8"/><circle cx="42" cy="12" r="8" fill="#FF6FA3"/><circle cx="168" cy="9" r="8" fill="#35C9DD"/><path d="M66 90Q100 58 134 90Z" fill="#15151B"/></svg>';
  lcd.append(snow, osd); knobs.append(back, next); side.append(dice, knobs, el("span", "grille")); set.append(ant.content.firstChild, lcd, side); row.append(more); tv.append(set, tapes, row); reveal(); tune(0, false);
  const head = el("div", "year-top"); head.append(el("h2", "", C.videosHeading), doodle("laugh", 78, "tilt"));
  $("videos").append(head, rich("p", "year-text", C.videosText), tv);
})();
// فيديوهات الأكتيفيتيز
eventFilms.forEach(({ v, to }) => {
  if (v.video) tube({ url: v.video, title: "" }, to);
  (v.youtube || []).forEach(url => tube({ url, title: "" }, to));
  ((M.clips || {})[v.id] || []).forEach(src => clip(upload(src), "", to));
  if (!to.children.length && "video" in v) for (let k = 0; k < (v.slots || 1); k++) { const p = el("div", "play"); p.append(el("span", "playing", "مكان فيديو")); clip(p, "", to); }
  if (!to.children.length) to.remove();
});

const list = (id, heading, d, items) => { if (!items.length) return $(id).remove(); const u = el("ul"), h = el("div", "year-top"); h.append(el("h2", "", heading), doodle(d, 74, "tilt")); u.append(...items); $(id).append(h, u); };
list("jokes", C.jokesHeading, "bang", C.jokes.map((j, i) => vars(rich("li", "", j), { a: tilt(i) })));
// حيطة الميمز
if (C.memes) (() => {
  const W = C.memes, root = $("memes"), pics = M.photos.memes || [], cork = el("div", "cork"), more = el("button", "btn light", "وريني الباقي"), row = el("div", "row film-stop"), chats = el("div", "chats"), wins = el("ul", "gala");
  const head = el("div", "year-top"); head.append(el("h2", "", W.heading), doodle("laugh", 78, "tilt"));
  // البورد: كل حاجة متعلقة بدبوس، والأنواع متبدلة ورا بعض
  const pin = (e, i) => { e.classList.add("pinned"); return vars(e, { a: [-4, 3, -2, 5, -5, 2, 4, -3][i % 8] + "deg", pin: powder[i % 6] }); };
  const says = (W.doctors || []).map((d, i) => {
    const b = el("button", "quote guess"), inner = el("span", "flip"), front = el("span", "side front"), back = el("span", "side back"); b.style.setProperty("--p", papers[i % 5]);
    front.append(el("small", "", "الدكتور قال:"), el("strong", "", "«" + d.said + "»")); back.append(el("small", "", "اللي حصل:"), rich("span", "", d.truth)); back.setAttribute("aria-hidden", "true");
    inner.append(front, back); b.append(inner); b.setAttribute("aria-expanded", "false");
    b.onclick = () => { const open = b.classList.toggle("open"); b.setAttribute("aria-expanded", open); back.setAttribute("aria-hidden", !open); front.setAttribute("aria-hidden", open); }; return b;
  });
  const subs = (W.subjects || []).map(x => { const e = el("div", "subject"); e.append(el("strong", "", x.name), rich("span", "", x.text)); return e; });
  const signs = (W.signs || []).map(x => { const e = el("div", "notice"); e.append(el("strong", "", x.title), rich("span", "", x.text)); return e; });
  const shots = pics.length ? pics.map((p, i) => photo(p, i, W.heading, "polaroid")) : [1, 1.3, .8, 1.2].map((r, i) => blank(r, i + 2, "polaroid", ["laugh", "cat", "bang", "glasses"][i]));
  const faces_ = ["laugh", "coffee", "cat", "bug", "glasses", "bang", "bolt", "book"], FIRST = 8; let k = 0;
  for (let i = 0; i < Math.max(says.length, subs.length, signs.length, Math.min(FIRST, shots.length)); i++) {
    [says[i], shots[i], subs[i], signs[i]].forEach(e => { if (e) cork.append(pin(e, k++)); });
    const word = (W.stickers || [])[i]; if (word) cork.append(vars(el("span", "word", word), { c: powder[(i + 2) % 6], a: tilt(i + 1) }));
    if (i < 6) cork.append(doodle(faces_[i], 74, "die"), ...(i < 4 ? [doodle(faces_[i + 4], 60, "die")] : []));
  }
  const rest = shots.slice(FIRST); rest.forEach(e => { e.hidden = true; cork.append(pin(e, k++)); });
  const reveal = () => { row.hidden = rest.every(e => !e.hidden); }; reveal(); row.append(more);
  more.onclick = () => { rest.filter(e => e.hidden).slice(0, 12).forEach(e => { e.hidden = false; }); reveal(); };
  W.chats.forEach((c, i) => {
    const phone = vars(el("div", "chat taped"), { a: [-2, 1.5, -1][i % 3] + "deg", t: ["#FA9A95cc", "#7DE9F4cc", "#FFC476cc"][i % 3] }); phone.append(el("strong", "chat-name", c.group));
    c.messages.forEach((m, k) => {
      const b = el("div", "msg" + (m.me ? " me" : ""));
      if (!m.me && m.from && (k === 0 || c.messages[k - 1].me || c.messages[k - 1].from !== m.from)) b.append(el("small", "", m.from));
      b.append(rich("span", "", m.text)); phone.append(b);
    });
    chats.append(phone);
  });
  // حفلة الجوايز: الظرف بيتفتح ويطلع منه اسم الفايز
  W.awards.forEach((a, i) => {
    const l = vars(el("li"), { c: powder[i % 6], p: papers[i % 5] }), b = el("button", "prize"), win = el("span", "win"), front = el("span", "prize-front"), hint = el("span", "prize-hint", "والفايز هو..."), why = el("span", "prize-why", a.why || "مبروك!"), seal = el("i", "seal");
    seal.append(doodle("star", 26)); win.append(el("small", "", "الفايز"), el("strong", "", a.winner)); win.setAttribute("aria-hidden", "true"); why.setAttribute("aria-hidden", "true"); front.append(hint, why);
    b.append(el("i", "prize-back"), win, front, el("i", "flap"), seal); b.setAttribute("aria-expanded", "false");
    b.onclick = () => {
      const open = b.classList.toggle("open"); b.setAttribute("aria-expanded", open); [win, why].forEach(e => e.setAttribute("aria-hidden", !open)); hint.setAttribute("aria-hidden", open);
      if (open && !calm) for (let k = 0; k < 18; k++) { const f = vars(el("i", "confetti burst"), { x: (Math.random() - .5) * 230 + "px", y: -(60 + Math.random() * 150) + "px", r: Math.random() * 700 + "deg", c: powder[k % 6] }); l.append(f); setTimeout(() => f.remove(), 1500); }
    };
    const medal = el("span", "medal"); medal.append(doodle(D[a.icon] ? a.icon : "cup", 58));
    l.append(el("h3", "", a.title), medal, b); wins.append(l);
  });
  root.append(head, rich("p", "year-text", W.text), cork, row);
  if (W.chats.length) root.append(chats);
  if (W.awards.length) {
    const top = el("div", "year-top gala-top"); top.append(el("h2", "", W.awardsHeading), doodle("cup", 96, "tilt")); root.append(top);
    if (W.awardsText) root.append(rich("p", "year-text", W.awardsText));
    root.append(wins);
  }
})();

// وإحنا صغيرين: كل صورة بتتقلب وتوري الاسم وشكله دلوقتي
if (C.kids) (() => {
  const K = C.kids, root = $("people"), STEP = 18, real = M.photos.kids || [], set = [];
  const pics = real.length ? real : Array.from({ length: 8 }, () => ({}));
  const nowPics = new Map((M.photos.people || []).filter(p => p.name).map(p => [LOCK.clean(p.name), p]));
  // اسم زي IMG_2031 أو WhatsApp Image مش اسم حد
  const nameOf = p => p.name && !/\d{3,}|whatsapp|screenshot|^(img|image|photo|dsc)\b/i.test(p.name) ? p.name.trim() : "";
  const pic = (p, alt) => { const m = el("img"); m.loading = "lazy"; m.decoding = "async"; m.src = p.src + "?v=" + M.v; m.alt = alt; return m; };
  const head = el("div", "year-top"), page = el("div", "kid-page"), wall = el("ul", "kid-wall"), row = el("div", "row film-stop"), more = el("button", "btn light", "وريني الباقي");
  head.append(el("h2", "", K.heading), doodle("balloon", 84, "tilt"));
  const art = el("template"); art.innerHTML = `<svg class="crayon" viewBox="0 0 600 190" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g stroke="#FFB21F"><circle cx="70" cy="52" r="25"/><path d="M58 40 84 66M54 52 74 70M70 34 90 52M70 12V3M70 101v-9M30 52H20M120 52h-9M42 24l-7-7M98 80l7 7M98 24l7-7M42 80l-7 7"/></g>
    <g stroke="#4FA8E8"><path d="M175 46q-4-22 18-22 10-17 28-5 22-6 22 14 14 12-4 18h-56q-14 4-8-5z"/><path d="M190 42q12-8 22 0t22-2"/></g>
    <g stroke="#E8506B"><path d="M268 92 325 44 384 90"/><path d="M280 88V165H372V87"/><path d="M314 165v-36h25v36"/></g><path stroke="#4FA8E8" d="M290 102h20v18H290ZM347 102h17v18H347Z"/><path stroke="#8F6BFF" d="M352 63V44h14v31"/>
    <g stroke="#15151B"><circle cx="438" cy="106" r="13"/><path d="M438 119v28M438 128l-19-9M438 128l20-12M438 147l-11 20M438 147l12 20M433 104h.1M443 104h.1M432 110q6 6 12 0"/></g>
    <g stroke="#FF6FA3"><circle cx="488" cy="112" r="12"/><path d="M488 124 472 152H504ZM488 130l-20-10M488 130l21-8M481 152v15M496 152v15M478 104l-9-9M498 104l9-9M484 110h.1M492 110h.1M483 115q5 5 10 0"/></g>
    <g stroke="#8F6BFF"><path d="M548 16 574 44 548 78 524 44ZM548 16V78M524 44H574"/><path d="M548 78Q530 96 512 118"/></g>
    <g stroke="#5FCB4B"><path d="M8 172q9-15 16 0 8-17 17 0 8-14 17 0 9-18 17 0 8-14 17 0 9-16 17 0 8-14 17 0 9-18 17 0 8-13 17 0 9-17 17 0 8-14 17 0 9-16 17 0 8-14 17 0 9-18 17 0 8-13 17 0 9-17 17 0 8-14 17 0 9-16 17 0 8-14 17 0 9-18 17 0 8-13 17 0 9-17 17 0 8-14 17 0 9-16 17 0 8-14 17 0 9-18 17 0 8-13 17 0 9-17 17 0 8-14 17 0 9-16 17 0 8-14 17 0 9-18 17 0 8-13 17 0 9-17 17 0 8-14 17 0"/></g></svg>`;
  const cards = pics.map((p, i) => {
    const l = vars(el("li"), { a: tilt(i), p: papers[(i + 1) % 5] }), b = el("button", "kid"), inner = el("span", "flip"), front = el("span", "side front"), back = el("span", "side back"), name = nameOf(p), then = p.src && pic(p, "صورة قديمة رقم " + (i + 1));
    const empty = d => { const e = el("span", "kid-blank"); e.append(doodle(d, 64)); return e; };
    front.append(then || empty(["smile", "cat", "ball", "star"][i % 4]), el("strong", "", p.src ? "مين ده؟" : "مكان صورة"));
    const now_ = name && nowPics.get(LOCK.clean(name));
    back.append(now_ ? pic(now_, name + " دلوقتي") : empty("cap"), el("strong", "", name || (p.src ? "محدش كتب الاسم!" : "الاسم هنا"))); back.setAttribute("aria-hidden", "true");
    inner.append(front, back); b.append(inner); b.setAttribute("aria-expanded", "false");
    b.onclick = () => { const o = b.classList.toggle("open"); b.setAttribute("aria-expanded", o); back.setAttribute("aria-hidden", !o); front.setAttribute("aria-hidden", o); };
    l.append(b);
    if (then) { const n = set.push(then) - 1, z = el("button", "kid-zoom"); z.setAttribute("aria-label", "كبّر الصورة رقم " + (i + 1)); z.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#15151B" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>'; z.onclick = () => show(n, set); l.append(z); }
    l.hidden = i >= STEP; wall.append(l); return l;
  });
  const reveal = () => { row.hidden = cards.every(x => !x.hidden); };
  more.onclick = () => { cards.filter(x => x.hidden).slice(0, STEP).forEach(x => { x.hidden = false; }); reveal(); }; reveal(); row.append(more);
  page.append(art.content.firstChild, el("p", "kid-hint", K.hint), wall, row, rich("p", "kid-end", K.ending));
  root.append(head, rich("p", "year-text", K.text), page);
})();

// هنبقى فين بعد 5 سنين؟
if (C.future) (() => {
  const F = C.future, root = $("future"), list = (M.future || []).length ? M.future : F.samples;
  const [yy, mm, dd] = F.openOn.split("-").map(Number), due = new Date(yy, mm - 1, dd), days = Math.ceil((due - new Date()) / 864e5), done = days <= 0;
  const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? n + " " + few : n + " " + many;
  const years = Math.floor(days / 365.25), months = Math.floor((days - years * 365.25) / 30.44);
  const left = [years && count(years, "سنة", "سنتين", "سنين", "سنة"), months && count(months, "شهر", "شهرين", "شهور", "شهر"), !years && !months && count(days, "يوم واحد", "يومين", "أيام", "يوم")].filter(Boolean).join(" و");
  const head = el("div", "year-top"); head.append(el("h2", "", done ? F.afterHeading : F.heading), doodle("ball", 80, "tilt"));
  // العداد بيلف، وبعدين الآلة بتطبع تذكرة لواحد من الدفعة
  const mach = el("div", "machine"), body = el("div", "mach-body"), count_ = el("div", "odo"), lever = el("button", "lever"), slot = el("div", "slot"), out = el("div", "printed"), hold = el("div", "ticket-hold"), chips = el("div", "riders"), more = el("button", "btn light", "وريني الباقي");
  const art = el("template"); art.innerHTML = `<svg class="dome" viewBox="0 0 320 190" fill="none" stroke="#15151B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path fill="#DDF6FC" d="M22 188V160a138 138 0 0 1 276 0v28Z"/>
    <g class="swirl" stroke="#8F6BFF" stroke-width="4"><path stroke-dasharray="26 15" d="M160 62a56 56 0 1 1-.1 0Z"/><path stroke="#35C9DD" stroke-dasharray="40 20" d="M160 50a68 68 0 1 1-.1 0Z"/></g>
    <circle cx="160" cy="118" r="46" fill="#fff"/><path d="M160 80v8M160 148v8M122 118h8M190 118h8"/><path class="hand h1" d="M160 118V92"/><path class="hand h2" stroke="#E0483E" d="M160 118h20"/><circle cx="160" cy="118" r="3" fill="#15151B"/>
    <path stroke="#fff" stroke-width="8" d="M52 132q10-48 52-72"/><path d="M160 21V9"/><circle class="tip" cx="160" cy="7" r="6" fill="#FF6FA3"/></svg>`;
  const digits = [0, 1, 2, 3].map(() => { const d = el("b"); count_.append(d); return d; }), set = y => String(y).split("").forEach((n, i) => { digits[i].textContent = n; });
  set(F.from); count_.setAttribute("aria-hidden", "true"); out.setAttribute("aria-live", "polite");
  lever.append(el("i", "stick"), el("span", "", F.lever));
  const bulbs = el("div", "bulbs"); for (let i = 0; i < 7; i++) bulbs.append(vars(el("i"), { c: powder[i % 6], d: i * .12 + "s" }));
  let busy = 0, bag = [], seen = 0, STEP_ = 18;
  const names = list.map((p, i) => { const b = vars(el("button", "rider", p.name), { p: papers[i % 5] }); b.hidden = i >= STEP_; b.onclick = () => { travel(i); mach.scrollIntoView({ block: "start" }); }; chips.append(b); return b; });
  const ticket = i => {
    const t = vars(el("div", "boarding"), { p: papers[i % 5] }), trip = el("div", "trip"), stamp = el("span", "stamp", "وصل بالسلامة");
    trip.append(el("b", "", F.from), el("i", "", ""), el("b", "", yy)); t.append(trip, el("small", "", "المسافر"), el("strong", "", list[i].name), el("p", "", list[i].text), stamp); return t;
  };
  function travel(i) {
    const me = ++busy; mach.style.minHeight = mach.offsetHeight + "px"; hold.classList.remove("out"); mach.classList.add("go");
    const land = () => {
      if (me !== busy) return; mach.classList.remove("go"); set(yy); out.replaceChildren(ticket(i)); void hold.offsetWidth; hold.classList.add("out"); setTimeout(() => { if (me === busy) mach.style.minHeight = ""; }, 1000);
      names.forEach((n, k) => { if (k === i) { n.classList.add("met"); n.setAttribute("aria-current", "true"); } else n.removeAttribute("aria-current"); });
    };
    if (calm) return land();
    const t = setInterval(() => { if (me !== busy) return clearInterval(t); set(1950 + Math.floor(Math.random() * 149)); }, 70);
    setTimeout(() => { clearInterval(t); land(); }, 1500);
  }
  // كل الدفعة بتسافر مرة قبل ما حد يتكرر
  lever.onclick = () => { if (!bag.length) bag = list.map((_, i) => i).sort(() => Math.random() - .5); if (bag.length > 1 && bag[bag.length - 1] === seen) bag.unshift(bag.pop()); seen = bag.pop(); travel(seen); };
  const reveal = () => { more.hidden = names.every(c => !c.hidden); };
  more.onclick = () => { names.filter(c => c.hidden).slice(0, STEP_ * 2).forEach(c => { c.hidden = false; }); reveal(); }; reveal();
  hold.append(out); body.append(bulbs, count_, slot); mach.append(art.content.firstChild, body, lever, hold);
  const row = el("div", "row"); row.append(more);
  root.append(head, rich("p", "year-text", done ? F.afterText : F.text), mach, el("p", "pick", F.pick), chips, row);
  if (!done) root.append(rich("p", "timer", "هنوصل " + yy + " بجد بعد ==" + left + "=="));
})();

// الخاتمة
(() => {
  const E = C.end, root = $("end"), road = el("ol", "recap"), note = el("div", "closing taped"), box_ = el("div", "vows"), last = rich("p", "vowed", E.vowed), r1 = el("div", "row");
  r1.append(...["star", "cap", "star"].map((n, i) => doodle(n, i === 1 ? 110 : 60)));
  E.recap.forEach((x, i) => { const l = vars(el("li"), { c: powder[i % 6], p: papers[i % 5], a: tilt(i) }), ic = el("span", "recap-icon"); ic.append(doodle(D[x.icon] ? x.icon : "star", 46)); l.append(ic, el("strong", "", x.when), rich("span", "recap-text", x.text)); road.append(l); });
  E.letter.forEach(t => note.append(rich("p", "", t))); vars(note, { a: "-1deg", t: "#FA9A95cc" });
  const all_ = E.vows.map(t => {
    const b = el("button", "vow"), tick = el("i", "vow-box"); tick.innerHTML = '<svg viewBox="0 0 40 40" fill="none" stroke="#E0483E" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21 17 31 35 5"/></svg>';
    b.append(tick, el("span", "", t)); b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      const done = all_.every(v => v.getAttribute("aria-pressed") === "true"), fresh = done && !box_.classList.contains("done"); box_.classList.toggle("done", done); last.setAttribute("aria-hidden", !done);
      if (fresh && !calm) for (let k = 0; k < 40; k++) { const f = vars(el("i", "confetti burst"), { x: (Math.random() - .5) * 340 + "px", y: -(80 + Math.random() * 260) + "px", r: Math.random() * 800 + "deg", c: powder[k % 6] }); box_.append(f); setTimeout(() => f.remove(), 1500); }
    };
    return b;
  });
  last.setAttribute("aria-hidden", "true"); last.setAttribute("role", "status"); box_.append(el("h3", "", E.vowsHeading), ...all_, last);
  root.append(r1, el("h2", "", E.heading), road, note, box_);
  if (E.refer) {
    const X = E.refer, card = el("div", "refer"), who = el("div", "refer-who"), id = el("div"), keys = el("div", "refer-keys"), yes = el("button", "btn", X.yes), no = el("button", "btn light", X.no[0]), msg = el("p", "refer-done"); let n = 0;
    msg.setAttribute("role", "status"); id.append(el("strong", "", X.from), el("span", "", X.role)); who.append(doodle("glasses", 50), id); keys.append(yes, no);
    const agree = () => {
      keys.remove(); msg.append(...rich("p", "", X.done).childNodes); card.classList.add("agreed"); msg.tabIndex = -1; msg.focus({ preventScroll: true });
      if (!calm) for (let k = 0; k < 24; k++) { const f = vars(el("i", "confetti burst"), { x: (Math.random() - .5) * 300 + "px", y: -(60 + Math.random() * 200) + "px", r: Math.random() * 800 + "deg", c: powder[k % 6] }); card.append(f); setTimeout(() => f.remove(), 1500); }
    };
    yes.onclick = agree;
    no.onclick = () => { if (n === X.no.length - 1) return agree(); no.textContent = X.no[++n]; yes.style.setProperty("--grow", 1 + n * .07); no.classList.remove("nope"); void no.offsetWidth; no.classList.add("nope"); };
    card.append(el("span", "refer-tag", X.tag), who, rich("p", "", X.text), keys, msg); root.append(card);
  }
  // توقيع صاحبة الصفحة
  if (E.credit) {
    const sign = el("div", "credit"), words = el("p"); sign.innerHTML = `<svg class="me-art" viewBox="0 0 262 204" stroke="#15151B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">
      <g class="nour"><g class="nour-arm"><path stroke-width="11.500" d="M20 80 5 67M20 78 13 58M22 78 25 56M24 80 36 61M24 86 42 78"/><circle cx="22" cy="84" r="11" fill="#FFDCC4"/><path stroke="#FFDCC4" stroke-width="5.400" d="M20 80 5 67M20 78 13 58M22 78 25 56M24 80 36 61M24 86 42 78"/><path fill="#33323D" d="M9 95 35 90Q42 122 68 138L58 178Q14 152 9 95Z"/></g>
      <path fill="#33323D" d="M30 201Q32 138 74 120H116Q158 138 160 201Z"/>
      <path fill="#A3213F" d="M74 108Q64 152 74 201H113Q122 152 116 108Z"/>
      <path fill="#A3213F" d="M95 17Q50 19 51 70Q52 112 95 126Q138 112 139 70Q140 19 95 17Z"/>
      <path fill="#FFDCC4" d="M95 41Q66 42 67 73Q69 105 95 108Q121 105 123 73Q124 42 95 41Z"/>
      <path stroke="#6E1229" stroke-width="2.6" d="M58 88Q66 112 88 119M132 88Q126 108 112 116M84 140Q82 165 87 190"/>
      <g class="nour-specs" stroke-width="1.9"><path fill="#C9DDE8" d="M68 31Q69 25 79 24.500 89 24 89.500 29 89 39 79 39.500 69 40 68 31ZM100.500 29Q101 24 111 24.500 121 25 122 31 121 40 111 39.500 101 39 100.500 29Z"/><path d="M89.500 29Q95 25.500 100.500 29"/><path stroke="#fff" d="M74 34 80 28M106 34 112 28"/></g>
      <path stroke-width="2.6" d="M76 62Q82 57 88 61M102 61Q108 57 114 62"/>
      <g fill="#4A2A1B" stroke="none"><ellipse cx="83" cy="72" rx="4" ry="5"/><circle cx="84.500" cy="70" r="1.500" fill="#fff"/><g class="nour-eye"><ellipse cx="107" cy="72" rx="4" ry="5"/><circle cx="108.500" cy="70" r="1.500" fill="#fff"/></g></g><path class="nour-wink" stroke-width="3" d="M100 74Q107 67 114 74M113 73 117 71"/>
      <g fill="#F7A08F" stroke="none" opacity=".75"><ellipse cx="75" cy="83" rx="5.500" ry="3.500"/><ellipse cx="115" cy="83" rx="5.500" ry="3.500"/></g>
      <path fill="#fff" stroke-width="2.8" d="M85 86Q95 90 105 86 103 97 95 97 87 97 85 86Z"/>
      <path stroke-width="2.8" d="M52 201Q50 178 58 162M138 201Q140 178 132 162"/>
      <g class="nour-cap"><path fill="#2B2B36" d="M61 14V37Q95 25 129 37V14Z"/><path fill="#36406F" d="M95-14 154 8 95 28 36 8Z"/><path stroke="#FFD21F" stroke-width="3" d="M95 7Q122 8 143 14V36"/><path fill="#FFD21F" stroke-width="2.4" d="M138 35H148L150 53H136Z"/><circle cx="95" cy="7" r="3.500" fill="#FFD21F" stroke="none"/></g></g>
      <g class="kitty"><g fill="#1B1B22"><path class="cat-tail" fill="none" stroke-width="10" d="M232 194Q256 190 250 168 246 154 254 146"/><path d="M190 201Q184 162 200 142H222Q240 162 235 201Z"/><path d="M185 116 187 92 202 103Q211 100 220 103L235 92 237 116Q241 146 211 147 181 146 185 116Z"/></g>
      <g fill="#F7A0B8" stroke="none"><path d="M190 99 191 108 197 104ZM232 99 231 108 225 104Z"/></g>
      <g class="cat-eyes" stroke="none"><ellipse cx="200" cy="122" rx="7" ry="7.500" fill="#FFE04A"/><ellipse cx="222" cy="122" rx="7" ry="7.500" fill="#FFE04A"/><ellipse cx="200" cy="122" rx="2.200" ry="6" fill="#15151B"/><ellipse cx="222" cy="122" rx="2.200" ry="6" fill="#15151B"/></g>
      <path fill="#F7A0B8" stroke="none" d="M208 131H214L211 134.500Z"/><path stroke="#FBFAF4" stroke-width="1.800" d="M211 135Q208 140 204 137M211 135Q214 140 218 137"/><path stroke-width="1.800" d="M184 130 172 127M184 135 173 137M238 130 250 127M238 135 249 137"/><path stroke="#5A5A68" stroke-width="2" d="M205 201V187M218 201V187"/></g>
    </svg>`;
    words.append(el("strong", "", E.credit.name), el("span", "", E.credit.line)); sign.append(words); root.append(sign);
    const me_ = el("button", "me-btn"); me_.setAttribute("aria-label", "خلّي نور تحتفل"); sign.prepend(me_); me_.append(sign.querySelector(".me-art")); let off;
    me_.onclick = () => {
      clearTimeout(off); me_.classList.remove("cheer"); void me_.offsetWidth; me_.classList.add("cheer"); off = setTimeout(() => me_.classList.remove("cheer"), 3400);
      if (!calm) for (let k = 0; k < 26; k++) { const f = vars(el("i", "confetti burst"), { x: (Math.random() - .5) * 280 + "px", y: -(70 + Math.random() * 170) + "px", r: Math.random() * 800 + "deg", c: powder[k % 6] }); sign.append(f); setTimeout(() => f.remove(), 1500); }
    };
  }
})();

// حفلة الأضواء: بتشتغل لما حد يدوس على الهودي، وبتطفي لوحدها. كلها على canvas واحد عشان تفضل خفيفة
const lightShow = (() => {
  const LEN = 5.4, clamp = v => Math.min(1, Math.max(0, v)); let cv, cheer, end, raf;
  const stop = () => { clearTimeout(end); cancelAnimationFrame(raf); if (cv) { cv.remove(); cheer.remove(); cv = null; } $("wear").classList.remove("glow"); };
  // هالة كل لون بتترسم مرة واحدة وبعدين بتتنسخ
  const halos = {}, halo = col => halos[col] || (halos[col] = (() => { const h = el("canvas"), x = h.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); h.width = h.height = 128; g.addColorStop(0, "#fff"); g.addColorStop(.14, col); g.addColorStop(.45, col + "66"); g.addColorStop(1, col + "00"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return h; })());
  return () => {
    stop(); cv = el("canvas", "lightshow"); cv.setAttribute("aria-hidden", "true"); cheer = el("b", "ls-cheer" + (calm ? " still" : ""), C.sunCheer); cheer.setAttribute("role", "status");
    document.querySelector("header.hero").prepend(cv, cheer); $("wear").classList.add("glow");
    const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(1.5, devicePixelRatio || 1), g = cv.getContext("2d"); cv.width = W * k; cv.height = H * k;
    const wire = x => 24 + 56 * Math.abs(Math.sin(x / W * Math.PI * 2)), n = W < 620 ? 11 : 19, L = Math.hypot(W, H) * .95;
    const beams = [[.08, -34, 26], [.36, 22, -30], [.64, -22, 30], [.92, 34, -26]].map(([x, a, b], i) => { const col = powder[i], f = g.createLinearGradient(0, 0, 0, L); f.addColorStop(0, col + "b0"); f.addColorStop(1, col + "00"); return { x: x * W, a: a * Math.PI / 180, b: b * Math.PI / 180, f }; });
    const bits = calm ? [] : Array.from({ length: 70 }, (_, i) => { const l = i % 2; return { x: l ? -10 : W + 10, y: H + 10, vx: (l ? 1 : -1) * W * (.25 + Math.random() * 1.15), vy: -H * (1.15 + Math.random() * .95), r: Math.random() * 6, w: Math.random() * 12 - 6, c: powder[i % 6], at: 1.2 + Math.random() * .7 }; });
    const paint = (t, dt) => {
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); const fade = clamp(t / .35) * clamp((LEN - t) / .6);
      g.globalAlpha = fade * .72; g.fillStyle = "#1B2358"; g.fillRect(0, 0, W, H);
      beams.forEach((m, i) => { const u = t - .55 - i * .12; if (u <= 0) return; g.save(); g.globalAlpha = fade * clamp(u / .4) * .75; g.translate(m.x, -H * .05); g.rotate(m.a + (m.b - m.a) * (1 - Math.cos(u * 1.5)) / 2); g.fillStyle = m.f; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(L * .17, L); g.lineTo(-L * .17, L); g.fill(); g.restore(); });
      g.globalAlpha = fade; g.strokeStyle = "#0E1430"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, wire(x)); g.stroke();
      for (let i = 0; i < n; i++) {
        const x = (i + .5) / n * W, y = wire(x) + 12, on = clamp((t - .45 - i * .9 / n) / .15), col = powder[i % 6];
        if (on) { g.globalAlpha = fade * on * (.8 + .2 * Math.sin(t * 5 + i * 1.7)); g.drawImage(halo(col), x - 46, y - 46, 92, 92); }
        g.globalAlpha = fade; g.fillStyle = "#0E1430"; g.fillRect(x - 4, y - 17, 8, 8); g.fillStyle = on ? col : "#4A5078"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, 8, 11, 0, 0, 7); g.fill(); g.stroke();
        if (on) { g.fillStyle = "#ffffffd0"; g.beginPath(); g.ellipse(x - 2, y - 3, 3.4, 5, 0, 0, 7); g.fill(); }
      }
      bits.forEach(p => { if (t < p.at) return; p.vx *= 1 - 1.5 * dt; p.vy += (H * 1.5 - p.vy * 1.1) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 1.7)); g.fillStyle = p.c; g.fillRect(-5, -7, 10, 14); g.restore(); });
    };
    if (calm) { paint(3, 0); end = setTimeout(stop, 4500); return; }
    const t0 = performance.now(); let last = t0;
    const tick = now => { const t = Math.max(0, now - t0) / 1000; if (t >= LEN) return stop(); paint(t, Math.min(.05, Math.max(0, now - last) / 1000)); last = now; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); end = setTimeout(stop, LEN * 1000 + 300);
  };
})();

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
  // t: صفر يعني QR، وواحد يعني شمس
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
  // الضهر هو اللي باين. الدوسة بتلف الهودي، والـ QR اللي قدام بيتحول لشمس
  let wait;
  $("sun").onclick = () => {
    const front = $("sun").classList.toggle("flipped"); clearTimeout(wait); lightShow(); if (still) return;
    if (front) { t = goal = 0; draw(); wait = setTimeout(() => go(1), 1300); }
  };
})();
