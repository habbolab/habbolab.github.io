const store = document.getElementById("extensions");
const base = store.dataset.base;
const gallery = store.querySelector(".gallery");
const state = store.querySelector(".store-state");
const form = store.querySelector(".search");
const count = store.querySelector(".count");
const more = store.querySelector(".more");
const viewer = document.querySelector(".viewer");
const PAGE = 12;
let all = [];
let open = false;

const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const address = (path) => {
  if (typeof path !== "string" || !path) return null;
  const url = new URL(path, base);
  return url.protocol === "https:" ? url.href : null;
};

const picture = (src, alt, className) => {
  const img = make("img", className);
  img.loading = "lazy";
  img.decoding = "async";
  img.alt = alt;
  img.src = src;
  return img;
};

function show(item, shots) {
  viewer.querySelector("h3").textContent = item.name;
  viewer.querySelector(".viewer-shots").replaceChildren(...shots.map((src, i) => picture(src, `${item.name}, screenshot ${i + 1}`)));
  viewer.showModal();
  viewer.scrollTop = 0;
}

function card(item) {
  const li = make("li", "card");
  if (/^#[0-9a-f]{6}$/i.test(item.color)) li.style.setProperty("--ext", item.color);
  const shots = (Array.isArray(item.screenshots) ? item.screenshots : []).map(address).filter(Boolean);
  if (shots.length) {
    const button = make("button", "preview");
    button.type = "button";
    button.setAttribute("aria-label", `Screenshots of ${item.name}`);
    button.append(picture(shots[0], ""));
    button.addEventListener("click", () => show(item, shots));
    li.append(button);
  }
  const head = make("div", "card-head");
  const icon = address(item.icon);
  if (icon) head.append(picture(icon, "", "icon"));
  head.append(make("h3", "", item.name));
  li.append(head, make("p", "", item.description));
  const link = address(item.homepage);
  if (link) {
    const source = make("a", "source", "Read the source");
    source.href = link;
    source.setAttribute("aria-label", `Read the source of ${item.name}`);
    li.append(source);
  }
  return li;
}

const cards = new Map();

function render() {
  const words = form.q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = all.filter((item) => {
    const text = `${item.name} ${item.description}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const shown = words.length || open ? found : found.slice(0, PAGE);
  gallery.replaceChildren(
    ...shown.map((item) => {
      if (!cards.has(item)) cards.set(item, card(item));
      return cards.get(item);
    }),
  );
  count.textContent = words.length ? `${found.length} of ${all.length} extensions` : `${all.length} extensions`;
  state.hidden = found.length > 0;
  state.textContent = "No extension matches that. Try another word.";
  more.hidden = shown.length >= found.length;
  more.textContent = `Show all ${found.length} extensions`;
}

async function load() {
  state.textContent = "Loading the store…";
  try {
    const response = await fetch(new URL("index.json", base));
    if (!response.ok) throw new Error(response.status);
    const index = await response.json();
    all = index.extensions.filter((item) => item && typeof item.name === "string" && typeof item.description === "string");
    if (!all.length) throw new Error("empty");
    form.hidden = false;
    render();
  } catch {
    const link = make("a", "", "Read the list on GitHub");
    link.href = "https://github.com/habbolab/extensions#in-the-store";
    state.replaceChildren("The store did not load. Reload the page, or ", link, ".");
  }
}

form.addEventListener("submit", (event) => event.preventDefault());
form.q.addEventListener("input", render);
more.addEventListener("click", () => {
  open = true;
  render();
  gallery.children[PAGE]?.querySelector("button, a")?.focus({ preventScroll: true });
});
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});

load();
