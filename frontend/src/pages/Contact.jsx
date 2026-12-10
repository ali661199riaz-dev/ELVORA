import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { api } from "../api";
import { ErrorBox } from "../components/Ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Contact() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user ? user.name : "", email: user ? user.email : "", subject: "", message: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/contact", form);
      setSent(true);
      toast.success("Message sent. We will reply soon!");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const info = [
    [MapPin, "Visit us", "University of Lahore, Lahore, Pakistan"],
    [Phone, "Call us", "+92 300 0000000"],
    [Mail, "Email", "support@elvora.test"],
    [Clock, "Opening hours", "Mon - Sat, 9am to 8pm"],
  ];

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 py-14 text-center text-white">
        <h1 className="text-4xl font-extrabold !text-white">Contact us</h1>
        <p className="mt-2 text-brand-100">Questions about an order or a product? Send us a message.</p>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[1fr_380px]">
        <div className="card p-6 md:p-8">
          {sent ? (
            <div className="anim-pop py-10 text-center">
              <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
              <h2 className="mt-4 text-2xl">Thank you!</h2>
              <p className="mt-2 text-slate-500">Your message has reached our team. We will get back to you by email.</p>
              <button className="btn-outline mt-6" onClick={() => { setSent(false); setForm({ ...form, subject: "", message: "" }); }}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <h2 className="text-xl sm:col-span-2">Send us a message</h2>
              <div><label className="label">Your name</label><input className="input" required value={form.name} onChange={set("name")} /></div>
              <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={set("email")} /></div>
              <div className="sm:col-span-2"><label className="label">Subject</label><input className="input" value={form.subject} onChange={set("subject")} placeholder="Where is my order?" /></div>
              <div className="sm:col-span-2"><label className="label">Message</label><textarea className="input" rows="5" required minLength="10" maxLength="2000" value={form.message} onChange={set("message")} placeholder="Write your message here..." /></div>
              <div className="sm:col-span-2"><ErrorBox message={error} /></div>
              <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? "Sending..." : "Send message"}</button>
            </form>
          )}
        </div>

        <div className="space-y-3">
          {info.map(([Icon, title, text]) => (
            <div key={title} className="card flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></div>
              <div><div className="text-sm font-semibold text-slate-900">{title}</div><div className="text-sm text-slate-500">{text}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
