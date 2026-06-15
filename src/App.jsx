import { useEffect, useMemo, useState } from "react";
import { BatchEntry } from "./components/BatchEntry";
import { BatchHistory } from "./components/BatchHistory";
import { BottomNav } from "./components/BottomNav";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { DailyWeightTracker } from "./components/DailyWeightTracker";
import { DashboardStats } from "./components/DashboardStats";
import { Header } from "./components/Header";
import { LastBatchPreview } from "./components/LastBatchPreview";
import { MobileAppPanel } from "./components/MobileAppPanel";
import { ProfitCalculator } from "./components/ProfitCalculator";
import { ReportPanel } from "./components/ReportPanel";
import { SalesHistoryPanel } from "./components/SalesHistoryPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { SmartScalePanel } from "./components/SmartScalePanel";
import { Toast } from "./components/Toast";
import { useInstallPrompt } from "./hooks/useInstallPrompt";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useNetworkStatus } from "./hooks/useNetworkStatus";
import { createTranslator } from "./i18n";
import {
  BATCH_SIZE,
  buildSummary,
  getNextBatchId,
  getScaleWeight,
  isSameWeight,
  normalizeBatches,
  roundWeight,
  toNumber,
} from "./utils/calculations";
import { exportReportToPdf } from "./utils/report";
import { buildShareText, shareReportSummary } from "./utils/shareReport";
import { calculateProfit, DEFAULT_PROFIT_INPUTS } from "./utils/profit";
import {
  createSyncItem,
  DEFAULT_SYNC_SETTINGS,
  getPendingSyncCount,
  syncCurrentBackup,
  syncOutbox as syncPendingOutbox,
} from "./utils/sync";

const DEFAULT_SESSION = {
  flockName: "",
  buyerName: "",
  totalChickens: 500,
  pricePerKg: 180,
  finalDeductionWeight: 0,
  rejectedPcs: 0,
  currency: "BDT",
  smartScaleMode: false,
};

function playSuccessTone() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(720, context.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(980, context.currentTime + 0.12);
  gain.gain.setValueAtTime(0.001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.18);
}

export default function App() {
  const [theme, setTheme] = useLocalStorage("poultry-theme", "light");
  const [language, setLanguage] = useLocalStorage("poultry-language", "bn");
  const [session, setSession] = useLocalStorage("poultry-session", DEFAULT_SESSION);
  const [batches, setBatches] = useLocalStorage("poultry-batches", []);
  const [salesHistory, setSalesHistory] = useLocalStorage("poultry-sales-history", []);
  const [weightRecords, setWeightRecords] = useLocalStorage("poultry-weight-records", []);
  const [profitInputs, setProfitInputs] = useLocalStorage("poultry-profit-inputs", DEFAULT_PROFIT_INPUTS);
  const [syncSettings, setSyncSettings] = useLocalStorage("poultry-sync-settings", DEFAULT_SYNC_SETTINGS);
  const [syncOutbox, setSyncOutbox] = useLocalStorage("poultry-sync-outbox", []);
  const [weightInput, setWeightInput] = useState("");
  const [pcsInput, setPcsInput] = useState(String(BATCH_SIZE));
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState(null);
  const [activeView, setActiveView] = useState("sell");
  const [confirmAction, setConfirmAction] = useState(null);
  const [successPulse, setSuccessPulse] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastBackupSignature, setLastBackupSignature] = useState("");
  const isOnline = useNetworkStatus();
  const installPrompt = useInstallPrompt();

  const t = useMemo(() => createTranslator(language), [language]);
  const summary = useMemo(() => buildSummary(batches, session), [batches, session]);
  const pendingSyncCount = useMemo(() => getPendingSyncCount(syncOutbox), [syncOutbox]);
  const syncedCount = useMemo(
    () => (Array.isArray(syncOutbox) ? syncOutbox.filter((item) => item.status === "synced").length : 0),
    [syncOutbox]
  );
  const cloudBackupPayload = useMemo(
    () => ({
      schemaVersion: 1,
      session,
      batches,
      salesHistory,
      weightRecords,
      profitInputs,
      summary,
    }),
    [session, batches, salesHistory, weightRecords, profitInputs, summary]
  );
  const backupSignature = useMemo(() => JSON.stringify(cloudBackupPayload), [cloudBackupPayload]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    if (cooldown === 0) return undefined;

    const timer = window.setInterval(() => {
      setCooldown((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!isOnline || !syncSettings.autoSync || isSyncing) {
      return undefined;
    }

    if (pendingSyncCount === 0 && backupSignature === lastBackupSignature) {
      return undefined;
    }

    let syncStarted = false;
    const timer = window.setTimeout(() => {
      async function runAutoSync() {
        syncStarted = true;
        setIsSyncing(true);

        try {
          const outboxResult = pendingSyncCount > 0 ? await syncPendingOutbox(syncOutbox) : { items: syncOutbox, synced: 0, failed: 0 };
          await syncCurrentBackup(cloudBackupPayload);

          setSyncOutbox(outboxResult.items);
          setLastBackupSignature(backupSignature);
          if (outboxResult.synced > 0) showNotice("success", t("syncComplete", { count: outboxResult.synced }));
        } catch (error) {
          if (pendingSyncCount > 0) {
            showNotice("warning", t("syncFailed", { count: pendingSyncCount }));
          }
        } finally {
          setIsSyncing(false);
        }
      }

      runAutoSync();
    }, 3000);

    return () => {
      if (!syncStarted) window.clearTimeout(timer);
    };
  }, [isOnline, syncSettings.autoSync, pendingSyncCount, backupSignature, lastBackupSignature, isSyncing, cloudBackupPayload, syncOutbox, t]);

  function showNotice(type, message) {
    setNotice({ type, message });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const weight = roundWeight(weightInput);
    const pcs = Math.trunc(toNumber(pcsInput));

    if (!weight || weight <= 0) {
      showNotice("error", t("enterValidWeight"));
      return;
    }

    if (!pcs || pcs < 1 || pcs > BATCH_SIZE) {
      showNotice("error", t("chickenCountRange"));
      return;
    }

    if (summary.remainingChickens !== null && pcs > summary.remainingChickens) {
      showNotice("error", t("reducePcs", { remaining: summary.remainingChickens }));
      return;
    }

    if (cooldown > 0) {
      showNotice("warning", t("addLocked", { seconds: cooldown }));
      return;
    }

    const previousBatch = batches.at(-1);
    const duplicateWeight = Boolean(previousBatch && isSameWeight(weight, getScaleWeight(previousBatch)));
    const nextRunningWeight = roundWeight(summary.batchTotalWeight + weight);
    const nextRunningPcs = summary.batchTotalPcs + pcs;
    const nextBatch = {
      id: getNextBatchId(batches),
      time: new Date().toISOString(),
      weight,
      pcs,
      runningTotalWeight: nextRunningWeight,
      runningTotalPcs: nextRunningPcs,
    };

    setBatches((current) => [...current, nextBatch]);
    setWeightInput("");
    setPcsInput(String(BATCH_SIZE));
    setCooldown(3);
    setSuccessPulse(true);
    window.setTimeout(() => setSuccessPulse(false), 760);
    playSuccessTone();
    showNotice(
      duplicateWeight ? "warning" : "success",
      duplicateWeight ? t("sameWeightSaved") : t("batchSaved")
    );
  }

  function confirmText(type) {
    const texts = {
      removeLast: {
        title: t("confirmRemoveLastTitle"),
        message: t("confirmRemoveLastMessage"),
        confirmLabel: t("confirmRemoveLastButton"),
        cancelLabel: t("cancel"),
      },
      newSale: {
        title: t("confirmNewSaleTitle"),
        message: batches.length > 0 ? t("confirmNewSaleMessage") : t("confirmNewEmptySaleMessage"),
        confirmLabel: t("confirmNewSaleButton"),
        cancelLabel: t("cancel"),
      },
    };

    return texts[type];
  }

  function archiveCurrentSale() {
    if (batches.length === 0) return false;

    const archivedBatches = normalizeBatches(batches);
    const closedAt = new Date().toISOString();
    const saleSummary = buildSummary(archivedBatches, session);
    const archivedSale = {
      id: `S${Date.now()}`,
      closedAt,
      session: { ...session },
      batches: archivedBatches,
      summary: saleSummary,
      profitInputs: { ...DEFAULT_PROFIT_INPUTS, ...profitInputs },
      profitResult: calculateProfit(saleSummary, profitInputs),
      reportText: buildShareText({ batches: archivedBatches, session, summary: saleSummary, t }),
    };

    setSalesHistory((current) => [archivedSale, ...(Array.isArray(current) ? current : [])]);
    setSyncOutbox((current) => [createSyncItem(archivedSale), ...(Array.isArray(current) ? current : [])]);
    return true;
  }

  function performRemoveLast() {
    if (batches.length === 0) return;

    setBatches((current) => normalizeBatches(current.slice(0, -1)));
    showNotice("info", t("lastBatchRemoved"));
  }

  function handleRemoveLast() {
    if (batches.length === 0) return;
    setConfirmAction({ type: "removeLast", ...confirmText("removeLast") });
  }

  function handleResetScale() {
    setWeightInput("");
    showNotice("info", t("scaleCleared"));
  }

  function handleLoadDemo(mockSession, mockBatches) {
    const localizedSession =
      language === "bn"
        ? {
            ...mockSession,
            flockName: "সকাল শেড A",
            buyerName: "লোকাল বাজার ক্রেতা",
          }
        : mockSession;

    setSession(localizedSession);
    setBatches(normalizeBatches(mockBatches));
    setWeightInput("");
    setPcsInput(String(BATCH_SIZE));
    showNotice("success", t("demoLoaded"));
  }

  function performClearSession() {
    const archived = archiveCurrentSale();

    setSession(DEFAULT_SESSION);
    setBatches([]);
    setWeightInput("");
    setPcsInput(String(BATCH_SIZE));
    setProfitInputs(DEFAULT_PROFIT_INPUTS);
    setCooldown(0);
    showNotice(archived ? "success" : "info", archived ? t("saleQueuedOnline") : t("newSaleStarted"));
  }

  function handleClearSession() {
    setConfirmAction({ type: "newSale", ...confirmText("newSale") });
  }

  function handleConfirmAction() {
    if (confirmAction?.type === "removeLast") {
      performRemoveLast();
    }

    if (confirmAction?.type === "newSale") {
      performClearSession();
      setActiveView("sell");
    }

    setConfirmAction(null);
  }

  function handleExport() {
    const result = exportReportToPdf({ batches, session, summary, t, language });
    showNotice(result.ok ? "success" : "warning", result.message);
  }

  async function handleShare() {
    const result = await shareReportSummary({ batches, session, summary, t });
    showNotice(result.ok ? "success" : "info", result.message);
  }

  function handleExportSavedSale(sale) {
    const saleBatches = Array.isArray(sale.batches) ? sale.batches : [];
    const saleSession = sale.session || DEFAULT_SESSION;
    const saleSummary = sale.summary || buildSummary(saleBatches, saleSession);
    const result = exportReportToPdf({
      batches: saleBatches,
      session: saleSession,
      summary: saleSummary,
      t,
      language,
    });

    showNotice(result.ok ? "success" : "warning", result.message);
  }

  async function handleShareSavedSale(sale) {
    const saleBatches = Array.isArray(sale.batches) ? sale.batches : [];
    const saleSession = sale.session || DEFAULT_SESSION;
    const saleSummary = sale.summary || buildSummary(saleBatches, saleSession);
    const result = await shareReportSummary({
      batches: saleBatches,
      session: saleSession,
      summary: saleSummary,
      t,
    });

    showNotice(result.ok ? "success" : "info", result.message);
  }

  async function handleSyncNow() {
    setIsSyncing(true);

    try {
      const result = pendingSyncCount > 0 ? await syncPendingOutbox(syncOutbox) : { items: syncOutbox, synced: 0, failed: 0 };
      await syncCurrentBackup(cloudBackupPayload);
      setSyncOutbox(result.items);
      setLastBackupSignature(backupSignature);
      setIsSyncing(false);

      if (result.failed > 0) {
        showNotice("warning", t("syncFailed", { count: result.failed }));
        return;
      }

      showNotice("success", result.synced > 0 ? t("syncComplete", { count: result.synced }) : t("allSynced", { count: syncedCount }));
    } catch (error) {
      setIsSyncing(false);
      showNotice("warning", t("syncFailed", { count: Math.max(pendingSyncCount, 1) }));
    }
  }

  const batchEntry = (
    <BatchEntry
      weightInput={weightInput}
      pcsInput={pcsInput}
      onWeightInput={setWeightInput}
      onPcsInput={setPcsInput}
      onSubmit={handleSubmit}
      onResetScale={handleResetScale}
      onRemoveLast={handleRemoveLast}
      cooldown={cooldown}
      batches={batches}
      remainingChickens={summary.remainingChickens}
      t={t}
    />
  );

  const settingsPanel = (
    <SettingsPanel
      session={session}
      onSessionChange={setSession}
      syncSettings={{ ...DEFAULT_SYNC_SETTINGS, ...syncSettings }}
      onSyncSettingsChange={setSyncSettings}
      onLoadDemo={handleLoadDemo}
      onClearSession={handleClearSession}
      t={t}
    />
  );

  const phonePanel = (
    <MobileAppPanel
      canInstall={installPrompt.canInstall}
      isInstalled={installPrompt.isInstalled}
      isOnline={isOnline}
      pendingSyncCount={pendingSyncCount}
      syncedCount={syncedCount}
      hasSyncEndpoint={true}
      isSyncing={isSyncing}
      onInstall={installPrompt.installApp}
      onSyncNow={handleSyncNow}
      t={t}
    />
  );

  const smartScalePanel = (
    <SmartScalePanel
      enabled={Boolean(session.smartScaleMode)}
      endpoint={session.scaleEndpoint}
      autoRead={Boolean(session.autoScaleRead)}
      onWeightRead={setWeightInput}
      t={t}
    />
  );

  const reportPanel = <ReportPanel batches={batches} onExport={handleExport} onShare={handleShare} t={t} />;
  const dailyWeightTracker = (
    <DailyWeightTracker
      records={weightRecords}
      totalChickens={session.totalChickens}
      onRecordsChange={setWeightRecords}
      onNotice={showNotice}
      t={t}
    />
  );
  const profitCalculator = (
    <ProfitCalculator
      summary={summary}
      profitInputs={profitInputs}
      onProfitChange={setProfitInputs}
      t={t}
    />
  );
  const salesHistoryPanel = (
    <SalesHistoryPanel
      salesHistory={salesHistory}
      onExportSale={handleExportSavedSale}
      onShareSale={handleShareSavedSale}
      t={t}
    />
  );

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Header
          session={session}
          theme={theme}
          language={language}
          onLanguageChange={setLanguage}
          onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          t={t}
        />
        <div className={activeView === "sell" ? "block" : "hidden lg:block"}>
          <DashboardStats summary={summary} currency={t("currency")} successPulse={successPulse} t={t} />
        </div>

        <main className="mx-auto max-w-7xl px-3 pb-24 pt-3 sm:px-6 sm:py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:gap-4 lg:px-8">
          <div className="grid gap-4 lg:hidden">
            {activeView === "sell" ? (
              <>
                {batchEntry}
                {smartScalePanel}
                <LastBatchPreview batches={batches} t={t} />
              </>
            ) : null}
            {activeView === "growth" ? dailyWeightTracker : null}
            {activeView === "history" ? (
              <>
                <BatchHistory batches={batches} t={t} />
                {salesHistoryPanel}
              </>
            ) : null}
            {activeView === "settings" ? (
              <>
                {settingsPanel}
                {phonePanel}
              </>
            ) : null}
            {activeView === "report" ? (
              <>
                {reportPanel}
                {profitCalculator}
              </>
            ) : null}
          </div>

          <div className="hidden gap-4 lg:grid">
            {batchEntry}
            {smartScalePanel}
            {dailyWeightTracker}
            <BatchHistory batches={batches} t={t} />
            {salesHistoryPanel}
          </div>

          <aside className="hidden content-start gap-4 lg:grid">
            {settingsPanel}
            {phonePanel}
            {reportPanel}
            {profitCalculator}
          </aside>
        </main>

        <BottomNav activeView={activeView} onViewChange={setActiveView} t={t} />
        <ConfirmDialog
          action={confirmAction}
          onCancel={() => setConfirmAction(null)}
          onConfirm={handleConfirmAction}
        />
        <Toast notice={notice} />
      </div>
    </div>
  );
}
