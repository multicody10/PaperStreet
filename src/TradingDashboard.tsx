import { isBuySide, orderLabel } from '../shared/gameplay';
import { useState, type ReactNode } from 'react';
import { ArrowRight, BarChart3, BriefcaseBusiness, CheckCircle2, ChevronRight, Target, Trophy, Wallet } from 'lucide-react';
import { STARTING_CASH_CENTS, type ChartHistory, type HistoryRange, type Portfolio, type Quote, type SymbolCode, type Trade } from '../shared/stocks';
import type { Achievement } from '../shared/gameplay';
import { FitPager, SectionTabs } from './FitPager';
import { money, PriceChart } from './PriceChart';
import { StockMark } from './StockMark';

export type DashboardProps = {
  portfolio:Portfolio|null;quotes:Quote[];trades:Trade[];achievements:Achievement[];
  selectedSymbol:SymbolCode;setSelectedSymbol:(symbol:SymbolCode)=>void;
  onOpenStock:(symbol:SymbolCode)=>void;onNavigate:(page:'portfolio'|'challenges'|'trade')=>void;onHistory:()=>void;
  selected?:Quote;history?:ChartHistory;historyError?:string;
  range:HistoryRange;setRange:(range:HistoryRange)=>void;onSummary:()=>void;
};
const percentage = (x:number)=>`${x>0?'+':''}${x.toFixed(2)}%`;
const currencyDelta = (cents:number)=>`${cents>0?'+':''}${money(cents)}`;
const DAY_COLORS=['#29e47e','#7e71ec','#f8b75a','#51a9f5'];

function DashCard({className='',title,icon,action,children}:{
  className?:string;title:string;icon:ReactNode;action?:ReactNode;children:ReactNode;
}) {
  return <section className={'panel terminal-card '+className}>
    <div className="terminal-card-heading"><div className="terminal-card-title">{icon}<h2>{title}</h2></div>{action}</div>
    {children}
  </section>;
}

export function Allocation({portfolio}:{portfolio:Portfolio|null}) {
  const total=portfolio?.equityCents??0;
  const invested=portfolio?.investedCents??0;
  const positions=[...(portfolio?.positions??[])].sort((a,b)=>b.marketValueCents-a.marketValueCents);
  const groups=[...positions.slice(0,3).map(p=>({label:p.symbol+(p.short?' short':''),cents:p.marketValueCents})),
    ...(positions.length>3?[{label:'Other',cents:positions.slice(3).reduce((n,p)=>n+p.marketValueCents,0)}]:[]),
    {label:'Cash',cents:portfolio?.cashCents??0}];
  const safe = Math.max(1, groups.reduce((sum, group) => sum + Math.max(0, group.cents), 0));
  if (!portfolio) return <p className="rail-empty">Portfolio unavailable.</p>;
  let angle=0;
  const colors=groups.map((group,i)=>({ ...group,color:group.label==='Cash'?'#555555':DAY_COLORS[i%DAY_COLORS.length],
    percent:Math.max(0,group.cents)/safe*100 }));
  const stops=colors.map(g=>{const from=angle;angle+=g.percent;return `${g.color} ${from.toFixed(2)}% ${angle.toFixed(2)}%`});
  if(angle<100)stops.push(`#555555 ${angle.toFixed(2)}% 100%`);
  return <div className="terminal-allocation">
    <div className="terminal-donut" aria-label={'Invested '+money(invested)+' of '+money(total)}
      style={{background:'conic-gradient('+stops.join(',')+')'}}>
      <span><strong>{money(invested)}</strong><small>Invested</small></span>
    </div>
    <div className="terminal-legend">
      {colors.map(g=><div key={g.label}><span className="terminal-swatch" style={{background:g.color}}/>
        <span>{g.label}</span><strong>{g.percent.toFixed(1)}%</strong></div>)}
    </div>
  </div>;
}

export function TradingDashboard(p:DashboardProps) {
  const [section,setSection]=useState<'market'|'chart'|'positions'|'goals'|'insights'>('chart');
  const [activityMode,setActivityMode]=useState<'positions'|'trades'>('positions');
  const selected=p.selected;
  const initial=p.portfolio?.startingCashCents??STARTING_CASH_CENTS;
  const equity=p.portfolio?.equityCents??initial;
  const goal=Math.round(initial*1.1);
  const goalProgress=Math.max(0,Math.min(100,(equity-initial)/Math.max(1,goal-initial)*100));
  const change=equity-initial;
  const changePercent=initial?change/initial*100:0;
  const openPositions=p.portfolio?.positions??[];
  const sortedQuotes=openPositions.filter(position=>position.shares>0)
    .map(position=>p.quotes.find(q=>q.symbol===position.symbol)??position.quote);
  const activeAchievements=p.achievements.slice(0,8);
  // The sparkline uses verified selected stock history, not synthetic portfolio performance.
  const closes=(p.history?.candles ?? []).slice(-100).map(c=>c.closeCents);
  const low=Math.min(...closes),high=Math.max(...closes);
  const sparkline=closes.length>1?closes.map((price,i)=>{
    const x=i/(closes.length-1)*178+1;
    const y=50-(price-low)/Math.max(1,high-low)*46;
    return x.toFixed(2)+','+y.toFixed(2);
  }).join(' '):'';
  return <div className="terminal-dashboard reference-dashboard" aria-label="Trading dashboard">
    <div className="workspace-title dashboard-title">
      <BarChart3 aria-hidden="true"/><h1>Dashboard</h1>
      <button type="button" className="workspace-action" onClick={p.onSummary}>Account overview <ChevronRight size={14}/></button>
    </div>
    <div className="terminal-summary">
      <div className="panel terminal-summary-card terminal-equity">
        <span className="terminal-kicker"><Wallet size={17}/> Portfolio (Paper)</span>
        <strong className="terminal-big-number">{p.portfolio?money(equity):'—'}</strong>
        <span className={'terminal-performance '+(change>=0?'positive':'negative')}>{p.portfolio?currencyDelta(change):'—'} <b>{p.portfolio?percentage(changePercent):''}</b><small>All time</small></span>
        <span className="terminal-muted">Cash {p.portfolio ? money(p.portfolio.cashCents) : '—'}</span>
      </div>
      <div className="panel terminal-summary-card terminal-goal">
        <span className="terminal-kicker"><Target size={18}/> Equity milestone</span>
        <div className="terminal-goal-content"><strong>Grow to {money(goal)}</strong><span>{Math.round(goalProgress)}%</span></div>
        <div className="terminal-progress"><span style={{width:goalProgress+'%'}}/></div>
        <span className="terminal-muted">{p.portfolio?money(equity):'—'} / {money(goal)} · 10% return target</span>
      </div>
      <div className="panel terminal-summary-card terminal-activity-stat">
        <span className="terminal-kicker"><Trophy size={18}/> Trading activity</span>
        <strong className="terminal-big-number">{p.trades.length} <small>filled trades</small></strong>
        <span className="terminal-muted">{openPositions.length} open {openPositions.length===1?'position':'positions'}</span>
        {sparkline && <div className="dashboard-sparkline">
          <small>{p.selectedSymbol} price</small>
          <svg role="img" aria-label={p.selectedSymbol+' price trend'} viewBox="0 0 180 54" preserveAspectRatio="none">
            <polyline points={sparkline} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
          </svg>
        </div>}
      </div>
    </div>
    <SectionTabs value={section} onChange={setSection} label="Dashboard sections"
      items={[{id:'market',label:'Watchlist'},{id:'chart',label:'Chart'},{id:'positions',label:'Activity'},{id:'goals',label:'Goals'},{id:'insights',label:'Insights'}]}/>
    <div className="terminal-middle" data-section={section}>
      <section className="panel terminal-chart-panel">
        <div className="terminal-chart-header">
          <div className="terminal-chart-identity">{selected && <StockMark symbol={selected.symbol}/>} 
            <strong>{selected?.symbol??'—'}</strong><small>{selected?.name??'Select a stock'}</small></div>
          <div className="terminal-chart-quote">
            <strong>{selected?money(selected.priceCents):'—'}</strong>
            <span className={selected&&selected.changePct<0?'negative':'positive'}>{selected?percentage(selected.changePct):'—'}</span>
          </div>
          <button type="button" className="terminal-details-link" onClick={()=>p.onOpenStock(p.selectedSymbol)} title="Open stock details">
            <ArrowRight size={17}/>
          </button>
        </div>
        <div className="chart-range-bar" role="group" aria-label="Chart history range">
          {(['1D','1W','1M','3M','1Y','ALL'] as HistoryRange[]).map(range=><button key={range} type="button"
            className={p.range===range?'active':''} aria-pressed={p.range===range} onClick={()=>p.setRange(range)}>{range}</button>)}
        </div>
        <PriceChart key={p.selectedSymbol+':'+p.range} history={p.history} quote={selected} range={p.range} error={p.historyError}/>
      </section>
      <DashCard className="terminal-watch" title="Watchlist" icon={<BarChart3 size={18}/>}
        action={<button className="terminal-more" type="button" onClick={()=>p.onNavigate('trade')}>All stocks <ChevronRight size={14}/></button>}>
        <div className="terminal-watch-head"><span>Symbol</span><span>Last</span><span>Change</span></div>
        <FitPager items={sortedQuotes} rowHeight={46} compactRowHeight={43} empty="No shares held yet. Buy a stock to watch it here."
          render={items=><div className="terminal-watch-list">
            {items.map(q=><button key={q.symbol} type="button" className={'terminal-watch-row '+(selected?.symbol===q.symbol?'selected':'')}
              onClick={()=>{p.setSelectedSymbol(q.symbol);if(window.matchMedia('(max-width:760px)').matches)setSection('chart')}} aria-pressed={selected?.symbol===q.symbol}>
              <span className="terminal-market-symbol"><StockMark symbol={q.symbol}/><strong>{q.symbol}</strong></span>
              <span className="terminal-quote">{money(q.priceCents)}</span>
              <span className={'terminal-quote-change '+(q.changePct>=0?'up':'down')}>{percentage(q.changePct)}</span>
            </button>)}
          </div>}/>
      </DashCard>

    </div>
    <div className="terminal-lower" data-section={section}>
      <DashCard className="terminal-bottom-goals" title="Goals & achievements" icon={<Target size={18}/>}
        action={<button className="terminal-more" type="button" onClick={()=>p.onNavigate('challenges')}>View all <ChevronRight size={14}/></button>}>
        <FitPager items={activeAchievements} rowHeight={35} compactRowHeight={35} empty="No achievements yet"
          render={items=><div className="terminal-goals-list">{items.map(a=><div key={a.code} className={'terminal-goal-row '+(a.unlockedAt?'complete':'')}>
            <span className="terminal-goal-icon">{a.unlockedAt?<CheckCircle2 size={15}/>:<Target size={14}/>}</span>
            <span className="terminal-goal-desc"><strong>{a.title}</strong><i><b style={{width:Math.min(100,a.progress/Math.max(1,a.target)*100)+'%'}}/></i></span>
            <small>{a.progress}/{a.target}</small>
          </div>)}</div>}/>
      </DashCard>
      <DashCard className="terminal-bottom-positions terminal-bottom-portfolio" title="Positions & trades" icon={<BriefcaseBusiness size={18}/>}
        action={<button className="terminal-more" type="button"
          onClick={activityMode==='positions'?()=>p.onNavigate('portfolio'):p.onHistory}>
          {activityMode==='positions'?'Portfolio':'History'} <ChevronRight size={14}/>
        </button>}>
        <div className="terminal-portfolio-switch" role="group" aria-label="Positions and trades">
          <button type="button" className={activityMode==='positions'?'active':''}
            aria-pressed={activityMode==='positions'} onClick={()=>setActivityMode('positions')}>
            Positions ({openPositions.length})
          </button>
          <button type="button" className={activityMode==='trades'?'active':''}
            aria-pressed={activityMode==='trades'} onClick={()=>setActivityMode('trades')}>
            Trades ({p.trades.length})
          </button>
        </div>
        {activityMode==='positions'?<>
          <div className="terminal-position-head"><span>Symbol</span><span>Qty</span><span>Last</span><span>P/L</span></div>
          <FitPager key="positions" items={openPositions} rowHeight={39} compactRowHeight={39} empty="No open positions"
            render={items=><div className="terminal-position-list">{items.map(pos=><div key={pos.symbol} className="terminal-position-row">
              <strong className="terminal-position-symbol"><StockMark symbol={pos.symbol}/>{pos.symbol}</strong>
              <span>{pos.shares}{pos.short?' S':''}</span><span>{money(pos.quote.priceCents)}</span>
              <strong className={pos.profitCents>=0?'positive':'negative'}>{currencyDelta(pos.profitCents)}</strong>
            </div>)}</div>}/>
        </>:<>
          <div className="terminal-trades-head"><span>Time</span><span>Symbol</span><span>Side</span><span>Qty</span></div>
          <FitPager key="trades" items={p.trades} rowHeight={39} compactRowHeight={39} empty="No completed trades"
            render={items=><div className="terminal-trades-list">{items.map(t=><div key={t.id} className="terminal-trades-row">
              <span>{new Date(t.executedAt*1000).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span>
              <strong>{t.symbol}</strong><b className={isBuySide(t.side)?'buy':'sell'}>{orderLabel(t.side)}</b>
              <span>{t.shares}</span>
            </div>)}</div>}/>
        </>}
      </DashCard>
      <DashCard className="terminal-bottom-allocation" title="Allocation & insights" icon={<BarChart3 size={18}/>}>
        <Allocation portfolio={p.portfolio}/>
      </DashCard>
    </div>
  </div>;
}
