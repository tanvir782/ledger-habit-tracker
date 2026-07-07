export function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function daysInMonth(year: number, month: number) {
  // month is 0-indexed
  return new Date(year, month + 1, 0).getDate();
}

export function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
}

export function dayLetter(year: number, month: number, day: number) {
  const letters = ["S", "M", "T", "W", "T", "F", "S"];
  return letters[new Date(year, month, day).getDay()];
}

export type WeekChunk = { weekNumber: number; days: number[] };

// Splits the month into WEEK 1, WEEK 2... chunks of 7 calendar days
export function weekChunks(daysCount: number): WeekChunk[] {
  const chunks: WeekChunk[] = [];
  for (let start = 1; start <= daysCount; start += 7) {
    const days: number[] = [];
    for (let d = start; d < start + 7 && d <= daysCount; d++) days.push(d);
    chunks.push({ weekNumber: chunks.length + 1, days });
  }
  return chunks;
}

export const weekColors = ["week1", "week2", "week3", "week4", "week5"] as const;


// Longest run of consecutive completed days ending today (or most recent log)
export function currentStreak(datesDone: Set<string>): number {
  let streak = 0;
  const cursor = new Date();
  while (true) {
    const iso = toISODate(cursor);
    if (datesDone.has(iso)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
