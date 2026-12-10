const MESSAGES = [
  "🚚 Free delivery all over Pakistan",
  "🎁 Use code WELCOME10 for 10% off your first order",
  "💳 Cash on delivery available",
  "↩️ Cancel your order any time before it ships",
];

export default function AnnouncementBar() {
  const row = [...MESSAGES, ...MESSAGES];
  return (
    <div className="overflow-hidden bg-brand-800 py-2 text-xs print:hidden font-medium tracking-wide text-accent-100">
      <div className="marquee-track flex w-max gap-16 whitespace-nowrap">
        {row.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
        {row.map((m, i) => (
          <span key={"b" + i}>{m}</span>
        ))}
      </div>
    </div>
  );
}
