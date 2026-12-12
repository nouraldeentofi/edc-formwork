/* EDC — site script. Edit contact details here; an empty value hides its buttons. */
const CONFIG = {
  name: "شركة الخبرة والتصميم للاستشارات الهندسية",
  whatsapp: "966530044771",            // digits only, used for every WhatsApp link and the quote form
  phone: "+966530044771",
  email: "",                           // none yet
  linkedin: "https://www.linkedin.com/company/aluminumformworksystem",
  maps: "https://www.google.com/maps/search/?api=1&query=Almosa+Tower+Prince+Turki+Street+Al+Khobar",
  BASE_URL: "https://nouraldeentofi.github.io/edc-formwork/",
  MAKER: "https://nouraldeentofi.com",
  waHello: "السلام عليكم، وصلت لكم من موقع EDC وعندي استفسار عن قوالب الألمنيوم."
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const waURL = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* contact links from CONFIG */
const hrefs = {
  phone: CONFIG.phone && "tel:" + CONFIG.phone,
  whatsapp: CONFIG.whatsapp && waURL(CONFIG.waHello),
  email: CONFIG.email && "mailto:" + CONFIG.email,
  linkedin: CONFIG.linkedin, maps: CONFIG.maps, maker: CONFIG.MAKER
};
$$("[data-cfg]").forEach((a) => {
  const v = hrefs[a.dataset.cfg];
  if (v) a.href = v; else (a.closest(".foot-links li") || a).hidden = true;
});

/* header glass + reading progress */
const hdr = $(".hdr"), bar = $(".progress");
let ticking = false;
const onScroll = () => {
  ticking = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  hdr.classList.toggle("scrolled", scrollY > 24);
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
};
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* in-page links scroll smoothly (kept out of CSS so scripted scrolls stay instant) */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'), t = a && $(a.getAttribute("href"));
  if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", a.getAttribute("href"));
});

/* panels slide in and lock */
const lockIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("is-in"); lockIO.unobserve(e.target); }
}), { rootMargin: "0px 0px -6% 0px", threshold: 0.1 });
$$("[data-lock]").forEach((el) => lockIO.observe(el));

/* pause looping motion off screen */
const loopIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("paused", !e.isIntersecting)));
$$(".hero").forEach((el) => loopIO.observe(el));

/* numbers count up */
const countIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  countIO.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = 1500;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US");
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
if (!reduce) $$("[data-count]").forEach((el) => { el.textContent = "0"; countIO.observe(el); });

/* section reached → nav highlight */
const navLinks = $$('.nav a[href^="#"], .dock a[href^="#"]');
const secIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  navLinks.forEach((a) => a.getAttribute("href") === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => secIO.observe(s));

/* services: image follows the active row (desktop), dots follow the swipe (phone) */
const svc = $(".svc"), rows = $$(".svc > li"), wide = matchMedia("(min-width: 1021px)");
const setRow = (li) => {
  rows.forEach((r) => r.classList.toggle("on", r === li));
  if (!wide.matches) return;
  const img = $(".svc-img", li), max = svc.offsetHeight - img.offsetHeight;
  svc.style.setProperty("--y", Math.max(0, Math.min(max, li.offsetTop + li.offsetHeight / 2 - img.offsetHeight / 2)) + "px");
};
rows.forEach((li) => { li.addEventListener("mouseenter", () => setRow(li)); li.addEventListener("focusin", () => setRow(li)); });
const dots = $$(".dots i");
const dotIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.intersectionRatio >= 0.6 && !wide.matches) dots.forEach((d, k) => d.classList.toggle("on", k === rows.indexOf(e.target)));
}), { root: svc, threshold: 0.6 });
rows.forEach((li) => dotIO.observe(li));

/* ---------- quote form ---------- */
const form = $("#qform"), status = $("#q-status"), pins = $$(".prog i");
const S = { type: "", area: "", floors: "", floorsMore: false, city: "", cityOther: "", svc: [], name: "" };
const ORDER = ["type", "area", "floors", "city", "svc", "name"];
const digits = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d]/g, "");
const field = (k) => $(`.f[data-k="${k}"]`);

const RULES = {
  type: () => S.type ? "" : "اختر نوع المشروع",
  area: () => !S.area ? "اكتب مساحة المشروع" : +S.area < 10 ? "تأكد من المساحة، بالمتر المربع" : "",
  floors: () => !S.floors ? (S.floorsMore ? "كم دور بالضبط؟ اكتب العدد" : "حدد عدد الأدوار") : S.floorsMore && +S.floors < 5 ? "العدد هنا 5 أدوار أو أكثر" : "",
  city: () => !S.city ? "اختر مدينة المشروع" : S.city === "أخرى" && !S.cityOther.trim() ? "اكتب اسم المدينة" : "",
  svc: () => S.svc.length ? "" : "اختر خدمة وحدة على الأقل",
  name: () => S.name.trim().length > 1 ? "" : "اكتب اسمك عشان نعرف مين نكلّم"
};

const values = () => ({
  type: S.type,
  area: S.area ? (+S.area).toLocaleString("en-US") + " متر مربع" : "",
  floors: S.floors,
  city: S.city === "أخرى" ? S.cityOther.trim() : S.city,
  svc: S.svc.join("، "),
  name: S.name.trim()
});
const message = () => {
  const v = values();
  return ["السلام عليكم، أبي تسعيرة لمشروعي:", "",
    `1. نوع المشروع: ${v.type}`, `2. المساحة الإجمالية: ${v.area}`, `3. عدد الأدوار: ${v.floors}`,
    `4. المدينة: ${v.city}`, `5. الخدمات المطلوبة: ${v.svc}`, "", `الاسم: ${v.name}`].join("\n");
};

function check(k, show) {
  const msg = RULES[k](), f = field(k), err = $(".err", f);
  if (show || f.classList.contains("bad")) {
    f.classList.toggle("bad", !!msg);
    $$(".ctl", f).forEach((c) => c.setAttribute("aria-invalid", !!msg));
    if (msg) err.textContent = msg;
    else setTimeout(() => { if (!f.classList.contains("bad")) err.textContent = ""; }, 250);
  }
  return !msg;
}
function update() {
  ORDER.forEach((k, i) => { pins[i].classList.toggle("on", !RULES[k]()); if (field(k).classList.contains("bad")) check(k); });
  const v = values();
  $$("[data-p]").forEach((s) => { s.textContent = v[s.dataset.p] || "—"; s.classList.toggle("ph", !v[s.dataset.p]); });
  status.textContent = ""; status.classList.remove("warn");
}
const openMore = (id, open) => $(id).classList.toggle("open", open);

/* custom dropdowns */
const dds = $$(".dd");
function setDD(dd, open, focusOpt) {
  dd.classList.toggle("open", open);
  dd.closest(".f").classList.toggle("raised", open);
  document.body.classList.toggle("picking", open && !!$(".dd.open"));
  $(".dd-btn", dd).setAttribute("aria-expanded", open);
  if (open) setTimeout(() => $(".dd-list", dd).scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }), 60);
  if (open && focusOpt) {
    const opts = $$("[role=option]", dd);
    (opts.find((o) => o.getAttribute("aria-selected") === "true") || opts[0]).focus();
  }
}
function pick(dd, o) {
  $$("[role=option]", dd).forEach((x) => x.setAttribute("aria-selected", x === o));
  const v = $(".dd-v", dd), k = dd.dataset.k, val = o.textContent.trim();
  v.textContent = val; v.classList.remove("is-empty");
  S[k] = val;
  setDD(dd, false);
  if (k === "city") {
    openMore("#city-more", val === "أخرى");
    if (val === "أخرى") { setTimeout(() => $("#city-other").focus(), 60); update(); return; }
  }
  $(".dd-btn", dd).focus();
  update();
}
dds.forEach((dd) => {
  const btn = $(".dd-btn", dd), opts = $$("[role=option]", dd);
  opts.forEach((o) => { o.tabIndex = -1; o.addEventListener("click", () => pick(dd, o)); });
  btn.addEventListener("click", () => { const open = !dd.classList.contains("open"); dds.forEach((d) => d !== dd && setDD(d, false)); setDD(dd, open, open); });
  dd.addEventListener("keydown", (e) => {
    const i = opts.indexOf(document.activeElement);
    if (e.key === "Escape" && dd.classList.contains("open")) { e.preventDefault(); setDD(dd, false); btn.focus(); return; }
    if (i < 0) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setDD(dd, true, true); } return; }
    const go = { ArrowDown: Math.min(i + 1, opts.length - 1), ArrowUp: Math.max(i - 1, 0), Home: 0, End: opts.length - 1 }[e.key];
    if (go !== undefined) { e.preventDefault(); opts[go].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(dd, opts[i]); }
    else if (e.key === "Tab") setDD(dd, false);
  });
});
document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) dds.forEach((d) => setDD(d, false)); });

/* floors: chips 1–4, "5+" opens the exact-number input */
const floorChips = $$(".seg .chip"), floorsInp = $("#floors");
floorChips.forEach((c) => c.addEventListener("click", () => {
  floorChips.forEach((x) => x.setAttribute("aria-checked", x === c));
  S.floorsMore = c.dataset.n === "5+";
  openMore("#floors-more", S.floorsMore);
  S.floors = S.floorsMore ? digits(floorsInp.value) : c.dataset.n;
  if (S.floorsMore) setTimeout(() => floorsInp.focus(), 60);
  update();
}));
floorsInp.addEventListener("input", () => { floorsInp.value = digits(floorsInp.value).slice(0, 3); S.floors = floorsInp.value; update(); });

/* text inputs */
$("#area").addEventListener("input", (e) => { e.target.value = digits(e.target.value).slice(0, 8); S.area = e.target.value; update(); });
$("#city-other").addEventListener("input", (e) => { S.cityOther = e.target.value; update(); });
$("#name").addEventListener("input", (e) => { S.name = e.target.value; update(); });

/* services chips (multi) */
const svcChips = $$(".chips .chip");
const readSvc = () => { S.svc = svcChips.filter((c) => c.getAttribute("aria-pressed") === "true").map((c) => c.dataset.v); update(); };
svcChips.forEach((c) => c.addEventListener("click", () => { c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"); readSvc(); }));
$$("[data-pick]").forEach((a) => a.addEventListener("click", () => {
  const c = svcChips.find((x) => x.dataset.v === a.dataset.pick);
  if (c) { c.setAttribute("aria-pressed", "true"); readSvc(); }
}));

/* Enter moves to the next field; on the name field it sends */
$$("input", form).forEach((inp) => inp.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  if (inp.enterKeyHint === "send") return form.requestSubmit();
  const next = inp.closest(".f").nextElementSibling;
  if (next) $(".ctl, .chip", next).focus();
}));

/* hide the phone dock while the keyboard is up */
form.addEventListener("focusin", (e) => { if (e.target.matches("input")) document.body.classList.add("typing"); });
form.addEventListener("focusout", () => setTimeout(() => { if (!document.activeElement.matches("#qform input")) document.body.classList.remove("typing"); }, 80));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = ORDER.filter((k) => !check(k, true));
  if (bad.length) {
    status.textContent = bad.length === 1 ? "باقي خانة وحدة، شوف الملاحظة بالأحمر" : `باقي ${bad.length} خانات، شوف الملاحظات بالأحمر`;
    status.classList.add("warn");
    const f = field(bad[0]);
    ($(".more.open .ctl", f) || $(".ctl, .chip", f)).focus({ preventScroll: true });
    f.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    return;
  }
  const url = waURL(message());
  const w = window.open(url, "_blank");
  if (w) w.opener = null; else location.href = url;
  status.textContent = "تمام، فتحنا لك الواتساب. اضغط إرسال هناك ويوصلنا طلبك.";
});
update();
