// `localStorage` throws when the browser blocks site data, and when it is full.
// What can't be saved is kept until the page closes.
const unsaved = new Map();

export function readStored(key) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function store(key, value) {
  try {
    localStorage.setItem(key, value);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, value);
  }
}

export function removeStored(key) {
  unsaved.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    // Then it was never saved
  }
}
