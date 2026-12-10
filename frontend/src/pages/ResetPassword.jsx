import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { api } from "../api";
import { ErrorBox } from "../components/Ui";
import { useToast } from "../context/ToastContext";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return setError("Use at least 8 characters with letters and numbers");
    if (password !== again) return setError("The two passwords do not match");
    setBusy(true);
    try {
      await api.post("/auth/reset", { token, password });
      toast.success("Password changed. Please log in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl">Set a new password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label">New password</label>
            <input className="input" type="password" required minLength="8" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <label className="label">Type it again</label>
            <input className="input" type="password" required value={again} onChange={(e) => setAgain(e.target.value)} />
          </div>
          <ErrorBox message={error} />
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Saving..." : "Change password"}</button>
        </form>
        <p className="mt-5 text-sm text-slate-500">
          Link expired? <Link to="/forgot-password" className="font-semibold text-brand-600">Ask for a new one</Link>
        </p>
      </div>
    </div>
  );
}
