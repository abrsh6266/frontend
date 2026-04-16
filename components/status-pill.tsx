type StatusPillProps = {
  children: string;
  tone?: "bronze" | "olive" | "clay";
};

const toneClasses: Record<NonNullable<StatusPillProps["tone"]>, string> = {
  bronze: "border-bronze/20 bg-bronze/10 text-bronze",
  olive: "border-olive/20 bg-olive/10 text-olive",
  clay: "border-ink/10 bg-white/70 text-ink/70",
};

export function StatusPill({
  children,
  tone = "clay",
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
