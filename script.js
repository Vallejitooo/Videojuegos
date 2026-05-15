const games = [
  { title: "The Legend of Zelda: Breath of the Wild", genre: "Aventura", year: 2017, players: "1-2", price: 59.99, tags: ["Mundo abierto", "Exploración"] },
  { title: "Elden Ring", genre: "Acción", year: 2022, players: "1", price: 59.99, tags: ["RPG", "Bosses"] },
  { title: "Hades", genre: "Acción", year: 2020, players: "1-2", price: 24.99, tags: ["Roguelike", "Narrativa"] },
  { title: "Cyberpunk 2077", genre: "Aventura", year: 2020, players: "1", price: 49.99, tags: ["Historia", "Mundo abierto"] },
  { title: "Stardew Valley", genre: "Estrategia", year: 2016, players: "1-4", price: 14.99, tags: ["Gestión", "Vida"] },
  { title: "Civilization VI", genre: "Estrategia", year: 2016, players: "1-6", price: 39.99, tags: ["Estrategia", "Turnos"] },
  { title: "FIFA 23", genre: "Deportes", year: 2022, players: "1-2", price: 29.99, tags: ["Fútbol", "Multijugador"] },
  { title: "EA SPORTS FC 24", genre: "Deportes", year: 2023, players: "1-2", price: 34.99, tags: ["Fútbol", "Carrera"] },
  { title: "Final Fantasy XVI", genre: "RPG", year: 2023, players: "1", price: 69.99, tags: ["Acción", "Historia"] },
];

function el(id) {
  return document.getElementById(id);
}

function formatPrice(n) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;") 
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createGameCard(game) {
  const article = document.createElement("article");
  article.className = "card";

  article.innerHTML = `
    <div class="top">
      <div class="poster" aria-hidden="true">🎮</div>
      <div style="display:grid;gap:4px;">
        <h3 title="${escapeHtml(game.title)}">${escapeHtml(game.title)}</h3>
        <div class="badges" aria-label="Etiquetas">
          <span class="badge">${escapeHtml(game.genre)}</span>
          <span class="badge">${game.year}</span>
          <span class="badge">${escapeHtml(game.players)} jugadores</span>
        </div>
      </div>
    </div>

    <p>${game.tags.map(escapeHtml).join(" · ")}</p>

    <div class="meta">
      <span class="small">Precio</span>
      <span class="price">${formatPrice(game.price)}</span>
    </div>
  `;

  return article;
}

function renderGames(filterGenre) {
  const grid = el("gamesGrid");
  grid.innerHTML = "";

  const filtered = filterGenre === "Todos" ? games : games.filter((g) => g.genre === filterGenre);
  filtered.forEach((g) => grid.appendChild(createGameCard(g)));
}

function setupFilters() {
  const chips = document.querySelectorAll(".chip[data-filter]");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      renderGames(chip.getAttribute("data-filter"));
    });
  });
}

function setupThemeToggle() {
  const themeBtn = el("themeBtn");
  const root = document.documentElement;

  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") {
    root.dataset.theme = saved;
  } else {
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    root.dataset.theme = prefersLight ? "light" : "dark";
  }

  const applyIcon = () => {
    const isLight = root.dataset.theme === "light";
    themeBtn.textContent = isLight ? "🌙" : "🌓";
  };

  applyIcon();

  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
    applyIcon();
  });
}

function setupReviews() {
  el("year").textContent = String(new Date().getFullYear());

  const form = el("reviewForm");
  const ul = el("reviewsUl");
  const storageKey = "videojuegos_reviews";

  function loadReviews() {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  function saveReviews(list) {
    localStorage.setItem(storageKey, JSON.stringify(list));
  }

  function renderReviews() {
    const reviews = loadReviews();
    ul.innerHTML = "";

    if (reviews.length === 0) {
      const li = document.createElement("li");
      li.className = "hint";
      li.textContent = "Aún no hay reseñas. ¡Sé la primera persona en escribir!";
      ul.appendChild(li);
      return;
    }

    reviews
      .slice()
      .reverse()
      .forEach((r) => {
        const li = document.createElement("li");
        li.className = "review-item";

        const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);

        li.innerHTML = `
          <div class="row">
            <strong>${escapeHtml(r.name)}</strong>
            <span class="rating">${stars}</span>
          </div>
          <p><strong>${escapeHtml(r.game)}</strong></p>
          <p>${escapeHtml(r.comment)}</p>
        `;

        ul.appendChild(li);
      });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(form);
    const review = {
      name: String(fd.get("name") || "").trim(),
      game: String(fd.get("game") || "").trim(),
      rating: Number(fd.get("rating") || 5),
      comment: String(fd.get("comment") || "").trim(),
      createdAt: Date.now(),
    };

    const reviews = loadReviews();
    reviews.push(review);
    saveReviews(reviews);

    form.reset();
    renderReviews();
  });

  renderReviews();
}

function bootstrapStats() {
  el("statPlayers").textContent = "120";
  el("statGames").textContent = String(games.length);
  const unique = new Set(games.map((g) => g.genre));
  el("statGenres").textContent = String(unique.size);
}

document.addEventListener("DOMContentLoaded", () => {
  bootstrapStats();
  renderGames("Todos");
  setupFilters();
  setupThemeToggle();
  setupReviews();
});

