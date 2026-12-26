const http=require('node:http'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite')
const test=process.env.NODE_ENV==='test',port=test?44319:4317
const db=new DatabaseSync(test?':memory:':'outlet.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY, outlet_id INTEGER, data TEXT)')
http.createServer(async(req,res)=>{
 try{
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))throw Error()
 if(['/pickup/menu','/pickup/place','/pickup/track'].includes(req.url)){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+req.headers.host)throw Error()
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>10000)throw Error()}
 const last=db.prepare('SELECT * FROM versions ORDER BY id DESC LIMIT 1').get()
 if(!last)return res.end(JSON.stringify({error:'Open the outlet dashboard first'}))
 const state=JSON.parse(last.data),count=state.orders.length
 try{
 const result=require('./public/web-order')(state,req.url.slice(8),JSON.parse(body))
 if(state.orders.length!==count){
 state.version=last.id
 db.prepare('INSERT INTO versions VALUES(?,1,?)').run(last.id+1,JSON.stringify(state))
 db.prepare('DELETE FROM versions WHERE id < ?').run(last.id-10)
 }
 return res.end(JSON.stringify(result))
 }catch{return res.end(JSON.stringify({error:'Check order details, menu prices and available stock.'}))}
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
 db.prepare('DELETE FROM versions WHERE id < ?').run(d.version-10)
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
}).listen(port,'127.0.0.1')

