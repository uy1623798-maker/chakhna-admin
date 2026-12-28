const websiteMenu=[
 ["Lemon Coriander Soup",[39],"Veg","Soups"],
 ["Hot & Sour Veg Soup",[49],"Veg","Soups"],
 ["Hot & Sour Chicken Soup",[59],"Non-Veg","Soups"],
 ["Chilli Potato",[69],"Veg","Veg starters"],
 ["Salt & Pepper Crispy Corn",[69],"Veg","Veg starters"],
 ["Chilli Crispy Corn",[79],"Veg","Veg starters"],
 ["Chilli Mushroom",[89],"Veg","Veg starters"],
 ["Chilli Paneer",[99],"Veg","Veg starters"],
 ["Chicken Popcorn",[129],"Non-Veg","Chicken starters (dry)"],
 ["Garlic Chicken",[149],"Non-Veg","Chicken starters (dry)"],
 ["Lemon Pepper Dry",[169],"Non-Veg","Chicken starters (dry)"],
 ["Dragon Chicken",[129],"Non-Veg","Chicken starters (saucy)"],
 ["Chicken Schezwan",[139],"Non-Veg","Chicken starters (saucy)"],
 ["Chilli Chicken",[149],"Non-Veg","Chicken starters (saucy)"],
 ["Chicken Lollipop",[119,199],"Non-Veg","Chicken starters (saucy)"],
 ["Mushroom Tikka",[119],"Veg","Tandoori (veg)"],
 ["Paneer Tikka",[149],"Veg","Tandoori (veg)"],
 ["Chicken Tikka",[169,299],"Non-Veg","Tandoori (non-veg)"],
 ["Tandoori Chicken",[219,399],"Non-Veg","Tandoori (non-veg)"],
 ["Dragon Egg",[69],"Non-Veg","Egg"],
 ["Veg Fried Rice",[39,69],"Veg","Chinese rice"],
 ["Egg Fried Rice",[59,99],"Non-Veg","Chinese rice"],
 ["Chicken Fried Rice",[79,149],"Non-Veg","Chinese rice"],
 ["Schezwan Veg Fried Rice",[79,149],"Veg","Chinese rice"],
 ["Schezwan Chicken Fried Rice",[99,169],"Non-Veg","Chinese rice"],
 ["Veg Hakka Noodles",[89],"Veg","Noodles"],
 ["Chicken Hakka Noodles",[109],"Non-Veg","Noodles"]
]
// Per plate in grams, millilitres or pieces. Stock prices are illustrative INR per kg, litre or piece.
function setPlateEstimates(outlet,fresh=false){
 if(outlet.kanpurMenuVersion>=1)return false

 const additions=[
 ['Mushroom','kg',0,.5,180],['Sweet corn','kg',0,.5,130],['Coriander','kg',0,.1,100],
 ['Noodles','kg',0,1,95],['Schezwan sauce','L',0,.25,180],['Black pepper','kg',0,.1,650],
 ['Onion','kg',0,1,40],['Capsicum','kg',0,1,90],['Garlic','kg',0,.2,210],
 ['Ginger','kg',0,.2,120],['Green chilli','kg',0,.1,90],['Spring onion','kg',0,.2,100],
 ['Cornflour','kg',0,.5,75],['Maida','kg',0,.5,45],['Soy sauce','L',0,.2,140],
 ['Red chilli sauce','L',0,.4,130],['Ketchup','L',0,.4,110],['Vinegar','L',0,.2,70],
 ['Curd','kg',0,.5,85],['Besan','kg',0,.2,100],['Lemon juice','L',0,.2,180],
 ['Mint chutney','kg',0,.25,140],['Carrot','kg',0,.5,60],['Cabbage','kg',0,.5,35],
 ['Salt','kg',0,.2,25],['Sugar','kg',0,.2,50],['Chicken wings','kg',0,1,220]
 ]
 const coating={Cornflour:20,Maida:10,Ginger:4,Garlic:7,'Green chilli':3}
 const sauce={'Soy sauce':8,'Red chilli sauce':12,Ketchup:10,Vinegar:4,'Spring onion':5,Sugar:2}
 const rice={Rice:110,'Cooking oil':16,Onion:20,Garlic:5,Carrot:20,Cabbage:25,Capsicum:15,'Spring onion':8,'Soy sauce':8,Vinegar:4,'Green chilli':2,Spices:2,Salt:2}
 const soup={Carrot:20,Cabbage:20,'Spring onion':6,Garlic:3,Ginger:3,Cornflour:7,'Cooking oil':4,'Black pepper':1,Salt:2}
 const hotSoup={...soup,'Soy sauce':6,Vinegar:7,'Red chilli sauce':7,'Green chilli':2}
 const dry={...coating,Chicken:180,'Cooking oil':24,Spices:4,Salt:2}
 const saucy={...dry,...sauce,Onion:30,Capsicum:30}
 const tikka={Curd:45,Besan:8,Onion:30,Capsicum:25,'Cooking oil':14,Ginger:5,Garlic:6,'Lemon juice':8,'Mint chutney':25,Spices:8,Salt:2}
 const noodles={Noodles:110,'Cooking oil':18,Onion:25,Garlic:6,Carrot:25,Cabbage:40,Capsicum:25,'Spring onion':8,'Soy sauce':9,Vinegar:5,'Black pepper':1,Salt:2}
 const corn={'Sweet corn':160,Cornflour:24,Garlic:6,Onion:20,Capsicum:20,'Cooking oil':22,Salt:2}
 const plates={
 'Lemon Coriander Soup':{...soup,Coriander:12,'Lemon juice':15},
 'Hot & Sour Veg Soup':{...hotSoup,Mushroom:25},
 'Hot & Sour Chicken Soup':{...hotSoup,Chicken:55},
 'Salt & Pepper Crispy Corn':{...corn,'Black pepper':3,'Green chilli':4},
 'Chilli Crispy Corn':{...corn,...sauce,'Green chilli':4},
 'Chilli Mushroom':{...coating,...sauce,Mushroom:170,Onion:30,Capsicum:30,'Cooking oil':22,Salt:2},
 'Chicken Popcorn':{...dry,Maida:28,Cornflour:25,Curd:25,Ketchup:20},
 'Lemon Pepper Dry':{...dry,'Lemon juice':16,'Black pepper':4,Onion:20},
 'Dragon Chicken':{...saucy,'Red chilli sauce':18,Garlic:10},
 'Chicken Schezwan':{...saucy,'Schezwan sauce':24},
 'Mushroom Tikka':{...tikka,Mushroom:180},
 'Chicken Tikka':{...tikka,Chicken:340,Curd:75,Spices:14},
 'Tandoori Chicken':{...tikka,Chicken:800,Curd:140,Spices:24,Garlic:18,Ginger:16,'Cooking oil':30},
 'Dragon Egg':{...sauce,Eggs:2,Onion:30,Capsicum:25,Garlic:7,'Cooking oil':15,Cornflour:10,Salt:2},
 'Schezwan Veg Fried Rice':{...rice,'Schezwan sauce':24,Carrot:30,Cabbage:40},
 'Schezwan Chicken Fried Rice':{...rice,'Schezwan sauce':25,Chicken:100,'Cooking oil':20},
 'Veg Hakka Noodles':noodles,
 'Chicken Hakka Noodles':{...noodles,Chicken:90,'Cooking oil':22},
 'Chilli Chicken':{...coating,...sauce,Chicken:180,Onion:35,Capsicum:30,'Cooking oil':25,Spices:4,Salt:2},
 'Paneer Tikka':{Paneer:150,Curd:40,Besan:8,Onion:35,Capsicum:30,'Cooking oil':12,Ginger:4,Garlic:5,'Lemon juice':6,'Mint chutney':25,Spices:7,Salt:2},
 'Chicken Fried Rice':{...rice,Chicken:100,'Cooking oil':20},
 'Chilli Potato':{...coating,...sauce,Potato:240,Cornflour:30,Onion:25,Capsicum:20,'Cooking oil':28,Spices:3,Salt:2},
 'Chicken Lollipop':{'Chicken wings':220,Garlic:8,Ginger:5,'Soy sauce':6,'Red chilli sauce':20,Vinegar:4,Maida:18,Cornflour:22,'Cooking oil':26,Spices:5,Salt:2},
 'Egg Fried Rice':{...rice,Eggs:2,'Cooking oil':20},
 'Chilli Paneer':{...coating,...sauce,Paneer:120,Onion:30,Capsicum:30,'Cooking oil':20,Spices:3,Salt:2},
 'Garlic Chicken':{...coating,...sauce,Chicken:180,Garlic:20,Onion:30,Capsicum:20,'Cooking oil':23,Spices:4,Salt:2},
 'Veg Fried Rice':{...rice,Carrot:30,Cabbage:40,Capsicum:25}
 }
 // Append only. Saved tickets reference product and ingredient array positions.
 const {products,stock}=outlet

 for(const [name,unit,qty,min,cost] of additions){
  if(!stock.some(s=>s.name===name))stock.push({name,unit,qty,min,cost,estimated:true})
 }
 for(const p of products)while(p.recipe.length<stock.length)p.recipe.push(0)
 for(const [name,prices,diet,cat] of websiteMenu){
  const original=products.find(p=>p.name===name)
  const primary=name==='Chicken Lollipop'?0:prices.length-1
  prices.forEach((price,j)=>{
   const label=j===primary?name:name+' (Option '+(j+1)+')'
   let p=j===primary?original:products.find(x=>x.name===label)
   if(!p){
    p={name:label,price,cat,extra:7}
    products.push(p)
   }
   p.menuName=name
   if(!fresh&&p.recipe?.some(Boolean))return
   const scale=name==='Chicken Lollipop'?(j===0?1:2):j===primary?1:0.5
   const plate={...plates[name],Packaging:1}
   p.recipe=stock.map(s=>{
    const amount=(plate[s.name]||0)*(s.name==='Packaging'?1:scale)
    return s.unit==='pcs'?amount:amount/1000
   })
   p.estimated=true
  })
 }
 outlet.kanpurMenuVersion=1
 return true
}
if(typeof module!=='undefined')module.exports=setPlateEstimates
