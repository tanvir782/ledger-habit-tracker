import { toISODate, currentStreak, weekChunks } from "@/lib/dates";

type Habit = { id: string; name: string };
type LogRow = { habit_id: string; log_date: string };

export function buildDoneDatesByHabit(habits: Habit[], logs: LogRow[]) {
  const map: Record<string, Set<string>> = {};
  for (const habit of habits) map[habit.id] = new Set();
  for (const log of logs) {
    if (!map[log.habit_id]) map[log.habit_id] = new Set();
    map[log.habit_id].add(log.log_date);
  }
  return map;
}

// Overall completion % for every day 1..daysCount, for the trend chart
export function dailyTrend(
  habits: Habit[],
  doneDatesByHabit: Record<string, Set<string>>,
  year: number,
  month: number,
  daysCount: number
) {
  const total = habits.length || 1;
  const points: { day: number; percent: number }[] = [];
  for (let day = 1; day <= daysCount; day++) {
    const iso = toISODate(new Date(year, month, day));
    let done = 0;
    for (const habit of habits) {
      if (doneDatesByHabit[habit.id]?.has(iso)) done++;
    }
    points.push({ day, percent: Math.round((done / total) * 100) });
  }
  return points;
}

// Average completion % per week, only counting days that have already happened
export function weeklyCompletion(
  habits: Habit[],
  doneDatesByHabit: Record<string, Set<string>>,
  year: number,
  month: number,
  daysCount: number
) {
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const lastRelevantDay = isCurrentMonth ? today.getDate() : daysCount;

  const total = habits.length || 1;
  return weekChunks(daysCount).map((chunk) => {
    const pastDays = chunk.days.filter((d) => d <= lastRelevantDay);
    if (pastDays.length === 0) return { ...chunk, percent: 0 };
    let done = 0;
    for (const day of pastDays) {
      const iso = toISODate(new Date(year, month, day));
      for (const habit of habits) {
        if (doneDatesByHabit[habit.id]?.has(iso)) done++;
      }
    }
    const percent = Math.round((done / (pastDays.length * total)) * 100);
    return { ...chunk, percent };
  });
}

// Ranked habit list for the "Top Habits" panel
export function rankedHabits(
  habits: Habit[],
  doneDatesByHabit: Record<string, Set<string>>,
  daysSoFar: number
) {
  return habits
    .map((habit) => {
      const dates = doneDatesByHabit[habit.id] ?? new Set<string>();
      const percent = daysSoFar > 0 ? Math.round((dates.size / daysSoFar) * 100) : 0;
      const streak = currentStreak(dates);
      return { id: habit.id, name: habit.name, percent, streak, done: dates.size };
    })
    .sort((a, b) => b.percent - a.percent);
}
