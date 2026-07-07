type RankedHabit = { id: string; name: string; streak: number };

export default function StreakPanel({ habits }: { habits: RankedHabit[] }) {
  const best = Math.max(1, ...habits.map((h) => h.streak));
  const sorted = [...habits].sort((a, b) => b.streak - a.streak);

  return (
    <div className="rounded-sm border border-line bg-paperDark/50 p-5">
      <p className="mb-4 font-mono text-xs uppercase tracking-widest text-inkFaint">
        Current Streaks
      </p>
      {sorted.length === 0 ? (
        <p className="font-mono text-xs text-inkFaint">No habits yet.</p>
      ) : (
        <div className="space-y-3">
          {sorted.map((h) => (
            <div key={h.id}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs text-ink">{h.name}</span>
                <span className="font-mono text-[10px] text-brass">
                  {h.streak}d
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line/40">
                <div
                  className="h-full rounded-full bg-brass"
                  style={{ width: `${(h.streak / best) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
