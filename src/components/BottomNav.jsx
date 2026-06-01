import { Icon } from "./Icons";

export function BottomNav({ activeView, onViewChange, t }) {
  const items = [
    { id: "sell", label: t("batchEntry"), icon: "scale" },
    { id: "growth", label: t("growthShort"), icon: "trend" },
    { id: "history", label: t("batchHistory"), icon: "list" },
    { id: "settings", label: t("saleSetup"), icon: "settings" },
    { id: "report", label: t("reports"), icon: "download" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-2 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 lg:hidden">
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-black transition ${
              activeView === item.id
                ? "bg-farm-leaf text-white"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
            onClick={() => onViewChange(item.id)}
          >
            <Icon name={item.icon} className="h-5 w-5" />
            <span className="max-w-full truncate">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
