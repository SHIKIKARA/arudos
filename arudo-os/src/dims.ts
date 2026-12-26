import { apps } from "./apps";
import { snapshot, restore, type Layout } from "./wm";

export const dimensions = ["Personal", "Coding", "Study", "Creative", "Gaming"];

const load = (): Record<string, Layout[]> => {
  try { return JSON.parse(localStorage.getItem("arudo.dims") ?? "{}"); }
  catch { return {}; }
};

export let current = localStorage.getItem("arudo.dim") ?? dimensions[0];
let restoring = false;

export function save() {
  if (restoring) return;
  localStorage.setItem("arudo.dims", JSON.stringify({ ...load(), [current]: snapshot() }));
}

export function enter(name: string) {
  restoring = true;
  current = name;
  localStorage.setItem("arudo.dim", name);
  restore(load()[name] ?? [], apps);
  restoring = false;
}

export function switchTo(name: string) {
  save();
  enter(name);
}
