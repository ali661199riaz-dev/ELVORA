import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";

const ConfirmContext = createContext(null);

// const ok = await confirm({ title, message, confirmText, danger })
export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      resolver.current = resolve;
      setDialog(options);
    });
  }, []);

  const close = (answer) => {
    if (resolver.current) resolver.current(answer);
    resolver.current = null;
    setDialog(null);
  };

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="anim-fade fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 p-4" onMouseDown={() => close(false)}>
          <div className="anim-pop w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
            <div className={"mb-3 flex h-12 w-12 items-center justify-center rounded-full " + (dialog.danger ? "bg-red-100 text-red-600" : "bg-brand-50 text-brand-600")}>
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg">{dialog.title || "Are you sure?"}</h3>
            {dialog.message && <p className="mt-1 text-sm text-slate-500">{dialog.message}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => close(false)}>{dialog.cancelText || "No, go back"}</button>
              <button className={dialog.danger ? "btn-danger" : "btn-primary"} onClick={() => close(true)}>
                {dialog.confirmText || "Yes, continue"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
