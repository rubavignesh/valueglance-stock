// --- File: src/lib/api.ts ---
import type { Quote, SeriesPoint } from '../types';


const API_BASE = 'https://api.twelvedata.com';
const API_KEY = import.meta.env.VITE_TWELVEDATA_API_KEY || 'demo';


const pickNum = (obj: any, keys: string[]): number => {
for (const k of keys) {
const v = obj?.[k];
if (v == null) continue;
const n = typeof v === 'string' ? parseFloat(v.replace('%', '')) : Number(v);
if (!Number.isNaN(n)) return n;
}
return NaN;
};


export async function fetchQuote(symbol: string): Promise<Quote> {
const url = `${API_BASE}/quote?symbol=${encodeURIComponent(symbol)}&apikey=${API_KEY}`;
const r = await fetch(url);
const j = await r.json();
if (j?.status === 'error' || j?.code || j?.message) {
throw new Error(j?.message || 'API error');
}
const price = pickNum(j, ['price', 'close', 'last', 'previous_close']);
const changeAbs = pickNum(j, ['change']);
const changePct = pickNum(j, ['percent_change']);
return {
symbol: j.symbol || symbol.toUpperCase(),
name: j.name,
price,
change: changeAbs,
percent_change: Number.isNaN(changePct) ? 0 : changePct,
currency: j.currency,
exchange: j.exchange,
datetime: j.datetime,
};
}


export async function fetchSeries(symbol: string, days = 60): Promise<SeriesPoint[]> {
const url = `${API_BASE}/time_series?symbol=${encodeURIComponent(symbol)}&interval=1day&outputsize=${days}&order=asc&apikey=${API_KEY}`;
const r = await fetch(url);
const j = await r.json();
if (j?.status === 'error' || j?.code || j?.message) {
throw new Error(j?.message || 'API error');
}
const values = Array.isArray(j.values) ? j.values : [];
return values.map((v: any) => ({ date: v.datetime, close: parseFloat(v.close) })).filter(p => Number.isFinite(p.close));
}