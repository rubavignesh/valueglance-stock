import { fmtCurrency } from "../lib/number";
import Badge from "./Badge";
import type { Quote } from "../types";

export type SortKey = "symbol" | "price" | "percent_change";

export default function StockTable({
  data,
  currency,
  sortKey,
  sortDir,
  onSort,
  onRowClick,
}: {
  data: Quote[];
  currency?: string;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  onSort: (k: SortKey) => void;
  onRowClick: (q: Quote) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-white shadow-soft">
      <table className="min-w-full divide-y">
        <thead className="bg-gray-50">
          <tr>
            {[
              { key: "symbol", label: "Symbol" },
              { key: "price", label: "Price" },
              { key: "percent_change", label: "Change %" },
            ].map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 select-none"
              >
                <button
                  className="flex items-center gap-1 hover:text-gray-900"
                  onClick={() => onSort(col.key as SortKey)}
                >
                  {col.label}
                  <span className="text-[10px]">
                    {sortKey === col.key ? (sortDir === "asc" ? "▲" : "▼") : ""}
                  </span>
                </button>
              </th>
            ))}
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y">
          {data.map((q) => (
            <tr key={q.symbol} className="hover:bg-gray-50/70">
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 grid place-items-center rounded-full bg-gray-100 font-semibold">
                    {q.symbol[0]}
                  </div>
                  <div>
                    <div className="font-semibold">{q.symbol}</div>
                    <div className="text-xs text-gray-500">
                      {q.name || q.exchange || q.currency || ""}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 font-medium">
                {Number.isFinite(q.price)
                  ? fmtCurrency(q.price, currency)
                  : "—"}
              </td>
              <td className="px-4 py-3">
                <Badge value={q.percent_change} />
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onRowClick(q)}
                  className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-100"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
