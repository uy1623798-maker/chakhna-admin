process.env.NODE_ENV='test'
require('./server')
;(async()=>{
const b=await require('playwright').chromium.launch({channel:'chrome'})
const context=await b.newContext({viewport:{width:390,height:850},deviceScaleFactor:.65});const p=await context.newPage()
p.on('pageerror',e=>{console.error(e);process.exit(1)})
await p.goto('http://127.0.0.1:44319')
await p.waitForSelector('h1')
await p.evaluate(()=>addDemoInventory())
await p.waitForFunction(()=>!busy)
const owner=await p.context().newPage()
owner.on('pageerror',e=>{console.error(e);process.exit(1)})
await owner.goto(p.url())
await owner.waitForSelector('h1')
await owner.evaluate(()=>{
 nav('Reports')
 for(period=0;period<4;period++)for(let i=0;i<8;i++){
 showReport(i)
 if(document.body.scrollWidth>390)throw Error('overflow '+i)
 }
 period=0;showReport(0)
})
await owner.setViewportSize({width:1360,height:920})
const before=await owner.evaluate(()=>[metrics().all.length,metrics().sales])
await p.evaluate(()=>{
 for(let key of [...Object.values(groups).flatMap(Object.keys),'Settings'])nav(key)
 for(let i=0;i<9;i++){
 product(i)
 const q=readRecipe(Object.fromEntries(new FormData($('form'))))
 if(q.some((n,j)=>n!==d.products[i].recipe[j])||!$('form').checkValidity()||available(d.products[i])<1)throw Error('recipe '+i)
 dialog.close()
 }
 nav('Orders');startOrder();add(0,2);add(1,1);checkout();document.querySelector('form').requestSubmit()
})
const wait=()=>p.waitForFunction(()=>!busy&&d?.version>0)
await wait()
await owner.waitForFunction(n=>metrics().all.length===n+1,before[0],{timeout:6000})
await owner.evaluate(()=>showReport(1))
for(let s=1;s<=3;s++){
 await p.evaluate(s=>transition(d.orders[0].id,s),s)
 await wait()
}
await owner.waitForFunction(()=>d.orders[0].stage===3&&document.querySelector('.reports').innerText.includes('Ready'))
await p.reload()
await p.waitForSelector('h1')
await p.evaluate(()=>{
 const o=d.orders[0]
 if(d.stock[0].qty!==9.64||d.stock[1].qty!==3.85||d.stock[2].qty!==9.938||d.stock[7].qty!==57||!o.stockAt)throw Error('recipe')
 nav('Kitchen')
 if(!document.body.innerText.includes('360 g'))throw Error('preview')
 nav('Inventory')
 if(!document.body.innerText.includes('62 ml'))throw Error('usage')
 transition(o.id,4)
})
await wait()
await owner.waitForFunction(n=>metrics().sales===n+447,before[1],{timeout:6000})
await owner.evaluate(()=>showReport(0))
await owner.screenshot({path:'report-test.png'})
await p.evaluate(()=>{
 const o=d.orders[0]
 if(d.stock[0].qty!==9.64||d.moves.length-29!==recipeUsage(d.orders[0].items).length)throw Error('double deduction')
 transition(o.id,6)
 $('form').elements.choice.value=1
 $('form').requestSubmit()
})
await wait()
await p.evaluate(()=>{
 if(d.stock[0].qty!==10||d.stock[7].qty!==60)throw Error('restore')
 nav('Orders');startOrder();add(0,1);checkout();$('form').elements.mode0.value=1;$('form').requestSubmit()
})
await wait()
await p.evaluate(()=>{
 if(d.orders[0].items[0].recipe[7]!==0)throw Error('Serve packaging')
 d.orders[0].items[0]=makeLine(0,1,'Pack')
 d.orders[0].stage=2
 save=async()=>{dialog.close();render()}
 const o=d.orders.find(x=>x.stage===2)
 const i=o.items[0].i
 const before=d.moves.length; let warning=''
 alert=t=>warning=t
 d.stock[7].qty=0
 transition(o.id,3)
 if(o.stage!==2||!warning.includes('Packaging')||d.moves.length!==before)throw Error('partial mutation')
 d.stock[7].qty=60
 transition(o.id,3)
 const q=d.stock[7].qty
 transition(o.id,5);$('form').requestSubmit()
 if(d.stock[7].qty!==q||o.stage!==5||!d.moves[0].loss)throw Error('cooked cancellation')
})
await owner.waitForFunction(n=>metrics().sales===n,before[1],{timeout:6000})
console.log('Reports, live updates and refund totals passed')
console.log('Passed: mixed plates, ready, reload, completion, refund, shortage, cooked cancellation')
const web=await b.newPage()
web.on('pageerror',e=>{console.error(e);process.exit(1)})
web.setDefaultTimeout(6000)
await web.goto(new URL('/order.html',p.url()).href)
await web.locator('.dish button').first().click()
await web.fill('[name=name]','Test Guest')
await web.fill('[name=phone]','9999999999')
await web.click('form button')
await web.getByText('Received',{exact:true}).first().waitFor()
await owner.waitForFunction(()=>d.orders[0].channel==='Website',null,{timeout:7000})
for(let stage=1;stage<=3;stage++){
 await owner.evaluate(s=>transition(d.orders[0].id,s),stage)
 await owner.waitForFunction(()=>!busy)
}
await web.locator('#receipt h1').getByText('Ready for pickup').waitFor({timeout:6000}).catch(async()=>{if(await web.innerText('#receipt h1')!=='Ready for pickup')throw Error('tracking')})
console.log('Website pickup tracking passed')
await b.close();process.exit()
})().catch(e=>{console.error(e);process.exit(1)})


