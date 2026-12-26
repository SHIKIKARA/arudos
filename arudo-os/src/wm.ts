import { el } from "./dom";
import type { App } from "./apps";

const open = new Map<string, HTMLElement>();
let z = 1;
export let onChange = () => {};
export const setOnChange = (fn: () => void) => { onChange = fn; };
export const isOpen = (id: string) => open.has(id);

function focus(win: HTMLElement) { win.hidden = false; win.style.zIndex = String(++z); }

export function launch(app: App) {
  const existing = open.get(app.id);
  if (existing) return focus(existing);

  const content = el("div", { className: "content" });
  const bar = el("header", {}, el("strong", { textContent: app.name }));
  const win = el("section", { className: "window" }, bar, content);
  const button = (label: string, text: string, fn: () => void) => {
    const b = el("button", { textContent: text, title: label, onclick: fn });
    b.setAttribute("aria-label", label);
    bar.append(b);
  };
  button("Minimalkan", "−", () => { win.hidden = true; });
  button("Perbesar", "□", () => win.classList.toggle("max"));
  button("Tutup", "×", () => { win.remove(); open.delete(app.id); onChange(); });

  const offset = 32 + open.size * 32;
  win.style.left = `${offset}px`;
  win.style.top = `${offset}px`;
  win.onpointerdown = () => focus(win);

  bar.onpointerdown = e => {
    if ((e.target as HTMLElement).closest("button") || win.classList.contains("max")) return;
    const dx = e.clientX - win.offsetLeft, dy = e.clientY - win.offsetTop;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = m => {
      win.style.left = `${Math.max(0, Math.min(innerWidth - 80, m.clientX - dx))}px`;
      win.style.top = `${Math.max(0, Math.min(innerHeight - 100, m.clientY - dy))}px`;
    };
    bar.onlostpointercapture = () => { bar.onpointermove = null; };
  };

  app.mount(content);
  document.querySelector("#desktop")!.append(win);
  open.set(app.id, win);
  focus(win);
  onChange();
}

export interface Layout { id: string; left: string; top: string; width: string; height: string; max: boolean; min: boolean }

export function snapshot(): Layout[] {
  return [...open]
    .sort(([, a], [, b]) => Number(a.style.zIndex) - Number(b.style.zIndex))
    .map(([id, w]) => ({ id, left: w.style.left, top: w.style.top, width: w.style.width,
      height: w.style.height, max: w.classList.contains("max"), min: w.hidden }));
}

export function restore(layout: Layout[], apps: App[]) {
  open.forEach(w => w.remove());
  open.clear();
  for (const { id, max, min, ...box } of layout) {
    const app = apps.find(a => a.id === id);
    if (!app) continue;
    launch(app);
    const win = open.get(id)!;
    Object.assign(win.style, box);
    win.classList.toggle("max", max);
    win.hidden = min;
  }
}
