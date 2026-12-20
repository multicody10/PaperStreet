import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function pageCapacity(height:number,rowHeight:number,overhead=0):number {
  return Math.max(1,Math.floor(Math.max(0,height-overhead)/Math.max(1,rowHeight)));
}

export function isCompactPager(width:number,viewportWidth:number,breakpoint:number,viewportOnly=false):boolean {
  return viewportWidth<=breakpoint || (!viewportOnly && width<breakpoint);
}

export function listPageSize(itemCount:number,height:number,rowHeight:number,controlsHeight:number,overhead=0):number {
  const fits = pageCapacity(height,rowHeight,overhead);
  if (itemCount <= fits) return 0;
  const pagedCapacity = pageCapacity(height-controlsHeight,rowHeight,overhead);
  return pagedCapacity >= 2 ? pagedCapacity : 0;
}

/** Scrolls when a panel cannot fit at least two rows and paging controls. */
export function FitPager<T>({items,render,rowHeight=62,compactRowHeight=rowHeight,compactBreakpoint=630,compactByViewport=false,overhead=0,empty='Nothing to show',className='',continuous=false}:{
  items:readonly T[]; render:(page:T[],start:number)=>ReactNode;
  rowHeight?:number;compactRowHeight?:number;compactBreakpoint?:number;compactByViewport?:boolean;overhead?:number;empty?:string;className?:string;continuous?:boolean;
}) {
  const target=useRef<HTMLDivElement|null>(null);
  const controls=useRef<HTMLDivElement|null>(null);
  const [bounds,setBounds]=useState({height:0,width:0,viewportWidth:0,controlsHeight:0});
  const [page,setPage]=useState(0);
  useEffect(()=>{
    const el=target.current;
    const footer=controls.current;
    if (continuous || !el || !footer) return;
    const measure=()=>setBounds(previous=>{
      const next={height:el.clientHeight,width:el.clientWidth,viewportWidth:window.innerWidth,controlsHeight:footer.offsetHeight};
      return next.height===previous.height&&next.width===previous.width&&next.viewportWidth===previous.viewportWidth&&
        next.controlsHeight===previous.controlsHeight?previous:next;
    });
    const observer=new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(footer);
    window.addEventListener('resize',measure);
    measure();
    return ()=>{observer.disconnect();window.removeEventListener('resize',measure);};
  },[continuous]);
  const compact=isCompactPager(bounds.width,bounds.viewportWidth,compactBreakpoint,compactByViewport);
  const size=continuous?0:listPageSize(items.length,bounds.height,compact?compactRowHeight:rowHeight,bounds.controlsHeight,overhead);
  const pages=size?Math.ceil(items.length/size):1;
  const current=Math.min(page,pages-1);
  const start=current*size;
  return <div className={'fit-pager '+className} data-paginated={size>0} ref={target}>
    <div className="fit-pager-viewport" tabIndex={!size&&items.length ? 0 : undefined}>
      {items.length?render(size?items.slice(start,start+size):items.slice(),start):<div className="rail-empty">{empty}</div>}
    </div>
    {!continuous && <div className="fit-pager-controls" aria-label="List pages" aria-hidden={!size} ref={controls}>
      {size>0 && <>
        <button type="button" onClick={()=>setPage(Math.max(0,current-1))} disabled={current===0} aria-label="Previous page"><ChevronLeft size={16}/></button>
        <span aria-live="polite">{start+1}–{Math.min(items.length,start+size)} of {items.length}</span>
        <button type="button" onClick={()=>setPage(Math.min(pages-1,current+1))} disabled={current>=pages-1} aria-label="Next page"><ChevronRight size={16}/></button>
      </>}
    </div>}
  </div>;
}

export function SectionTabs<T extends string>({items,value,onChange,label}:{
  items:readonly {id:T;label:string}[];value:T;onChange:(next:T)=>void;label:string;
}) {
  return <div className="screen-tabs" role="group" aria-label={label}>
    {items.map(item=><button type="button" key={item.id} aria-pressed={item.id===value}
      className={value===item.id?'active':''} onClick={()=>onChange(item.id)}>{item.label}</button>)}
  </div>;
}
