// Небольшая интерактивность: лайки и кнопка «Подписаться».
// Всё считается на клиенте, никакой сервер не нужен — страница статическая.

const nf = new Intl.NumberFormat("ru-RU");

// --- Лайки ---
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
    btn.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
      { duration: 220, easing: "ease-out" }
    );
  });

  render();
});

// --- Подписка ---
const follow = document.getElementById("followBtn");
if (follow) {
  follow.addEventListener("click", () => {
    const on = follow.classList.toggle("is-followed");
    follow.textContent = on ? "Вы подписаны" : "Подписаться";
  });
}

// --- Заглушки для ссылок ---
document.querySelectorAll('a[href="#"]').forEach((a) => {
  a.addEventListener("click", (e) => e.preventDefault());
});
