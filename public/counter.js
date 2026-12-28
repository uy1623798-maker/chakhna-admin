const cid=i=>d.customers[i]?.code||'C'+String(i+1).padStart(4,'0')
function customerLabel(o){return o.customer==null?safe(o.guest||'Walk-in'):safe(cid(o.customer)+' · '+(o.guest||d.customers[o.customer].name))}
function tick(stage){
 return badge((stage<5?'✓✓ ':'')+stages[stage],stage<2?'red':stage===2?'orange':stage<5?'green':'gray')
}
function paymentBadge(o){
 return o.stage>4?'—':badge((due(o)>0?paid(o)?'Partial':'Unpaid':'Paid')+(paid(o)?' · '+o.payments.at(-1).method:''),due(o)>0?'red':'green')
}
function finishLine(id,j){
 const o=d.orders.find(x=>x.id===id)
 if(o.stage!==2)return alert('Tick individual dishes during preparation.')
 o.items[j].done=!o.items[j].done
 save('Updated dish #'+id)
}
const modes=['Pack','Serve']
function makeLine(i,qty,mode){
 const p=d.products[i],recipe=p.recipe.map((q,j)=>mode==='Serve'&&d.stock[j].name==='Packaging'?0:q)
 return {i,qty,price:p.price,title:p.name,recipe,mode,cost:cost({...p,recipe})}
}
function amend(id){
 const o=d.orders.find(x=>x.id===id)
 if(o.stage>=3)return
 form('Edit #'+id,field('guest','Pickup name',o.guest||d.customers[o.customer]?.name)+field('taste','Taste preference',o.taste)+
 o.items.map((x,j)=>field('n'+j,safe(x.title||d.products[x.i].name)+' · 0 removes',x.qty,'number','required')+select('m'+j,'Packing',modes,+(x.mode==='Serve'))).join('')+
 select('extraItem','Add item',['None',...d.products.map(p=>p.name+' · '+money(p.price))])+field('units','Extra plates',1,'number')+select('mode','Extra item',modes),f=>{
 if(o.items.some((x,j)=>!Number.isInteger(f['n'+j]))||!Number.isInteger(f.units)||f.units<1)return alert('Use whole plates')
 let items=o.items.map((x,j)=>{
 const mode=modes[f['m'+j]],qty=f['n'+j]
 if(x.done&&(qty!==x.qty||mode!==x.mode))return null
 return {...(mode===(x.mode||'Pack')?x:makeLine(x.i,qty,mode)),qty,price:x.price,mode}
 })
 if(items.includes(null))return alert('Untick prepared dishes before editing')
 items=items.filter(x=>x.qty)
 if(+f.extraItem)items.push(makeLine(f.extraItem-1,f.units,modes[f.mode]))
 const total=sum(items,x=>x.qty*x.price)-(o.discount||0)+(o.tip||0)
 if(!items.length||total<paid(o)||shortage(items).length)return alert('Check stock, bill and amount already collected.')
 Object.assign(o,{items,total,guest:f.guest,taste:f.taste})
 save('Edited #'+id)
 })
}
function findCustomer(q){
 $('#matches').innerHTML=d.customers.map((c,i)=>[c,i]).filter(([c,i])=>q&&[c.name,c.phone,cid(i)].join(' ').toLowerCase().includes(q.toLowerCase())).slice(0,6).map(([c,i])=>btn(safe(cid(i)+' · '+c.name+' · '+c.phone),'chooseCustomer('+i+')')).join('')
}
function chooseCustomer(i){
 const e=$('form').elements,c=d.customers[i]||{}
 for(const key of ['phone','name','taste','area','dob'])e[key].value=c[key]||''
 e.phone.dataset.selected=i
 $('#customerHint').textContent=i<0?'Enter mobile to save a customer profile.':'Linked to '+cid(i)+' · '+c.name
 e.lookup.value=i<0?'':cid(i)
 $('#matches').innerHTML=''
}
function checkout(){
 const selected=basket()
 form('Confirm order',btn('Edit items','pos()')+selected.map(x=>select('mode'+x.i,x.qty+' × '+safe(d.products[x.i].name)+' · '+money(x.qty*x.price),modes)).join('')+
 field('lookup','Loyal customer · search ID, mobile or name','','search','oninput="findCustomer(this.value)"')+'<div id="matches"></div>'+btn('+ New customer','chooseCustomer(-1)')+'<small id="customerHint" aria-live="polite">Enter mobile to save a profile. Leave blank for walk-in.</small>'+mobile('')+field('name','Customer name')+field('area','Locality (optional)')+field('dob','Birthday (optional)','','date','max="'+date()+'"')+field('taste','Taste preference')+field('notes','Kitchen instructions')+select('channel','Channel',channels.slice(0,3))+
 select('coupon','Offer',['None',...d.offers.map(o=>o.code+' · '+money(o.amount))])+field('discount','Discount ₹',0,'number')+field('tip','Tip / extra ₹',0,'number')+field('manual','Manual final total ₹ (optional)','','number')+select('method','Payment',['Unpaid',...methods.map(m=>'Paid · '+m)])+field('ref','Reference')+'<h3 id=total></h3>',f=>{
 const items=selected.map(x=>makeLine(x.i,x.qty,modes[f['mode'+x.i]]))
 const errors=shortage(items)
 if(errors.length||missingRecipe(items).length)return alert(errors.join(', ')||'Recipe missing')
 const base=subtotal(),offer=d.offers[f.coupon-1]?.amount||0
 const total=$('form').elements.manual.value===''?base-offer-f.discount+f.tip:f.manual
 const tip=$('form').elements.manual.value===''?f.tip:Math.max(0,total-base+offer)
 const discount=base+tip-total
 if(total<0||discount>base||discount<offer)return alert('Check total and offers')
 let customer=f.phone?d.customers.findIndex(c=>c.phone===f.phone):null
 if(customer===-1)customer=d.customers.push({phone:f.phone,created:date(),consent:false})-1
 if(customer!=null){
  const c=d.customers[customer]
  c.name=f.name.trim()||c.name||'Guest'
  for(const key of ['area','dob','taste'])if(f[key].trim())c[key]=f[key].trim()
  f.name=c.name
 }
 const id=(d.orders[0]?.id||1000)+1
 d.orders.unshift({id,date:date(),time:time(),stage:0,staff:actor,channel:channels[f.channel],notes:f.notes,taste:f.taste,customer,guest:f.name,discount,tip,coupon:+f.coupon,total,items,payments:+f.method?[{method:methods[f.method-1],amount:total,ref:f.ref,date:date()}]:[]})
 page='Orders';filter='All';save('Created #'+id)
 },'Confirm order')
 const e=$('form').elements
 e.phone.oninput=()=>{
  const value=e.phone.value
  const previous=d.customers[e.phone.dataset.selected]
  if(previous&&previous.phone!==value){chooseCustomer(-1);e.phone.value=value}
  const i=d.customers.findIndex(c=>c.phone===value&&value)
  if(i>=0)chooseCustomer(i)
  else $('#customerHint').textContent=value?'New profile will be saved with this order.':'Walk-in · enter mobile to save a profile.'
 }
 e.lookup.addEventListener('input',()=>{
  if(e.lookup.value.trim()&&e.phone.dataset.selected>=0){
   const query=e.lookup.value
   chooseCustomer(-1);e.lookup.value=query;findCustomer(query)
  }
 })
 ;($('form').oninput=()=>{$('#total').textContent='Total '+money(e.manual.value===''?subtotal()-Number(e.discount.value)-(d.offers[e.coupon.value-1]?.amount||0)+Number(e.tip.value):Number(e.manual.value))})()
}
function searchRows(q){document.querySelectorAll('article tbody tr').forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(q.toLowerCase()))}
function searchBox(){return '<input type=search placeholder="Search…" oninput="searchRows(this.value)" style="margin-bottom:14px;width:100%">'}
function profile(i){
 const a=d.orders.filter(o=>o.customer===i&&o.stage===4)
 const items=a.flatMap(o=>o.items)
 const top=d.products.map((p,j)=>[p.name,sum(items.filter(x=>x.i===j),x=>x.qty)]).sort((x,y)=>y[1]-x[1])[0]
 const orders=d.orders.filter(o=>o.customer===i)
 const history=orders.length?'<details open><summary>Order history · '+orders.length+'</summary>'+orders.map(o=>'<p><b>#'+o.id+' · '+safe(o.date)+' · '+safe(stages[o.stage])+' · '+money(o.total)+'</b><br>'+o.items.map(x=>x.qty+' × '+safe(x.title||d.products[x.i].name)+' · '+safe(x.mode||'Pack')).join('<br>')+'<br>'+safe([o.taste,o.notes].filter(Boolean).join(' · '))+'</p>').join('')+'</details>':''
 return history+'<p>Last 7 days · '+a.filter(o=>o.date>=date(6)).length+' visits<br>Favourite · '+(top?.[1]?safe(top[0]):'—')+'<br>Last packing · '+safe(items[0]?.mode||'—')+'</p>'
}
function inactive(){
 return panel('Inactive customers · 30+ days',table('Customer|Last visit|Comeback',customerRows().filter(x=>x.a.length&&x.a[0].date<=date(30)).map(({c,a})=>[safe(c.name),a[0].date,c.consent?'<a target=_blank rel=noopener href="https://wa.me/91'+encodeURIComponent(c.phone)+'?text=We%20miss%20you%20at%20Chakhna!">Review WhatsApp</a>':'Opted out'])))
}
function dailySummary(){
 const old=period;period=0;const m=metrics();period=old
 return reportLines([['Completed',m.done.length],['Sales',money(m.sales)],['Tips included',money(sum(m.done,o=>o.tip||0))],['Expenses',money(m.spend)],['Estimated profit',money(m.profit)],['Best seller',m.top[0]?.name||'—'],['Supplier dues',money(sum(d.bills,due))]])
}
