import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { ErrorBox, Req } from "../components/Ui";
import { useAuth } from "../context/AuthContext";
import { AccountTypeSwitch, AuthMediaPanel } from "../components/AccountType";

const DEMO = {
  customer: [["Customer", "customer1@elvora.test"], ["Admin", "admin@elvora.test"]],
  seller: [["Seller", "seller1@elvora.test"], ["Admin", "admin@elvora.test"]],
};

export function homeFor(role) {
  return role === "admin" ? "/admin" : role === "seller" ? "/seller" : "/";
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get("type") === "seller" ? "seller" : "customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(email, password, type);
      navigate((location.state && location.state.from) || homeFor(user.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-4 py-10 md:grid-cols-2 md:py-14">
      <AuthMediaPanel type={type} />

      <div className="card flex flex-col justify-center p-6 sm:p-10">
        <h1 className="text-3xl">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to your ELVORA account.</p>

        <div className="mt-6">
          <div className="label">I am a</div>
          <AccountTypeSwitch value={type} onChange={(t) => { setType(t); setError(""); }} />
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="login-email">Email<Req /></label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="login-email" className="input pl-9" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="label" htmlFor="login-password">Password<Req /></label>
              <Link to="/forgot-password" className="mb-1 text-xs font-semibold text-brand-600 hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="login-password" className="input pl-9 pr-10" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <ErrorBox message={error} />
          <button className="btn-primary w-full py-3" disabled={busy}>
            {busy ? "Logging in..." : "Log in as " + (type === "seller" ? "seller" : "customer")}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          {type === "seller" ? "Want to sell on ELVORA? " : "New here? "}
          <Link to={"/register?type=" + type} className="font-semibold text-brand-600 hover:underline">
            {type === "seller" ? "Open a seller account" : "Create an account"}
          </Link>
        </p>

        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Demo accounts (password: Password123)</div>
          <div className="flex flex-wrap gap-2">
            {DEMO[type].map(([role, mail]) => (
              <button key={role} type="button" className="btn-outline btn-sm" onClick={() => { setEmail(mail); setPassword("Password123"); }}>
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
