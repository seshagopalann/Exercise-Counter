const DB_NAME = 'liftlog-offline';
const STORE = 'app';
const STATE_KEY = 'state';

export const initialState = () => ({
  version: 1,
  settings: { unit: 'kg', readySeen: false },
  plannedDays: [],
  completedDays: [],
  goals: []
});

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadState() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(STATE_KEY);
    request.onsuccess = () => resolve(request.result || initialState());
    request.onerror = () => reject(request.error);
  });
}

export async function saveState(state) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(structuredClone(state), STATE_KEY);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
