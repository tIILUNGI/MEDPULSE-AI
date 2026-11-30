export function StatCard({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-2xl font-semibold mt-2 text-[#182230]">{value}</div>
      {note && <div className="text-xs text-slate-500 mt-2">{note}</div>}
    </div>
  );
}
