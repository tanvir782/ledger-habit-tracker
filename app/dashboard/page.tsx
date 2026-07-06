"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { daysInMonth, monthLabel } from "@/lib/dates";
import AddHabitForm from "@/components/AddHabitForm";
import HabitRow from "@/components/HabitRow";

type Habit = { id: string; name: string; sort_order: number };
type LogRow = { habit_id: string; log_date: string; done: boolean };

export default function Dashboard() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string>("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysCount = daysInMonth(year, month);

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

  const doneDatesByHabit = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    for (const habit of habits) map[habit.id] = new Set();
    for (const log of logs) {
      if (!map[log.habit_id]) map[log.habit_id] = new Set();
      map[log.habit_id].add(log.log_date);
    }
    return map;
  }, [habits, logs]);

  const overallCompletion = useMemo(() => {
    if (habits.length === 0) return 0;
    const totalPossible = habits.length * new Date().getDate();
    const totalDone = logs.length;
    return Math.round((totalDone / totalPossible) * 100);
  }, [habits, logs]);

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

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex items-start justify-between border-b-2 border-ink pb-4">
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

      <section className="mb-8 flex items-center gap-6">
        <span className="stamp h-16 w-16 font-mono text-sm text-ink">
          {overallCompletion}%
        </span>
        <p className="text-sm text-inkFaint">
          Monthly completion across {habits.length} habit
          {habits.length === 1 ? "" : "s"}.
        </p>
      </section>

      <section className="mb-8">
        <AddHabitForm onAdd={addHabit} />
      </section>

      <section>
        {habits.length === 0 ? (
          <p className="py-12 text-center font-mono text-sm text-inkFaint">
            No entries yet. Add the first habit you want to keep.
          </p>
        ) : (
          habits.map((habit, i) => (
            <HabitRow
              key={habit.id}
              index={i}
              name={habit.name}
              year={year}
              month={month}
              daysCount={daysCount}
              doneDates={doneDatesByHabit[habit.id] ?? new Set()}
              onToggle={(iso, next) => toggleDay(habit.id, iso, next)}
              onDelete={() => deleteHabit(habit.id)}
            />
          ))
        )}
      </section>
    </main>
  );
}
