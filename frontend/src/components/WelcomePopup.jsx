import { useEffect, useState } from "react";
import { Copy, Gift, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { BagMark } from "./Logo";

// Shows once per browser, a few seconds after the home page opens
export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname !== "/") return;
    let seen = false;
    try {
      seen = localStorage.getItem("elvora_welcome_seen") === "1";
    } catch (e) {
      /* storage blocked */
    }
    if (seen) return;
    const id = setTimeout(() => setOpen(true), 4000);
    return () => clearTimeout(id);
  }, [pathname]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem("elvora_welcome_seen", "1");
    } catch (e) {
      /* storage blocked */
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText("WELCOME10");
    } catch (e) {
      /* clipboard not allowed, the code is still visible */
    }
    toast.success("Code WELCOME10 copied!");
    close();
  };

  if (!open) return null;
  return (
    <div className="anim-fade fixed inset-0 z-[110] flex items-center justify-center bg-brand-950/60 p-4" onMouseDown={close}>
      <div className="anim-pop relative w-full max-w-md overflow-hidden rounded-3xl bg-white text-center shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute right-3 top-3 rounded-full bg-white/20 p-1.5 text-white hover:bg-white/30" aria-label="Close"><X className="h-5 w-5" /></button>
        <div className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-6 pb-10 pt-8 text-white">
          <div className="float-slow mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-accent-400/40"><BagMark className="h-10 w-auto" bag="#D9B779" mark="#0F3D3E" /></div>
          <h2 className="mt-4 text-3xl font-extrabold !text-white">Welcome to ELVORA!</h2>
          <p className="mt-1 text-brand-100">Here is a small gift for your first order</p>
        </div>
        <div className="-mt-5 px-6 pb-7">
          <div className="rounded-2xl border-2 border-dashed border-accent-400 bg-accent-50 px-4 py-4 shadow">
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">Use code</div>
            <div className="mt-1 text-3xl font-extrabold tracking-widest text-brand-700">WELCOME10</div>
            <div className="mt-1 text-sm text-slate-500">10% off (orders above Rs. 1,000)</div>
          </div>
          <button className="btn-primary mt-5 w-full" onClick={copy}><Copy className="h-4 w-4" /> Copy code and start shopping</button>
          <button className="mt-3 text-sm text-slate-400 hover:text-slate-600" onClick={close}>No thanks</button>
        </div>
      </div>
    </div>
  );
}
