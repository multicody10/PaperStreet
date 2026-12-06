import type { SymbolCode } from '../shared/stocks';

// Vite bundles these static file URLs; Node-based component tests can import
// StockMark without needing an SVG module loader or a live image service.
const logos: Record<SymbolCode, string> = {
  AAPL: new URL('./assets/stock-logos/aapl.svg', import.meta.url).href,
  MSFT: new URL('./assets/stock-logos/msft.svg', import.meta.url).href,
  NVDA: new URL('./assets/stock-logos/nvda.svg', import.meta.url).href,
  AMZN: new URL('./assets/stock-logos/amzn.svg', import.meta.url).href,
  GOOGL: new URL('./assets/stock-logos/googl.svg', import.meta.url).href,
  META: new URL('./assets/stock-logos/meta.svg', import.meta.url).href,
  TSLA: new URL('./assets/stock-logos/tsla.svg', import.meta.url).href,
  AMD: new URL('./assets/stock-logos/amd.svg', import.meta.url).href,
  NFLX: new URL('./assets/stock-logos/nflx.svg', import.meta.url).href,
  DIS: new URL('./assets/stock-logos/dis.svg', import.meta.url).href,
  INTC: new URL('./assets/stock-logos/intc.svg', import.meta.url).href,
  SPY: new URL('./assets/stock-logos/spy.svg', import.meta.url).href,
  RELY: new URL('./assets/stock-logos/rely.svg', import.meta.url).href,
  GRAB: new URL('./assets/stock-logos/grab.svg', import.meta.url).href,
  SOFI: new URL('./assets/stock-logos/sofi.svg', import.meta.url).href,
  NU: new URL('./assets/stock-logos/nu.svg', import.meta.url).href,
  ET: new URL('./assets/stock-logos/et.svg', import.meta.url).href,
  KEY: new URL('./assets/stock-logos/key.svg', import.meta.url).href,
  F: new URL('./assets/stock-logos/f.svg', import.meta.url).href,
  AAL: new URL('./assets/stock-logos/aal.svg', import.meta.url).href,
  PLTR: new URL('./assets/stock-logos/pltr.svg', import.meta.url).href,
  AI: new URL('./assets/stock-logos/ai.svg', import.meta.url).href,
  SOUN: new URL('./assets/stock-logos/soun.svg', import.meta.url).href,
  BBAI: new URL('./assets/stock-logos/bbai.svg', import.meta.url).href,
  AVGO: new URL('./assets/stock-logos/avgo.svg', import.meta.url).href,
  ARM: new URL('./assets/stock-logos/arm.svg', import.meta.url).href,
  TSM: new URL('./assets/stock-logos/tsm.svg', import.meta.url).href,
  MU: new URL('./assets/stock-logos/mu.svg', import.meta.url).href,
  SMCI: new URL('./assets/stock-logos/smci.svg', import.meta.url).href,
  ORCL: new URL('./assets/stock-logos/orcl.svg', import.meta.url).href,
  DELL: new URL('./assets/stock-logos/dell.svg', import.meta.url).href,
  VRT: new URL('./assets/stock-logos/vrt.svg', import.meta.url).href,
  CEG: new URL('./assets/stock-logos/ceg.svg', import.meta.url).href,
  JPM: new URL('./assets/stock-logos/jpm.svg', import.meta.url).href,
  WMT: new URL('./assets/stock-logos/wmt.svg', import.meta.url).href,
  LLY: new URL('./assets/stock-logos/lly.svg', import.meta.url).href,
  QCOM: new URL('./assets/stock-logos/qcom.svg', import.meta.url).href,
  HPQ: new URL('./assets/stock-logos/hpq.svg', import.meta.url).href,
  HPE: new URL('./assets/stock-logos/hpe.svg', import.meta.url).href,
  CAT: new URL('./assets/stock-logos/cat.svg', import.meta.url).href,
  ASML: new URL('./assets/stock-logos/asml.svg', import.meta.url).href,
  TXN: new URL('./assets/stock-logos/txn.svg', import.meta.url).href,
  COST: new URL('./assets/stock-logos/cost.svg', import.meta.url).href,
  KO: new URL('./assets/stock-logos/ko.svg', import.meta.url).href,
  MNST: new URL('./assets/stock-logos/mnst.svg', import.meta.url).href,
  TM: new URL('./assets/stock-logos/tm.svg', import.meta.url).href,
  MA: new URL('./assets/stock-logos/ma.svg', import.meta.url).href,
  V: new URL('./assets/stock-logos/v.svg', import.meta.url).href,
  LIN: new URL('./assets/stock-logos/lin.svg', import.meta.url).href,
};

// One consistent logo renderer across the watchlist, markets and stock pages.
export function StockMark({symbol, className = ''}: {symbol: SymbolCode; className?: string}) {
  return <span aria-hidden="true" className={['stock-mark', 'stock-mark-logo',
    'mark-' + symbol.toLowerCase(), className].filter(Boolean).join(' ')}>
    <img src={logos[symbol]} alt="" decoding="async" draggable={false}/>
  </span>;
}
