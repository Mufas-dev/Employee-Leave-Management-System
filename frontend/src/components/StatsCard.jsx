export default function StatsCard({ title, value, icon, color, loading }) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-red-50 text-red-600 border-red-100',
  };

  const valueColors = {
    indigo: 'text-indigo-700',
    amber: 'text-amber-700',
    emerald: 'text-emerald-700',
    red: 'text-red-700',
  };

  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        {loading ? (
          <div className="h-7 w-12 bg-slate-100 rounded animate-pulse mt-1" />
        ) : (
          <p className={`text-2xl font-bold ${valueColors[color]}`}>{value ?? 0}</p>
        )}
      </div>
    </div>
  );
}
