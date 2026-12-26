import { el } from "./dom";
import { repo, type Note, type Task } from "./store";

export interface App { id: string; name: string; mount(root: HTMLElement): void }

const notes = repo<Note>("arudo.notes");
const tasks = repo<Task>("arudo.tasks");

function mountNotes(root: HTMLElement) {
  let active: string | undefined = notes.list()[0]?.id;
  const list = el("ul", { className: "list" });
  const title = el("input", { placeholder: "Judul" });
  const body = el("textarea", { placeholder: "Tulis di sini" });
  const del = el("button", { textContent: "Hapus catatan" });
  const editor = el("div", { className: "editor" }, title, body, del);

  const drawList = () => list.replaceChildren(...notes.list().map(n => el("li", {},
    el("button", {
      textContent: n.title || "Tanpa judul",
      className: n.id === active ? "on" : "",
      onclick: () => { active = n.id; draw(); },
    }))));
  const draw = () => {
    const n = notes.list().find(x => x.id === active);
    editor.hidden = !n;
    title.value = n?.title ?? "";
    body.value = n?.body ?? "";
    drawList();
  };
  title.oninput = body.oninput = () => {
    if (active) notes.update(active, { title: title.value, body: body.value });
    drawList();
  };
  del.onclick = () => {
    if (!active || !confirm("Hapus catatan ini?")) return;
    notes.remove(active);
    active = notes.list()[0]?.id;
    draw();
  };
  const add = el("button", { className: "primary", textContent: "Catatan baru",
    onclick: () => { active = notes.add({ title: "", body: "" }).id; draw(); title.focus(); } });
  root.append(el("div", { className: "notes" }, el("aside", {}, add, list), editor));
  draw();
}

function mountTasks(root: HTMLElement) {
  const input = el("input", { placeholder: "Tugas baru", required: true });
  const list = el("ul", { className: "list" });
  const draw = () => {
    const all = tasks.list();
    list.replaceChildren(...(all.length ? all.map(t => el("li", { className: t.done ? "task done" : "task" },
      el("label", {},
        el("input", { type: "checkbox", checked: t.done,
          onchange: () => { tasks.update(t.id, { done: !t.done }); draw(); } }),
        el("span", { textContent: t.title })),
      el("button", { textContent: "Hapus", onclick: () => { tasks.remove(t.id); draw(); } })))
      : [el("li", { textContent: "Belum ada tugas. Tambahkan satu di atas." })]));
  };
  const form = el("form", { onsubmit: e => {
    e.preventDefault();
    const title = input.value.trim();
    if (title) tasks.add({ title, done: false });
    input.value = "";
    draw();
  } }, input, el("button", { className: "primary", textContent: "Tambah" }));
  root.append(form, list);
  draw();
}

export const apps: App[] = [
  { id: "notes", name: "Catatan", mount: mountNotes },
  { id: "tasks", name: "Tugas", mount: mountTasks },
];
