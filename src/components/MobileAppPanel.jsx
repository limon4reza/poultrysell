import { Icon } from "./Icons";

export function MobileAppPanel({
  canInstall,
  isInstalled,
  isOnline,
  pendingSyncCount,
  syncedCount,
  hasSyncEndpoint,
  isSyncing,
  onInstall,
  onSyncNow,
  t,
}) {
  return (
    <section className="surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase text-farm-leaf dark:text-green-300">{t("phoneApp")}</p>
          <h2 className="mt-1 text-xl font-black text-slate-950 dark:text-white">{t("offlineReady")}</h2>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold ${
            isOnline
              ? "bg-green-50 text-farm-leaf dark:bg-green-950/40 dark:text-green-200"
              : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
          }`}
        >
          <Icon name={isOnline ? "signal" : "offline"} className="h-4 w-4" />
          {isOnline ? t("online") : t("offline")}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm font-bold text-slate-700 dark:text-slate-200">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-950">
          <Icon name="database" className="h-4 w-4 text-farm-sky" />
          {t("deviceStorage")}
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-950">
          <Icon name="cloud" className="h-4 w-4 text-farm-leaf" />
          {pendingSyncCount > 0 ? t("pendingOnlineSync", { count: pendingSyncCount }) : t("allSynced", { count: syncedCount })}
        </div>
      </div>

      <button
        type="button"
        className="secondary-button mt-4 w-full"
        onClick={onSyncNow}
        disabled={!hasSyncEndpoint || pendingSyncCount === 0 || isSyncing}
      >
        <Icon name="cloud" />
        {isSyncing ? t("syncingNow") : t("syncNow")}
      </button>

      <button
        type="button"
        className="primary-button mt-4 w-full"
        onClick={onInstall}
        disabled={!canInstall || isInstalled}
      >
        <Icon name={isInstalled ? "check" : "download"} />
        {isInstalled ? t("installed") : t("installApp")}
      </button>
    </section>
  );
}
