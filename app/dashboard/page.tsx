"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { daysInMonth, monthLabel, weekChunks, weekColors } from "@/lib/dates";
import {
  buildDoneDatesByHabit,
  dailyTrend,
  weeklyCompletion,
  rankedHabits,
} from "@/lib/stats";
import AddHabitForm from "@/components/AddHabitForm";
import HabitGridTable from "@/components/HabitGridTable";
import Donut from "@/components/Donut";
import TrendChart from "@/components/TrendChart";
import WeekBarChart from "@/components/WeekBarChart";
import TopHabitsTable from "@/components/TopHabitsTable";
import StreakPanel from "@/components/StreakPanel";

type Habit = { id: string; name: string; sort_order: number };
type LogRow = { habit_id: string; log_date: string; done: boolean };

const DONUT_TEXT: Record<string, string> = {
  week1: "text-week1",
  week2: "text-week2",
  week3: "text-week3",
  week4: "text-week4",
  week5: "text-week5",
};

export default function Dashboard() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysCount = daysInMonth(year, month);
  const daysSoFar = Math.min(now.getDate(), daysCount);

  useEffect(() => {
    async function load() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        router.push("/");
        return;
      }
      setUserEmail(sessionData.session.user.email ?? "");

      const { data: habitData } = await supabase
        .from("habits")
        .select("id, name, sort_order")
        .order("sort_order", { ascending: true });
      setHabits(habitData ?? []);

      const { data: logData } = await supabase
        .from("habit_logs")
        .select("habit_id, log_date, done")
        .eq("done", true);
      setLogs(logData ?? []);

      setLoading(false);
    }
    load();
  }, [router]);

  const doneDatesByHabit = useMemo(
    () => buildDoneDatesByHabit(habits, logs),
    [habits, logs]
  );

  const trend = useMemo(
    () => dailyTrend(habits, doneDatesByHabit, year, month, daysCount),
    [habits, doneDatesByHabit, year, month, daysCount]
  );

  const weekly = useMemo(
    () => weeklyCompletion(habits, doneDatesByHabit, year, month, daysCount),
    [habits, doneDatesByHabit, year, month, daysCount]
  );

  const ranked = useMemo(
    () => rankedHabits(habits, doneDatesByHabit, daysSoFar),
    [habits, doneDatesByHabit, daysSoFar]
  );

  const overallCompletion = useMemo(() => {
    if (habits.length === 0) return 0;
    const totalPossible = habits.length * daysSoFar;
    return totalPossible > 0 ? Math.round((logs.length / totalPossible) * 100) : 0;
  }, [habits, logs, daysSoFar]);

  const topHabit = ranked[0];

  async function addHabit(name: string) {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) return;
    const { data, error } = await supabase
      .from("habits")
      .insert({ name, user_id: userId, sort_order: habits.length })
      .select()
      .single();
    if (!error && data) setHabits((prev) => [...prev, data]);
  }

  async function deleteHabit(id: string) {
    await supabase.from("habits").delete().eq("id", id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setLogs((prev) => prev.filter((l) => l.habit_id !== id));
  }

  async function toggleDay(habitId: string, isoDate: string, nextDone: boolean) {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) return;

    if (nextDone) {
      await supabase
        .from("habit_logs")
        .upsert(
          { habit_id: habitId, user_id: userId, log_date: isoDate, done: true },
          { onConflict: "habit_id,log_date" }
        );
      setLogs((prev) => [...prev, { habit_id: habitId, log_date: isoDate, done: true }]);
    } else {
      await supabase
        .from("habit_logs")
        .delete()
        .eq("habit_id", habitId)
        .eq("log_date", isoDate);
      setLogs((prev) =>
        prev.filter((l) => !(l.habit_id === habitId && l.log_date === isoDate))
      );
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-mono text-sm text-inkFaint">Opening ledger...</p>
      </main>
    );
  }

  const chunks = weekChunks(daysCount);

  return (
    <main className="mx-auto max-w-[1400px] px-8 py-10">
      {/* Header */}
      <header className="mb-6 flex items-start justify-between border-b-2 border-ink pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-inkFaint">
            {monthLabel(year, month)}
          </p>
          <h1 className="font-display text-4xl italic text-ink">Ledger</h1>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs text-inkFaint">{userEmail}</p>
          <button
            onClick={handleSignOut}
            className="mt-1 font-mono text-xs uppercase tracking-widest text-rust hover:underline"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Top stats row: trend chart + donuts */}
      <section className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto]">
        <div className="rounded-sm border border-line bg-paperDark/40 p-5">
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-inkFaint">
            Monthly Trend
          </p>
          <TrendChart data={trend} />
        </div>
        <div className="flex items-center gap-6 rounded-sm border border-line bg-paperDark/40 p-5">
          <Donut percent={overallCompletion} colorClassName="text-rust" label="Completion" />
          <Donut
            percent={topHabit?.percent ?? 0}
            colorClassName="text-moss"
            label={topHabit ? topHabit.name.slice(0, 12) : "Top habit"}
          />
        </div>
      </section>

      {/* Weekly bar charts */}
      {habits.length > 0 && (
        <section className="mb-8 grid grid-cols-2 gap-3 rounded-sm border border-line bg-paperDark/30 p-5 sm:grid-cols-3 lg:grid-cols-5">
          {chunks.map((chunk, i) => {
            const data = trend.filter((t) => chunk.days.includes(t.day));
            return (
              <WeekBarChart
                key={chunk.weekNumber}
                weekNumber={chunk.weekNumber}
                colorKey={weekColors[i % weekColors.length]}
                data={data}
              />
            );
          })}
        </section>
      )}

      {/* Weekly completion donuts */}
      {habits.length > 0 && (
        <section className="mb-8 flex flex-wrap justify-center gap-6 rounded-sm border border-line bg-paperDark/30 p-5">
          {weekly.map((w, i) => (
            <Donut
              key={w.weekNumber}
              percent={w.percent}
              size={80}
              strokeWidth={7}
              colorClassName={DONUT_TEXT[weekColors[i % weekColors.length]]}
              label={`Week ${w.weekNumber}`}
            />
          ))}
        </section>
      )}

      {/* Add habit */}
      <section className="mb-6">
        <AddHabitForm onAdd={addHabit} />
      </section>

      {/* Main body: grid + sidebar */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {habits.length === 0 ? (
            <p className="rounded-sm border border-line bg-paperDark/30 py-16 text-center font-mono text-sm text-inkFaint">
              No entries yet. Add the first habit you want to keep.
            </p>
          ) : (
            <HabitGridTable
              habits={habits}
              year={year}
              month={month}
              daysCount={daysCount}
              doneDatesByHabit={doneDatesByHabit}
              onToggle={toggleDay}
              onDelete={deleteHabit}
            />
          )}
        </div>
        <div className="space-y-6">
          <TopHabitsTable habits={ranked} />
          <StreakPanel habits={ranked} />
        </div>
      </section>
    </main>
  );
}
