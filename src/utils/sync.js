import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getCloudUser, getFirebaseDb } from "./firebaseClient";

export const DEFAULT_SYNC_SETTINGS = {
  autoSync: true,
};

function getDeviceId() {
  if (typeof window === "undefined") return "server";

  const key = "poultry-device-id";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;

  const nextId = `device-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  window.localStorage.setItem(key, nextId);
  return nextId;
}

function cleanForFirestore(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}

export function createSyncItem(sale) {
  return {
    id: sale.id,
    type: "poultry-sale",
    status: "pending",
    attempts: 0,
    createdAt: new Date().toISOString(),
    lastTriedAt: null,
    error: "",
    payload: {
      app: "poultry-selling-management",
      version: "1.0",
      sale,
    },
  };
}

export function getPendingSyncCount(outbox) {
  return (Array.isArray(outbox) ? outbox : []).filter((item) => item.status !== "synced").length;
}

export async function syncOutbox(outbox) {
  let synced = 0;
  let failed = 0;
  const db = getFirebaseDb();
  const user = await getCloudUser();
  const deviceId = getDeviceId();

  const items = [];
  for (const item of Array.isArray(outbox) ? outbox : []) {
    if (item.status === "synced") {
      items.push(item);
      continue;
    }

    try {
      const sale = cleanForFirestore(item.payload?.sale || item.payload || item);
      const saleId = String(sale.id || item.id);
      await setDoc(
        doc(db, "users", user.uid, "sales", saleId),
        {
          ...sale,
          app: "poultry-selling-management",
          ownerUid: user.uid,
          deviceId,
          cloudUpdatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      synced += 1;
      items.push({
        ...item,
        status: "synced",
        syncedAt: new Date().toISOString(),
        lastTriedAt: new Date().toISOString(),
        error: "",
      });
    } catch (error) {
      failed += 1;
      items.push({
        ...item,
        status: "pending",
        attempts: Number(item.attempts || 0) + 1,
        lastTriedAt: new Date().toISOString(),
        error: error?.message || "Sync failed",
      });
    }
  }

  return {
    items,
    ok: failed === 0,
    synced,
    failed,
    missingEndpoint: false,
  };
}

export async function syncCurrentBackup(payload) {
  const db = getFirebaseDb();
  const user = await getCloudUser();
  const deviceId = getDeviceId();

  await setDoc(
    doc(db, "users", user.uid, "backups", "current"),
    {
      ...cleanForFirestore(payload),
      app: "poultry-selling-management",
      ownerUid: user.uid,
      deviceId,
      cloudUpdatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return {
    ok: true,
    userId: user.uid,
    deviceId,
  };
}
