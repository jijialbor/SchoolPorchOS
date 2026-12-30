// The "Who are you at school?" picker. Without JavaScript every role is simply shown.
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panelOf = (tab) => document.getElementById(tab.getAttribute("aria-controls"));

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// One orange sun that moves to the chosen name.
const names = document.querySelector(".names");
const dot = document.createElement("span");
dot.className = "dot";
dot.setAttribute("aria-hidden", "true");
const moveDot = () => {
  const t = tabs.find((x) => x.getAttribute("aria-selected") === "true");
  dot.style.transform = `translate(${t.offsetLeft - 22}px, ${t.offsetTop + t.offsetHeight / 2 - 6}px)`;
};

function choose(tab, focus) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    panelOf(t).hidden = !on;
    panelOf(t).classList.toggle("chosen", on);
  }
  moveDot();
  if (focus) tab.focus();
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => choose(tab));
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : step && (i + step + tabs.length) % tabs.length;
    if (to === undefined) return;
    e.preventDefault();
    choose(tabs[to], true);
  });
});
if (tabs.length) {
  names.append(dot);
  names.classList.add("live");
  choose(tabs[0]);
  new ResizeObserver(moveDot).observe(names);
}

// The sample grade adds itself up, once, when it scrolls into view.
const table = document.querySelector(".grades table");
const cells = table ? [...table.querySelectorAll("tr > td:last-child")] : [];
if (cells.length && !calm && table.getBoundingClientRect().top > innerHeight) {
  const goal = cells.map((c) => c.textContent);
  const show = (part) => cells.forEach((c, i) => {
    const p = Math.min(1, Math.max(0, part * 2.4 - i * 0.35));
    const n = goal[i];
    c.textContent = p === 1 ? n : (n * (1 - (1 - p) ** 3)).toFixed(n.includes(".") ? 2 : 0);
  });
  show(0);
  new IntersectionObserver((seen, watch) => {
    if (!seen[0].isIntersecting) return;
    watch.disconnect();
    let start;
    const step = (now) => {
      start ??= now;
      const part = Math.min(1, (now - start) / 1800);
      show(part);
      if (part < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.6 }).observe(table);
}

// Fetch the other roles' pictures early, so a click shows them at once.
addEventListener("load", () => {
  for (const img of document.querySelectorAll('.panel img[loading="lazy"]')) img.loading = "eager";
});

// Prices: a school pays the price of its plan plus the price of its size.
// Change a plan price in data-plan and a size price in data-add (index.html).
const sizes = document.querySelector(".sizes");
const peso = (n) => `₱${n.toLocaleString("en-US")}`;
function showPrices() {
  const { add, setup } = sizes.querySelector(":checked").dataset;
  for (const cell of document.querySelectorAll("[data-plan]")) {
    const month = Number(cell.dataset.plan) + Number(add);
    const big = document.createElement("b");
    big.textContent = peso(month);
    cell.replaceChildren(big, " a month", document.createElement("br"), `or ${peso(month * 10)} a year`);
  }
  document.getElementById("setup").textContent = `Setup is ${peso(Number(setup))}, paid once.`;
}
sizes.hidden = false;
sizes.addEventListener("change", showPrices);
showPrices();
