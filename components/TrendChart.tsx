"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function TrendChart({
  data,
}: {
  data: { day: number; percent: number }[];
}) {
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C93C9" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#7C93C9" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="day"
            tick={{ fontSize: 10, fill: "#6B655A", fontFamily: "IBM Plex Mono" }}
            axisLine={{ stroke: "#C9C0AC" }}
            tickLine={false}
            interval={2}
          />
          <YAxis hide domain={[0, 100]} />
          <Tooltip
            formatter={(value: number) => [`${value}%`, "Completion"]}
            labelFormatter={(day) => `Day ${day}`}
            contentStyle={{
              background: "#EDE7DA",
              border: "1px solid #C9C0AC",
              borderRadius: 2,
              fontFamily: "IBM Plex Mono",
              fontSize: 12,
            }}
          />
          <Area
            type="monotone"
            dataKey="percent"
            stroke="#7C93C9"
            strokeWidth={2}
            fill="url(#trendFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
