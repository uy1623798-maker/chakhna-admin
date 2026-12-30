;(()=>{
 const desk=document.createElement('section')
 desk.style.cssText='grid-column:1/-1;width:100%;min-width:0;padding:0;overflow:hidden;border-radius:18px;margin-bottom:16px'
 desk.innerHTML='<iframe title="Chakhna online kitchen" src="https://chakhna-kanpur.vercel.app/kitchen.html" style="width:100%;height:365px;display:block;border:0"></iframe>'
 function mount(){
  const article=document.querySelector('#root main article')
  if(!article||typeof page==='undefined')return
  if(page==='Kitchen'&&!desk.isConnected)article.prepend(desk)
  desk.hidden=page!=='Kitchen'
  desk.style.display=desk.hidden?'none':'block'
 }
 new MutationObserver(mount).observe(document.querySelector('#root'),{subtree:true,childList:true})
 mount()
})()
