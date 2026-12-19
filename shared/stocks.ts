export const STARTING_CASH_CENTS = 1_000_000;
export const STOCKS = [
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'GOOGL', name: 'Alphabet' },
  { symbol: 'META', name: 'Meta' },
  { symbol: 'TSLA', name: 'Tesla' },
  { symbol: 'AMD', name: 'AMD' },
  { symbol: 'NFLX', name: 'Netflix' },
  { symbol: 'DIS', name: 'Disney' },
  { symbol: 'INTC', name: 'Intel' },
  { symbol: 'SPY', name: 'S&P 500 ETF' },
  { symbol: 'RELY', name: 'Remitly' },
  { symbol: 'GRAB', name: 'Grab' },
  { symbol: 'SOFI', name: 'SoFi' },
  { symbol: 'NU', name: 'Nu Holdings' },
  { symbol: 'ET', name: 'Energy Transfer' },
  { symbol: 'KEY', name: 'KeyCorp' },
  { symbol: 'F', name: 'Ford' },
  { symbol: 'AAL', name: 'American Airlines' },
  { symbol: 'PLTR', name: 'Palantir' },
  { symbol: 'AI', name: 'C3 AI' },
  { symbol: 'SOUN', name: 'SoundHound AI' },
  { symbol: 'BBAI', name: 'BigBear.ai' },
  { symbol: 'AVGO', name: 'Broadcom' },
  { symbol: 'ARM', name: 'Arm Holdings' },
  { symbol: 'TSM', name: 'TSMC' },
  { symbol: 'MU', name: 'Micron' },
  { symbol: 'SMCI', name: 'Super Micro Computer' },
  { symbol: 'ORCL', name: 'Oracle' },
  { symbol: 'DELL', name: 'Dell Technologies' },
  { symbol: 'VRT', name: 'Vertiv' },
  { symbol: 'CEG', name: 'Constellation Energy' },
  { symbol: 'JPM', name: 'JPMorgan Chase' },
  { symbol: 'WMT', name: 'Walmart' },
  { symbol: 'LLY', name: 'Eli Lilly' },
  { symbol: 'QCOM', name: 'Qualcomm' },
  { symbol: 'HPQ', name: 'HP' },
  { symbol: 'HPE', name: 'Hewlett Packard Enterprise' },
  { symbol: 'CAT', name: 'Caterpillar' },
  { symbol: 'ASML', name: 'ASML' },
  { symbol: 'TXN', name: 'Texas Instruments' },
  { symbol: 'COST', name: 'Costco' },
  { symbol: 'KO', name: 'Coca-Cola' },
  { symbol: 'MNST', name: 'Monster Beverage' },
  { symbol: 'TM', name: 'Toyota' },
  { symbol: 'MA', name: 'Mastercard' },
  { symbol: 'V', name: 'Visa' },
  { symbol: 'LIN', name: 'Linde' },
] as const;

export const HISTORY_RANGES = ['1D', '1W', '1M', '3M', '1Y', 'ALL'] as const;
export type HistoryRange = typeof HISTORY_RANGES[number];
export type PriceBar = { openCents: number; highCents: number; lowCents: number; closeCents: number };
export type Candle = PriceBar & { firstAt: number; lastAt: number; samples: number };
export type ChartHistory = { candles: Candle[]; bucketSeconds: number; source?: 'finnhub' | 'alpaca'; warning?: string };

export type SymbolCode = (typeof STOCKS)[number]['symbol'];
export const symbols = STOCKS.map(s => s.symbol);
export const isSymbol = (value: unknown): value is SymbolCode =>
  typeof value === 'string' && symbols.includes(value as SymbolCode);

export type Quote = {
  symbol: SymbolCode; name: string; priceCents: number; previousCloseCents: number;
  changePct: number; fetchedAt: number; source: 'finnhub'; stale: boolean; marketOpen: boolean;
  sessionBar?: PriceBar;
};
export type Position = { short?: boolean; capitalCents?: number; symbol: SymbolCode; shares: number; costBasisCents: number; marketValueCents: number; profitCents: number; quote: Quote };
export type Portfolio = { marginDebtCents?: number; userId: string; displayName: string; cashCents: number; startingCashCents: number; equityCents: number; investedCents: number; profitCents: number; positions: Position[] };
export type Leader = { userId: string; displayName: string; avatarUrl: string; equityCents: number; startingCashCents: number; changeCents: number };
export type Trade = { id: number; symbol: SymbolCode; side: import('./gameplay').OrderSide | 'LIQUIDATE'; shares: number; priceCents: number; executedAt: number };
