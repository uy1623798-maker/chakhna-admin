import React from 'react'

function groupBy(rows,key){
 const groups=new Map()
 for(const row of rows){
  const id=key(row)
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(row)
 }
 return [...groups.values()].filter(group=>group.length>1)
}

export function findMatches(open){
 const orders=open.filter(o=>o.stage<3).map(order=>{
  const quantities=new Map()
  for(const x of order.items){
   if(x.done)continue
   const key=JSON.stringify([x.i,x.title||d.products[x.i].name])
   const dish=quantities.get(key)||{key,name:x.title||d.products[x.i].name,qty:0}
   dish.qty+=x.qty
   quantities.set(key,dish)
  }
  const dishes=[...quantities.values()].sort((a,b)=>a.key.localeCompare(b.key))
  const signature=order.items.some(x=>x.done)?'partial-'+order.id:JSON.stringify(dishes)
  return {order,dishes,signature}
 }).filter(x=>x.dishes.length)
 const exact=groupBy(orders,x=>x.signature).map(rows=>({
  exact:true,rows,title:rows[0].dishes.map(x=>x.name+' × '+x.qty).join(' + ')+' per order'
 }))
 const shared=groupBy(orders.flatMap(row=>row.dishes.map(dish=>({...row,dish}))),x=>x.dish.key)
  .filter(rows=>new Set(rows.map(x=>x.signature)).size>1)
  .map(rows=>({rows,title:rows[0].dish.name}))
 return [...exact,...shared]
}

function matchingLines({order,dish}){
 return order.items.filter(x=>!x.done&&(!dish||dish.key===JSON.stringify([x.i,x.title||d.products[x.i].name])))
}

function advanceDish(rows,ready){
 if(busy||page!=='Kitchen')return
 const batch=rows.map(row=>({order:row.order,lines:matchingLines(row)}))
 if(batch.some(({order,lines})=>!d.orders.includes(order)||order.stage>=3||!lines.length))return
 // Inventory is posted once per ticket, only when its last dish is ready.
 const finished=ready?batch.filter(({order,lines})=>order.items.every(x=>x.done||lines.includes(x))).map(r=>r.order):[]
 if(finished.length&&!postKitchenStock(finished))return
 for(const {order,lines} of batch){
  if(order.stage<2)kitchenStage(order,2,lines)
  for(const x of lines){
   x.preparing=!ready
   x.done=ready
  }
  if(finished.includes(order))kitchenStage(order,3)
 }
 save(rows[0].dish.name+' · '+(ready?'Ready':'Preparing')+' · '+rows.map(r=>'#'+r.order.id).join(', '))
}

export function MatchBoard({groups}){
 if(!groups.length)return null
 return <section className="matchBoard" aria-live="polite">
  <h3>Matching orders</h3>
  {groups.map(({exact,rows,title},index)=>{
   const plates=rows.reduce((n,r)=>n+(exact?r.dishes.reduce((v,x)=>v+x.qty,0):r.dish.qty),0)
   const preparing=rows.every(row=>exact?row.order.stage===2:matchingLines(row).every(x=>x.preparing))
   return <div className="matchGroup" key={index}>
    <div className="matchHeading"><span className={'badge '+(exact?'red':'purple')}>{exact?'Same order':'Shared dish'}</span>
     <b>{title}</b><strong>{rows.length} orders · {plates} plates</strong></div>
    <div className="matchList">{rows.map(({order:o,dish})=>{
     const lines=matchingLines({order:o,dish})
     return <button key={o.id} onClick={()=>document.getElementById('ticket-'+o.id)?.focus()}>
      <b>#{o.id} · {o.guest||d.customers[o.customer]?.name||'Walk-in'}</b>
      <small>{lines.map(x=>x.qty+' '+(x.mode||'Pack')).join(' + ')} · {exact?stages[o.stage]:lines.every(x=>x.preparing)?'Preparing':'Pending'}</small>
      {(o.taste||o.notes)&&<span>{[o.taste,o.notes].filter(Boolean).join(' · ')}</span>}
     </button>
    })}</div>
    {rows.some(({order})=>order.notes||order.taste)&&<small>Check each ticket’s taste and instructions before cooking together.</small>}
    {!exact&&page==='Kitchen'&&<div className="tabs">
     <button className="primary" onClick={()=>advanceDish(rows,preparing)}>
      {preparing?'Mark ready':'Start preparing'} · {title} × {plates}
     </button>
    </div>}
    {exact&&page==='Kitchen'&&<div className="tabs">
     <button className="primary" onClick={()=>advanceGroup(rows,preparing?3:2)}>
      {preparing?'Mark all ready':'Start preparing all'} · {rows.length} orders
     </button>
    </div>}
   </div>
  })}
 </section>
}
