import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { api } from "../api";
import { ErrorBox } from "../components/Ui";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      setResult(await api.post("/auth/forgot", { email }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          {result ? <MailCheck className="h-6 w-6" /> : <KeyRound className="h-6 w-6" />}
        </div>
        <h1 className="text-2xl">Forgot your password?</h1>

        {!result ? (
          <>
            <p className="mt-2 text-sm text-slate-500">Enter your email. We will create a link to set a new password.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
              <ErrorBox message={error} />
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Please wait..." : "Send reset link"}</button>
            </form>
          </>
        ) : (
          <div className="mt-3 space-y-4 text-sm text-slate-600">
            <p>{result.message}</p>
            {result.demoLink ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-700">Demo mode</p>
                <p className="mb-3 text-xs text-amber-800">
                  This project has no email server, so the link is shown here. A live shop would send it by email. The link works for 30 minutes.
                </p>
                <Link to={result.demoLink} className="btn-primary w-full">Open reset link</Link>
              </div>
            ) : (
              <p className="text-xs text-slate-400">The link works for 30 minutes.</p>
            )}
          </div>
        )}

        <Link to="/login" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
          <ArrowLeft className="h-4 w-4" /> Back to log in
        </Link>
      </div>
    </div>
  );
}
