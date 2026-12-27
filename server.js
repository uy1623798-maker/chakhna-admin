const http=require('node:http'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite')
const test=process.env.NODE_ENV==='test',port=test?44319:4317
const db=new DatabaseSync(test?':memory:':'outlet.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY, outlet_id INTEGER, data TEXT)')
const clients=new Set()
const notify=()=>clients.forEach(res=>res.write('data: update\n\n'))
const rate=new Map()
const activity={seen:0,placed:0,rejected:0}
function publicLink(){
 try{
 const pid=Number(fs.readFileSync(require('path').join(require('os').tmpdir(),'chakhna-tunnel.pid'),'utf8').trim())
 if(!Number.isSafeInteger(pid)||pid<=0)return ''
 process.kill(pid,0)
 const log=fs.readFileSync(require('path').join(require('os').tmpdir(),'chakhna-tunnel.log'),'utf8')
 return log.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0]||''
 }catch{return ''}
}
const ips=()=>Object.values(require('node:os').networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(x.address)).map(x=>x.address)
const handler=customer=>async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 try{
 if(customer){
 const path=req.url.split('?')[0]
 if(!['/','/order.html','/pickup.js','/web-order.js','/storage.js','/recipes.js','/catalog.js','/style.css','/font.woff2','/food-0.webp','/food-1.webp','/food-2.webp','/pickup/menu','/pickup/place','/pickup/track'].includes(path)){res.writeHead(404);return res.end()}
 if(path==='/')req.url='/order.html'
 if(path==='/pickup/place'){
 const ip=req.socket.localAddress==='127.0.0.1'&&req.headers['cf-connecting-ip']||req.socket.remoteAddress
 const recent=(rate.get(ip)||[]).filter(t=>t>Date.now()-60000)
 if(recent.length>=12){res.writeHead(429);return res.end(JSON.stringify({error:'Please wait a minute before ordering again.'}))}
 rate.set(ip,[...recent,Date.now()])
 }
 }else{
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))throw Error()
 if(req.url==='/events'){
 res.writeHead(200,{'Content-Type':'text/event-stream'})
 res.write(': connected\n\n');clients.add(res)
 res.on('close',()=>clients.delete(res));return
 }
 if(req.url==='/activity')return res.end(JSON.stringify({...activity,url:test?'':publicLink()}))
 if(req.url==='/links')return res.end(JSON.stringify(test?[]:ips().map(ip=>'http://'+ip+':4318/')))
 }
 if(['/pickup/menu','/pickup/place','/pickup/track'].includes(req.url)){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 if(req.method!=='POST'||req.headers['content-type']!=='application/json'||![('http://'+req.headers.host),('https://'+req.headers.host)].includes(req.headers.origin))throw Error()
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>10000)throw Error()}
 const last=db.prepare('SELECT * FROM versions ORDER BY id DESC LIMIT 1').get()
 if(!last)return res.end(JSON.stringify({error:'Open the outlet dashboard first'}))
 if(customer)activity.seen=Date.now()
 const state=JSON.parse(last.data),count=state.orders.length
 try{
 const result=require('./public/web-order')(state,req.url.slice(8),JSON.parse(body))
 if(state.orders.length!==count){
 state.version=last.id
 db.prepare('INSERT INTO versions VALUES(?,1,?)').run(last.id+1,JSON.stringify(state))
 db.prepare('DELETE FROM versions WHERE id < ?').run(last.id-10);if(customer)activity.placed=Date.now();notify()
 }
 return res.end(JSON.stringify(result))
 }catch{if(customer&&req.url==='/pickup/place')activity.rejected=Date.now();return res.end(JSON.stringify({error:'Check order details, menu prices and available stock.'}))}
 }
 if(req.url==='/data'){
 res.setHeader('Cache-Control','no-store')
 if(req.method==='POST'){
 if(req.headers.origin!=='http://'+req.headers.host || req.headers['content-type']!=='application/json')throw Error()
 let raw=''
 req.setEncoding('utf8')
 for await(const c of req){raw+=c;if(raw.length>8000000)throw Error()}
 let d=JSON.parse(raw)
 if(!Array.isArray(d.orders)||!Array.isArray(d.log))throw Error()
 if(!db.prepare('INSERT INTO versions SELECT ?,1,? WHERE (SELECT coalesce(max(id),0) FROM versions)=?').run(d.version+1,raw,d.version).changes){res.writeHead(409);return res.end()}
 db.prepare('DELETE FROM versions WHERE id < ?').run(d.version-10);notify()
 return res.end()
 }
 const row=db.prepare('SELECT * FROM versions ORDER BY id DESC LIMIT 1').get()
 return res.end(JSON.stringify(row?{...JSON.parse(row.data),version:row.id}:null))
 }
 let f=req.url==='/'?'index.html':req.url.slice(1).split('?')[0]
 if(!/^[\w.-]+$/.test(f))throw Error()
 let data=fs.readFileSync('public/'+f)
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',woff2:'font/woff2',webp:'image/webp'})[f.split('.').pop()])
 res.end(data)
 }catch{res.writeHead(400);res.end()}
}
http.createServer(handler(false)).listen(port,'127.0.0.1')
http.createServer(handler(true)).listen(test?44320:4318,'127.0.0.1')
if(!test)for(const ip of ips())http.createServer(handler(true)).on('error',console.error).listen(4318,ip)
setInterval(()=>{for(const [k,v] of rate)if(v.at(-1)<Date.now()-60000)rate.delete(k)},60000).unref()

