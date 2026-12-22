// Per plate in grams, millilitres or pieces. Stock prices are illustrative INR per kg, litre or piece.
function setPlateEstimates(outlet){
 const additions=[
 ['Onion','kg',5,1,40],['Capsicum','kg',3,1,90],['Garlic','kg',1,.2,210],
 ['Ginger','kg',1,.2,120],['Green chilli','kg',.5,.1,90],['Spring onion','kg',1,.2,100],
 ['Cornflour','kg',2,.5,75],['Maida','kg',2,.5,45],['Soy sauce','L',1,.2,140],
 ['Red chilli sauce','L',2,.4,130],['Ketchup','L',2,.4,110],['Vinegar','L',1,.2,70],
 ['Curd','kg',2,.5,85],['Besan','kg',1,.2,100],['Lemon juice','L',1,.2,180],
 ['Mint chutney','kg',1,.25,140],['Carrot','kg',2,.5,60],['Cabbage','kg',3,.5,35],
 ['Salt','kg',1,.2,25],['Sugar','kg',1,.2,50],['Chicken wings','kg',4,1,220]
 ]
 const coating={Cornflour:20,Maida:10,Ginger:4,Garlic:7,'Green chilli':3}
 const sauce={'Soy sauce':8,'Red chilli sauce':12,Ketchup:10,Vinegar:4,'Spring onion':5,Sugar:2}
 const rice={Rice:110,'Cooking oil':16,Onion:20,Garlic:5,Carrot:20,Cabbage:25,Capsicum:15,'Spring onion':8,'Soy sauce':8,Vinegar:4,'Green chilli':2,Spices:2,Salt:2}
 const plates={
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
 if(!outlet.demo||outlet.products.length!==9||outlet.products.some(p=>!Object.hasOwn(plates,p.name)))throw Error('Unexpected menu')
 for(const [name,unit,qty,min,cost] of additions){
 if(outlet.stock.some(s=>s.name===name))throw Error('Already configured')
 outlet.stock.push({name,unit,qty,min,cost,estimated:true})
 }
 for(const p of outlet.products){
 const plate={...plates[p.name],Packaging:1}
 p.recipe=outlet.stock.map(s=>(plate[s.name]||0)/(s.unit==='pcs'?1:1000))
 if(p.recipe.filter(Boolean).length!==Object.keys(plate).length)throw Error('Ingredient mismatch')
 p.estimated=true
 }
}
if(typeof module!=='undefined')module.exports=setPlateEstimates
