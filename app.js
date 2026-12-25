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

// الفيديو بيبدأ يحمّل لما حد يقرّب منه بس، عشان مايعطلش الصور
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.preload = "metadata"; near.unobserve(e.target); } }), { rootMargin: "500px" }), lazy = v => { v.preload = "none"; near.observe(v); };

// أصوات هادية معمولة بالكود من غير ملفات، كلها بنغمات علبة موسيقى واطية. بتشتغل بالدوس بس، وزرار السماعة بيقفلها
const snd = (() => {
  let ctx, out, show, noise, party = 0, on = true; try { on = localStorage.getItem("sound") !== "off"; } catch {}
  const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], hz = i => 293.66 * 2 ** (NOTES[Math.max(0, i) % 11] / 12), buttons = [];
  const env = (t, v, up, len, to) => { const g = ctx.createGain(), s = ctx.currentTime + t; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + up); g.gain.exponentialRampToValueAtTime(.0001, s + len); g.connect(to || out); return [g, s]; };
  const pluck = (i, t = 0, v = .08, len = 1.1, to) => [[1, v], [3.01, v * .16]].forEach(([m, x], k) => { const [g, s] = env(t, x, .006, k ? len * .35 : len, to), o = ctx.createOscillator(); o.frequency.value = hz(i) * m; o.connect(g); o.start(s); o.stop(s + len); });
  const hush = (t, len, a, b, v, to) => {
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const [g, s] = env(t, v, len * .35, len, to), n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = noise; n.loop = true; f.type = "bandpass"; f.Q.value = .8; f.frequency.setValueAtTime(a, s); f.frequency.exponentialRampToValueAtTime(b, s + len); n.connect(f).connect(g); n.start(s); n.stop(s + len);
  };
  const knock = (t, f, v, len = .13) => { const [g, s] = env(t, v, .003, len), o = ctx.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * .5, s + len); o.connect(g); o.start(s); o.stop(s + len); };
  const chord = (t, v, len, to) => [0, 3, 5, 7].forEach((n, k) => pluck(n, t + k * .055, v, len, to));
  // زغروطة: صوت رفيع بيترعش بسرعة "لولولولي"، وبيطلع لفوق في الآخر
  const zagh = (t, len, f, v, to) => {
    const s = ctx.currentTime + t, e = s + len, o = ctx.createOscillator(), form = ctx.createBiquadFilter(), soft = ctx.createBiquadFilter(), trem = ctx.createGain(), g = ctx.createGain(), l = ctx.createOscillator();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f * .8, s); o.frequency.linearRampToValueAtTime(f, s + .14); o.frequency.setValueAtTime(f, e - .32); o.frequency.linearRampToValueAtTime(f * 1.28, e - .12); o.frequency.linearRampToValueAtTime(f * 1.1, e);
    form.type = "bandpass"; form.Q.value = 1.6; form.frequency.value = f * 1.5; soft.type = "lowpass"; soft.frequency.value = 3400; trem.gain.value = .56;
    l.type = "triangle"; l.frequency.setValueAtTime(9, s); l.frequency.linearRampToValueAtTime(12.5, s + len * .6);
    [[trem.gain, .44], [o.frequency, f * .07], [form.frequency, f * .55]].forEach(([to_, d]) => { const a = ctx.createGain(); a.gain.setValueAtTime(d, s); a.gain.setValueAtTime(d, e - .34); a.gain.linearRampToValueAtTime(to_ === trem.gain ? .08 : 0, e - .2); l.connect(a).connect(to_); });
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .16); g.gain.setValueAtTime(v, e - .16); g.gain.linearRampToValueAtTime(.0001, e);
    o.connect(form).connect(soft).connect(trem).connect(g).connect(to); o.start(s); l.start(s); o.stop(e); l.stop(e);
  };
  const PLAY = {
    // الهودي: النور يهدى، وبعدين نغمة مع اللمبات، وفي الآخر كورد دافي
    lights() { if (show) { const s = show; s.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => s.disconnect(), 400); } show = ctx.createGain(); show.connect(out); hush(0, .5, 700, 180, .05, show); if (!calm) [0, 2, 1, 3, 4, 3, 5, 6, 8].forEach((n, k) => pluck(n, .45 + k * .1, .045 + k * .002, .9, show)); chord(calm ? .1 : 1.42, .06, 2.6, show); pluck(8, calm ? .5 : 1.9, .03, 2.2, show); const z = calm ? .4 : 1.6; zagh(z, 1.65, 930, .19, show); zagh(z + .13, 1.6, 1045, .07, show); },
    mew() { const [g, s] = env(0, .05, .05, .34), o = ctx.createOscillator(), f = ctx.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(520, s); o.frequency.linearRampToValueAtTime(760, s + .1); o.frequency.linearRampToValueAtTime(470, s + .34); f.type = "bandpass"; f.Q.value = 2.2; f.frequency.setValueAtTime(900, s); f.frequency.linearRampToValueAtTime(1900, s + .12); f.frequency.linearRampToValueAtTime(800, s + .34); o.connect(f).connect(g); o.start(s); o.stop(s + .36); },
    travel() { hush(0, .55, 260, 1300, .05); hush(.8, .45, 1100, 260, .035); pluck(5, 1, .05, .9); },
    spot(i) { pluck(i, 0, .07); pluck(i + 2, .11, .05); },
    pop(me) { knock(0, me ? 620 : 480, .07, .09); },
    gavel() { [.24, .71].forEach(t => { knock(t, 210, .17); hush(t, .05, 900, 500, .05); }); knock(1.32, 130, .1, .16); },
    shutter(i) { knock(0, 340, .05, .06); knock(.05, 270, .04, .06); pluck(i, .1, .045, .8); },
    prize() { hush(0, .2, 1800, 3200, .03); [3, 5, 7].forEach((n, k) => pluck(n, .22 + k * .1, .06)); },
    flip() { hush(0, .16, 1200, 2600, .035); },
    lever() { knock(0, 260, .09); for (let k = 0; k < 13; k++) knock(.12 + k * .105, 420 + k * 28, .022, .05); },
    ding() { pluck(7, 0, .06, 1.6); pluck(10, .12, .04, 1.6); },
    caps() { hush(0, .5, 400, 1700, .05); [2, 4, 5, 7, 9].forEach((n, k) => pluck(n, .18 + k * .07, .04));
      // الزغروطة والسقفة مرة واحدة حتى لو الدوس ورا بعض
      if (ctx.currentTime < party) return; party = ctx.currentTime + 2.3; zagh(.4, 1.25, 990, .17, out); zagh(.56, 1.2, 1110, .06, out);
      for (let k = 0; k < 26; k++) hush(.5 + k * .062 + Math.random() * .05, .05, 1500 + Math.random() * 900, 1000, .045 * Math.sin(Math.PI * (k + 1) / 27), out); },
    puff() { hush(0, .35, 700, 250, .06); },
    snap() { knock(0, 1300, .035, .03); hush(.01, .04, 3000, 2200, .04); knock(.09, 950, .035, .04); },
    fuzz() { hush(0, .26, 2400, 1700, .028); },
    tick() { hush(0, .07, 2600, 3400, .035); pluck(4, .05, .04, .6); },
    done() { chord(0, .06, 2); },
    box() { [5, 4, 5, 7, 6, 5, 3, 5].forEach((n, k) => pluck(n, k * .17, .06, 1.2)); }
  };
  const paint = () => buttons.forEach(b => { b.classList.toggle("off", !on); b.setAttribute("aria-label", on ? C.sound.on : C.sound.off); b.title = b.getAttribute("aria-label"); });
  const play = (name, x) => {
    if (!on) return; try {
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = .9; out.connect(ctx.destination); }
      if (ctx.state !== "running") Promise.resolve(ctx.resume()).catch(() => {}); PLAY[name](x);
    } catch {}
  };
  play.button = () => { const t = el("template"); t.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#15151B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M7 15H13L22 8V32L13 25H7Z" fill="#FFEE6B"/><path class="sn-wave" d="M27 15Q31 20 27 25M31.500 11Q38 20 31.500 29"/><path class="sn-x" d="M28 16L36 24M36 16L28 24"/></g></svg>'; const b = el("button", "sn-btn"); b.append(t.content.firstChild); buttons.push(b); paint();
    b.onclick = () => { on = !on; try { localStorage.setItem("sound", on ? "on" : "off"); } catch {} if (!on && ctx) { const c = ctx; ctx = show = noise = null; party = 0; c.close(); } paint(); play("spot", 3); }; return b; };
  return play;
})();
$("wear").append(snd.button());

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
    if (x.film) { const v = el("video"); v.controls = v.playsInline = true; lazy(v); v.src = x.film; v.onplay = () => { busy = true; play(false); }; v.onpause = () => { busy = false; }; return v; }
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
    else if (x_.film) { const v = el("video"); v.muted = v.playsInline = true; lazy(v); v.tabIndex = -1; v.src = x_.film; b.append(v); }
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
    snd("puff");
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
    else if (x.film) { const v = el("video"); v.controls = v.playsInline = true; lazy(v); v.src = x.film + "?v=" + M.v + "#t=0.5"; t.append(v); }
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
    if (b.querySelectorAll(".flying").length > 60) return; snd("caps");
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
    snd("snap");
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

// خريطة الكلية: طريق مرسوم، والقطة بتمشي عليه لحد المكان وبعدها يفتح كارت الحكاية
if (C.places) (() => {
  const T = C.places, L = T.list, root = $("places"), ink = 'stroke="#15151B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const svg = h => { const t = el("template"); t.innerHTML = h; return t.content.firstChild; };
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-20" stroke-width="6" stroke="#8A5A34"/><path d="M-17 -20C-27 -34 -14 -46 -8 -44C-4 -56 14 -54 14 -42C26 -40 25 -22 14 -20Z" fill="#7CCB5E"/></g>`;
  const win = (xs, y, w = 14, h = 16) => xs.map(x => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#BFEFFA"/>`).join("");
  const art = {
    hall: `<path d="M12 116V46L80 14L148 46V116Z" fill="#FFD9A8"/><path d="M4 50L80 12L156 50L150 58L80 24L10 58Z" fill="#E8735A"/><rect x="50" y="52" width="60" height="26" rx="3" fill="#2F6B55"/><path d="M58 62H84M58 69H74" stroke="#fff" stroke-width="2.500"/><path d="M24 116V108H36V100H124V108H136V116Z" fill="#C98A4B"/><g fill="#fff">${[44, 62, 80, 98, 116].map((x, i) => `<circle cx="${x}" cy="92" r="6" fill="${["#FF7EA8", "#FFD21F", "#7DE9F4", "#D9F24B", "#B9A5F0"][i]}"/>`).join("")}</g>`,
    arch: `<path d="M14 116V44H146V116Z" fill="#DDD0FF"/><path d="M34 44C34 6 126 6 126 44Z" fill="#8B6FE0"/><path d="M80 15V4L96 9L80 13" fill="#FFD21F"/><path d="M8 44H152V54H8Z" fill="#fff"/><path d="M62 116V84C62 60 98 60 98 84V116Z" fill="#8A5A34"/><path d="M80 67V116" fill="none"/><path d="M24 54H34V116H24ZM44 54H54V116H44ZM106 54H116V116H106ZM126 54H136V116H126Z" fill="#fff"/>`,
    garden: `<ellipse cx="80" cy="104" rx="74" ry="14" fill="#A9DE86"/>${tree(30, 98, 1.15)}${tree(134, 100, 1)}<path d="M50 86H112V94H50ZM50 72H112V80H50ZM56 94V110M106 94V110" fill="#C98A4B"/><circle cx="68" cy="58" r="8" fill="#F0C09A"/><path d="M56 86C56 70 80 70 80 86Z" fill="#FF7EA8"/><circle cx="94" cy="58" r="8" fill="#C98F68"/><path d="M82 86C82 70 106 70 106 86Z" fill="#7DE9F4"/>`,
    tables: `<ellipse cx="80" cy="106" rx="74" ry="12" fill="#A9DE86"/><path d="M80 36V108" stroke-width="5"/><path d="M22 50C30 8 130 8 138 50Q123 42 109 50Q94 42 80 50Q66 42 51 50Q37 42 22 50Z" fill="#FFD21F"/><path d="M51 50C54 26 68 17 80 17C92 17 106 26 109 50Q94 42 80 50Q66 42 51 50Z" fill="#F0425F"/><path d="M38 82H122V90H38ZM48 90V110M112 90V110" fill="#C98A4B"/><path d="M52 64H76V82H52Z" fill="#C9D2EA"/><path d="M95 72H108V82H95Z" fill="#fff"/><path d="M14 92H30V110M146 92H130V110" fill="none" stroke-width="5"/>`,
    mosque: `<path d="M30 116V66H112V116Z" fill="#FFF6DF"/><path d="M36 66C30 38 60 34 71 20C82 34 112 38 106 66Z" fill="#5BB89A"/><path d="M71 20V10" fill="none"/><path d="M75 1A6 6 0 1 0 77 9A5 5 0 0 1 75 1Z" fill="#FFD21F" stroke-width="2"/><path d="M58 116V92C58 82 71 80 71 74C71 80 84 82 84 92V116Z" fill="#8A5A34"/><path d="M38 78H48V96H38ZM94 78H104V96H94Z" fill="#BFEFFA"/><path d="M122 116V42H138V116Z" fill="#FFF6DF"/><path d="M117 60H143V68H117ZM119 42H141L130 20Z" fill="#5BB89A"/><path d="M127 80H133V92H127Z" fill="#BFEFFA"/>`,
    block: `<path d="M20 116V28H140V116Z" fill="#FFC4B0"/><path d="M12 20H148V32H12Z" fill="#C9694F"/>${win([32, 58, 88, 114], 42)}${win([32, 114], 72)}<path d="M62 116V78H98V116Z" fill="#36406F"/><path d="M80 78V116M54 70H106V78H54Z" fill="#fff"/>`,
    labs: `<path d="M12 116V42H104V116Z" fill="#BFEFFA"/><path d="M6 34H110V44H6Z" fill="#36406F"/>${[22, 50, 78].map(x => `<rect x="${x}" y="54" width="18" height="16" rx="2" fill="#fff"/>`).join("")}<path d="M46 116V84H70V116Z" fill="#36406F"/><path d="M118 54V74L102 108Q100 116 108 116H142Q150 116 148 108L132 74V54Z" fill="#fff"/><path d="M111 90H139L147 108Q149 115 142 115H108Q101 115 103 108Z" fill="#8BE06A"/><path d="M114 54H136" stroke-width="5"/><circle cx="122" cy="40" r="6" fill="#8BE06A"/><circle cx="133" cy="25" r="8" fill="#8BE06A"/><circle cx="120" cy="14" r="4" fill="#8BE06A"/>`,
    cafe: `<path d="M20 116V52H140V116Z" fill="#FFF1DC"/><path d="M12 30H148L154 56Q143 66 131 56Q120 66 109 56Q97 66 86 56Q74 66 63 56Q51 66 40 56Q23 66 6 56Z" fill="#fff"/><path d="M36 30L30 60Q35 61 40 56Q51 66 63 56L65 30ZM95 30L98 61Q104 62 109 56Q120 66 131 56L124 30Z" fill="#F0425F"/><path d="M32 70H92V96H32Z" fill="#8A5A34"/><path d="M26 96H98V104H26Z" fill="#C98A4B"/><path d="M106 116V72H130V116Z" fill="#5BB89A"/><path d="M52 80H70V95H52ZM70 84H76V91H70" fill="#fff"/><path d="M57 76Q54 71 58 67M65 76Q62 71 66 67" fill="none" stroke="#fff"/>`,
    stairs: `<path d="M14 116V100H40V84H66V68H92V52H118V36H146V116Z" fill="#D9D3EA"/><path d="M40 100V116M66 84V116M92 68V116M118 52V116" stroke-width="2" opacity=".4"/><path d="M14 72L118 8H146" fill="none" stroke-width="5" stroke="#36406F"/><circle cx="53" cy="56" r="8" fill="#F0C09A"/><path d="M42 84C42 66 64 66 64 84Z" fill="#D9F24B"/><circle cx="105" cy="26" r="8" fill="#C98F68"/><path d="M94 52C94 36 116 36 116 52Z" fill="#FA9A95"/><path d="M72 68V58Q79 50 86 58V68Z" fill="#8B6FE0"/>`
  };
  const LAY = {
    wide: { w: 1000, h: 800, b: 200, at: [[850, 200], [510, 178], [170, 205], [150, 440], [490, 462], [845, 445], [830, 690], [500, 712], [175, 690]] },
    tall: { w: 360, h: 1010, b: 142, at: [[272, 150], [92, 172], [84, 348], [268, 366], [274, 540], [92, 562], [86, 738], [270, 756], [182, 942]] }
  };
  const map = el("div", "mp-map"), card = el("div", "mp-card"), tally = el("p", "mp-tally"), cat = svg(`<svg class="mp-cat" viewBox="0 0 76 56" aria-hidden="true"><g ${ink}><path class="mp-tail" d="M14 32C2 28 4 12 10 8" fill="none" stroke-width="7"/><g class="mp-legs"><path d="M20 38V51M30 38V51M44 38V51M53 38V51" fill="none" stroke-width="6.500"/></g><path d="M12 34C12 22 50 20 58 30V42H16Q12 40 12 34Z" fill="#1D1B22"/><path d="M42 26L41 8L51 14H60L70 8L69 26Q66 35 55 35T42 26Z" fill="#1D1B22"/></g><circle cx="51" cy="22" r="3.200" fill="#FFE34D"/><circle cx="62" cy="22" r="3.200" fill="#FFE34D"/></svg>`);
  const seen = new Set(); let lay, road, stops = [], pos = 0, raf, wait, cur = -1;
  const count = () => { tally.textContent = seen.size ? `${T.seen} ${seen.size} ${T.of} ${L.length}` : ""; if (seen.size === L.length) tally.append(el("b", "", T.done)); };
  const put = (d, left) => { pos = d; const p = road.getPointAtLength(d); cat.style.left = p.x / lay.w * 100 + "%"; cat.style.top = p.y / lay.h * 100 + "%"; if (left !== undefined) cat.classList.toggle("mp-left", left); };
  const pics = n => { const k = s => s.replace(/\s+/g, " ").trim().toLowerCase(); return (M.photos.places || []).filter(p => { const f = k(p.name || ""), w = k(n); return f === w || f.startsWith(w) && !/^[\p{L}\d]/u.test(f.slice(w.length)); }); };
  const shut = () => { card.classList.remove("on"); map.querySelectorAll(".mp-spot").forEach(b => b.classList.remove("here")); };
  const tell = i => {
    const P = L[i], [x, y] = lay.at[i % 9], got = pics(P.name), strip = el("div", "mp-pics"), set = [], next = el("button", "btn", T.more), x_ = el("button", "btn light", T.close);
    (got.length ? got.map((p, k) => photo(p, k, P.name, "polaroid", set)) : [blank(1.35, i, "polaroid", "camera")]).forEach(e => { const g = e.querySelector("img"); if (g) g.loading = "eager"; strip.append(e); });
    next.onclick = () => go((i + 1) % L.length); x_.onclick = () => { shut(); spots[i].focus({ preventScroll: true }); }; const bar = el("div", "mp-bar"); bar.append(next, x_);
    card.replaceChildren(el("h3", "", P.name), strip, rich("p", "", P.story), bar); card.classList.add("on"); snd("spot", i);
    const h = card.offsetHeight, H = map.clientHeight, W = map.clientWidth, w = card.offsetWidth, py = y / lay.h * H; const half = lay.b / lay.w * W / 2, px = x / lay.w * W, wide = lay === LAY.wide;
    // على الشاشة الكبيرة الكارت جنب المكان، وعلى الموبايل فوقه أو تحته
    card.style.top = Math.max(10, Math.min(H - h - 10, wide ? py - h * .7 : py < H / 2 ? py + 40 : py - half * 1.5 - h - 50)) + "px"; card.style.left = Math.max(10, Math.min(W - w - 10, wide ? (px > W / 2 ? px - half - w - 14 : px + half + 14) : px - w / 2)) + "px";
    const r = card.getBoundingClientRect(); if (r.top < 8 || r.bottom > innerHeight - 8) scrollBy({ top: r.height > innerHeight - 16 || r.top < 8 ? r.top - 12 : r.bottom - innerHeight + 12, behavior: calm ? "auto" : "smooth" });
    const fresh = !seen.has(i); seen.add(i); spots[i].classList.add("seen"); count();
    if (fresh && seen.size === L.length && !calm) for (let k = 0; k < 30; k++) { const f = vars(el("i", "confetti burst"), { x: (Math.random() - .5) * 320 + "px", y: -(80 + Math.random() * 220) + "px", r: Math.random() * 800 + "deg", c: powder[k % 6] }); f.style.bottom = "20px"; map.append(f); f.addEventListener("animationend", () => f.remove()); }
  };
  const go = i => {
    cancelAnimationFrame(raf); clearTimeout(wait); shut(); cur = i; spots[i].classList.add("here"); const a = pos, b = stops[i], dist = Math.abs(b - a);
    if (calm || dist < 2) { put(b); return tell(i); }
    const ms = Math.min(2100, 450 + dist / lay.w * 750), t0 = performance.now(); let px = road.getPointAtLength(a).x; cat.classList.add("walk");
    const step = t => { const u = Math.min(1, Math.max(0, t - t0) / ms), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, d = a + (b - a) * e, x = road.getPointAtLength(d).x; put(d, Math.abs(x - px) > .3 ? x < px : undefined); px = x; if (u < 1) raf = requestAnimationFrame(step); else { cat.classList.remove("walk"); wait = setTimeout(() => tell(i), 180); } };
    raf = requestAnimationFrame(step);
  };
  const spots = L.map((P, i) => { const b = el("button", "mp-spot"); b.append(svg(`<svg viewBox="0 0 160 120" aria-hidden="true"><g ${ink}>${art[P.draw] || art.block}</g></svg>`), el("b", "", P.name)); b.onclick = () => go(i); return b; });
  // الطريق بيتحسب حسب عرض الشاشة
  const draw = mode => {
    cancelAnimationFrame(raf); clearTimeout(wait); shut(); cat.classList.remove("walk"); lay = LAY[mode]; const rows = Math.ceil(L.length / 9), pts = L.map((_, i) => lay.at[i % 9]).slice(0, 9).map(([x, y]) => [x, y + (mode === "wide" ? 34 : 24)]);
    const seg = pts.map((p, i) => { if (!i) return `M${p}`; const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], d = pts[i + 1] || p, turn = Math.abs(p[1] - b[1]) > lay.h * .1 && Math.abs(p[0] - b[0]) < lay.w * .3; if (turn) { const out = (b[0] > lay.w / 2 ? 1 : -1) * lay.w * .17; return `C${b[0] + out},${b[1] + 6} ${p[0] + out},${p[1] - 6} ${p}`; } const k = (p[0] - b[0]) / 3; return `C${b[0] + k},${b[1] + 16} ${p[0] - k},${p[1] - 16} ${p}`; });
    const g = svg(`<svg class="mp-land" viewBox="0 0 ${lay.w} ${lay.h}" aria-hidden="true"><g ${ink}>${(mode === "wide" ? [[340, 120], [680, 110], [965, 330], [330, 380], [668, 385], [40, 560], [335, 640], [665, 650], [960, 790], [40, 790]] : [[180, 78], [338, 262], [180, 280], [22, 455], [338, 650], [180, 480], [180, 690], [40, 900], [324, 905]]).map(([x, y], i) => tree(x, y, (mode === "wide" ? 1.1 : .62) * (i % 2 ? .85 : 1))).join("")}</g><path class="mp-r1" d="${seg.join("")}"/><path class="mp-r2" d="${seg.join("")}"/><path class="mp-r3" d="${seg.join("")}"/></svg>`);
    const old = map.querySelector(".mp-land"); old ? old.replaceWith(g) : map.prepend(g); road = g.querySelector(".mp-r3"); map.style.aspectRatio = lay.w + "/" + lay.h;
    const m = document.createElementNS("http://www.w3.org/2000/svg", "path"), side = mode === "wide" ? 88 : 58; stops = pts.map((_, i) => { m.setAttribute("d", seg.slice(0, i + 1).join("")); const l = i ? m.getTotalLength() : 0; return i ? l - side : side; });
    spots.forEach((b, i) => { b.hidden = i > 8; if (i > 8) return; const [x, y] = lay.at[i]; b.style.left = x / lay.w * 100 + "%"; b.style.top = y / lay.h * 100 + "%"; b.style.width = lay.b / lay.w * 100 + "%"; });
    put(cur < 0 ? stops[0] : stops[cur], true);
  };
  map.append(...spots, cat, card); card.setAttribute("role", "group"); card.setAttribute("aria-live", "polite"); map.addEventListener("click", e => { if (!e.target.closest(".mp-spot,.mp-card")) shut(); }); map.addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
  root.append(el("h2", "", T.heading), rich("p", "lead", T.text), map, tally); const mq = matchMedia("(min-width:761px)"), fit = () => draw(mq.matches ? "wide" : "tall"); fit(); mq.addEventListener("change", fit);
})();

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
const upload = src => { const v = el("video"); v.controls = v.playsInline = true; lazy(v); v.src = src + "?v=" + M.v + "#t=0.5"; return v; };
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
    if (go) snd("fuzz"); if (go && !calm) { snow.classList.remove("go"); void snow.offsetWidth; snow.classList.add("go"); }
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
    b.onclick = () => { snd("flip"); const open = b.classList.toggle("open"); b.setAttribute("aria-expanded", open); back.setAttribute("aria-hidden", !open); front.setAttribute("aria-hidden", open); }; return b;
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
      const open = b.classList.toggle("open"); snd(open ? "prize" : "flip"); b.setAttribute("aria-expanded", open); [win, why].forEach(e => e.setAttribute("aria-hidden", !open)); hint.setAttribute("aria-hidden", open);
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

// محكمة الجروب: طابور المتهمين، والخناقة بتتعاد رسالة رسالة، وبعدها الحكم
if (C.court) (() => {
  const T = C.court, root = el("div", "ct"), ink = 'stroke="#15151B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const body = c => `<path d="M14 152C14 112 34 100 60 100S106 112 106 152Z" fill="${c}"/>`, neck = s => `<path d="M51 82V100Q60 109 69 100V82Z" fill="${s}"/>`, face = s => `<ellipse cx="60" cy="60" rx="25" ry="28" fill="${s}"/>`;
  const veil = (c, s) => `<path d="M60 20C33 20 27 44 30 68C32 92 40 106 60 112C80 106 88 92 90 68C93 44 87 20 60 20Z" fill="${c}"/><ellipse cx="60" cy="62" rx="20" ry="23" fill="${s}"/><path d="M38 90Q60 106 84 86" fill="none"/>`;
  const hair = '<path d="M33 60C27 28 46 20 63 23C84 20 94 38 87 60C84 48 78 43 66 43C54 45 40 43 33 60Z" fill="#2B2028"/>', dots = (y = 60, r = 3.4) => `<g fill="#15151B" stroke="none"><circle cx="50" cy="${y}" r="${r}"/><circle cx="70" cy="${y}" r="${r}"/></g>`;
  const looks = {
    cool: body("#7DE9F4") + neck("#D9A07A") + face("#D9A07A") + hair + '<path d="M38 55H57V62Q48 70 40 63ZM63 55H82L80 63Q72 70 63 62ZM57 57H63" fill="#15151B"/><path d="M52 77H68" fill="none"/>',
    hurt: body("#FFD3E0") + neck("#F0C09A") + face("#F0C09A") + hair + dots(62) + '<path d="M43 54L54 50M77 54L66 50M51 79Q55 74 60 78T69 78" fill="none"/><path d="M75 66Q82 76 75 79Q68 76 75 66Z" fill="#5BB8F0" stroke-width="2"/><g transform="rotate(-24 72 36)"><rect x="57" y="30" width="30" height="12" rx="5" fill="#FFF1DC"/><path d="M68 34V38M72 34V38M76 34V38" stroke-width="2"/></g>',
    mute: body("#B9A5F0") + veil("#8B6FE0", "#F0C09A") + '<g fill="#fff"><circle cx="51" cy="59" r="8"/><circle cx="69" cy="59" r="8"/></g><g fill="#15151B" stroke="none"><circle cx="54" cy="59" r="3.4"/><circle cx="72" cy="59" r="3.4"/></g><path d="M50 77H70M53 74V80M58 74V80M63 74V80M68 74V80" fill="none" stroke-width="2.4"/>',
    fire: body("#FFC476") + veil("#E8527A", "#E3AE86") + '<path d="M44 53L55 57M76 50L66 54M52 74Q62 82 70 71" fill="none"/>' + dots(62) + '<path d="M66 118L71 150H97L102 118Z" fill="#fff"/><path d="M76 119L79 149M91 119L88 149" stroke="#E8527A" stroke-width="5"/><g fill="#FFF3B8" stroke-width="2.4"><circle cx="70" cy="114" r="7"/><circle cx="82" cy="109" r="8"/><circle cx="95" cy="114" r="7"/></g>',
    peace: body("#D9F24B") + neck("#C98F68") + face("#C98F68") + hair + '<path d="M36 66Q38 91 60 92Q82 91 84 66Q78 74 70 71Q60 67 50 71Q42 74 36 66Z" fill="#2B2028"/><path d="M52 77Q60 85 68 77Z" fill="#fff" stroke-width="2.4"/><path d="M45 60Q50 54 55 60M65 60Q70 54 75 60" fill="none"/><path d="M82 118Q94 108 104 114L110 111L107 119Q104 131 90 131Q80 130 76 122Q84 126 88 122Q80 112 86 104Q94 107 96 116" fill="#fff"/>',
    gone: body("#FA9A95") + neck("#E3AE86") + face("#E3AE86") + dots(63) + '<path d="M42 53L55 58M78 53L65 58M51 79Q60 72 69 79" fill="none"/><path d="M33 49C31 20 89 20 87 49Z" fill="#36406F"/><path d="M31 49H70Q48 57 18 54Q20 48 31 49Z" fill="#36406F"/><path d="M80 120V113H94V120M70 120H104V148H70Z" fill="#C98A4B"/><path d="M78 120V148M96 120V148" fill="none" stroke-width="2.4"/>'
  };
  const who = id => T.cast.find(c => c.look === id) || T.cast[0];
  const draw = (id, cls, head) => { const t = el("template"); t.innerHTML = `<svg class="${cls}" viewBox="${head ? "22 14 76 86" : "0 8 120 144"}" aria-hidden="true"><g ${ink}>${looks[id] || looks.cool}</g></svg>`; return t.content.firstChild; };

  // الطابور
  const line = el("div", "ct-line"), says = rich("p", "ct-says", T.castHint); says.setAttribute("aria-live", "polite");
  T.cast.forEach((c, i) => {
    const b = vars(el("button", "ct-one"), { a: [-2, 1.5, -1, 2, -1.5, 1][i % 6] + "deg" }), card = el("span", "ct-card"); card.append(el("b", "", c.name), el("small", "", c.role)); b.append(draw(c.look, "ct-body"), card);
    b.onclick = () => { line.querySelectorAll(".on").forEach(x => x.classList.remove("on")); void b.offsetWidth; b.classList.add("on"); says.replaceChildren(draw(c.look, "ct-face", true), rich("span", "", c.says)); };
    line.append(b);
  });

  // ملف القضية
  const file = el("div", "ct-file"), tabs = el("div", "ct-tabs"), page = el("div", "ct-page"); let timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const open = n => {
    timers.forEach(clearTimeout); timers = []; [...tabs.children].forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    const K = T.cases[n], vs = el("div", "ct-vs"), phone = el("div", "ct-phone"), log = el("div", "ct-log"), side = el("div", "ct-side"); let seen = false;
    [K.accused, K.victim].forEach((id, i) => { const f = el("div", "ct-party"), t = el("div"); t.append(el("small", "", i ? "المجني عليه" : "المتهم"), el("b", "", who(id).name)); f.append(draw(id, "ct-face", true), t); if (i) vs.append(el("i", "", "ضد")); vs.append(f); });
    const rows = K.messages.map(m => {
      if (m.sys) { const s = el("p", "ct-sys", m.sys); log.append(s); return s; }
      const r = el("div", "ct-msg" + (m.from === K.victim ? " me" : "")), b = el("div", "ct-bub"); b.append(el("small", "", who(m.from).name), rich("span", "", m.text)); r.append(draw(m.from, "ct-face", true), b); log.append(r); return r;
    });
    const play = el("button", "btn ct-play", T.play), heat = vars(el("div", "ct-heat"), { h: 0 }), bar = el("div", "ct-bar"), mood = el("b", "", T.heat[0]); heat.append(el("small", "", "مقياس سوء التفاهم"), mood, bar);
    const warm = v => { heat.style.setProperty("--h", v); mood.textContent = T.heat[v >= .8 ? 2 : v >= .3 ? 1 : 0]; };
    play.onclick = () => {
      timers.forEach(clearTimeout); timers = []; rows.forEach(r => r.classList.remove("in")); warm(0); play.classList.add("off"); let t = 250;
      const done = () => { seen = true; play.textContent = T.replay; play.classList.remove("off"); play.classList.add("after"); };
      if (calm) { rows.forEach(r => r.classList.add("in")); warm(1); return done(); }
      rows.forEach((r, i) => { later(() => { r.classList.add("in"); snd("pop", r.classList.contains("me")); warm((i + 1) / rows.length); }, t); t += Math.min(2300, 950 + r.textContent.length * 17); }); later(done, t - 500);
    };
    rows[0].classList.add("in"); phone.append(log, play);
    const ask = el("div", "ct-ask"), end = el("div", "ct-end"), slot = el("div", "ct-slot"), opts = el("div", "ct-opts"), note = el("p", "ct-note"); end.setAttribute("aria-live", "polite");
    [who(K.accused).name, who(K.victim).name, T.all].forEach(x => { const b = el("button", "btn light", x); b.onclick = () => {
      note.replaceChildren(...rich("p", "", seen ? T.voted : T.early).childNodes); slot.classList.add("done"); snd("gavel"); [...opts.children].forEach(o => o.disabled = true); }; opts.append(b); });
    ask.append(el("h3", "", T.question), opts);
    const g = el("template"); g.innerHTML = `<svg class="ct-gavel" viewBox="0 0 130 90" aria-hidden="true"><g ${ink}><path d="M20 78H76V86H20Z" fill="#8A5A34"/><g class="ct-swing"><path d="M58 47L118 62L116 71L56 56Z" fill="#C98A4B"/><path d="M34 26L64 34L54 72L24 64Z" fill="#A86B3A"/><path d="M31 21L69 31L67 39L29 29ZM22 60L58 69L56 77L20 67Z" fill="#8A5A34"/></g></g></svg>`;
    end.append(g.content.firstChild, note, el("h3", "", T.verdict), rich("p", "ct-law", K.sentence), el("b", "ct-mark", T.closed)); slot.append(ask, end);
    side.append(vs, heat, slot); page.replaceChildren(side, phone);
  };
  T.cases.forEach((k, i) => { const b = vars(el("button", "ct-tab", k.title), { p: papers[i % 5] }); b.onclick = () => open(i); tabs.append(b); });
  file.append(tabs, page); root.append(el("h2", "", T.heading), rich("p", "lead", T.text), line, says, file); open(0);
  const next = $("memes").querySelector(".gala-top"); next ? next.before(root) : $("memes").append(root);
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
    b.onclick = () => { snd("flip"); const o = b.classList.toggle("open"); b.setAttribute("aria-expanded", o); back.setAttribute("aria-hidden", !o); front.setAttribute("aria-hidden", o); };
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
    if (!calm) snd("lever"); const me = ++busy; mach.style.minHeight = mach.offsetHeight + "px"; hold.classList.remove("out"); mach.classList.add("go");
    const land = () => {
      if (me !== busy) return; snd("ding"); mach.classList.remove("go"); set(yy); out.replaceChildren(ticket(i)); void hold.offsetWidth; hold.classList.add("out"); setTimeout(() => { if (me === busy) mach.style.minHeight = ""; }, 1000);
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

// كاركتر بيتركّب من اختيارات content.js
function toon(o) {
  const skin = ["#F6CFAE", "#E8B48C", "#C98F68", "#8D5B3F"][(o.skin || 2) - 1], hc = o.hairColor || "#2B2028", dark = "#15151B";
  const curls = [[36, 50], [38, 36], [48, 26], [61, 22], [74, 27], [83, 37], [85, 51]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join("");
  const back = { long: `<path d="M60 20C30 20 28 46 28 70C28 92 24 102 30 108H90C96 102 92 92 92 70C92 46 90 20 60 20Z" fill="${hc}"/>`, curly: `<g fill="${hc}">${curls}</g>` }[!o.veil && o.hair] || "";
  const front = { short: `<path d="M33 60C27 28 46 20 63 23C84 20 94 38 87 60C84 48 78 43 66 43C54 45 40 43 33 60Z" fill="${hc}"/>`, long: `<path d="M35 62C32 34 46 26 60 26C76 26 88 36 85 62C82 46 72 40 56 38C50 46 40 48 35 62Z" fill="${hc}"/>`, curly: `<path d="M37 50C42 32 78 32 83 50C74 42 46 42 37 50Z" fill="${hc}"/>`, cap: `<path d="M33 49C31 20 89 20 87 49Z" fill="${hc}"/><path d="M89 49H50Q72 57 102 54Q100 48 89 49Z" fill="${hc}"/>` }[o.hair] || "";
  const eye = `<circle cx="50" cy="60" r="3.5"/><circle cx="70" cy="60" r="3.5"/>`, E = {
    smile: `<g fill="${dark}" stroke="none">${eye}</g><path d="M51 73Q60 82 69 73" fill="none"/>`,
    laugh: `<path d="M45 61Q50 54 55 61M65 61Q70 54 75 61" fill="none"/><path d="M49 71H71Q69 83 60 83T49 71Z" fill="#fff"/>`,
    wink: `<circle cx="50" cy="60" r="3.5" fill="${dark}" stroke="none"/><path d="M64 61Q70 56 76 60M51 73Q61 82 70 71" fill="none"/>`,
    cool: `<path d="M38 54H57V61Q48 69 40 62ZM63 54H82L80 62Q72 69 63 61ZM57 56H63" fill="${dark}"/><path d="M52 76Q62 79 68 73" fill="none"/>`,
    shy: `<g fill="${dark}" stroke="none">${eye}</g><g fill="#FF8FA3" stroke="none"><ellipse cx="44" cy="69" rx="4.5" ry="3"/><ellipse cx="76" cy="69" rx="4.5" ry="3"/></g><path d="M55 75Q60 79 65 75" fill="none"/>` };
  const head = o.veil ? `<path d="M60 20C33 20 27 44 30 68C32 92 40 106 60 112C80 106 88 92 90 68C93 44 87 20 60 20Z" fill="${o.veil}"/><ellipse cx="60" cy="62" rx="20" ry="23" fill="${skin}"/><path d="M38 90Q60 106 84 86" fill="none"/>`
    : `<path d="M51 82V100Q60 109 69 100V82Z" fill="${skin}"/><ellipse cx="60" cy="60" rx="25" ry="28" fill="${skin}"/>` + (o.beard ? `<path d="M36 64Q38 91 60 92Q82 91 84 64Q78 71 70 68Q60 65 50 68Q42 71 36 64Z" fill="${o.hair === "bald" ? "#2B2028" : hc}"/>` : "") + front;
  const X = {
    headphones: `<path d="M33 60C31 14 89 14 87 60" fill="none" stroke-width="5"/><rect x="26" y="54" width="12" height="20" rx="5" fill="#F0425F"/><rect x="82" y="54" width="12" height="20" rx="5" fill="#F0425F"/>`,
    coffee: `<path d="M18 116H44L41 150H21Z" fill="#fff"/><path d="M16 109H46V117H16Z" fill="#8A5A34"/><path d="M27 102Q23 97 28 92M36 102Q32 97 37 92" fill="none"/>`,
    laptop: `<path d="M34 120H86L90 152H30Z" fill="#C9D2EA"/><path d="M53 131L48 136L53 141M67 131L72 136L67 141" fill="none"/>`,
    cat: `<path d="M12 152C8 128 14 122 16 108L25 116H35L44 108C46 122 50 134 46 152Z" fill="#1D1B22"/><g fill="#FFE34D" stroke="none"><circle cx="24" cy="125" r="3.4"/><circle cx="36" cy="125" r="3.4"/></g>`,
    heart: `<path d="M30 146C10 132 12 116 22 116Q28 116 30 123Q32 116 39 116C48 116 50 132 30 146Z" fill="#F0425F"/>` };
  const specs = o.glasses ? `<g fill="#ffffff40"><circle cx="50" cy="60" r="8.5"/><circle cx="70" cy="60" r="8.5"/></g><path d="M58.500 60H61.500" fill="none"/>` : "";
  const t = el("template"); t.innerHTML = `<svg class="ig-toon" viewBox="0 8 130 144" aria-hidden="true"><g stroke="${dark}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${back}<g class="ig-hand"><path d="M96 134Q112 122 110 98" fill="none" stroke-width="17"/><path d="M96 134Q112 122 110 98" fill="none" stroke="${o.shirt || "#7DE9F4"}" stroke-width="11"/><path d="M103 92C100 84 101 77 104 77S107 80 107 84C107 76 108 72 111 72S114 76 114 84C115 77 117 76 119 77S121 84 119 92Q117 100 110 100T103 92Z" fill="${skin}"/></g><path d="M14 154C14 112 34 100 60 100S106 112 106 154Z" fill="${o.shirt || "#7DE9F4"}"/>${head}${E[o.mood] || E.smile}${specs}${X[o.extra] || ""}</g></svg>`;
  return t.content.firstChild;
}
// عمارة السينيورز: كل شباك فيه حد والـ Instagram بتاعه
if (C.insta) (() => {
  const T = C.insta, root = $("insta"), svg = h => { const t = el("template"); t.innerHTML = h; return t.content.firstChild; };
  const clean = u => (u || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0];
  const tag = (u, cls) => { const n = clean(u); if (!/^[\w.]{1,30}$/.test(n)) return el("span", cls + " soon", T.soon); const a = el("a", cls, "@" + n); a.href = "https://www.instagram.com/" + n + "/"; a.target = "_blank"; a.rel = "noopener noreferrer"; a.dir = "ltr"; return a; };
  const cam = '<svg class="ig-cam" viewBox="0 0 60 60" aria-hidden="true"><g stroke="#15151B" stroke-width="3.500"><rect x="5" y="5" width="50" height="50" rx="15" fill="#FF7EA8"/><circle cx="30" cy="30" r="12" fill="#FFE79A"/></g><circle cx="44" cy="16" r="3.500" fill="#15151B"/></svg>';
  const home = el("div", "ig-home"), roof = el("div", "ig-roof"), sign = el("div", "ig-sign"), st = el("div"); st.append(el("b", "", T.page.title), tag(T.page.user, "ig-at")); sign.append(svg(cam), st);
  const dish = '<svg class="ig-dish" viewBox="0 0 90 90" aria-hidden="true"><g stroke="#15151B" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M46 56V88M30 88H62" fill="none"/><path d="M18 22C10 52 38 76 68 66Z" fill="#fff"/><path d="M43 44L62 26" fill="none"/><circle cx="64" cy="24" r="5" fill="#F0425F"/></g></svg>', tank = '<svg class="ig-dish" viewBox="0 0 90 90" aria-hidden="true"><g stroke="#15151B" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M22 62L16 88M68 62L74 88M20 76H70" fill="none"/><path d="M14 24V56Q45 72 76 56V24Z" fill="#7DBEF0"/><ellipse cx="45" cy="24" rx="31" ry="10" fill="#BFE3FF"/><path d="M14 40Q45 54 76 40" fill="none"/></g></svg>';
  roof.append(svg(dish), sign, svg(tank));
  const wall = el("div", "ig-wall"), units = [], ring = el("button", "btn ig-ring", T.ring);
  const set = (u, on) => { u.classList.toggle("open", on); u.firstChild.setAttribute("aria-expanded", on); const a = u.querySelector("a"); if (a) a.tabIndex = on ? 0 : -1; };
  const label = () => { ring.textContent = units.every(u => u.classList.contains("open")) ? T.hush : T.ring; };
  T.people.forEach((p, i) => {
    const u = vars(el("div", "ig-flat"), { c: ["#5BA88F", "#D9698A", "#6C86D6", "#E0914A"][(i * 3 + (i / 5 | 0)) % 4] }), b = el("button", "ig-win"), who = p.pic ? el("img", "ig-toon") : toon(p);
    if (p.pic) { who.src = p.pic; who.alt = ""; who.loading = "lazy"; }
    b.setAttribute("aria-label", "شباك " + p.name); b.append(who, el("i", "ig-sh r"), el("i", "ig-sh l")); if (!p.extra && i % 3 === 1) b.append(svg('<svg class="ig-pot" viewBox="0 0 100 40" aria-hidden="true"><g stroke="#15151B" stroke-width="3" stroke-linejoin="round"><g fill="#6FCB5A"><circle cx="24" cy="15" r="9"/><circle cx="42" cy="12" r="10"/><circle cx="60" cy="13" r="10"/><circle cx="77" cy="15" r="9"/></g><g fill="#FF7EA8" stroke-width="2"><circle cx="30" cy="10" r="4.500"/><circle cx="52" cy="7" r="4.500"/><circle cx="72" cy="10" r="4.500"/></g><path d="M12 20H88L83 38H17Z" fill="#C9713F"/></g></svg>'));
    b.onclick = () => { set(u, !u.classList.contains("open")); snd("shutter", i); label(); }; u.append(b, el("b", "ig-name", p.name), tag(p.user, "ig-at")); set(u, false); units.push(u); wall.append(u);
  });
  ring.onclick = () => { const on = !units.every(u => u.classList.contains("open")); units.forEach((u, i) => setTimeout(() => { set(u, on); if (i < 10 && !(calm && i)) snd("shutter", on ? i : 9 - i); }, calm ? 0 : i * 90)); ring.textContent = on ? T.hush : T.ring; };
  // الشبابيك الفاضية في آخر دور
  const wide = matchMedia("(min-width:761px)"), fill = () => { wall.querySelectorAll(".empty").forEach(x => x.remove()); const n = wide.matches ? 5 : 3; for (let k = (n - units.length % n) % n; k; k--) { const u = el("div", "ig-flat empty"), w = el("div", "ig-win"); w.append(el("span", "ig-rent", T.rent)); u.append(w); wall.append(u); } }; fill(); wide.addEventListener("change", fill);
  const street = el("div", "ig-street"); street.append(svg('<svg class="ig-door" viewBox="0 0 120 130" aria-hidden="true"><g stroke="#15151B" stroke-width="3.500" stroke-linejoin="round"><path d="M12 130V52C12 -8 108 -8 108 52V130Z" fill="#8A5A34"/><path d="M24 54C24 10 96 10 96 54Z" fill="#BFEFFA"/><path d="M60 21V130M24 54H96" fill="none"/><path d="M26 66H50V92H26ZM70 66H94V92H70ZM26 100H50V122H26ZM70 100H94V122H70Z" fill="#A9713F"/><circle cx="66" cy="96" r="3.500" fill="#FFD21F"/></g></svg>'), ring);
  home.append(roof, wall, street); root.append(el("h2", "", T.heading), rich("p", "lead", T.text), home);
  // أول شباك بيفتح لوحده لما العمارة تظهر
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { set(units[0], true); label(); }, 500); } }, { threshold: .5 }); if (units[0]) io.observe(units[0]);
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
      snd("tick"); b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      const done = all_.every(v => v.getAttribute("aria-pressed") === "true"), fresh = done && !box_.classList.contains("done"); box_.classList.toggle("done", done); last.setAttribute("aria-hidden", !done);
      if (fresh) snd("done"); if (fresh && !calm) for (let k = 0; k < 40; k++) { const f = vars(el("i", "confetti burst"), { x: (Math.random() - .5) * 340 + "px", y: -(80 + Math.random() * 260) + "px", r: Math.random() * 800 + "deg", c: powder[k % 6] }); box_.append(f); setTimeout(() => f.remove(), 1500); }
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
      <g class="nour"><path class="nour-rest" fill="#33323D" d="M30 201Q32 138 74 120H116Q158 138 160 201Z"/>
      <g class="nour-up"><g class="nour-arm"><path stroke-width="11.500" d="M20 80 5 67M20 78 13 58M22 78 25 56M24 80 36 61M24 86 42 78"/><circle cx="22" cy="84" r="11" fill="#FFDCC4"/><path stroke="#FFDCC4" stroke-width="5.400" d="M20 80 5 67M20 78 13 58M22 78 25 56M24 80 36 61M24 86 42 78"/><path stroke-width="31" d="M68 140Q34 144 27 108"/></g><g transform="translate(190 0) scale(-1 1)"><g class="nour-arm"><path stroke-width="11.500" d="M20 80 5 67M20 78 13 58M22 78 25 56M24 80 36 61M24 86 42 78"/><circle cx="22" cy="84" r="11" fill="#FFDCC4"/><path stroke="#FFDCC4" stroke-width="5.400" d="M20 80 5 67M20 78 13 58M22 78 25 56M24 80 36 61M24 86 42 78"/><path stroke-width="31" d="M68 140Q34 144 27 108"/></g></g><path fill="#33323D" d="M50 201Q56 164 54 134 62 122 74 120H116Q128 122 136 134 134 164 140 201Z"/><g class="nour-arm"><path stroke="#33323D" stroke-width="24.500" d="M68 140Q34 144 27 108"/></g><g transform="translate(190 0) scale(-1 1)"><g class="nour-arm"><path stroke="#33323D" stroke-width="24.500" d="M68 140Q34 144 27 108"/></g></g></g>
      <path fill="#A3213F" d="M74 108Q64 152 74 201H113Q122 152 116 108Z"/>
      <path fill="#A3213F" d="M95 17Q50 19 51 70Q52 112 95 126Q138 112 139 70Q140 19 95 17Z"/>
      <path fill="#FFDCC4" d="M95 41Q66 42 67 73Q69 105 95 108Q121 105 123 73Q124 42 95 41Z"/>
      <path stroke="#6E1229" stroke-width="2.6" d="M58 88Q66 112 88 119M132 88Q126 108 112 116M84 140Q82 165 87 190"/>
      <g class="nour-specs" stroke-width="1.9"><path fill="#C9DDE8" d="M68 31Q69 25 79 24.500 89 24 89.500 29 89 39 79 39.500 69 40 68 31ZM100.500 29Q101 24 111 24.500 121 25 122 31 121 40 111 39.500 101 39 100.500 29Z"/><path d="M89.500 29Q95 25.500 100.500 29"/><path stroke="#fff" d="M74 34 80 28M106 34 112 28"/></g>
      <path stroke-width="2.6" d="M76 62Q82 57 88 61M102 61Q108 57 114 62"/>
      <g fill="#4A2A1B" stroke="none"><ellipse cx="83" cy="72" rx="4" ry="5"/><circle cx="84.500" cy="70" r="1.500" fill="#fff"/><g class="nour-eye"><ellipse cx="107" cy="72" rx="4" ry="5"/><circle cx="108.500" cy="70" r="1.500" fill="#fff"/></g></g><path class="nour-wink" stroke-width="3" d="M100 74Q107 67 114 74M113 73 117 71"/>
      <g fill="#F7A08F" stroke="none" opacity=".75"><ellipse cx="75" cy="83" rx="5.500" ry="3.500"/><ellipse cx="115" cy="83" rx="5.500" ry="3.500"/></g>
      <path fill="#fff" stroke-width="2.8" d="M85 86Q95 90 105 86 103 97 95 97 87 97 85 86Z"/>
      <path class="nour-rest" stroke-width="2.8" d="M52 201Q50 178 58 162M138 201Q140 178 132 162"/>
      <g class="nour-cap"><path fill="#2B2B36" d="M61 14V37Q95 25 129 37V14Z"/><path fill="#36406F" d="M95-14 154 8 95 28 36 8Z"/><path stroke="#FFD21F" stroke-width="3" d="M95 7Q122 8 143 14V36"/><path fill="#FFD21F" stroke-width="2.4" d="M138 35H148L150 53H136Z"/><circle cx="95" cy="7" r="3.500" fill="#FFD21F" stroke="none"/></g></g>
      <g class="kitty"><g fill="#1B1B22"><path class="cat-tail" fill="none" stroke-width="10" d="M232 194Q256 190 250 168 246 154 254 146"/><path d="M190 201Q184 162 200 142H222Q240 162 235 201Z"/><path d="M185 116 187 92 202 103Q211 100 220 103L235 92 237 116Q241 146 211 147 181 146 185 116Z"/></g>
      <g fill="#F7A0B8" stroke="none"><path d="M190 99 191 108 197 104ZM232 99 231 108 225 104Z"/></g>
      <g class="cat-eyes" stroke="none"><ellipse cx="200" cy="122" rx="7" ry="7.500" fill="#FFE04A"/><ellipse cx="222" cy="122" rx="7" ry="7.500" fill="#FFE04A"/><ellipse cx="200" cy="122" rx="2.200" ry="6" fill="#15151B"/><ellipse cx="222" cy="122" rx="2.200" ry="6" fill="#15151B"/></g>
      <path fill="#F7A0B8" stroke="none" d="M208 131H214L211 134.500Z"/><path stroke="#FBFAF4" stroke-width="1.800" d="M211 135Q208 140 204 137M211 135Q214 140 218 137"/><path stroke-width="1.800" d="M184 130 172 127M184 135 173 137M238 130 250 127M238 135 249 137"/><path stroke="#5A5A68" stroke-width="2" d="M205 201V187M218 201V187"/></g>
    </svg>`;
    words.append(el("strong", "", E.credit.name), el("span", "", E.credit.line)); sign.append(words); root.append(sign);
    const me_ = el("button", "me-btn"); me_.setAttribute("aria-label", "خلّي نور تحتفل"); sign.prepend(me_); me_.append(sign.querySelector(".me-art")); let off;
    me_.onclick = () => {
      snd("box");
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
    stop(); snd("lights"); cv = el("canvas", "lightshow"); cv.setAttribute("aria-hidden", "true"); cheer = el("b", "ls-cheer" + (calm ? " still" : ""), C.sunCheer); cheer.setAttribute("role", "status");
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

// القطة الدليل: قاعدة في الركن، وفي كل جزء بتلبس لبس وتعمل حركة على موضوعه. ولما تدوس عليها تسأل عايز تروح فين وتوصّلك
if (C.guide) (() => {
  const G = C.guide, svg = h => { const t = el("template"); t.innerHTML = h; return t.content.firstChild; };
  const icon = { letter: "tulip", places: "obelisk", videos: "music", jokes: "laugh", memes: "smile", people: "balloon", future: "wand", insta: "heart", end: "crown" }, yearIcon = ["book", "bug", "robot", "camera"];
  // كل لبس: رسمة فوق القطة، و move الحركة، و eyes شكل العين
  const wear = {
    top: ["hop", "", `<path d="M36 -13H54L52 -8Q65 -3 61 6Q57 13 45 13T29 6Q25 -3 38 -8Z" fill="#D98A4E"/><path d="M30 1Q45 7 60 1" fill="none" stroke-width="2"/>`],
    letter: ["nod", "", `<path d="M62 88L80 52L88 56L70 92L60 97Z" fill="#FFD21F"/><path d="M80 52L83 46L91 50L88 56Z" fill="#FF7EA8"/>`],
    places: ["look", "", `<path d="M14 72L32 78L48 72L66 78V97L48 91L32 97L14 91Z" fill="#DDF2C4"/><path d="M32 78V97M48 72V91" stroke-width="2"/><path d="M20 84Q32 76 42 84T60 85" fill="none" stroke="#F0425F" stroke-dasharray="3 5"/>`],
    book: ["nod", "", `<path d="M45 76Q30 68 12 73V97Q30 92 45 99Q60 92 78 97V73Q60 68 45 76Z" fill="#fff"/><path d="M45 76V99M20 80H36M20 86H36M54 80H70M54 86H70" stroke-width="2"/>`],
    laptop: ["shake", "", `<path d="M20 72H70L74 97H16Z" fill="#C9D2EA"/><path d="M38 79L32 85L38 91M52 79L58 85L52 91" fill="none"/><g fill="#BFEFFA44" stroke="#fff" stroke-width="2.500"><circle cx="34.500" cy="41" r="9"/><circle cx="55.500" cy="41" r="9"/></g>`],
    robot: ["spin", "", `<path d="M45 14V-3"/><circle cx="45" cy="-5" r="4.500" fill="#7DE9F4"/><path d="M26 70H64V94H26Z" fill="#C9D2EA"/><path d="M34 77H56V87H34Z" fill="#8BE06A"/>`],
    camera: ["flash", "wink", `<path d="M22 72H34L38 66H52L56 72H68V95H22Z" fill="#B9A5F0"/><circle cx="45" cy="83" r="8" fill="#BFEFFA"/><path class="nv-flash" d="M66 58L72 48M74 64L85 58M75 72H87" stroke="#FFB21F" stroke-width="4"/>`],
    beach: ["dance", "", `<path d="M4 25Q45 9 86 25Q45 36 4 25Z" fill="#F4CE72"/><path d="M27 21C27 -1 63 -1 63 21Q45 27 27 21Z" fill="#F4CE72"/><path d="M27 17Q45 23 63 17" fill="none" stroke="#5BA88F" stroke-width="5"/><path d="M25 36H43V42Q34 50 26 43ZM47 36H65L64 43Q56 50 47 42ZM43 38H47" fill="#FF7EA8"/><path d="M72 96C64 84 66 66 74 58C82 66 84 84 78 96Z" fill="#FFD21F"/><path d="M71 70H79M70 78H80M70 86H80" stroke-width="1.800"/><path d="M64 97C62 84 66 78 72 86L76 98ZM88 95C90 82 86 76 79 86L75 98Z" fill="#6FCB5A"/>`],
    cap: ["hop", "happy", `<path d="M27 14V24Q45 32 63 24V14Z" fill="#36406F"/><path d="M45 0L82 12L45 24L8 12Z" fill="#36406F"/><path d="M45 12L73 17V30" fill="none" stroke="#FFD21F"/><path d="M73 28L69 38H77Z" fill="#FFD21F"/>`],
    music: ["dance", "happy", `<path d="M18 40C14 4 76 4 72 40" fill="none" stroke="#F0425F" stroke-width="5"/><rect x="11" y="33" width="12" height="20" rx="6" fill="#F0425F"/><rect x="67" y="33" width="12" height="20" rx="6" fill="#F0425F"/><path d="M80 24V8L92 5V20" fill="none"/><circle cx="77" cy="24" r="3.500" fill="#15151B"/><circle cx="89" cy="21" r="3.500" fill="#15151B"/>`],
    laugh: ["shake", "happy", `<path d="M23 44Q13 55 20 58Q27 57 23 44ZM67 44Q77 55 70 58Q63 57 67 44Z" fill="#5BB8F0" stroke-width="2.500"/><path d="M36 50H54Q53 62 45 62T36 50Z" fill="#F0425F"/>`],
    cool: ["nod", "", `<path d="M17 32H73V40H68V49H50V40H40V49H22V40H17Z" fill="#35C9DD" stroke="#fff" stroke-width="2.500"/><path d="M27 43L32 37M55 43L60 37" stroke="#fff"/>`],
    judge: ["bang", "", `<path d="M18 27C8 14 24 -8 45 -8S82 14 72 27Q45 14 18 27Z" fill="#fff"/><path d="M17 20Q40 -2 66 -2M22 26Q48 2 73 14M27 -1Q44 6 70 22" fill="none" stroke-width="2"/><path d="M45 54Q38 48 30 53Q24 58 17 52Q20 65 32 62Q41 61 45 56Q49 61 58 62Q70 65 73 52Q66 58 60 53Q52 48 45 54Z" fill="#8b8794"/><g class="nv-gavel"><path d="M70 97L84 58" stroke="#8A5A34" stroke-width="6"/><path d="M84 58C84 46 98 48 96 58" fill="none" stroke="#8A5A34" stroke-width="6"/></g>`],
    medal: ["hop", "happy", `<path d="M30 66L42 82M60 66L48 82" stroke="#F0425F" stroke-width="7"/><circle cx="45" cy="86" r="10" fill="#FFD21F"/><path d="M45 80L47 84L51 85L48 88L49 92L45 90L41 92L42 88L39 85L43 84Z" fill="#fff" stroke-width="1.500"/>`],
    baby: ["dance", "", `<circle cx="45" cy="54" r="8" fill="#7DE9F4"/><circle cx="45" cy="54" r="3" fill="#fff"/><path d="M70 92L82 74" stroke-width="5" stroke="#8A5A34"/><circle cx="84" cy="69" r="9" fill="#FFD21F"/><path d="M78 65L90 73M78 73L90 65" stroke-width="2"/>`],
    wizard: ["spin", "", `<path d="M45 -14L66 20Q45 28 24 20Z" fill="#8F6BFF"/><path d="M15 20Q45 34 75 20Q70 30 45 31T15 20Z" fill="#8F6BFF"/><path d="M43 5L45 0L47 5L52 6L48 9L49 14L45 11L41 14L42 9L38 6Z" fill="#FFD21F" stroke-width="1.500"/><path d="M68 94L82 66" stroke="#8A5A34" stroke-width="5"/><path d="M82 54L85 61L92 62L87 67L88 74L82 70L76 74L77 67L72 62L79 61Z" fill="#FFD21F" stroke-width="2"/>`],
    phone: ["flash", "wink", `<rect x="66" y="50" width="19" height="32" rx="4" fill="#36406F" transform="rotate(12 75 66)"/><circle cx="72" cy="57" r="2.500" fill="#fff" stroke="none"/><path d="M60 88L70 78" stroke="#1D1B22" stroke-width="9"/><path class="nv-flash" d="M88 44L93 36M80 42V33M94 54L101 51" stroke="#FFB21F" stroke-width="4"/>`],
    heart: ["beat", "happy", `<path class="nv-beat" d="M45 97C22 82 25 68 35 68Q42 68 45 75Q48 68 55 68C65 68 68 82 45 97Z" fill="#F0425F"/>`]
  };
  // الطابع الفلاحي: منديل بأوية وحلق وجلابية مشجّرة. العمّة والبرنيطة وطاقية الساحرة من غير منديل
  const GOWN = ["#E8527A", "#3E9E86", "#7A62D9", "#E98B2F", "#2F86C9"], bare = ["beach", "judge", "wizard"], keys = Object.keys(wear);
  const gown = w => { const c = w === "judge" ? "#8A6B4A" : GOWN[keys.indexOf(w) % 5]; return `<path d="M24 96C18 76 28 63 45 63S72 76 66 96Q45 101 24 96Z" fill="${c}"/>` + (w === "judge" ? `<path d="M45 66V98M35 65Q45 78 55 65" fill="none" stroke="#fff" stroke-width="2.500"/>` : [[31, 76], [45, 72], [59, 77], [38, 87], [53, 88], [28, 91], [63, 92]].map(([x, y]) => `<g stroke="none"><g fill="#fff"><circle cx="${x - 2.4}" cy="${y}" r="2"/><circle cx="${x + 2.4}" cy="${y}" r="2"/><circle cx="${x}" cy="${y - 2.4}" r="2"/><circle cx="${x}" cy="${y + 2.4}" r="2"/></g><circle cx="${x}" cy="${y}" r="1.700" fill="#FFD21F"/></g>`).join("")); };
  const scarf = w => { if (bare.includes(w)) return ""; const c = GOWN[(keys.indexOf(w) + 3) % 5], oya = ["#FFD21F", "#fff", "#7DE9F4", "#D9F24B"]; return `<path d="M70 27Q84 28 85 40Q77 40 72 33ZM71 29Q80 38 76 48Q69 43 69 34Z" fill="${c}"/><path d="M17 31Q19 10 45 10T73 31Q45 19 17 31Z" fill="${c}"/><g stroke="none" fill="#fff"><circle cx="32" cy="19" r="1.800"/><circle cx="45" cy="15" r="1.800"/><circle cx="58" cy="19" r="1.800"/></g>` + [[19, 31], [27, 28], [36, 26.5], [45, 26], [54, 26.5], [63, 28], [71, 31]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.400" stroke-width="1.800" fill="${oya[i % 4]}"/>`).join(""); };
  const jewel = w => w === "judge" ? "" : `<g fill="#FFD21F" stroke-width="1.800"><path d="M17 50A6 6 0 1 0 25 57A5 5 0 0 1 17 50Z"/><path d="M73 50A6 6 0 1 1 65 57A5 5 0 0 0 73 50Z"/></g><g fill="#FF5D7E" opacity=".75" stroke="none"><circle cx="27" cy="52" r="4"/><circle cx="63" cy="52" r="4"/></g>`;
  const yearWear = ["book", "laptop", "robot", "camera"], idWear = { letter: "letter", places: "places", videos: "music", jokes: "laugh", memes: "cool", people: "baby", future: "wizard", insta: "phone", end: "heart" };
  let y = 0; const stops = [{ name: G.top, at: null, ic: "star", w: "top" }, ...[...document.querySelectorAll("section h2, footer h2")].map(h => {
    const box = h.closest(".ct, .gala-top") || h.closest("section, footer"), c = box.classList, id = box.id;
    const wr = c.contains("ct") ? "judge" : c.contains("gala-top") ? "medal" : c.contains("grad") ? "cap" : c.contains("desert") ? "beach" : c.contains("year") ? yearWear[y % 4] : idWear[id] || "top";
    return { w: wr, name: id === "letter" ? G.letter : h.textContent, at: box, h, ic: c.contains("ct") ? "chat" : c.contains("gala-top") ? "cup" : c.contains("grad") ? "cap" : c.contains("desert") ? "ball" : c.contains("year") ? yearIcon[y++ % 4] : icon[id] || "spark" };
  })];
  const cat = el("button", "nv-cat"), menu = el("div", "nv-menu"), grid = el("div", "nv-grid"), veil = el("div", "nv-veil"), ink = 'stroke="#15151B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  cat.setAttribute("aria-label", G.button); cat.setAttribute("aria-expanded", false); veil.setAttribute("aria-hidden", "true"); menu.id = "nv-menu"; cat.setAttribute("aria-controls", "nv-menu"); menu.setAttribute("role", "group"); menu.setAttribute("aria-label", G.ask);
  // القطة قاعدة ووشها لينا، واللبس بيتبدّل فوقها
  const EYES = { "": `<g class="nv-eyes" fill="#FFE34D" stroke="none"><ellipse cx="35" cy="41" rx="6" ry="7"/><ellipse cx="55" cy="41" rx="6" ry="7"/><g fill="#15151B"><ellipse cx="36" cy="41" rx="2.200" ry="5"/><ellipse cx="54" cy="41" rx="2.200" ry="5"/></g></g>`, happy: `<path d="M28 43Q35 34 41 43M49 43Q55 34 62 43" fill="none" stroke="#FFE34D" stroke-width="4"/>`, wink: `<g fill="#FFE34D" stroke="none"><ellipse cx="35" cy="41" rx="6" ry="7"/><ellipse cx="36" cy="41" rx="2.200" ry="5" fill="#15151B"/></g><path d="M49 41L61 38M49 41L61 44" stroke="#FFE34D" stroke-width="3.500"/>` };
  const shape = `<path class="nv-tail" d="M68 88C88 90 88 70 80 64" fill="none" stroke-width="8"/><path d="M24 96C18 74 30 60 45 60S72 74 66 96Q45 101 24 96Z" fill="#1D1B22"/><path d="M18 40L17 11L33 20Q45 16 57 20L73 11L72 40C74 72 16 72 18 40Z" fill="#1D1B22"/>`;
  const dress = w => { const [move, eyes, art] = wear[w]; cat.replaceChildren(svg(`<svg viewBox="-8 -18 112 122" aria-hidden="true"><g class="nv-halo" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">${shape}</g><g class="nv-body"><g ${ink}>${shape}<path d="M22 20L23 28M68 20L67 28" stroke="#FF9DB5" stroke-width="5"/>${EYES[eyes]}<path d="M42 50H48L45 53Z" fill="#FF9DB5" stroke-width="2"/><path d="M12 46L22 48M12 55L22 53M78 46L68 48M78 55L68 53" stroke="#8b8794" stroke-width="1.800"/>${gown(w)}${scarf(w)}${jewel(w)}${art}</g></g></svg>`)); cat.dataset.move = move; };
  const act = i => { dress(stops[i].w); cat.classList.remove("act"); void cat.offsetWidth; cat.classList.add("act"); };
  menu.append(snd.button(), el("h3", "", G.ask), grid);
  const items = stops.map((s, i) => { const b = vars(el("button", "nv-go"), { p: papers[i % 5] }); b.append(doodle(s.ic, 34), el("span", "", s.name)); b.onclick = () => travel(s); grid.append(b); return b; });
  document.body.append(veil, menu, cat);

  let cur = 0, busy = false, tick = false;
  const mid = () => { const r = cat.getBoundingClientRect(); return r.left + r.width / 2; };
  const topOf = s => s.at ? Math.max(0, s.at.getBoundingClientRect().top + scrollY - (s.at.matches(".ct, .gala-top") ? 44 : 12)) : 0;
  const place = () => {
    tick = false; menu.style.setProperty("--tail", mid() - menu.offsetLeft + "px");
    let n = 0; stops.forEach((s, i) => { if (s.at && s.at.getBoundingClientRect().top < innerHeight * .45) n = i; });
    if (n !== cur) { cur = n; if (!busy) act(n); }
  };
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(place); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  const open = on => {
    menu.classList.toggle("on", on); cat.classList.toggle("up", on); cat.setAttribute("aria-expanded", on); if (!on) return; place();
    items.forEach((b, i) => { b.classList.toggle("now", i === cur); i === cur ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); const g = items[cur]; grid.scrollTop = g.offsetTop - grid.clientHeight / 2 + g.offsetHeight / 2;
  };
  cat.onclick = () => { if (busy) return; const o = !menu.classList.contains("on"); if (o) snd("mew"); open(o); };
  addEventListener("pointerdown", e => { if (menu.classList.contains("on") && !menu.contains(e.target) && !cat.contains(e.target)) open(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("on")) { open(false); cat.focus(); } });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function travel(s) {
    if (busy) return; busy = true; snd("travel"); open(false); const jump = () => { scrollTo({ top: topOf(s), behavior: "instant" }); place(); };
    if (calm) jump(); else {
      const hole = () => { veil.style.setProperty("--x", mid() + "px"); veil.style.setProperty("--y", innerHeight - 34 + "px"); };
      hole(); veil.replaceChildren(doodle(s.ic, 110), el("b", "", s.name)); veil.classList.add("on"); await wait(40); veil.classList.add("full"); act(stops.indexOf(s)); await wait(520); jump(); await wait(330); jump(); hole(); veil.classList.remove("full"); await wait(480); veil.classList.remove("on");
    }
    if (s.h) { s.h.tabIndex = -1; s.h.focus({ preventScroll: true }); } busy = false; act(cur);
  }
  dress("top"); place();
})();
