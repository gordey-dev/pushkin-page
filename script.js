// Вся интерактивность страницы. Без внешних библиотек.
const nf = new Intl.NumberFormat("ru-RU");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= Вкладки профиля ================= */
const tabs = [...document.querySelectorAll(".tab")];
const panels = [...document.querySelectorAll(".panel")];

function showTab(name) {
  const exists = panels.some((p) => p.dataset.panel === name);
  if (!exists) name = "feed";

  tabs.forEach((t) => {
    const on = t.dataset.tab === name;
    t.classList.toggle("is-active", on);
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });

  panels.forEach((p) => {
    const on = p.dataset.panel === name;
    p.hidden = !on;
    if (on && !reduceMotion) {
      p.classList.remove("is-entering");
      void p.offsetWidth; // перезапуск анимации
      p.classList.add("is-entering");
    }
  });

  if (location.hash !== "#" + name) {
    history.replaceState(null, "", "#" + name);
  }
}

tabs.forEach((t, i) => {
  t.addEventListener("click", () => showTab(t.dataset.tab));
  t.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    showTab(next.dataset.tab);
  });
});

showTab(location.hash.replace("#", "") || "feed");

/* ================= Тема ================= */
const themeBtn = document.getElementById("themeBtn");
const root = document.documentElement;

function syncThemeBtn() {
  const dark = root.dataset.theme === "dark";
  themeBtn.setAttribute("aria-pressed", String(dark));
  themeBtn.title = dark ? "Включить светлую тему" : "Включить тёмную тему";
}

themeBtn.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
  syncThemeBtn();
});

syncThemeBtn();

/* ================= Анимированные счётчики ================= */
function animateCount(el) {
  const target = Number(el.dataset.count || 0);
  if (reduceMotion) { el.textContent = nf.format(target); return; }

  const duration = 900;
  const start = performance.now();
  el.textContent = nf.format(0);

  const step = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = nf.format(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

document.querySelectorAll(".stats dd[data-count]").forEach(animateCount);

/* ================= Подписка (+1 к счётчику) ================= */
const follow = document.getElementById("followBtn");
const subs = document.getElementById("subsCount");
const subsBase = subs ? Number(subs.dataset.count || 0) : 0;
let subscribed = false;

if (follow && subs) {
  follow.setAttribute("aria-pressed", "false");
  follow.addEventListener("click", () => {
    subscribed = !subscribed;
    follow.classList.toggle("is-followed", subscribed);
    follow.textContent = subscribed ? "Вы подписаны" : "Подписаться";
    follow.setAttribute("aria-pressed", String(subscribed));

    subs.textContent = nf.format(subsBase + (subscribed ? 1 : 0));

    if (!reduceMotion) {
      subs.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }],
        { duration: 260, easing: "ease-out" }
      );
    }
  });
}

/* ================= Лайки ================= */
document.querySelectorAll(".react--like").forEach((btn) => {
  const base = Number(btn.dataset.count || 0);
  const out = btn.querySelector(".react__n");

  const render = () => {
    const liked = btn.getAttribute("aria-pressed") === "true";
    out.textContent = nf.format(base + (liked ? 1 : 0));
  };

  btn.addEventListener("click", () => {
    const liked = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-pressed", String(!liked));
    render();
    if (!reduceMotion) {
      btn.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
        { duration: 220, easing: "ease-out" }
      );
    }
  });

  render();
});

/* ================= Появление постов ================= */
const posts = [...document.querySelectorAll(".post")];

if (reduceMotion || !("IntersectionObserver" in window)) {
  posts.forEach((p) => p.classList.add("is-in"));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  posts.forEach((p) => io.observe(p));
}

/* ================= Лайтбокс ================= */
const lightbox = document.getElementById("lightbox");
const lbImg = lightbox.querySelector(".lightbox__img");
const lbCap = lightbox.querySelector(".lightbox__cap");
const lbClose = lightbox.querySelector(".lightbox__close");
let lastFocused = null;

function openLightbox(src, caption, alt) {
  lastFocused = document.activeElement;
  lbImg.src = src;
  lbImg.alt = alt || caption || "";
  lbCap.textContent = caption || "";
  lightbox.hidden = false;
  document.body.classList.add("is-locked");
  lbClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove("is-locked");
  lbImg.src = "";
  if (lastFocused) lastFocused.focus();
}

document.querySelectorAll(".shot").forEach((btn) => {
  btn.addEventListener("click", () => {
    const img = btn.querySelector("img");
    openLightbox(img.src, btn.dataset.caption, img.alt);
  });
});

lbClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
});

/* ================= Заглушки для ссылок ================= */
document.querySelectorAll('a[href="#"]').forEach((a) => {
  a.addEventListener("click", (e) => e.preventDefault());
});
