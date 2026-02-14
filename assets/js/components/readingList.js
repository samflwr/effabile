import { store } from "../lib/storage.js";

const KEY = "effabile.readingList.v1";
const EVT = "effabile:readingList";

function getSet() {
  return new Set(store.get(KEY, []));
}

function saveSet(set) {
  store.set(KEY, Array.from(set));
  window.dispatchEvent(new CustomEvent(EVT));
}

export function isSaved(id) {
  return getSet().has(String(id));
}

export function toggleSaved(id) {
  const set = getSet();
  const key = String(id);
  if (set.has(key)) set.delete(key);
  else set.add(key);
  saveSet(set);
  return set.has(key);
}

export function getReadingListCount() {
  return getSet().size;
}

export function onReadingListChange(fn) {
  window.addEventListener(EVT, fn);
}

