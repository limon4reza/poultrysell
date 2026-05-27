export const DEFAULT_SYNC_SETTINGS = {
  endpoint: "",
  autoSync: true,
};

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

export async function syncOutbox(outbox, endpoint) {
  const url = String(endpoint || "").trim();

  if (!url) {
    return {
      items: Array.isArray(outbox) ? outbox : [],
      ok: false,
      synced: 0,
      failed: 0,
      missingEndpoint: true,
    };
  }

  let synced = 0;
  let failed = 0;

  const items = [];
  for (const item of Array.isArray(outbox) ? outbox : []) {
    if (item.status === "synced") {
      items.push(item);
      continue;
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(item.payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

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
