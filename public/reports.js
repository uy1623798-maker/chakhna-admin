const reportTabs=['Sales','Kitchen','Menu','Profit & costs','Inventory','Customers','Staff','Payments']
let reportIndex=0,connected=false,checked='',calendarDay=date()
const ratio=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
const totalAmount=list=>sum(list,x=>x.amount)
const revenue=list=>sum(list,o=>o.total)
const reportLines=rows=>rows.map(([label,value])=>row(safe(label),'<b>'+safe(value)+'</b>','line')).join('')
const countBy=(list,key)=>Array.from(new Set(list.map(key)),k=>[k,list.filter(v=>key(v)===k)])
function showReport(i){reportIndex=i;render()}
function signal(){
 return badge(connected?'● Live · '+checked:'Sync paused',connected?'green':'orange')
}
function reports(){
 const m=metrics(),prev=metrics(1)
 const range=[1,1,7,30][period],end=period===1?1:0
 const title=range===1?date(end):date(range-1)+' – '+date()
 const toolbar=row('<div id="signal">'+signal()+'</div><small>'+title+'</small>',
 btn(icon('download')+'CSV','exportReport()')+btn(icon('printer')+'Print','print()')+btn('Close today','closing()','primary'),'reportTools')
 const cards=['Net sales','Completed orders','Average bill','Est. net profit'].map((v,i)=>{
 const [n,last]=[m,prev].map(k=>i===1?k.done.length:k.values[i])
 const diff=n-last
 return '<section class="metric" style="--color:'+['#e6212c','#397df6','#9255ea','#0dac76'][i]+'">'+row('<span>'+icon(['indian-rupee','shopping-bag','receipt-text','trending-up'][i])+'</span>'+v,'','left')+'<strong>'+(i===1?n:money(n))+'</strong>'+badge(last?(diff>0?'+':'')+ratio(diff,Math.abs(last)):'No baseline',!last?'gray':diff>=0?'green':'red')+' <small>vs '+(period?'prior period':'yesterday')+'</small></section>'
 }).join('')
 return '<div class="reports">'+toolbar+'<div class="cards">'+cards+'</div>'+liveTotals(m)+tabs(reportTabs,reportTabs[reportIndex],'showReport')+'<h2 class="printTitle">'+reportTabs[reportIndex]+'</h2>'+[salesReport,kitchenReport,menuReport,profitReport,stockReport,customerReport,staffReport,paymentsReport][reportIndex](m,prev,range,end)+'<p>Sales use completed orders by order date, after discounts and excluding refunds. Payments use transaction dates. Costs are estimates based on recorded recipes.</p></div>'
}
function salesReport(m,prev,range,end){
 const days=Array.from({length:range},(_,i)=>date(range-1-i))
 const series=(data,shift)=>range===1?hourly(data,0):days.map((_,i)=>revenue(data.done.filter(o=>o.date===date(range-1-i+shift))))
 const now=series(m,0),old=series(prev,range),max=Math.max(1,...now,...old)
 const label=i=>range===1?String(i).padStart(2,'0')+':00':days[i].slice(5)
 const chart='<div class="bars">'+now.map((v,i)=>'<div tabindex="0"><b style="height:'+100*old[i]/max+'%"></b><b style="height:'+100*v/max+'%"></b><small>'+(i%Math.ceil(now.length/6)?'':label(i))+'</small><span>'+label(i)+'<br>'+money(v)+'<br>Prior '+money(old[i])+'</span></div>').join('')+'</div>'
 const peak=now.indexOf(Math.max(...now))
 const byChannel=channels.map(c=>{const list=m.done.filter(o=>o.channel===c);return [c,list.length,revenue(list)]})
 const mix=byChannel.map(([c,n,value])=>row('<b>'+c+'</b>',money(value))+'<progress max="'+(m.sales||1)+'" value="'+value+'"></progress><small>'+n+' orders · '+ratio(value,m.sales)+'</small>').join('')
 return grid(panel(range===1?'Hourly sales':'Daily sales',chart+'<small>Peak sales · '+(m.sales?label(peak)+' · '+money(now[peak]):'No completed orders')+'</small>','<small class="legend">● Selected　<span>● Prior</span></small>'),panel('Sales by channel','<div class="mix">'+mix+'</div>'))+
 grid(panel('Order breakdown',table('Status|Orders|Bill value',stages.map((s,i)=>{const orders=m.all.filter(o=>o.stage===i);return [s,orders.length,money(revenue(orders))]})),link('Orders')),panel('Latest activity · live',d.log.slice(0,5).map(l=>row('<span>'+safe(l.action)+'<small>'+safe(l.by)+'</small></span>',safe(l.time),'line')).join('')||'No activity'))+
 panel('Sales detail',table('Period|Orders|Completed|Discounts|Net sales|Prior sales|Avg. bill',now.map((v,i)=>{
 const match=o=>range===1?parseInt(o.time)===i:o.date===days[i],a=m.all.filter(match),done=a.filter(o=>o.stage===4)
 return [range===1?label(i):days[i],a.length,done.length,money(sum(done,o=>o.discount||0)),money(v),money(old[i]),done.length?money(v/done.length):'—']
 })))
}
function prep(list){
 const times=list.filter(o=>Number.isFinite(o.minutes))
 return times.length?(sum(times,o=>o.minutes)/times.length).toFixed(1)+' min':'—'
}
function kitchenReport(m){
 const open=d.orders.filter(active).reverse()
 const timed=m.all.filter(o=>Number.isFinite(o.minutes))
 return panel('Kitchen now · all open orders',table('Order|Stage|Placed|Time in prep|Items',open.map(o=>[btn('#'+o.id,'detail('+o.id+')','link'),badge(stages[o.stage],'orange'),o.date+' '+o.time,o.stage===2&&o.started?'<span data-start="'+o.started+'">'+elapsed(o.started)+'</span>':'—',safe(o.items.map(x=>x.qty+' × '+d.products[x.i].name).join(', '))])),link('Kitchen','Open kitchen'))+
 grid(panel('Service performance',reportLines([['Orders received',m.all.length],['Plates completed',sum(m.done,o=>sum(o.items,x=>x.qty))],['Average prep',prep(timed)],['Timed tickets',timed.length],['Cancelled',m.all.filter(o=>o.stage===5).length],['Refunded',m.all.filter(o=>o.stage===6).length]])),panel('Kitchen workload',reportLines(stages.slice(0,4).map((s,i)=>[s,open.filter(o=>o.stage===i).length]))+'<p>Prep time runs from Start preparing to Mark ready. Untimed tickets are excluded.</p>'))
}
function elapsed(t){const n=Math.max(0,Math.floor((Date.now()-t)/1000));return Math.floor(n/60)+'m '+n%60+'s'}
function menuReport(m){
 const items=d.products.map((p,i)=>m.top.find(x=>x.i===i)||{i,name:p.name,qty:0,value:0,gain:0}).sort((a,b)=>b.gain-a.gain)
 return panel('Menu performance · ranked by contribution',table('Dish|Units|Net sales|Variable cost|Contribution|Margin|Sales mix',items.map(x=>[safe(x.name),x.qty,money(x.value),money(x.value-x.gain),money(x.gain),ratio(x.gain,x.value),ratio(x.value,m.sales)])),link('Menu & pricing','Edit menu'))+
 panel('Coupon performance',table('Offer|Uses|Total bill discounts|Net sales',d.offers.map((o,i)=>{const a=m.done.filter(x=>x.coupon===i+1);return [safe(o.code),a.length,money(sum(a,x=>x.discount)),money(revenue(a))]})))
}
function profitReport(m){
 const discounts=sum(m.done,o=>o.discount||0),costs=m.sales-m.gross,loss=m.gross-m.spend-m.profit
 return grid(panel('Profit & loss',reportLines([['Sales before discounts',money(m.sales+discounts)],['Discounts',money(discounts)],['Net sales incl. extras',money(m.sales)],['Of which tips / extras',money(sum(m.done,o=>o.tip||0))],['Recipe & variable costs',money(costs)],['Contribution',money(m.gross)],['Operating expenses',money(m.spend)],['Stock losses & other usage',money(loss)],['Estimated net profit',money(m.profit)],['Net margin',ratio(m.profit,m.sales)]])),panel('Cost ratios',reportLines([['Variable costs / sales',ratio(costs,m.sales)],['Operating expenses / sales',ratio(m.spend,m.sales)],['Contribution margin',ratio(m.gross,m.sales)]])+'<p>Stock purchases affect cash when paid. Recipe costs are counted on sale. Record only other operating costs under Expenses to avoid double counting.</p>'))+
 panel('Expense categories',table('Category|Entries|Amount|Share',countBy(d.expenses.filter(m.within),e=>e.category).map(([c,list])=>[safe(c),list.length,money(totalAmount(list)),ratio(totalAmount(list),m.spend)])),link('Expenses'))
}
function stockReport(m){
 const moves=d.moves.filter(m.within)
 return panel('Wastage by ingredient',table('Item|Wasted|Waste / kitchen use and waste',d.stock.map((s,i)=>{const rows=moves.filter(x=>x.i===i),w=-sum(rows.filter(x=>x.reason.startsWith('Wastage')),x=>x.q);return [safe(s.name),portion(s,w),ratio(w,w-sum(rows.filter(x=>x.orderId),x=>x.q))]})))+panel('Stock movement & current availability',table('Ingredient|Purchased|Kitchen usage|Other changes|Loss cost|On hand now|Dishes affected by low stock',d.stock.map((s,i)=>{
 const entries=moves.filter(x=>x.i===i),kitchen=x=>x.orderId||/^Completed #/.test(x.reason),purchase=x=>x.reason.startsWith('Purchase ')
 const qty=fn=>portion(s,+sum(entries.filter(fn),x=>x.q).toFixed(4))
 return [safe(s.name),qty(purchase),portion(s,+Math.abs(sum(entries.filter(kitchen),x=>x.q)).toFixed(4)),qty(x=>!purchase(x)&&!kitchen(x)),money(sum(entries,x=>x.loss||0)),badge(portion(s,s.qty),low().includes(s)?'orange':'green'),s.qty<=s.min?d.products.filter(p=>p.recipe[i]).length:'—']
 })),link('Inventory'))+panel('Stock losses',table('Date|Item|Reason|Cost',moves.filter(x=>x.loss).map(x=>[x.date,safe(d.stock[x.i].name),safe(x.reason),money(x.loss)])))+inventorySummary()
}
function customerReport(m){
 const clients=customerRows().map(x=>({...x,orders:x.a.filter(m.within)})).filter(x=>x.orders.length)
 const repeat=clients.filter(x=>x.a.filter(o=>o.date<=(period===1?date(1):date())).length>=2)
 return panel('Customer retention',reportLines([['New registrations',d.customers.filter(c=>m.within({date:c.created})).length],['Unique customers with completed bills',clients.length],['Repeat customers by period end',repeat.length],['Repeat rate',ratio(repeat.length,clients.length)],['Walk-in bills',m.done.filter(o=>o.customer==null).length]]),link('Customers'))+
 panel('Customer spend',table('Customer|Visits|Spend|Average bill',clients.sort((a,b)=>revenue(b.orders)-revenue(a.orders)).map(x=>[safe(x.c.name),x.orders.length,money(revenue(x.orders)),money(revenue(x.orders)/x.orders.length)])))
}
function staffReport(m){
 return panel('Order entry by staff',table('Operator|Current shift status|Entered|Completed|Cancelled|Refunded|Net sales|Avg. bill',d.staff.map((u,i)=>{
 const a=m.all.filter(o=>o.staff===i),b=a.filter(o=>o.stage===4)
 return [safe(u.name),u.in?'Clocked in':'Off shift',a.length,b.length,a.filter(o=>o.stage===5).length,a.filter(o=>o.stage===6).length,money(revenue(b)),b.length?money(revenue(b)/b.length):'—']
 })),link('Staff'))+panel('Activity log',table('Date|Time|Operator|Action',d.log.filter(m.within).map(l=>[l.date,l.time,safe(l.by),safe(l.action)])))
}
function paymentsReport(m){
 const payments=d.orders.flatMap(o=>o.payments).filter(m.within)
 const out=d.bills.flatMap(b=>b.payments).filter(m.within)
 const unpaid=m.all.filter(o=>o.stage<5&&due(o)>.001)
 const totals=[...methods,'Total'].map(method=>{
 const match=p=>method==='Total'||p.method===method
 const a=payments.filter(match),received=totalAmount(a.filter(p=>p.amount>0)),reversed=-totalAmount(a.filter(p=>p.amount<0))||0
 const expenses=totalAmount(d.expenses.filter(m.within).filter(match)),suppliers=totalAmount(out.filter(match))
 return [method,...[received,reversed,received-reversed,expenses,suppliers,received-reversed-expenses-suppliers].map(money)]
 })
 return panel('Recorded cash flow',table('Method|Received|Reversed|Net collections|Expenses|Supplier payments|Net movement',totals))+
 panel('Outstanding bills · '+money(sum(unpaid,due)),table('Order|Date|Stage|Total|Collected|Outstanding',unpaid.map(o=>[btn('#'+o.id,'detail('+o.id+')','link'),o.date,stages[o.stage],money(o.total),money(paid(o)),money(due(o))])))+
 panel('Reconciliation history',table('Date|Opening|Expected|Counted|Variance|UPI variance',d.closes.filter(m.within).map(c=>[c.date,...[c.open,c.expected,c.cash,c.cash-c.expected,c.upi-c.digital].map(money)])))
}
function exportReport(){
 const rows=[['Chakhna',reportTabs[reportIndex],$('.reportTools small').textContent]]
 for(const section of document.querySelectorAll('.reports section')){
 rows.push([],[(section.querySelector('h3')||section.querySelector('.left')).innerText,section.querySelector('strong')?.innerText||''])
 for(const tr of section.querySelectorAll('tr,.line,.mix .row'))rows.push([...tr.children].map(td=>td.innerText))
 }
 const quote=s=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download='Chakhna-'+reportTabs[reportIndex]+'-'+date()+'.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const bus=typeof BroadcastChannel==='function'?new BroadcastChannel('outlet-updates'):null
let checking=false,pending=false
function syncStatus(ok){
 connected=ok
 checked=new Date().toLocaleTimeString('en-GB')
 if($('#signal'))$('#signal').innerHTML=signal()
}
async function refreshOutlet(){
 if(!d||busy||dialog.open||document.hidden)return
 if(checking){pending=true;return}
 checking=true
 try{
 const r=await outletData('/data',{cache:'no-store',signal:AbortSignal.timeout(5000)})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(!data)throw Error()
 if(busy||dialog.open)return
 const changed=data.version>d.version
 if(changed)d=data
 syncStatus(true)
 if(changed||date()!==calendarDay){
 calendarDay=date()
 if(!d.staff[actor])return location.reload()
 render()
 }
 }catch{syncStatus(false)}
 finally{checking=false;if(pending){pending=false;refreshOutlet()}}
}
if(bus)bus.onmessage=refreshOutlet
document.addEventListener('visibilitychange',refreshOutlet)
dialog.addEventListener('close',refreshOutlet)
window.addEventListener('online',refreshOutlet)
window.addEventListener('offline',()=>syncStatus(false))
setInterval(refreshOutlet,3000)
setInterval(()=>document.querySelectorAll('[data-start]').forEach(el=>el.textContent=elapsed(+el.dataset.start)),1000)

outletData('/data').then(r=>r.json()).then(data=>{
 if(location.hash==='#orders')page='Orders';if(location.hash==='#reports')page='Reports';if(data){d=data;syncStatus(true);if(setPlateEstimates(d))save('Imported Kanpur menu and plate estimates');else render()}
 else{seed();save('Initialized empty outlet')}
}).catch(()=>{$('#root').textContent='Unable to load outlet. Check the local server and reload.'})
window.addEventListener('hashchange',()=>{if(d)nav({'#reports':'Reports','#orders':'Orders'}[location.hash]||'Overview')})

if(!staticDemo){
 const events=new EventSource('/events')
 events.onmessage=async()=>{
 if(busy||dialog.open){
 const alertBox=document.querySelector('#incoming')
 if(alertBox)alertBox.hidden=false
 return
 }
 await refreshOutlet()
 }
 events.onopen=refreshOutlet
 fetch('/links').then(r=>r.json()).then(links=>{
 window.pickupLinks=links
 if(page==='Orders'&&!dialog.open)render()
 })
}
