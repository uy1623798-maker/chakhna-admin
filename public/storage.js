const staticDemo=location.hostname.endsWith('.github.io')
async function outletData(url,options={}){
 if(!staticDemo)return fetch(url,options)
 const key='chakhna-admin:v2'
 const read=()=>JSON.parse(localStorage.getItem(key))
 if(options.method!=='POST')return Response.json(read())
 const write=()=>{
  const next=JSON.parse(options.body)
  if(next.version!==(read()?.version??0))return new Response(null,{status:409})
  next.version++
  localStorage.setItem(key,JSON.stringify(next))
  return new Response(null,{status:200})
 }
 return navigator.locks? navigator.locks.request(key,write):write()
}
