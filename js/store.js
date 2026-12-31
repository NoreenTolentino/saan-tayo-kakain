const KEY = "saanTayoKakain";
const CATEGORIES = [
  "Pinoy",
  "Fast Food",
  "Samgyup",
  "Japanese",
  "Cafe/Snacks",
  "Street Food",
  "Seafood",
  "Other",
];

const daysAgoISO = (n) => new Date(Date.now() - n * 864e5).toISOString();

function defaults() {
  const rows = [
    ["Samgyupsalamat", "Samgyup", "₱₱₱", "Malapit", null],
    ["Jollibee", "Fast Food", "₱", "Walking", 2],
    ["Kanto Pares & Mami", "Street Food", "₱", "Walking", null],
    ["Ramen Nagi", "Japanese", "₱₱₱", "Malayo", 14],
    ["Mang Inasal", "Pinoy", "₱₱", "Malapit", 5],
    ["Local Milk Tea & Takoyaki", "Cafe/Snacks", "₱", "Walking", null],
  ];
  return {
    places: rows.map(([name, category, budget, distance, ago], i) => ({
      id: "p" + i,
      name,
      category,
      budget,
      distance,
      note: "",
      lastAte: ago === null ? null : daysAgoISO(ago),
      vetoed: false,
    })),
    history: [],
  };
}

function isValid(d) {
  return (
    d &&
    Array.isArray(d.places) &&
    Array.isArray(d.history) &&
    d.places.every((p) => p && p.id && typeof p.name === "string")
  );
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (isValid(d)) return d;
  } catch (e) {}
  return defaults();
}

let data = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    alert("Hindi ma-save ang data sa browser na ito.");
  }
}

function daysSince(iso) {
  if (!iso) return Infinity;
  const day = (d) => new Date(d).setHours(0, 0, 0, 0);
  return Math.round((day(Date.now()) - day(iso)) / 864e5);
}
save();