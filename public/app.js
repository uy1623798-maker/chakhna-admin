const $=s=>document.querySelector(s), dialog=$('dialog'), icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons()
let d,page='Overview',period=0,filter='All',cart={},category='All',busy=false,actor=0
const safe=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const date=(offset=0)=>{let t=new Date();t.setDate(t.getDate()-offset);return t.toLocaleDateString('sv-SE')}, time=()=>new Date().toTimeString().slice(0,5)
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2}),btn=(label,action,cls='')=>'<button type=button class="'+cls+'" onclick="'+action+'">'+label+'</button>',go=p=> "nav('"+p+"')",link=(p,l='View all')=>btn(l+icon('arrow-right'),go(p),'link')
const stages=['New','Accepted','Preparing','Ready','Completed','Cancelled','Refunded'],paid=o=>sum(o.payments,p=>p.amount),due=o=>o.total-paid(o),active=o=>o.stage<4
const cost=p=>p.recipe.reduce((n,q,i)=>n+q*d.stock[i].cost,0)+p.extra
const available=p=>Math.min(...p.recipe.map((q,i)=>q?Math.floor((d.stock[i].qty+1e-9)/q):Infinity))
function seed(){
 d={version:0,outlet_id:1,name:'Kanpur',demo:true,log:[],moves:[],bills:[],closes:[],offers:[],staff:[{name:'Aarav Sharma',role:'Owner',shift:'Full day'}],orders:[],expenses:[],customers:['Riya Gupta','Aditya Singh','Kabir Verma','Ananya Rai','Rohan Mishra','Priya Jain'].map((name,i)=>({name,phone:'000000000'+i,created:date(8)})),suppliers:[{name:'Kanpur Foods'}],
 stock:['Chicken','Paneer','Cooking oil','Potato','Rice','Eggs','Spices','Packaging'].map((name,i)=>({name,unit:['kg','kg','L','kg','kg','pcs','kg','pcs'][i],qty:[2.4,1.2,3,8,12,32,4,120][i],min:[5,2,5,3,4,12,1,30][i],cost:[260,340,135,30,70,7,450,4][i]})),
 products:['Chilli Chicken','Paneer Tikka','Chicken Fried Rice','Chilli Potato','Chicken Lollipop','Egg Fried Rice','Chilli Paneer','Garlic Chicken','Veg Fried Rice'].map((name,i)=>({name,price:[149,149,149,69,119,99,99,149,69][i],cat:['Chicken','Veg','Chicken','Veg','Chicken','Egg','Veg','Chicken','Veg'][i],extra:7,recipe:[[.18,0,.1,0,.2,0,0,.18,0][i],[0,.15,0,0,0,0,.12,0,0][i],.025,i===3?.24:0,[2,5,8].includes(i)?.14:0,i===5?2:0,.012,1]}))}
 let n=1000
 for(let day=7;day>=0;day--){
 d.expenses.push({date:date(day),category:'Staff wages',amount:1450,method:'Cash'},{date:date(day),category:'Rent',amount:700,method:'UPI'})
 let counts=day?[1,3,6,4,2,5,7,4,8,12,9,5,3]:[1,4,8,5,3,6,10,7,12,17,11,6,3]
 counts.forEach((count,h)=>{for(let k=0;k<count;k++){
 let i=[0,1,2,3,0,1,4,5,2,0,6,3,7,1,8,4,2,0,1,3,0,2,1,0,4,5,3,0,1,2,0][(n*7)%31],p=d.products[i],qty=n%5===0?2:1,total=qty*p.price,dt=date(day)
 d.orders.unshift({id:++n,date:dt,time:(h+10)+':'+String(Math.floor(k*60/count)).padStart(2,'0'),items:[{i,qty,price:p.price,cost:cost(p),recipe:p.recipe}],total,stage:4,staff:0,customer:n%3?n%6:null,channel:['Counter','Phone','Counter','WhatsApp'][n%4],payments:[{date:dt,method:n%3?'UPI':'Cash',amount:total}]})
 }})
 }
 ;[2,3,1,4,0].forEach((s,i)=>{d.orders[i].stage=s;if(i%2===0)d.orders[i].payments=[]})
}
async function save(action){
 if(busy)return
 busy=true;document.body.inert=true
 d.log.unshift({date:date(),time:time(),action,by:d.staff[actor].name})
 try{let r=await outletData('/data',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
 if(!r.ok)throw Error()
 d.version++;syncStatus(true);bus?.postMessage(d.version);dialog.close();render()
 }catch{alert('Save failed or another window updated the outlet. Reloading saved data.');location.reload()}finally{busy=false;document.body.inert=false}
}
const groups={'Workspace':{'Overview':'layout-dashboard','Orders':'shopping-bag','Kitchen':'chef-hat','Customers':'users'},'Management':{'Menu & pricing':'utensils','Inventory':'boxes','Suppliers':'truck','Expenses':'wallet','Staff':'contact'},'Insights':{'Reports':'chart-no-axes-combined','Marketing':'megaphone'}}
const role=()=>d.staff[actor].role,allowed=p=>role()==='Owner'||p==='Kitchen'||role()==='Cashier'&&['Orders','Customers'].includes(p)
function nav(p){if(!allowed(p))return;if(location.hash==='#reports'&&p!=='Reports')history.replaceState(null,'',location.pathname);page=p;period=0;filter='All';dialog.close();document.body.classList.remove('open');render();scrollTo(0,0)}
const photo=i=>{let [f,x,y]=[[1,0,1],[1,4,1],[2,2,0],[0,0,1],[2,0,0],[2,3,1],[1,2,1],[1,3,0],[2,2,2]][i]||[0,2,1];return '<span class="food" style="background-image:url(food-'+f+'.webp);background-position:'+x*25+'% '+y*50+'%"></span>'}
const row=(a,b='',c='')=>'<div class="row '+c+'">'+a+b+'</div>',panel=(t,body,action='')=>'<section>'+row('<h3>'+t+'</h3>',action,'head')+body+'</section>',badge=(t,c='')=>'<span class="badge '+c+'">'+safe(t)+'</span>',grid=(a,b)=>'<div class="grid">'+a+b+'</div>'
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length?'':'<p>No records yet</p>')+'</div>'
const low=()=>d.stock.filter(s=>s.qty<=s.min||s.expiry&&s.expiry<=date(-3))
const newButton=()=>btn(icon('plus')+'New Order','startOrder()','primary')
function render(){
 $('aside').innerHTML='<strong class="brand"><span>'+icon('flame')+'</span>Chakhna</strong>'+Object.entries(groups).map(([g,links])=>Object.keys(links).some(allowed)?'<h5>'+g+'</h5>'+Object.entries(links).filter(([p])=>allowed(p)).map(([p,i])=>btn(icon(i)+p+(p==='Kitchen'&&d.orders.some(active)?'<b>'+d.orders.filter(active).length+'</b>':''),go(p),page===p?'selected':'')).join(''):'').join('')+'<footer>'+(allowed('Settings')?btn(icon('settings')+'Settings',go('Settings'),page==='Settings'?'selected':''):'')+btn(icon('repeat-2')+'Switch operator','switchUser()')+'</footer>'
 let u=d.staff[actor]
 $('header').innerHTML=row(btn(icon('menu'),"document.body.classList.toggle('open')",'mobile')+icon('store')+'<b>'+safe(d.name)+' Outlet</b>'+(staticDemo?badge('Browser demo','gray'):d.demo?badge('Demo','gray'):''),'','left')+row((allowed('Reports')?btn(icon('bell')+(low().length?'<em></em>':''),'alerts()','bell'):'')+btn('<span class="avatar">'+safe(u.name.split(' ').map(x=>x[0]).join('').slice(0,2))+'</span><span class="who">'+safe(u.name)+'<small>'+u.role+'</small></span>'+icon('chevron-down'),'switchUser()','profile'),'','left')
 let picker='<select onchange="period=+this.value;render()">'+['Today','Yesterday','Last 7 days','Last 30 days'].map((v,i)=>'<option value='+i+(period===i?' selected':'')+'>'+v+'</option>').join('')+'</select>'
 $('article').innerHTML=row('<h1>'+(page==='Overview'?'Business Overview':page)+'</h1>',row((['Overview','Reports','Expenses'].includes(page)?'<label class="period">'+icon('calendar-days')+picker+'</label>':'')+(['Overview','Orders'].includes(page)?newButton():''),'','left'),'title')+({'Overview':overview,'Orders':orders,'Kitchen':kitchen,'Customers':customers,'Menu & pricing':menu,'Inventory':inventory,'Expenses':expenses,'Suppliers':suppliers,'Staff':staff,'Reports':reports,'Marketing':marketing,'Settings':settings}[page])()
 icons()
}
function metrics(offset=0){
 let len=[1,1,7,30][period],end=(period===1?1:0)+offset*len,within=x=>x.date>=date(end+len-1)&&x.date<=date(end)
 let all=d.orders.filter(within),done=all.filter(o=>o.stage===4),sales=sum(done,o=>o.total),spend=sum(d.expenses.filter(within),e=>e.amount),gross=sales-sum(done,o=>sum(o.items,x=>x.cost*x.qty)),profit=gross-spend-sum(d.moves.filter(within),m=>m.loss||0)
 let top=d.products.map((p,i)=>{let lines=done.flatMap(o=>o.items.filter(x=>x.i===i).map(x=>({...x,ratio:o.total/(o.total+(o.discount||0)||1)})));return {i,name:p.name,qty:sum(lines,x=>x.qty),value:sum(lines,x=>x.qty*x.price*x.ratio),gain:sum(lines,x=>x.qty*(x.price*x.ratio-x.cost))}}).filter(x=>x.qty).sort((a,b)=>b.qty-a.qty)
 return {within,all,done,sales,spend,gross,profit,top,values:[sales,all.length,sales/(done.length||1),profit]}
}
function curve(a,w,h,max){
 let dx=w/(a.length-1),y=v=>h-h*v/max
 return 'M0 '+y(a[0])+a.slice(1).map((v,i)=>' C'+(i+.45)*dx+' '+y(a[i])+' '+(i+.55)*dx+' '+y(v)+' '+(i+1)*dx+' '+y(v)).join('')
}
function trend(a,color,id,w=92,h=34,max=Math.max(...a,1)){
 let path=curve(a,w,h,max)
 return '<defs><linearGradient id="g'+id+'" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".22"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><path d="'+path+' V'+h+' H0 Z" fill="url(#g'+id+')"/><path d="'+path+'" stroke="'+color+'" stroke-width="'+(w>100?3:2)+'" fill="none"/>'
}
function hourly(m,i){return Array.from({length:24},(_,h)=>{let a=m.done.filter(o=>parseInt(o.time)===h),v=sum(a,o=>o.total);return [v,m.all.filter(o=>parseInt(o.time)===h).length,v/(a.length||1),v-sum(a,o=>sum(o.items,x=>x.cost*x.qty))][i]})}
function overview(){
 let m=metrics(),prev=metrics(1),colors=['#ed3039','#397df6','#9255ea','#0dac76'],a=hourly(m,0),b=hourly(prev,0),lo=Math.min(10,a.findIndex((x,i)=>x||b[i])<0?10:a.findIndex((x,i)=>x||b[i])),hi=a[23]||b[23]?23:22
 let cards=m.values.map((v,i)=>{
 let old=prev.values[i],pct=old?(v-old)/Math.abs(old)*100:0
 return '<section class="metric" style="--color:'+colors[i]+'">'+row('<span>'+icon(['indian-rupee','shopping-bag','receipt-text','trending-up'][i])+'</span>'+[period?'Total sales':"Today’s sales",'Total orders','Avg. order value','Est. net profit'][i],'','left')+'<strong>'+(i===1?v:money(Math.round(v)))+'</strong><small>'+badge((pct>=0?'↗ ':'↘ ')+Math.abs(pct).toFixed(1)+'%',pct>=0?'green':'red')+' vs '+(period?'prior period':'yesterday')+'</small><svg class="spark" viewBox="0 -3 94 38">'+trend(hourly(m,i).slice(lo,hi+1),colors[i],i)+'</svg></section>'
 }).join('')
 a=a.slice(lo,hi+1);b=b.slice(lo,hi+1)
 let max=Math.max(1,Math.ceil(Math.max(...a,...b)/2000))*2000,hr=h=>(h%12||12)+(h<12?' AM':' PM')
 let chart='<div class="chart">'+Array.from({length:5},(_,i)=>'<div style="top:'+i*25+'%"><small>'+money(max*(4-i)/4)+'</small></div>').join('')+'<svg viewBox="0 0 600 200" preserveAspectRatio="none"><path d="'+curve(b,600,200,max)+'" stroke="#adb6c5" stroke-width="2" stroke-dasharray="6 5" fill="none"/>'+trend(a,colors[0],5,600,200,max)+'</svg>'+a.map((v,i)=>'<label style="left:'+100*i/(a.length-1)+'%">'+(i%Math.ceil(a.length/7)?'':hr(i+lo))+'<b>'+hr(i+lo)+' · '+money(v)+'</b></label>').join('')+'</div>'
 return '<div class="cards">'+cards+'</div>'+grid(panel('Sales overview',chart,'<small class="legend">● '+(period?'Selected':'Today')+'　<span>● '+(period?'Previous':'Yesterday')+'</span></small>'),panel('Top selling items',m.top.slice(0,5).map(x=>row(row(photo(x.i)+'<b>'+safe(x.name)+'</b>','','left'),'<small>'+x.qty+' sold</small><b>'+money(x.value)+'</b>','item')).join('')||'<p>No completed sales</p>',link('Reports')))+grid(panel('Recent orders',orderTable(m.all.slice(0,6),true),link('Orders')),panel('Stock alerts '+badge(low().length,'red'),low().map(s=>row(row(icon('triangle-alert')+safe(s.name),'','left'),badge(s.qty+' '+safe(s.unit),s.qty?'orange':'red'),'alert')).join('')||'Stock levels healthy',link('Inventory')))+summary(m)
}
function modal(title,html){dialog.innerHTML=row('<h2>'+title+'</h2>',btn(icon('x'),'dialog.close()','plain'))+html;if(!dialog.open)dialog.showModal();icons()}
function field(name,label,value='',type='text',attrs=''){
 return '<label>'+label+'<input name="'+name+'" type="'+type+'" '+(type==='number'?'min=0 step=0.001 ':'')+attrs+' value="'+safe(value)+'"></label>'
}
const select=(name,label,options,v)=>'<label>'+label+'<select name="'+name+'">'+options.map((o,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+safe(o)+'</option>').join('')+'</select></label>'
function form(title,fields,fn,label='Save'){
 modal(title,'<form>'+fields+'<button class=primary>'+label+'</button></form>')
 $('form').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));for(let el of e.target.elements)if(el.type==='number')f[el.name]=+el.value;fn(f)}
}
function switchUser(){form('Switch operator',select('i','Demo operator',d.staff.map(u=>u.name+' · '+u.role),actor),f=>{actor=+f.i;nav(['Overview','Orders','Kitchen'].find(allowed))},'Switch')}
function alerts(){modal('Notifications',low().map(s=>'<p>'+safe(s.name)+' · '+s.qty+' '+safe(s.unit)+' · '+(s.qty<=s.min?'Reorder':'Check expiry')+'</p>').join('')+link('Inventory','Review stock')+'<p>'+d.orders.filter(active).length+' open orders</p>'+link('Orders','Review orders'))}
function orderTable(list,short=false){
 return table('Order ID|'+(short?'Time':'Date & time')+'|Customer|Amount|Status'+(short?'':'|Payment|Channel'),list.map(o=>[btn('#'+o.id,'detail('+o.id+')','plain'),(short?'':o.date+' ')+o.time,safe(d.customers[o.customer]?.name||o.guest||'Walk-in'),money(o.total),badge(stages[o.stage],['blue','purple','orange','blue','green','gray','red'][o.stage]),...(short?[]:[o.stage>4?'—':due(o)?paid(o)?'Partial':'Unpaid':'Paid',o.channel])]))
}
function tabs(labels,selected,action){return '<div class="tabs">'+labels.map((v,i)=>btn(safe(v),action+'('+i+')',v===selected?'selected':'')).join('')+'</div>'}
const filters=['All','Open','Unpaid',...stages]
function changeFilter(i){filter=filters[i];render()}
function orders(){return panel('Order history',tabs(filters,filter,'changeFilter')+orderTable(d.orders.filter(o=>filter==='All'||filter===stages[o.stage]||filter==='Open'&&active(o)||filter==='Unpaid'&&o.stage<5&&due(o)>0)))}
function kitchen(){return '<div class="tiles">'+(d.orders.filter(active).reverse().map(o=>panel('#'+o.id+' · '+o.time,lines(o)+'<p>'+safe(o.notes)+'</p>'+usageView(o)+next(o),badge(stages[o.stage],'orange'))).join('')||'No open tickets')+'</div>'}
const lines=o=>o.items.map(x=>row(x.qty+' × '+safe(d.products[x.i].name),role()==='Kitchen'?'':money(x.qty*x.price),'line')).join('')
const next=o=>active(o)?btn(['Accept','Start preparing','Mark ready','Complete'][o.stage],'transition('+o.id+','+(o.stage+1)+')','primary'):''
const methods=['Cash','UPI','Card','Other']
function detail(id){
 let o=d.orders.find(x=>x.id===id)
 modal('Order #'+id,'<p>'+o.date+' · '+o.time+' · '+o.channel+' · '+stages[o.stage]+'</p>'+lines(o)+'<p>'+safe(o.notes)+'</p>'+usageView(o)+row('Discount',money(o.discount||0))+row('<h3>Total</h3>',money(o.total))+o.payments.map(p=>row(p.method+' '+safe(p.ref),money(p.amount))).join('')+'<p>Balance due '+money(o.stage>4?0:due(o))+'</p><div class="tabs">'+next(o)+(o.stage<5&&due(o)>0?btn('Record payment','payment('+id+')'):'')+(o.stage<5?btn(o.stage===4?'Refund':'Cancel','transition('+id+','+(o.stage===4?6:5)+')'):'')+btn('Print receipt','print()')+'</div>')
}
function payment(id){let o=d.orders.find(x=>x.id===id);form('Payment #'+id,field('amount','Received',due(o),'number','required max='+due(o))+select('method','Method',methods)+field('ref','Reference'),f=>{if(f.amount<=0)return alert('Enter a positive amount');o.payments.push({...f,date:date(),method:methods[f.method]});save('Payment #'+id)})}
function move(i,q,reason,loss=0){let s=d.stock[i];s.qty=+(s.qty+q).toFixed(4);d.moves.unshift({i,q,reason,loss,date:date(),balance:s.qty})}
function recipeUsage(items){
 return d.stock.map((stock,i)=>({
  i,stock,qty:+sum(items,x=>(x.recipe[i]||0)*x.qty).toFixed(4)
 })).filter(x=>x.qty>0)
}
function portion(s,q){
 const unit=s.unit.trim().toLowerCase()
 const small=({kg:'g',l:'ml',litre:'ml',liter:'ml'})[unit]
 return small&&q<1?+(q*1000).toFixed(3)+' '+small:q+' '+safe(s.unit)
}
function missingRecipe(items){
 return items.filter(x=>!x.recipe.some(q=>q>0)).map(x=>d.products[x.i].name)
}
function shortage(items){
 return recipeUsage(items).filter(x=>x.qty>x.stock.qty).map(({stock,qty})=>stock.name+' short by '+portion(stock,+(qty-stock.qty).toFixed(4)))
}
function usageView(o){
 const missing=missingRecipe(o.items)
 const used=o.stockAt||o.stage===4
 if(o.stage>=5&&!o.stockAt)return ''
 const title=o.returned?'Returned to stock':used?'Ingredients used':'Auto-deduct on ready'
 return '<div class="usage">'+row('<b>'+title+'</b>',icon(used?'circle-check':'boxes'))+
 recipeUsage(o.items).map(({stock,qty})=>row(safe(stock.name),!used&&qty>stock.qty?badge('Need '+portion(stock,qty),'red'):portion(stock,qty))).join('')+
 (missing.length?'<p>Recipe missing · '+safe(missing.join(', '))+'</p>':'')+'</div>'
}
function transition(id,s,disposition){
 const o=d.orders.find(x=>x.id===id)
 if(busy||!o||!(s<=4&&o.stage===s-1||s===5&&active(o)||s===6&&o.stage===4))return
 const used=o.stockAt||o.stage===4
 if(s>=5){
  if(used&&!disposition){
   form(stages[s]+' · #'+id,'<p>Reverse recorded payments. Return money separately.</p>'+select('choice','Ingredient handling',['Food prepared — keep stock deducted','Incorrect ticket — restore ingredients']),f=>transition(id,s,+f.choice?'restore':'consumed'),'Confirm')
   return
  }
  if(!used&&!confirm('Cancel this order and reverse recorded payments? Return money separately.'))return
  if(used){
   o.returned=disposition==='restore'
   for(const {i,stock,qty} of recipeUsage(o.items)){
    if(o.returned)move(i,qty,'Restored #'+id)
    else move(i,0,stages[s]+' · cooked #'+id,qty*(o.stockCosts?.[i]??stock.cost))
   }
  }
 }
 // Earlier tickets have no stockAt marker and used to post on completion.
 if((s===3||s===4)&&!used){
  const missing=missingRecipe(o.items)
  if(missing.length){
   if(missingRecipe(o.items.map(x=>d.products[x.i])).length)return alert('Set a recipe in Menu & pricing for '+missing.join(', ')+', then retry.')
   for(const x of o.items)if(!x.recipe.some(q=>q>0)){
    x.recipe=d.products[x.i].recipe.slice()
    x.cost=cost(d.products[x.i])
   }
  }
  const issues=shortage(o.items)
  if(issues.length)return alert('Insufficient stock. '+issues.join(', '))
  const dishes=o.items.map(x=>x.qty+' × '+d.products[x.i].name).join(', ')
  o.stockAt=date()+' '+time()
  o.stockCosts={}
  for(const {i,stock,qty} of recipeUsage(o.items)){
   o.stockCosts[i]=stock.cost
   move(i,-qty,'Kitchen #'+id+' · '+dishes)
   Object.assign(d.moves[0],{orderId:id,time:time()})
  }
 }
 if(s>=5)o.payments.push(...o.payments.map(p=>({...p,amount:-p.amount,date:date()})))
 if(s===2)o.started=Date.now()
 if(s===3&&o.started)o.minutes=Math.round((Date.now()-o.started)/60000)
 o.stage=s;save(stages[s]+' #'+id)
}
function startOrder(){cart={};category='All';pos()}
const cats=()=>['All',...new Set(d.products.map(p=>p.cat))]
function setCategory(i){category=cats()[i];pos()}
function add(i,n){cart[i]=(cart[i]||0)+n;if(!cart[i])delete cart[i];pos()}
function basket(){return Object.keys(cart).map(i=>({i:+i,qty:cart[i],price:d.products[i].price,recipe:d.products[i].recipe,cost:cost(d.products[i])}))}
const subtotal=()=>sum(basket(),x=>x.price*x.qty)
function pos(){
 modal('New order',tabs(cats(),category,'setCategory')+'<div class="products">'+d.products.map((p,i)=>category==='All'||p.cat===category?btn(photo(i)+safe(p.name)+'<small>'+money(p.price)+' · '+(isFinite(available(p))?available(p)+' left':'Available')+'</small>','add('+i+',1)'):'').join('')+'</div>'+basket().map(x=>row(safe(d.products[x.i].name),row(btn('−','add('+x.i+',-1)')+x.qty+btn('+','add('+x.i+',1)'),'','left'),'line')).join('')+(basket().length?usageView({items:basket(),stage:0})+btn('Checkout · '+money(subtotal()),'checkout()','primary'):''))
}
const channels=['Counter','Phone','WhatsApp']
const mobile=phone=>field('phone','Mobile for loyalty (optional)',phone,'tel','pattern="[0-9]{10}"')
function checkout(){
 const missing=missingRecipe(basket());if(missing.length)return alert('Add a recipe in Menu & pricing for '+missing.join(', '))
 const issues=shortage(basket());if(issues.length)return alert(issues.join(', '))
 form('Checkout · '+money(subtotal()),btn('Edit items','pos()')+select('channel','Channel',channels)+field('notes','Instructions / customisation')+mobile('')+field('name','Customer name')+field('discount','Discount ₹',0,'number','max='+subtotal())+select('coupon','Offer',['None',...d.offers.map(o=>o.code+' · '+money(o.amount))])+select('method','Payment',['Unpaid',...methods])+field('ref','Payment reference')+'<h3 id=total></h3>',f=>{
 let discount=f.discount+(d.offers[f.coupon-1]?.amount||0)
 if(discount>subtotal())return alert('Discount exceeds subtotal')
 let total=subtotal()-discount,customer=f.phone?d.customers.findIndex(c=>c.phone===f.phone):null
 if(customer===-1)customer=d.customers.push({name:f.name||'Guest',phone:f.phone,created:date()})-1
 let id=(d.orders[0]?.id||1000)+1
 d.orders.unshift({id,date:date(),time:time(),stage:0,staff:actor,channel:channels[f.channel],notes:f.notes,customer,guest:f.name,discount,coupon:+f.coupon,total,items:basket(),payments:+f.method?[{method:methods[f.method-1],amount:total,ref:f.ref,date:date()}]:[]})
 page='Orders';filter='All';save('Created #'+id)
 },'Place order')
 let e=$('form').elements
 ;($('form').oninput=()=>$('#total').textContent='Total '+money(subtotal()-Number(e.discount.value)-(d.offers[e.coupon.value-1]?.amount||0)))()
}
function editCustomer(i){
 let c=d.customers[i]||{}
 form('Customer profile',field('name','Name',c.name,'text','required')+mobile(c.phone)+field('dob','Birthday for offers (optional)',c.dob,'date')+field('area','Locality',c.area)+field('notes','Notes / feedback',c.notes)+select('consent','WhatsApp promotions',['Opted out','Consent recorded'],+c.consent),f=>{
 if(!f.phone||d.customers.some((x,j)=>j!==i&&x.phone===f.phone))return alert('Enter a unique mobile number')
 d.customers[i]={...f,created:c.created||date(),consent:!!+f.consent};save('Customer profile updated')
 })
}
function customerRows(){
 return d.customers.map((c,i)=>{let a=d.orders.filter(o=>o.stage===4&&o.customer===i),total=sum(a,o=>o.total),birthday=c.dob&&Array.from({length:8},(_,n)=>date(-n).slice(5)).includes(c.dob.slice(5))
 return {c,i,a,total,birthday}}).sort((a,b)=>b.total-a.total)
}
function customers(){
 let list=customerRows(),repeat=list.filter(x=>x.a.length>1).length
 return panel(list.length+' customers · '+repeat+' returning',table('Name|Mobile|Visits|Last visit|Spend|Points|Birthday',list.map(({c,i,a,total,birthday})=>[btn(safe(c.name),'editCustomer('+i+')','link')+(a.length>=5?badge('VIP','purple'):''),safe(c.phone),a.length,a[0]?.date||'—',money(total),Math.floor(total/100),birthday?badge(c.dob,'green'):safe(c.dob||'—')])),' '+btn('+ Customer','editCustomer(d.customers.length)','primary'))
}
function marketing(){return panel('Counter coupons',table('Code|Discount|Uses',d.offers.map((o,i)=>[safe(o.code),money(o.amount),d.orders.filter(x=>x.coupon===i+1&&x.stage===4).length])),btn('+ Offer','offer()','primary'))+panel('WhatsApp reminders','<p>Only opted-in customers are shown. Review each message in WhatsApp before sending.</p>'+table('Customer|Birthday within a week|Last order|Contact',customerRows().filter(x=>x.c.consent).map(({c,a,birthday})=>[safe(c.name),birthday?'Yes':'—',a[0]?.date||'—','<a target=_blank rel=noopener href="https://wa.me/91'+c.phone+'?text='+encodeURIComponent((birthday?'Happy birthday, ':'Hello ')+c.name+'! Greetings from Chakhna. Reply STOP to opt out.')+'">Open WhatsApp</a>'])))}
function offer(){form('New offer',field('code','Coupon code','','text','required')+field('amount','Discount ₹','','number','required'),f=>{d.offers.push(f);save('New coupon')})}
function menu(){return panel('Menu & margins','<p>Click a dish to edit its per-plate quantities. Estimates use raw weights, dry rice and net oil consumption. One pack per plate.</p>'+table('Product|Category|Price|Cost|Contribution|Margin|Available',d.products.map((p,i)=>[row(photo(i)+btn(safe(p.name),'product('+i+')','plain')+(p.estimated?badge('Estimate','gray'):''),'','left'),safe(p.cat),money(p.price),money(cost(p)),money(p.price-cost(p)),((1-cost(p)/p.price)*100).toFixed(1)+'%',isFinite(available(p))?available(p):'—'])),btn('+ Product','product(d.products.length)','primary'))}
function measure(s){
 const unit=s.unit.trim().toLowerCase()
 if(unit==='kg')return ['g',1000]
 if(['l','litre','liter'].includes(unit))return ['ml',1000]
 return [s.unit,1]
}
function recipeFields(p){
 const fields=d.stock.map((s,j)=>{
 const [unit,k]=measure(s)
 return field('q'+j,safe(s.name)+' ('+safe(unit)+')',+((p.recipe[j]||0)*k).toFixed(4),'number','step="any"')
 })
 const group=used=>'<div class="recipeGrid">'+fields.filter((_,j)=>!!p.recipe[j]===used).join('')+'</div>'
 return group(true)+'<details '+(p.recipe.some(Boolean)?'':'open')+'><summary>Add other ingredients</summary>'+group(false)+'</details>'
}
function readRecipe(f){return d.stock.map((s,j)=>Number(f['q'+j]||0)/measure(s)[1])}
function product(i){
 let p=d.products[i]||{recipe:[]}
 form('Product & recipe',field('name','Item',p.name,'text','required')+field('cat','Category',p.cat,'text','required')+field('price','Price',p.price,'number','required')+field('extra','Other costs per serving',p.extra||0,'number')+'<h3>Ingredients per plate</h3><small>Raw weights in grams, liquids in ml. Deducted when marked ready.</small>'+recipeFields(p)+'<strong id=calc></strong>',({name,cat,price,extra,...f})=>{
 if(!Object.values(f).some(q=>q>0))return alert('Add at least one ingredient per serving for automatic inventory.')
 if(!price)return alert('Enter price')
 d.products[i]={name,cat,price,extra,recipe:readRecipe(f),estimated:p.estimated&&readRecipe(f).every((q,j)=>q===(p.recipe[j]||0))};save(name+' recipe & price '+(p.price||0)+' → '+price)
 })
 ;($('form').oninput=()=>{let e=$('form').elements,c=cost({recipe:readRecipe(Object.fromEntries(new FormData($('form')))),extra:+e.extra.value});$('#calc').textContent='Cost '+money(c)+' · 50% margin price '+money(2*c)})()
}
function inventory(){
 const used=d.moves.filter(m=>m.orderId&&m.date===date()&&m.q<0)
 return panel('Stock levels',(d.stock.some(s=>s.estimated)?'<p>New ingredients have estimated opening quantities and unit costs. Verify before service.</p>':'')+'<p>Kitchen usage today · '+new Set(used.map(m=>m.orderId)).size+' tickets marked ready. Usage includes cooked orders before any returns.</p>'+table('Item|Balance|Kitchen used today|Minimum|Unit cost|Expiry|Action',d.stock.map((s,i)=>[btn(safe(s.name),'stockItem('+i+')','plain')+(s.estimated?badge('Estimate','gray'):''),badge(s.qty+' '+s.unit,low().includes(s)?'orange':'green'),portion(s,+sum(used.filter(m=>m.i===i),m=>-m.q).toFixed(4)),s.min,money(s.cost),safe(s.expiry||'—'),btn('Update','adjust('+i+')')])),btn('+ Item','stockItem(d.stock.length)','primary'))+panel('Stock movements',table('Date|Item|Change|Balance|Reason|Loss',d.moves.map(m=>[m.date+' '+(m.time||''),safe(d.stock[m.i].name),m.q,m.balance,safe(m.reason),money(m.loss)])))
}
function stockItem(i){
 let s=d.stock[i]||{}
 form('Stock item',field('name','Ingredient or finished product',s.name,'text','required')+(!s.name?field('qty','Opening balance',0,'number')+field('unit','Unit','kg','text','required'):'')+field('min','Reorder level',s.min,'number','required')+field('cost','Unit cost',s.cost,'number','required')+field('expiry','Expiry',s.expiry,'date'),f=>{d.stock[i]={...s,...f,estimated:false};save('Stock item '+f.name)})
}
function adjust(i){
 let s=d.stock[i],types=['Purchase','Wastage','Staff meal','Consumption','Increase','Decrease']
 form(safe(s.name),select('type','Movement',types)+field('q','Quantity ('+safe(s.unit)+')','','number','required')+field('notes','Reason')+select('supplier','Supplier for purchases',d.suppliers.map(x=>x.name))+field('cost','Purchase unit price',s.cost,'number','required'),f=>{
 let q=[0,4].includes(+f.type)?f.q:-f.q
 if(!q||s.qty+q<0)return alert('Invalid quantity')
 if(+f.type===0){s.cost=f.cost;d.bills.unshift({supplier:+f.supplier,date:date(),i,q,total:q*f.cost,payments:[]})}
 move(i,q,types[f.type]+' '+f.notes,q<0?-q*s.cost:0);save(types[f.type]+' '+s.name)
 })
}
function suppliers(){return panel('Suppliers',table('Supplier|Phone|Outstanding',d.suppliers.map((s,i)=>[safe(s.name),safe(s.phone),money(sum(d.bills.filter(b=>b.supplier===i),due))])),btn('+ Supplier','supplier()','primary'))+panel('Purchase invoices',table('Date|Supplier|Item|Total|Balance|Payment',d.bills.map((b,i)=>[b.date,safe(d.suppliers[b.supplier].name),safe(d.stock[b.i].name),money(b.total),money(due(b)),due(b)?btn('Pay','payBill('+i+')'):'Paid'])),link('Inventory','Record purchase'))}
function supplier(){form('Supplier',field('name','Name','','text','required')+field('phone','Phone'),f=>{d.suppliers.push(f);save('Added supplier')})}
const paymentFields=max=>field('amount','Amount ₹','','number','required '+(max?'max='+max:''))+select('method','Method',methods)
function payBill(i){form('Supplier payment',paymentFields(due(d.bills[i])),f=>{d.bills[i].payments.push({...f,date:date(),method:methods[f.method]});save('Supplier payment')})}
function expenses(){let m=metrics();return panel('Operating expenses · '+money(m.spend),table('Date|Category|Notes|Amount|Method',d.expenses.filter(m.within).map(e=>[e.date,safe(e.category),safe(e.notes),money(e.amount),e.method])),btn('+ Expense','expense()','primary'))}
function expense(){form('Operating expense',field('category','Category','','text','required')+field('notes','Notes')+paymentFields(),f=>{d.expenses.unshift({...f,date:date(),method:methods[f.method]});save('Expense '+f.category)})}
function staff(){return panel('Team',table('Name|Role|Shift|Orders today|Attendance',d.staff.map((s,i)=>[safe(s.name),s.role,safe(s.shift),d.orders.filter(o=>o.date===date()&&o.staff===i).length,btn(s.in?'Clock out':'Clock in','clockStaff('+i+')')])),btn('+ Staff','addStaff()','primary'))+panel('Activity log',table('Date|Time|Operator|Activity',d.log.map(l=>[l.date,l.time,safe(l.by),safe(l.action)])))}
function clockStaff(i){let s=d.staff[i];s.in=!s.in;save(s.name+(s.in?' started shift':' ended shift'))}
function addStaff(){let roles=['Cashier','Kitchen','Owner'];form('Add staff',field('name','Name','','text','required')+select('role','Role',roles)+field('shift','Shift'),f=>{d.staff.push({...f,role:roles[f.role]});save('Added staff')})}
function summary(m){return grid(panel('Payment summary',methods.map(method=>row(method,money(sum(d.orders.flatMap(o=>o.payments).filter(p=>m.within(p)&&p.method===method),p=>p.amount)),'line')).join('')+row('Pending',money(sum(m.all.filter(o=>o.stage<5),due)),'line')),panel('Business summary',[['Sales',money(m.sales)],['Operating expenses',money(m.spend)],['New customers',d.customers.filter(c=>m.within({date:c.created})).length],['Returning customers',customerRows().filter(x=>x.a.length>1&&x.a.some(m.within)).length],['Estimated profit',money(m.profit)]].map(r=>row(...r,'line')).join('')))}
function inventorySummary(){return panel('Current stock & dues','<p>Supplier balance '+money(sum(d.bills,due))+'</p>'+low().map(s=>row(safe(s.name),s.qty+' '+safe(s.unit),'line')).join(''))}
function closing(){
 let net=method=>{let total=a=>sum(a.filter(p=>p.date===date()&&p.method===method),p=>p.amount);return total(d.orders.flatMap(o=>o.payments))-total(d.expenses)-total(d.bills.flatMap(b=>b.payments))}
 form('Daily closing · '+date(),'<p>Cash movement '+money(net('Cash'))+' · Net UPI '+money(net('UPI'))+'</p>'+['Review pending tickets & refunds','Check stock and waste','Verify expenses and supplier payments'].map(t=>'<label><input type=checkbox required> '+t+'</label>').join('')+field('open','Opening cash',0,'number','required')+field('cash','Physical cash','','number','required')+field('upi','Actual net UPI','','number','required min=-99999999'),f=>{d.closes.unshift({...f,date:date(),expected:f.open+net('Cash'),digital:net('UPI')});save('Daily closing')})
}
function settings(){return panel('Outlet settings','<p>'+safe(d.name)+' · '+(d.demo?'Sample transactions':'Local outlet')+'</p><p>Local demo with operator views. Anyone with access to this browser can switch roles. Use sample customer details only.</p><div class=tabs>'+btn('Rename outlet','renameOutlet()')+btn('Download backup','backup()')+(d.demo?btn('Clear sample records','clearDemo()'):'')+'</div>')}
function renameOutlet(){form('Outlet',field('name','Name',d.name,'text','required'),f=>{d.name=f.name;save('Renamed outlet')})}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='chakhna-'+date()+'.json';a.click()}
function clearDemo(){if(prompt('This clears ALL transactions, customers, suppliers, staff except the owner, and logs including your test entries. Menu and stock items remain with zero quantities. Type CLEAR to continue.')!=='CLEAR')return
 for(let k of ['orders','expenses','log','customers','moves','offers','bills','closes'])d[k]=[]
 d.staff.length=1;actor=0;d.demo=false;d.stock.forEach(s=>s.qty=0);d.suppliers=[{name:'Local supplier'}];save('Initialized outlet')}




document.addEventListener('click',e=>{if(!e.target.closest('aside,.mobile'))document.body.classList.remove('open')})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('open')})

