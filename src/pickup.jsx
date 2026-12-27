import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
const key='last-chakhna-receipt'

const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')


async function request(path,input={}){
 if(!staticDemo){
 const r=await fetch('/pickup/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)})
 if(!r.ok&&r.status!==429)throw Error('Outlet unavailable. Check your connection and retry.')
 const result=await r.json()
 if(result.error)throw Error(result.error)

 return result
 }
 const d=await (await outletData('/data')).json()||catalog()
 const result=webOrder(d,path,input)
 if(path==='place'){
 const r=await outletData('/data',{method:'POST',body:JSON.stringify(d)})
 if(!r.ok)throw Error('Menu updated. Please retry.')
 new BroadcastChannel('outlet-updates').postMessage('pickup')
 }
 return result
}
const steps=['Received','Accepted','Preparing','Ready for pickup','Completed','Cancelled','Refunded']
function Receipt({order:o,again}){
 return <section id="receipt">
  <small>Pickup #{o.id} · {o.date} {o.time}</small>
  <h1>{steps[o.stage]}</h1>
  {o.stage<5&&<div className="steps">{steps.slice(0,5).map((s,i)=><span key={s} className={'badge '+(i<=o.stage?'green':'gray')}>{s}</span>)}</div>}
  {o.items.map((x,j)=><p key={j}>{x.qty} × {x.name} · ₹{x.price*x.qty}</p>)}
  <p>{o.notes}</p><h3>Total ₹{o.total}</h3>
  <p>{o.stage>=5?'Order closed':o.paid>=o.total?'Paid':'Pay at pickup · ₹'+(o.total-o.paid)}</p>
  <button onClick={again}>New order</button>
 </section>
}
function Dish({p,n,change}){
 const [f,x,y]=[[1,0,1],[1,4,1],[2,2,0],[0,0,1],[2,0,0],[2,3,1],[1,2,1],[1,3,0],[2,2,2]][p.i]||[0,2,1]
 return <div className="dish">
  <span className="food" style={{backgroundImage:'url(food-'+f+'.webp)',backgroundPosition:x*25+'% '+y*50+'%'}}/>
  <div><b>{p.name}</b><small>{p.cat} · ₹{p.price}</small></div>
  {n>0&&<><button aria-label={'Remove '+p.name} onClick={()=>change(-1)}>−</button>{n}</>}
  {p.left?<button className="primary" disabled={n>=p.left} onClick={()=>change(1)}>+ Add</button>:'Sold out'}
 </div>
}
function Shop({menu,submit,busy}){
 const [bag,setBag]=useState({})
 const items=menu.filter(p=>bag[p.i]).map(p=>({...p,qty:bag[p.i]}))
 const total=items.reduce((value,x)=>value+x.qty*x.price,0)
 return <div id="shop"><h1>Order for pickup</h1>
  <div id="menu">{menu.map(p=><Dish key={p.i} p={p} n={bag[p.i]||0} change={delta=>setBag(b=>({...b,[p.i]:Math.max(0,(b[p.i]||0)+delta)}))}/>)}</div>
  <a id="amount" href="#bill">{items.length?'View bag · ₹'+total:'Your bag is empty'}</a>
  <section id="bill"><h3>Your order</h3>
   {items.map(p=><p key={p.i}>{p.qty} × {p.name} · ₹{p.qty*p.price}</p>)}<b>Total ₹{total}</b>
   <form onSubmit={e=>{e.preventDefault();submit({...Object.fromEntries(new FormData(e.currentTarget)),items:items.map(({i,qty,price})=>({i,qty,price}))})}}>
    <input required name="name" placeholder="Pickup name" maxLength={60}/>
    <input required name="phone" type="tel" pattern="[6-9][0-9]{9}" placeholder="10-digit mobile for pickup"/>
    <input name="notes" maxLength={200} placeholder="Taste preferences or instructions"/>
    <small>Pay at the counter. Your contact details are saved with the order.</small>
    <button className="primary" disabled={!items.length||busy}>{busy?'Sending…':'Place pickup order'}</button>
   </form>
  </section>
 </div>
}
function Pickup(){
 const [token,setToken]=useState(()=>{try{return localStorage.getItem(key)}catch{return null}})
 const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const [offline,setOffline]=useState(false)
 const attempt=useRef(null)
 useEffect(()=>{
  if(busy)return
  let stopped=false,polling=false
  async function refresh(){
   if(polling||document.hidden)return
   polling=true
   try{
    const next=await request(token?'track':'menu',{token})
    if(!stopped){setData(next);setOffline(false)}
   }catch{if(!stopped)setOffline(true)}
   finally{polling=false}
  }
  refresh()
  const timer=setInterval(refresh,3000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[token,busy])
 async function submit(input){
  if(busy)return
  setBusy(true);setError('')
  try{
   attempt.current??=generate()
   const receipt=await request('place',{...input,token:attempt.current})
   try{localStorage.setItem(key,attempt.current)}catch{}
   setData(receipt);setToken(attempt.current);setOffline(false)
  }catch(e){setError(e.message)}
  finally{setBusy(false);scrollTo(0,0)}
 }
 function again(){
  try{localStorage.removeItem(key)}catch{}
  setData(null);setToken(null);setError('');setOffline(false);attempt.current=null
 }
 return <><header><strong className="brand"><span>C</span>Chakhna</strong><b>{data?.outlet}</b></header>
 <small>{staticDemo?'Browser preview · Sample details only. Orders appear in this browser’s dashboard.':offline?'Connection interrupted':data?'Connected to outlet · Pay at pickup':'Connecting…'}</small>
 <p role="alert" id="message">{error||(offline?'Unable to refresh. Retrying…':'')}</p>
 {token?(data?<Receipt order={data} again={again}/>:offline?<button onClick={again}>Back to menu</button>:<p>Loading receipt…</p>):<Shop menu={data?.menu||[]} submit={submit} busy={busy}/>}</>
}
createRoot(document.getElementById('root')).render(<Pickup/>)
