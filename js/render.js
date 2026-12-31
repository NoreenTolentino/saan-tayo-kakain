const $ = (id) => document.getElementById(id);
const filters = { budget: "All", distance: "All", category: "All" };

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function chips(el, key, options) {
  $(el).innerHTML = options
    .map(
      (o) =>
        `<button class="chip ${filters[key] === o ? "on" : ""}" data-key="${key}" data-val="${o}">${o}</button>`,
    )
    .join("");
}

function ateLabel(iso) {
  const d = daysSince(iso);
  return d === Infinity
    ? "Never"
    : d === 0
      ? "Today"
      : d === 1
        ? "Yesterday"
        : d + " days ago";
}

const matches = (p) =>
  (filters.budget === "All" || p.budget === filters.budget) &&
  (filters.distance === "All" || p.distance === filters.distance) &&
  (!$("recent").checked || daysSince(p.lastAte) > 3);

const active = () => data.places.filter((p) => matches(p) && !p.vetoed);

const card = (p, buttons) => `<article class="card" data-id="${esc(p.id)}">
  <strong>${esc(p.name)}</strong><br>
  <span class="badge">${esc(p.category)}</span><span class="badge">${esc(p.budget)}</span>
  <span class="badge">${esc(p.distance)}</span><span class="badge">Last ate: ${ateLabel(p.lastAte)}</span>
  ${p.note ? `<p>${esc(p.note)}</p>` : ""}<div>${buttons}</div></article>`;

function render() {
  chips("budgetChips", "budget", ["All", "₱", "₱₱", "₱₱₱"]);
  chips("distChips", "distance", ["All", "Walking", "Malapit", "Malayo"]);
  chips("catChips", "category", ["All", ...CATEGORIES]);

  const list = active();
  $("candidates").innerHTML =
    list
      .map((p) =>
        card(p, '<button class="ghost" data-act="veto">VETO (Pass)</button>'),
      )
      .join("") ||
    '<p class="card">Walang natira. Baguhin ang filters o i-reset ang round.</p>';
  $("spin").textContent = `PAIKUTIN NA! (Pick For Us) · ${list.length} choices`;
  $("spin").disabled = !list.length;

  const q = $("search").value.trim().toLowerCase();
  const found = data.places.filter(
    (p) =>
      (filters.category === "All" || p.category === filters.category) &&
      `${p.name} ${p.note || ""}`.toLowerCase().includes(q),
  );
  $("count").textContent = `${data.places.length} saved spots`;
  $("places").innerHTML =
    found
      .map((p) =>
        card(
          p,
          '<button class="ghost" data-act="edit">Edit</button> <button class="ghost" data-act="delete">Delete</button>',
        ),
      )
      .join("") || '<p class="card">Walang nahanap.</p>';

  const tally = {};
  data.history.forEach((h) => (tally[h.name] = (tally[h.name] || 0) + 1));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  $("fav").textContent = top
    ? `⭐ Most visited: ${top[0]} (${top[1]}x)`
    : "⭐ Wala pang favorite. Kain muna!";
  $("logs").innerHTML = data.history
    .map(
      (h) => `<article class="card">
    <strong>${esc(h.name)}</strong><br><small>${new Date(h.date).toLocaleDateString("en-PH", { dateStyle: "medium" })}</small><br>
    <span class="badge">${esc(h.category)}</span><span class="badge">${esc(h.budget)}</span><br>
    <button class="ghost" data-act="unlog" data-log="${esc(h.id)}">Delete</button></article>`,
    )
    .join("");
}