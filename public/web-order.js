function webOrder(d,path,input={}){
 const {token,name,phone,notes='',items}=input
 const free=d.stock.map(s=>s.qty)
 for(const o of d.orders)if(o.stage<3)for(const x of o.items)x.recipe.forEach((q,i)=>free[i]-=q*x.qty)
 const menu=d.products.map(({name,price,cat,recipe},i)=>({name,price,cat,i,left:recipe.some(Boolean)?Math.max(0,Math.min(50,...recipe.map((q,j)=>q?Math.floor((free[j]+1e-8)/q):Infinity))):0}))
 if(path==='menu')return {outlet:d.name,menu}
 if(!/^[a-f0-9]{48}$/.test(token))throw Error('Invalid receipt')
 const receipt=o=>({id:o.id,date:o.date,time:o.time,stage:o.stage,total:o.total,paid:o.payments.reduce((v,p)=>v+p.amount,0),items:o.items.map(x=>({name:x.title,price:x.price,qty:x.qty})),notes:o.notes,outlet:d.name})
 const existing=d.orders.find(o=>o.webToken===token)
 if(existing)return receipt(existing)
 if(path!=='place')throw Error('Receipt unavailable')
 if(typeof name!=='string'||!name.trim()||name.length>60||typeof phone!=='string'||!/^[6-9][0-9]{9}$/.test(phone)||typeof notes!=='string'||notes.length>200||!Array.isArray(items)||!items.length||items.length>50)throw Error('Check your name, mobile and items')
 let total=0
 const lines=items.map(({i,qty,price})=>{
 const p=d.products[i]
 if(!Number.isInteger(i)||!p||!Number.isInteger(qty)||qty<1||qty>menu[i].left||price!==p.price)throw Error('Menu changed. Check quantities and prices.')
 let cost=p.extra
 p.recipe.forEach((q,j)=>{free[j]-=q*qty;if(q&&free[j]<-1e-8)throw Error('Insufficient stock for this combination. Reduce quantities.');cost+=q*d.stock[j].cost})
 total+=price*qty
 return {i,qty,price,title:p.name,cost,recipe:p.recipe.slice()}
 })
 const now=new Date(),date=now.toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'}),time=now.toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
 let customer=d.customers.findIndex(c=>c.phone===phone)
 if(customer<0)customer=d.customers.push({name:name.trim(),phone,created:date,consent:false})-1
 const order={id:(d.orders[0]?.id||1000)+1,webToken:token,channel:'Website',guest:name.trim(),customer,date,time,stage:0,notes,items:lines,total,payments:[],discount:0,staff:null}
 d.orders.unshift(order)
 d.log.unshift({date,time,by:'Website',action:'Pickup order #'+order.id})
 return receipt(order)
}
if(typeof module!=='undefined')module.exports=webOrder
