"use client";

import { currentStreak, dayLetter, toISODate } from "@/lib/dates";

type Props = {
  index: number;
  name: string;
  year: number;
  month: number; // 0-indexed
  daysCount: number;
  doneDates: Set<string>;
  onToggle: (isoDate: string, nextDone: boolean) => void;
  onDelete: () => void;
};

export default function HabitRow({
  index,
  name,
  year,
  month,
  daysCount,
  doneDates,
  onToggle,
  onDelete,
}: Props) {
  const completion = Math.round((doneDates.size / daysCount) * 100);
  const streak = currentStreak(doneDates);
  const today = toISODate(new Date());

  return (
    <div className="grid grid-cols-[2.75rem_1fr_5.5rem] items-center gap-3 border-b hairline py-2 group">
      <span className="font-mono text-xs text-inkFaint">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div>
        <div className="mb-1.5 flex items-center gap-2">
          <p className="text-sm font-medium text-ink">{name}</p>
          <button
            onClick={onDelete}
            className="ml-auto hidden font-mono text-[10px] uppercase tracking-widest text-inkFaint hover:text-rust group-hover:inline"
          >
            remove
          </button>
        </div>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: daysCount }, (_, i) => i + 1).map((day) => {
            const iso = toISODate(new Date(year, month, day));
            const done = doneDates.has(iso);
            const isFuture = iso > today;
            return (
              <button
                key={iso}
                disabled={isFuture}
                onClick={() => onToggle(iso, !done)}
                title={iso}
                className={`flex h-6 w-6 flex-col items-center justify-center rounded-sm border text-[9px] font-mono transition
                  ${done ? "border-moss bg-moss/20 text-moss" : "border-line text-inkFaint hover:border-ink"}
                  ${isFuture ? "opacity-30" : ""}
                `}
              >
                <span>{dayLetter(year, month, day)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1">
        <span className="stamp h-11 w-11 font-mono text-xs text-rust">
          {completion}%
        </span>
        {streak > 0 && (
          <span className="font-mono text-[10px] uppercase tracking-widest text-brass">
            {streak}d streak
          </span>
        )}
      </div>
    </div>
  );
}
