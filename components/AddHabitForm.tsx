"use client";

import { useState } from "react";

export default function AddHabitForm({
  onAdd,
}: {
  onAdd: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await onAdd(name.trim());
    setName("");
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Add a habit to track (e.g. Read 20 pages)"
        className="flex-1 border-b-2 border-line bg-transparent px-1 py-2 text-sm outline-none focus:border-rust"
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded-sm bg-ink px-4 py-2 font-mono text-xs uppercase tracking-widest text-paper transition hover:bg-rust disabled:opacity-50"
      >
        + Entry
      </button>
    </form>
  );
}
