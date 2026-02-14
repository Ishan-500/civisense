export const saveOfflineReport = async (report) => {
  const db = await openDB();
  const tx = db.transaction(['reports'], 'readwrite');
  await tx.objectStore('reports').add({ ...report, id: Date.now(), offline: true });
};

export const getOfflineReports = async () => {
  const db = await openDB();
  const tx = db.transaction(['reports'], 'readonly');
  return await tx.objectStore('reports').getAll();
};

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('CiviSenseDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('reports')) {
        db.createObjectStore('reports', { keyPath: 'id' });
      }
    };
  });
};

export const isOnline = () => navigator.onLine;