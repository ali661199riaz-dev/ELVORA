import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, UserCog } from "lucide-react";
import { api } from "../api";
import { ErrorBox } from "../components/Ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Account() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const a = user.address || {};
  const [tab, setTab] = useState("profile");
  const st = user.store || {};
  const [form, setForm] = useState({
    name: user.name, phone: user.phone || "", street: a.street || "", city: a.city || "", country: a.country || "Pakistan",
    storeName: st.name || "", storeDescription: st.description || "",
  });
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setP = (k) => (e) => setPw({ ...pw, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        address: { street: form.street, city: form.city, country: form.country },
        ...(user.role === "seller" ? { store: { name: form.storeName, description: form.storeDescription } } : {}),
      });
      toast.success("Your details were saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setError("");
    if (pw.next !== pw.again) return setError("The two new passwords do not match");
    if (!/[A-Za-z]/.test(pw.next) || !/[0-9]/.test(pw.next)) return setError("Use at least 8 characters with letters and numbers");
    setBusy(true);
    try {
      await api.put("/auth/password", { current: pw.current, next: pw.next });
      toast.success("Password changed");
      setPw({ current: "", next: "", again: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tabs = [["profile", "My details", UserCog], ["password", "Change password", KeyRound]];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 font-display text-3xl text-accent-300 ring-2 ring-accent-400/40">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <h1 className="text-2xl">{user.name}</h1>
          <p className="text-sm text-slate-500">{user.email} | <span className="capitalize">{user.role}</span></p>
        </div>
        {user.role === "customer" && <Link to="/orders" className="btn-outline ml-auto">My orders</Link>}
      </div>

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="card h-fit p-2">
          {tabs.map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => { setTab(key); setError(""); }}
              className={"flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium " + (tab === key ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100")}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <div className="card p-6">
          {tab === "profile" && (
            <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
              <h2 className="text-lg sm:col-span-2">My details</h2>
              <div className="sm:col-span-2"><label className="label">Full name</label><input className="input" required value={form.name} onChange={setF("name")} /></div>
              <div className="sm:col-span-2"><label className="label">Email (can not be changed)</label><input className="input" disabled value={user.email} /></div>
              <div className="sm:col-span-2"><label className="label">Phone</label><input className="input" type="tel" value={form.phone} onChange={setF("phone")} placeholder="0300-1234567" /></div>
              {user.role === "seller" && (
                <>
                  <h3 className="mt-2 text-base sm:col-span-2">My store</h3>
                  <div className="sm:col-span-2"><label className="label">Store name (shown on your products)</label><input className="input" required minLength="2" maxLength="60" value={form.storeName} onChange={setF("storeName")} /></div>
                  <div className="sm:col-span-2"><label className="label">About the store</label><textarea className="input" rows="3" maxLength="400" value={form.storeDescription} onChange={setF("storeDescription")} /></div>
                </>
              )}
              <div className="sm:col-span-2"><label className="label">Street address</label><input className="input" value={form.street} onChange={setF("street")} /></div>
              <div><label className="label">City</label><input className="input" value={form.city} onChange={setF("city")} /></div>
              <div><label className="label">Country</label><input className="input" value={form.country} onChange={setF("country")} /></div>
              <div className="sm:col-span-2"><ErrorBox message={error} /></div>
              <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
            </form>
          )}

          {tab === "password" && (
            <form onSubmit={savePassword} className="space-y-4">
              <h2 className="text-lg">Change password</h2>
              <div><label className="label">Current password</label><input className="input" type="password" required value={pw.current} onChange={setP("current")} /></div>
              <div><label className="label">New password</label><input className="input" type="password" required minLength="8" value={pw.next} onChange={setP("next")} /></div>
              <div><label className="label">Repeat new password</label><input className="input" type="password" required minLength="8" value={pw.again} onChange={setP("again")} /></div>
              <ErrorBox message={error} />
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Saving..." : "Change password"}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
