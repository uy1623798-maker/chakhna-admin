const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const key='last-chakhna-receipt'
let menu=[],bag={},token=localStorage.getItem(key),placing=false
const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
let attempt=generate()
$('#notice').textContent=staticDemo?'Browser preview · Sample details only. Orders appear in this browser’s dashboard.':'Pickup · Pay at counter'
async function request(path,input={}){
 if(!staticDemo){
 const r=await fetch('/pickup/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)})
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
function change(i,n){bag[i]=Math.max(0,(bag[i]||0)+n);draw()}
function draw(){
 let total=0,summary=''
 $('#menu').innerHTML=menu.map(p=>{
 const n=bag[p.i]||0
 if(n){total+=n*p.price;summary+='<p>'+n+' × '+esc(p.name)+' · ₹'+n*p.price+'</p>'}
 const [f,x,y]=[[1,0,1],[1,4,1],[2,2,0],[0,0,1],[2,0,0],[2,3,1],[1,2,1],[1,3,0],[2,2,2]][p.i]||[0,2,1]
 return '<div class=dish><span class=food style="background-image:url(food-'+f+'.webp);background-position:'+x*25+'% '+y*50+'%"></span><div><b>'+esc(p.name)+'</b><small>'+esc(p.cat)+' · ₹'+p.price+'</small></div>'+(n?'<button onclick="change('+p.i+',-1)">−</button>'+n:'')+(p.left?'<button class=primary onclick="change('+p.i+',1)" '+(n>=p.left?'disabled':'')+'>+ Add</button>':'Sold out')+'</div>'
 }).join('')
 $('#summary').innerHTML=summary+'<b>Total ₹'+total+'</b>'
 $('#amount').textContent=total?'View bag · ₹'+total:'Your bag is empty'
 $('form button').disabled=!summary||placing
}
async function refresh(){
 try{
 if(token){
 const o=await request('track',{token})
 $('#shop').hidden=true
 const steps=['Received','Accepted','Preparing','Ready for pickup','Completed','Cancelled','Refunded']
 $('#receipt').innerHTML='<section><small>Pickup #'+o.id+' · '+o.date+' '+o.time+'</small><h1>'+steps[o.stage]+'</h1><div class=steps>'+(o.stage<5?steps.slice(0,5).map((s,i)=>'<span class="badge '+(i<=o.stage?'green':'gray')+'">'+s+'</span>').join(''):'')+'</div>'+o.items.map(x=>'<p>'+x.qty+' × '+esc(x.name)+' · ₹'+x.price*x.qty+'</p>').join('')+'<p>'+esc(o.notes)+'</p><h3>Total ₹'+o.total+'</h3><p>'+(o.stage>=5?'Order closed':o.paid>=o.total?'Paid':'Pay at pickup · ₹'+(o.total-o.paid))+'</p><button onclick="again()">New order</button></section>'
 $('#outlet').textContent=o.outlet
 }else{
 const data=await request('menu')
 $('#outlet').textContent=data.outlet
 if(JSON.stringify(menu)!==JSON.stringify(data.menu)){menu=data.menu;draw()}
 }
 }catch(e){$('#message').textContent=e.message}
}
function again(){localStorage.removeItem(key);location.reload()}
$('form').onsubmit=async e=>{
 e.preventDefault();if(placing)return
 placing=true;draw()
 try{
 await request('place',{...Object.fromEntries(new FormData(e.target)),token:attempt,items:menu.filter(p=>bag[p.i]).map(p=>({i:p.i,qty:bag[p.i],price:p.price}))})
 token=attempt;localStorage.setItem(key,token);$('#message').textContent='';await refresh();scrollTo(0,0)
 }catch(err){$('#message').textContent=err.message;scrollTo(0,0)}
 finally{placing=false;draw()}
}
refresh();setInterval(()=>{if(!placing&&!document.hidden)refresh()},3000)
