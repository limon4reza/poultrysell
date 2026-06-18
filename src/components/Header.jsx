import { Icon } from "./Icons";

export function Header({ session, defaultBatchPcs, theme, language, onLanguageChange, onToggleTheme, t }) {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase text-farm-leaf dark:text-green-300 sm:text-sm">{t("livePoultrySelling")}</p>
            <h1 className="truncate text-xl font-black text-slate-950 dark:text-white sm:text-3xl">
              {session.flockName || t("appTitleFallback")}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="grid grid-cols-2 rounded-lg border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
              {["bn", "en"].map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`min-h-9 rounded-md px-2 text-xs font-black transition sm:px-3 ${
                    language === code
                      ? "bg-farm-leaf text-white"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                  onClick={() => onLanguageChange(code)}
                >
                  {code === "bn" ? t("bangla") : t("english")}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="secondary-button min-h-11 shrink-0 px-3 sm:min-h-14 sm:px-4"
              onClick={onToggleTheme}
              aria-label={t("toggleDarkMode")}
              title={t("toggleDarkMode")}
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
          </div>
        </div>

        <div className="hidden flex-wrap gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 sm:flex">
          <span className="rounded-md bg-green-50 px-3 py-2 text-farm-leaf dark:bg-green-950/40 dark:text-green-200">
            {t("defaultBatch", { pcs: defaultBatchPcs })}
          </span>
          <span className="rounded-md bg-blue-50 px-3 py-2 text-farm-sky dark:bg-blue-950/40 dark:text-blue-200">
            {t("buyer")}: {session.buyerName || t("notSet")}
          </span>
          <span className="rounded-md bg-amber-50 px-3 py-2 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
            {session.smartScaleMode ? t("espReady") : t("manualScaleEntry")}
          </span>
        </div>
      </div>
    </header>
  );
}
