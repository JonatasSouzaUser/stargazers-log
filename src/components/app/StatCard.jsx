export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        {Icon && <Icon className="h-4 w-4 text-primary/50" />}
      </div>
      <p className="mt-3 font-heading text-[24px] font-semibold tracking-[-0.03em] text-foreground">
        {value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}