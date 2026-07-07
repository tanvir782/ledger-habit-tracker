type RankedHabit = { id: string; name: string; percent: number; streak: number };

export default function TopHabitsTable({ habits }: { habits: RankedHabit[] }) {
  return (
    <div className="rounded-sm border border-line bg-paperDark/50 p-5">
      <p className="mb-4 font-mono text-xs uppercase tracking-widest text-inkFaint">
        Top Habits
      </p>
      {habits.length === 0 ? (
        <p className="font-mono text-xs text-inkFaint">No habits yet.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b hairline text-left font-mono text-[10px] uppercase tracking-widest text-inkFaint">
              <th className="pb-2 font-normal">#</th>
              <th className="pb-2 font-normal">Habit</th>
              <th className="pb-2 text-right font-normal">Progress</th>
            </tr>
          </thead>
          <tbody>
            {habits.map((h, i) => (
              <tr key={h.id} className="border-b hairline last:border-0">
                <td className="py-2 font-mono text-xs text-inkFaint">
                  {String(i + 1).padStart(2, "0")}
                </td>
                <td className="py-2 pr-2 text-ink">{h.name}</td>
                <td className="py-2 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-line/40">
                      <div
                        className="h-full rounded-full bg-moss"
                        style={{ width: `${Math.min(100, h.percent)}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono text-xs text-inkFaint">
                      {h.percent}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
