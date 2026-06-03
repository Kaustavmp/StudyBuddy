const DB_NAME = "StudyBuddyDB";
const DB_VERSION = 2;

let dbPromise;

export const db = {
  sessions: storeApi("sessions"),
  messages: storeApi("messages"),
  settings: storeApi("settings"),
  classReports: storeApi("classReports"),
};

export default db;

function storeApi(storeName) {
  return {
    async get(key) {
      return request(storeName, "readonly", (store) => store.get(key));
    },
    async getAll() {
      return request(storeName, "readonly", (store) => store.getAll());
    },
    async put(value) {
      return request(storeName, "readwrite", (store) => store.put(value));
    },
    async add(value) {
      return request(storeName, "readwrite", (store) => store.add(value));
    },
    async delete(key) {
      return request(storeName, "readwrite", (store) => store.delete(key));
    },
    async whereIndexEquals(indexName, value) {
      return request(storeName, "readonly", (store) => store.index(indexName).getAll(value));
    },
  };
}

async function request(storeName, mode, operation) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const req = operation(store);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

function openDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains("sessions")) {
        const sessions = database.createObjectStore("sessions", { keyPath: "id" });
        sessions.createIndex("createdAt", "createdAt");
        sessions.createIndex("updatedAt", "updatedAt");
      }

      if (!database.objectStoreNames.contains("messages")) {
        const messages = database.createObjectStore("messages", { keyPath: "id" });
        messages.createIndex("sessionId", "sessionId");
        messages.createIndex("timestamp", "timestamp");
      }

      if (!database.objectStoreNames.contains("settings")) {
        database.createObjectStore("settings", { keyPath: "userId" });
      }

      if (!database.objectStoreNames.contains("classReports")) {
        const classReports = database.createObjectStore("classReports", { keyPath: "id" });
        classReports.createIndex("sessionId", "sessionId");
        classReports.createIndex("createdAt", "createdAt");
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}
