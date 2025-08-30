export type Quote = {
symbol: string;
name?: string;
price: number;
change: number;
percent_change: number;
currency?: string;
exchange?: string;
datetime?: string;
};


export type SeriesPoint = { date: string; close: number };