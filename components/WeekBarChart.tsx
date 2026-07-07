"use client";

import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from "recharts";

const HEX: Record<string, string> = {
  week1: "#7C93C9",
  week2: "#C97B9C",
  week3: "#5FA394",
  week4: "#D9A756",
  week5: "#9B7EBD",
};

export default function WeekBarChart({
  weekNumber,
  colorKey,
  data,
}: {
  weekNumber: number;
  colorKey: string;
  data: { day: number; percent: number }[];
}) {
  const color = HEX[colorKey] ?? "#7C93C9";
  const avg =
    data.length > 0
      ? Math.round(data.reduce((sum, d) => sum + d.percent, 0) / data.length)
      : 0;

  return (
    <div>
      <p className="mb-1 text-center font-mono text-[10px] uppercase tracking-widest text-inkFaint">
        Week {weekNumber} · {avg}%
      </p>
      <div className="h-20">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 2, left: 2, bottom: 0 }}>
            <XAxis dataKey="day" hide />
            <Bar dataKey="percent" radius={[2, 2, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={color} fillOpacity={0.35 + (d.percent / 100) * 0.65} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
