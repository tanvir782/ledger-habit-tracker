type Props = {
  percent: number;
  size?: number;
  strokeWidth?: number;
  colorClassName?: string; // tailwind text-* class, stroke uses currentColor
  label?: string;
};

export default function Donut({
  percent,
  size = 96,
  strokeWidth = 8,
  colorClassName = "text-rust",
  label,
}: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;
  const center = size / 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className={colorClassName}>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.15}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dashoffset 0.4s ease" }}
        />
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-ink font-mono"
          style={{ fontSize: size * 0.19 }}
        >
          {percent}%
        </text>
      </svg>
      {label && (
        <span className="font-mono text-[10px] uppercase tracking-widest text-inkFaint">
          {label}
        </span>
      )}
    </div>
  );
}
