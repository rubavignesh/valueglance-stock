import { clsx } from "clsx";
export default function Badge({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      )}
    >
      {up ? "▲" : "▼"} {value.toFixed(2)}%
    </span>
  );
}
