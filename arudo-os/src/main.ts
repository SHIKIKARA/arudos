import "./style.css";
import { el } from "./dom";
import { apps } from "./apps";
import { launch, isOpen, setOnChange } from "./wm";
import { dimensions, current, save, enter, switchTo } from "./dims";

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const palette = $<HTMLDialogElement>("#palette");
const query = $<HTMLInputElement>("#query");
const results = $("#results");

function goTo(name: string) {
  switchTo(name);
  drawTaskbar();
}

function dimensionPicker() {
  const select = el("select", { onchange: () => goTo(select.value) },
    ...dimensions.map(d => el("option", { value: d, textContent: d })));
  select.value = current;
  select.setAttribute("aria-label", "Focus Dimension");
  return select;
}

function drawTaskbar() {
  $("#taskbar").replaceChildren(
    el("button", { className: "primary", textContent: "Perintah (Ctrl+K)", onclick: openPalette }),
    dimensionPicker(),
    ...apps.map(a => el("button", { textContent: a.name, className: isOpen(a.id) ? "on" : "",
      onclick: () => launch(a) })));
}

const commands = () => [
  ...apps.map(a => ({ label: `Buka ${a.name}`, run: () => launch(a) })),
  ...dimensions.map(d => ({ label: `Dimensi ${d}`, run: () => goTo(d) })),
];

const matches = () => commands().filter(c =>
  c.label.toLowerCase().includes(query.value.replace(/^\//, "").trim().toLowerCase()));

function run(command = matches()[0]) { if (command) { palette.close(); command.run(); } }

function drawResults() {
  results.replaceChildren(...matches().map(c =>
    el("li", {}, el("button", { textContent: c.label, onclick: () => run(c) }))));
}

function openPalette() {
  if (palette.open) return palette.close();
  query.value = "";
  drawResults();
  palette.showModal();
}

query.oninput = drawResults;
query.onkeydown = e => { if (e.key === "Enter") run(); };
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
});

function tick() {
  const now = new Date();
  $("#time").textContent = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  $("#date").textContent = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
}

setOnChange(() => { save(); drawTaskbar(); });
enter(current);
drawTaskbar();
addEventListener("pointerup", () => setTimeout(save));
addEventListener("pagehide", save);
tick();
setInterval(tick, 1000);
