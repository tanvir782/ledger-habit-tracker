"use client";

import { toISODate, dayLetter, weekChunks, weekColors } from "@/lib/dates";

const WEEK_BG: Record<string, string> = {
  week1: "bg-week1/10 border-week1/40",
  week2: "bg-week2/10 border-week2/40",
  week3: "bg-week3/10 border-week3/40",
  week4: "bg-week4/10 border-week4/40",
  week5: "bg-week5/10 border-week5/40",
};

const WEEK_TEXT: Record<string, string> = {
  week1: "text-week1",
  week2: "text-week2",
  week3: "text-week3",
  week4: "text-week4",
  week5: "text-week5",
};

const WEEK_DONE: Record<string, string> = {
  week1: "text-week1 border-week1 bg-week1/20",
  week2: "text-week2 border-week2 bg-week2/20",
  week3: "text-week3 border-week3 bg-week3/20",
  week4: "text-week4 border-week4 bg-week4/20",
  week5: "text-week5 border-week5 bg-week5/20",
};

type Habit = { id: string; name: string };

export default function HabitGridTable({
  habits,
  year,
  month,
  daysCount,
  doneDatesByHabit,
  onToggle,
  onDelete,
}: {
  habits: Habit[];
  year: number;
  month: number;
  daysCount: number;
  doneDatesByHabit: Record<string, Set<string>>;
  onToggle: (habitId: string, isoDate: string, nextDone: boolean) => void;
  onDelete: (habitId: string) => void;
}) {
  const chunks = weekChunks(daysCount);
  const today = toISODate(new Date());

  return (
    <div className="overflow-x-auto rounded-sm border border-line bg-paperDark/40 p-5">
      {/* week header */}
      <div className="mb-2 flex gap-2 pl-44">
        {chunks.map((chunk, i) => {
          const key = weekColors[i % weekColors.length];
          return (
            <div
              key={chunk.weekNumber}
              className={`flex-1 rounded-t-sm border-b-2 py-1 text-center font-mono text-[10px] uppercase tracking-widest ${WEEK_TEXT[key]}`}
              style={{ minWidth: chunk.days.length * 26 }}
            >
              Week {chunk.weekNumber}
            </div>
          );
        })}
      </div>

      <div className="space-y-1">
        {habits.map((habit, index) => {
          const doneDates = doneDatesByHabit[habit.id] ?? new Set<string>();
          const completion = Math.round((doneDates.size / daysCount) * 100);
          return (
            <div key={habit.id} className="group flex items-center gap-2">
              <div className="flex w-44 shrink-0 items-center gap-2 pr-3">
                <span className="font-mono text-[10px] text-inkFaint">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 truncate text-xs text-ink">{habit.name}</span>
                <button
                  onClick={() => onDelete(habit.id)}
                  className="hidden font-mono text-[9px] uppercase text-inkFaint hover:text-rust group-hover:inline"
                >
                  ✕
                </button>
              </div>

              {chunks.map((chunk, i) => {
                const key = weekColors[i % weekColors.length];
                return (
                  <div
                    key={chunk.weekNumber}
                    className={`flex flex-1 gap-1 rounded-sm border p-1 ${WEEK_BG[key]}`}
                    style={{ minWidth: chunk.days.length * 26 }}
                  >
                    {chunk.days.map((day) => {
                      const iso = toISODate(new Date(year, month, day));
                      const done = doneDates.has(iso);
                      const isFuture = iso > today;
                      return (
                        <button
                          key={iso}
                          disabled={isFuture}
                          onClick={() => onToggle(habit.id, iso, !done)}
                          title={`${iso}`}
                          className={`flex h-6 w-6 items-center justify-center rounded-sm border text-[9px] font-mono transition
                            ${done ? WEEK_DONE[key] : "border-line/60 text-inkFaint hover:border-ink"}
                            ${isFuture ? "opacity-25" : ""}
                          `}
                        >
                          {dayLetter(year, month, day)}
                        </button>
                      );
                    })}
                  </div>
                );
              })}

              <span className="w-12 shrink-0 text-right font-mono text-xs text-inkFaint">
                {completion}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
