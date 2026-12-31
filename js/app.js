let winner,
  spinning = false,
  toastTimer;

function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2000);
}
const commit = (msg) => {
  save();
  render();
  if (msg) toast(msg);
};
const resetVetoes = () => data.places.forEach((p) => (p.vetoed = false));

function confetti() {
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 90% 55%);animation-delay:${Math.random() * 0.5}s`;
    $("winBox").append(c);
    setTimeout(() => c.remove(), 2600);
  }
}

function spin() {
  const list = active();
  if (!list.length || spinning) return;
  spinning = true;
  document.querySelector(".app").inert = true;
  winner = list[Math.floor(Math.random() * list.length)];
  const btn = $("spin"),
    start = Date.now();
  let i = 0;
  btn.classList.add("spinning");
  (function tick() {
    const t = Date.now() - start;
    if (t < 2500) {
      btn.textContent = list[i++ % list.length].name;
      return setTimeout(tick, 60 + t / 12);
    }
    spinning = false;
    document.querySelector(".app").inert = false;
    btn.classList.remove("spinning");
    render();
    $("winName").textContent = winner.name;
    $("winBox").showModal();
    confetti();
  })();
}

$("spin").onclick = spin;
$("again").onclick = () => {
  $("winBox").close();
  spin();
};
$("eat").onclick = () => {
  const now = new Date().toISOString();
  winner.lastAte = now;
  data.history.unshift({
    id: "h" + Date.now(),
    date: now,
    name: winner.name,
    category: winner.category,
    budget: winner.budget,
  });
  resetVetoes();
  $("winBox").close();
  commit("Na-log na. Enjoy your meal!");
};

function openForm(p) {
  const f = $("form");
  f.reset();
  f.elements.id.value = p ? p.id : "";
  if (p)
    ["name", "category", "budget", "distance", "note"].forEach(
      (k) => (f.elements[k].value = p[k] || ""),
    );
  $("formTitle").textContent = p ? "Edit Kainan" : "Add Kainan";
  $("formBox").showModal();
}
$("form").elements.category.innerHTML = CATEGORIES.map(
  (c) => `<option>${c}</option>`,
).join("");
$("add").onclick = () => openForm();
$("form").onsubmit = (e) => {
  if (e.submitter && e.submitter.value === "cancel") return;
  const v = Object.fromEntries(new FormData(e.target));
  v.name = v.name.trim();
  if (!v.name) {
    e.preventDefault();
    return toast("Lagyan ng pangalan.");
  }
  if (v.id)
    Object.assign(
      data.places.find((p) => p.id === v.id),
      v,
    );
  else
    data.places.push({
      ...v,
      id: "p" + Date.now(),
      lastAte: null,
      vetoed: false,
    });
  commit(v.id ? "Na-update na!" : "Na-add na!");
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { tab, key, val, act, log } = b.dataset;
  if (tab) {
    document
      .querySelectorAll(".tab")
      .forEach((s) => s.classList.toggle("active", s.id === tab));
    document
      .querySelectorAll("nav button")
      .forEach((n) => n.classList.toggle("on", n === b));
  }
  if (key) {
    filters[key] = val;
    render();
  }
  if (act === "unlog") {
    data.history = data.history.filter((h) => h.id !== log);
    return commit("Na-delete ang log.");
  }
  if (!act) return;
  const el = b.closest(".card");
  const p = data.places.find((x) => x.id === el.dataset.id);
  if (!p) return;
  if (act === "veto") {
    el.classList.add("out");
    p.vetoed = true;
    save();
    setTimeout(() => commit("Na-veto: " + p.name), 300);
  }
  if (act === "edit") openForm(p);
  if (act === "delete" && confirm(`Delete "${p.name}"?`)) {
    data.places = data.places.filter((x) => x !== p);
    commit("Na-delete na.");
  }
});

$("recent").onchange = render;
$("search").oninput = render;
$("reset").onclick = () => {
  resetVetoes();
  commit("Na-reset ang round.");
};
$("clear").onclick = () => {
  if (!confirm("Clear all history?")) return;
  data.history = [];
  commit("Cleared ang history.");
};
$("export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = "saan-tayo-kakain-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Na-export na.");
};
$("import").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!isValid(d)) throw new Error("invalid");
    if (confirm("Papalitan ang current data. Ituloy?")) {
      data = d;
      commit("Na-restore na!");
    }
  } catch (err) {
    toast("Invalid na backup file.");
  }
  e.target.value = "";
};

render();