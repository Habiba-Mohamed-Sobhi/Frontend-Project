import "../core/theme.js";

/* ---------- FAQ accordion (one open at a time) ---------- */
const faqItems = document.querySelectorAll(".faq .q");
faqItems.forEach((item) => {
  item.querySelector("button").addEventListener("click", () => {
    const wasOpen = item.classList.contains("open");
    faqItems.forEach((q) => q.classList.remove("open"));
    if (!wasOpen) item.classList.add("open");
  });
});

/* ---------- Testimonials: arrows + dots ---------- */
const dots = [...document.querySelectorAll(".dots i")];
let activeDot = dots.findIndex((d) => d.classList.contains("on"));
function setDot(i) {
  activeDot = (i + dots.length) % dots.length;
  dots.forEach((d, n) => d.classList.toggle("on", n === activeDot));
}
dots.forEach((d, n) => d.addEventListener("click", () => setDot(n)));
document.querySelector("[data-slide-prev]")?.addEventListener("click", () => setDot(activeDot - 1));
document.querySelector("[data-slide-next]")?.addEventListener("click", () => setDot(activeDot + 1));

/* ---------- Service-areas slider (click the side pictures) ---------- */
const slides = [...document.querySelectorAll(".slider img")];
const names = ["Skincare", "Makeup", "Hair Care"];
// Figma sizes: main 663x467, side pictures keep the same size (left one is 451x317)
const POS = {
  main: { left: 398, top: 3782, width: 663, height: 467 },
  next: { left: 1173, top: 3845, width: 663, height: 467 },
  prev: { left: -344, top: 4010, width: 451, height: 317 },
};
let order = [0, 1, 2]; // [main, next, prev] -> index of image
const nameEl = document.querySelector("[data-slide-name]");

function render() {
  ["main", "next", "prev"].forEach((key, n) => {
    const img = slides[order[n]];
    Object.entries(POS[key]).forEach(([prop, v]) => (img.style[prop] = v + "px"));
    img.dataset.pos = key;
  });
  nameEl.textContent = names[order[0]];
}
function go(dir) {
  order = dir === "next" ? [order[1], order[2], order[0]] : [order[2], order[0], order[1]];
  render();
}
slides.forEach((img) =>
  img.addEventListener("click", () => {
    if (img.dataset.pos === "next") go("next");
    if (img.dataset.pos === "prev") go("prev");
  })
);
render();

/* ---------- Smooth scroll for the hero arrow ---------- */
document.querySelector(".scroll")?.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
});
