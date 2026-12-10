import { Link } from "react-router-dom";
import { Database, Layers, ShieldCheck, Zap } from "lucide-react";
import Reveal from "../components/Reveal";
import AutoVideo from "../components/AutoVideo";

export default function About() {
  const points = [
    [Database, "MongoDB database", "Products, orders and reviews live in MongoDB with validators and indexes."],
    [ShieldCheck, "Safe checkout", "Checkout runs in a transaction. If anything fails, everything is rolled back."],
    [Zap, "Smart triggers", "Change streams watch the stock and raise alerts when items run low."],
    [Layers, "Three roles", "Customers shop, sellers manage stock, admins see the reports."],
  ];
  return (
    <div>
      <section className="relative overflow-hidden bg-brand-800 py-24 text-center text-white">
        <AutoVideo src="/videos/hero-store.mp4" poster="/images/hero-store.jpg" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950/90 via-brand-800/80 to-brand-600/70" />
        <div className="relative anim-slide-up">
        <h1 className="text-4xl !text-white md:text-5xl">About <span className="text-shine">ELVORA</span></h1>
        <p className="mx-auto mt-3 max-w-xl px-4 text-brand-100">
          ELVORA is an online store built as a University of Lahore ADBMS semester project, with a React front end,
          a Node.js back end and a MongoDB database.
        </p>
        </div>
      </section>
      <div className="mx-auto grid max-w-5xl gap-5 px-4 py-14 sm:grid-cols-2">
        {points.map(([Icon, title, text], i) => (
          <Reveal key={title} delay={i * 100}>
            <div className="card lift flex gap-4 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-6 w-6" /></div>
              <div><h3 className="text-lg">{title}</h3><p className="mt-1 text-sm text-slate-500">{text}</p></div>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="pb-14 text-center"><Link to="/products" className="btn-primary">Start shopping</Link></div>
    </div>
  );
}
