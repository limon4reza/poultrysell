import { Icon } from "./Icons";

export function Toast({ notice }) {
  if (!notice) return null;

  const styles = {
    success: "border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-100",
    error: "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-100",
    warning: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100",
    info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-100",
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl sm:left-auto sm:w-[30rem]">
      <div
        className={`flex items-start gap-3 rounded-lg border p-4 text-sm font-bold shadow-soft ${styles[notice.type]} ${notice.type === "error" ? "animate-shake-once" : ""}`}
        role={notice.type === "error" ? "alert" : "status"}
      >
        <Icon name={notice.type === "success" ? "check" : "alert"} className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="whitespace-pre-line">{notice.message}</p>
      </div>
    </div>
  );
}
