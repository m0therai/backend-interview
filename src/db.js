import { randomUUID } from 'crypto';

const notes = new Map();

export async function create(data) {
  const note = {
    id: randomUUID(),
    title: data.title,
    content: data.content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await new Promise(resolve => setTimeout(resolve, 5));
  notes.set(note.id, note);
  return { ...note };
}

export async function findById(id) {
  await new Promise(resolve => setTimeout(resolve, 1));
  const note = notes.get(id);
  if (!note) return null;
  return { ...note };
}

export async function findAll() {
  await new Promise(resolve => setTimeout(resolve, 1));
  return [...notes.values()].map(n => ({ ...n }));
}

export async function update(id, data) {
  await new Promise(resolve => setTimeout(resolve, 5));
  const note = notes.get(id);
  if (!note) return null;
  if (data.title !== undefined) note.title = data.title;
  if (data.content !== undefined) note.content = data.content;
  note.updatedAt = new Date().toISOString();
  notes.set(id, note);
  return { ...note };
}

export async function remove(id) {
  await new Promise(resolve => setTimeout(resolve, 1));
  return notes.delete(id);
}

export function clear() {
  notes.clear();
}
