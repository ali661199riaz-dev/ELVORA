import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Eye, EyeOff } from "lucide-react";
import { ErrorBox, Req } from "../components/Ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ACCOUNT_TYPES, AuthMediaPanel } from "../components/AccountType";
import { homeFor } from "./Login";

const Optional = () => <span className="font-normal text-slate-400">(optional)</span>;

// Big cities first, so they are easy to pick (the customer can still type any city)
const CITIES = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala", "Hyderabad", "Bahawalpur", "Sargodha", "Abbottabad"];
const PHONE = /^03\d{2}-?\d{7}$/;

// 0..4 score used by the strength bar
function passwordScore(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s++;
  return s;
}
const STRENGTH = [
  ["Too short", "bg-red-400"],
  ["Weak", "bg-red-400"],
  ["Fair", "bg-amber-400"],
  ["Good", "bg-brand-400"],
  ["Strong", "bg-emerald-500"],
];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get("type") === "seller" ? "seller" : "customer");
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", street: "", city: "", country: "Pakistan",
    storeName: "", storeDescription: "",
  });
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const score = passwordScore(form.password);
  const isSeller = type === "seller";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      return setError("Use at least 8 characters with letters and numbers for your password");
    }
    if (!PHONE.test(form.phone.trim())) return setError("Please enter a valid mobile number, like 0300-1234567");
    if (!form.city.trim()) return setError("Please enter your city");
    if (isSeller && !form.street.trim()) return setError("Please enter your pickup / business address");
    if (!agree) return setError("Please accept the terms to continue");
    setBusy(true);
    try {
      const user = await register({
        accountType: type,
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: { street: form.street, city: form.city, country: form.country },
        ...(isSeller ? { store: { name: form.storeName, description: form.storeDescription } } : {}),
      });
      toast.success(isSeller ? "Your store is ready. Add your first product!" : "Welcome to ELVORA, " + user.name.split(" ")[0] + "!");
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-4 py-10 md:grid-cols-2 md:py-14">
      <AuthMediaPanel type={type} />

      <div className="card p-6 sm:p-10">
        <h1 className="text-3xl">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">Choose how you want to use ELVORA. Fields marked <span className="font-semibold text-red-500">*</span> are required.</p>

        {/* Account type cards */}
        <div role="radiogroup" aria-label="Account type" className="mt-6 grid grid-cols-2 gap-3">
          {Object.entries(ACCOUNT_TYPES).map(([key, t]) => {
            const Icon = t.icon;
            const active = type === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => { setType(key); setError(""); }}
                className={
                  "relative rounded-2xl border-2 p-4 text-left transition duration-200 " +
                  (active ? "border-brand-500 bg-brand-50 shadow-sm" : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm")
                }
              >
                {active && (
                  <span className="anim-pop absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
                <span className={"flex h-10 w-10 items-center justify-center rounded-xl " + (active ? "bg-brand-600 text-accent-300" : "bg-slate-100 text-slate-500")}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-3 block text-sm font-bold text-slate-900">{t.label}</span>
                <span className="block text-xs text-slate-500">{t.short}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          {isSeller && (
            <div className="anim-slide-up grid gap-4 rounded-2xl border border-accent-200 bg-accent-50/60 p-4 sm:col-span-2 sm:grid-cols-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-accent-800 sm:col-span-2">Store details</div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="reg-store">Store name<Req /></label>
                <input id="reg-store" className="input" required minLength="2" maxLength="60" value={form.storeName} onChange={set("storeName")} placeholder="e.g. Lahore Gadget House" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="reg-store-about">What do you sell? <Optional /></label>
                <textarea id="reg-store-about" className="input" rows="2" maxLength="400" value={form.storeDescription} onChange={set("storeDescription")} placeholder="Phones, accessories and smart gadgets with warranty" />
              </div>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="label" htmlFor="reg-name">{isSeller ? "Owner's full name" : "Full name"}<Req /></label>
            <input id="reg-name" className="input" autoComplete="name" required maxLength="60" value={form.name} onChange={set("name")} placeholder="Ali Riaz" />
          </div>
          <div>
            <label className="label" htmlFor="reg-email">Email<Req /></label>
            <input id="reg-email" className="input" type="email" autoComplete="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label" htmlFor="reg-phone">Mobile number<Req /></label>
            <input id="reg-phone" className="input" type="tel" autoComplete="tel" required pattern="03[0-9]{2}-?[0-9]{7}" title="Like 0300-1234567" value={form.phone} onChange={set("phone")} placeholder="0300-1234567" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="reg-password">Password<Req /></label>
            <div className="relative">
              <input id="reg-password" className="input pr-10" type={show ? "text" : "password"} autoComplete="new-password" required minLength="8" value={form.password} onChange={set("password")} placeholder="At least 8 characters, letters and numbers" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.password && (
              <div className="mt-2 flex items-center gap-3">
                <div className="flex flex-1 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={"h-1.5 flex-1 rounded-full transition-colors duration-300 " + (i < score ? STRENGTH[score][1] : "bg-slate-200")} />
                  ))}
                </div>
                <span className="w-16 text-right text-xs font-medium text-slate-500">{STRENGTH[score][0]}</span>
              </div>
            )}
          </div>
          <div className="sm:col-span-2 mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{isSeller ? "Business address" : "Delivery address"}</div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="reg-street">{isSeller ? "Pickup / business address" : "Street address"}{isSeller ? <Req /> : <> <Optional /></>}</label>
            <input id="reg-street" className="input" autoComplete="street-address" required={isSeller} value={form.street} onChange={set("street")} placeholder="House 12, Street 4" />
            {!isSeller && <p className="mt-1 text-xs text-slate-400">You can also add it later at checkout.</p>}
          </div>
          <div>
            <label className="label" htmlFor="reg-city">City<Req /></label>
            <input id="reg-city" className="input" list="reg-city-list" autoComplete="address-level2" required value={form.city} onChange={set("city")} placeholder="Lahore" />
            <datalist id="reg-city-list">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label className="label" htmlFor="reg-country">Country<Req /></label>
            <input id="reg-country" className="input" autoComplete="country-name" required value={form.country} onChange={set("country")} />
          </div>

          <label className="flex items-start gap-2 text-sm text-slate-600 sm:col-span-2">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>
              <Req /> I agree to the ELVORA terms of use{isSeller ? " and seller policy (honest listings, on-time dispatch)" : ""}.
            </span>
          </label>

          <div className="sm:col-span-2"><ErrorBox message={error} /></div>
          <button className="btn-primary py-3 sm:col-span-2" disabled={busy}>
            {busy ? "Creating..." : isSeller ? "Open my store" : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account? <Link to={"/login?type=" + type} className="font-semibold text-brand-600 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
