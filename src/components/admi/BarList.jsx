export default function BarList({ title, data, emptyLabel = "Sem dados" }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </p>
      {total === 0 ? (
        <p className="mt-3 text-[12px] text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {data.map((d) => (
            <li key={d.label}>
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="text-foreground/75">{d.label}</span>
                <span className="font-medium text-foreground">{d.value}</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max((d.value / total) * 100, 2)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}