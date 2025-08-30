export const fmtCurrency = (value: number, currency = 'USD') => new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
export const fmtPct = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;


