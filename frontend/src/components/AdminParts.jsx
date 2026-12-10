// Small building blocks shared by the admin tabs
export function Panel({ title, note, children, className = "", action = null }) {
  return (
    <section className={"card p-5 " + className}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base">{title}</h2>
        {action}
      </div>
      {note && <p className="mb-3 text-xs text-slate-400">{note}</p>}
      {!note && <div className="mb-3" />}
      {children}
    </section>
  );
}

export function Table({ head, rows, empty = "Nothing to show." }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100">{head.map((h) => <th key={h} className="th !px-2 !py-2">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className="td !px-2 !py-2">{c}</td>)}</tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-center text-slate-400" colSpan={head.length}>{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

