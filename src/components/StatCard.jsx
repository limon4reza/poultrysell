export function StatCard({ label, value, detail, tone = "green", isLive }) {
  const tones = {
    green: "border-l-farm-leaf",
    blue: "border-l-farm-sky",
    amber: "border-l-farm-wheat",
    slate: "border-l-slate-500",
    red: "border-l-red-500",
  };

  return (
    <article
      className={`surface border-l-4 ${tones[tone]} p-2 sm:p-4 ${isLive ? "animate-save-pop" : ""}`}
    >
      <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 sm:text-sm">{label}</p>
      <p className="mt-1 break-words text-base font-black text-slate-950 dark:text-white sm:mt-2 sm:text-3xl">{value}</p>
      {detail ? <p className="mt-1 hidden text-sm font-semibold text-slate-500 dark:text-slate-400 sm:block">{detail}</p> : null}
    </article>
  );
}
