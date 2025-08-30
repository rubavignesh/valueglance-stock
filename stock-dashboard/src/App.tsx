import React, { useCallback, useEffect, useMemo, useState } from 'react';
import StockTable, { type SortKey } from './components/StockTable';
import { fetchQuote, fetchSeries } from './lib/api';
import type { Quote, SeriesPoint } from './types';
import { fmtCurrency } from './lib/number';
import Modal from './components/Modal';
import StockChart from './components/StockChart';

const DEFAULTS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA'];

function usePersistentState<T>(key: string, init: T) {
  const [state, setState] = useState<T>(() => {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : init;
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(state)); }, [key, state]);
  return [state, setState] as const;
}

export default function App() {
  const [symbols, setSymbols] = usePersistentState<string[]>('symbols', DEFAULTS);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = usePersistentState<SortKey>('sortKey', 'symbol');
  const [sortDir, setSortDir] = usePersistentState<'asc'|'desc'>('sortDir', 'asc');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Quote | null>(null);
  const [series, setSeries] = useState<SeriesPoint[] | null>(null);
  const [refreshMs, setRefreshMs] = usePersistentState<number>('refreshMs', 30000);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const results = await Promise.all(
        symbols.map(async (s) => {
          try {
            const q = await fetchQuote(s);
            return [s, q] as const;
          } catch (e: any) {
            return [s, { symbol: s.toUpperCase(), price: NaN, change: 0, percent_change: 0 }] as const;
          }
        })
      );
      setQuotes(Object.fromEntries(results));
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [symbols]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (refreshMs <= 0) return;
    const id = setInterval(() => load(), refreshMs);
    return () => clearInterval(id);
  }, [load, refreshMs]);

  const data = useMemo(() => {
    const arr = symbols.map(s => quotes[s]).filter(Boolean) as Quote[];
    return arr.sort((a, b) => {
      let va: number | string = a[sortKey as keyof Quote] as any;
      let vb: number | string = b[sortKey as keyof Quote] as any;
      if (sortKey === 'symbol') { va = a.symbol; vb = b.symbol; }
      const cmp = typeof va === 'string' ? (va as string).localeCompare(vb as string) : (va as number) - (vb as number);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [symbols, quotes, sortKey, sortDir]);

  const onSort = (k: SortKey) => {
    if (k === sortKey) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setSortDir('asc'); }
  };

  const addSymbol = async () => {
    const s = query.trim().toUpperCase();
    if (!s) return;
    if (symbols.includes(s)) { setQuery(''); return; }
    try {
      const q = await fetchQuote(s);
      if (!Number.isFinite(q.price)) throw new Error('Symbol not found');
      setSymbols([s, ...symbols]);
      setQuery('');
    } catch (e: any) {
      setError(`Could not add symbol "${s}": ${e?.message || 'invalid symbol'}`);
    }
  };

  const removeSymbol = (s: string) => setSymbols(symbols.filter(x => x !== s));

  const openChart = async (q: Quote) => {
    setSelected(q); setSeries(null);
    try { setSeries(await fetchSeries(q.symbol, 90)); }
    catch (e: any) { setError(e?.message || 'Failed to load chart'); }
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <header className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">StockDash</h1>
            <p className="text-sm text-gray-600">Realtime quotes via Twelve Data API. Add tickers, sort, and view 90‑day charts.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border bg-white">
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Add symbol (e.g., NFLX)" className="px-3 py-2 text-sm outline-none"/>
              <button onClick={addSymbol} className="px-3 text-sm font-medium hover:bg-gray-50">Add</button>
            </div>
            <select value={refreshMs} onChange={e => setRefreshMs(Number(e.target.value))} className="rounded-lg border bg-white px-3 py-2 text-sm">
              <option value={15000}>Auto-refresh: 15s</option>
              <option value={30000}>Auto-refresh: 30s</option>
              <option value={60000}>Auto-refresh: 60s</option>
              <option value={0}>Auto-refresh: Off</option>
            </select>
            <button onClick={load} className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-gray-50">Refresh now</button>
          </div>
        </div>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">{error}</span>
            <button className="text-sm underline" onClick={() => setError(null)}>dismiss</button>
          </div>
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {symbols.map(s => (
          <button key={s} onClick={() => removeSymbol(s)} className="group flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-xs shadow-soft hover:bg-gray-50">
            <span className="font-semibold">{s}</span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600 group-hover:bg-gray-200">remove</span>
          </button>
        ))}
      </div>

      <div className="relative">
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-white/60 backdrop-blur-sm z-10 rounded-xl">
            <div className="flex items-center gap-2 rounded-md bg-white px-4 py-2 shadow-soft">
              <span className="loader" />
              <span className="text-sm">Fetching latest quotes…</span>
            </div>
          </div>
        )}
        <StockTable
          data={data}
          currency={data[0]?.currency || 'USD'}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={onSort}
          onRowClick={openChart}
        />
      </div>

      <p className="mt-4 text-xs text-gray-500">Prices may be delayed. Data from Twelve Data. Use your own API key for unrestricted symbols.</p>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `${selected.symbol} — ${selected.name || ''} (${selected.currency || 'USD'})` : undefined}>
        {!series ? (
          <div className="flex items-center gap-2"><span className="loader"/><span>Loading chart…</span></div>
        ) : (
          <div>
            <div className="mb-3 text-sm text-gray-600">Latest price: {selected && Number.isFinite(selected.price) ? fmtCurrency(selected.price, selected.currency) : '—'}</div>
            <StockChart data={series} />
          </div>
        )}
      </Modal>
    </div>
  );
}
