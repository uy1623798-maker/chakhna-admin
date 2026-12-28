function catalog(){
 const d={version:0,outlet_id:1,name:'Kanpur',demo:true,log:[],moves:[],bills:[],closes:[],offers:[],staff:[{name:'Aarav Sharma',role:'Owner',shift:'Full day'}],orders:[],expenses:[],customers:[],suppliers:[],
 stock:['Chicken','Paneer','Cooking oil','Potato','Rice','Eggs','Spices','Packaging'].map((name,i)=>({name,unit:['kg','kg','L','kg','kg','pcs','kg','pcs'][i],qty:[2.4,1.2,3,8,12,32,4,120][i],min:[5,2,5,3,4,12,1,30][i],cost:[260,340,135,30,70,7,450,4][i]})),
 products:['Chilli Chicken','Paneer Tikka','Chicken Fried Rice','Chilli Potato','Chicken Lollipop','Egg Fried Rice','Chilli Paneer','Garlic Chicken','Veg Fried Rice'].map((name,i)=>({name,price:[149,149,149,69,119,99,99,149,69][i],cat:['Chicken','Veg','Chicken','Veg','Chicken','Egg','Veg','Chicken','Veg'][i],extra:7,recipe:[[.18,0,.1,0,.2,0,0,.18,0][i],[0,.15,0,0,0,0,.12,0,0][i],.025,i===3?.24:0,[2,5,8].includes(i)?.14:0,i===5?2:0,.012,1]}))}
 d.orders=[];d.expenses=[];d.customers=[];d.suppliers=[];d.stock.forEach(s=>s.qty=0);d.demo=false;d.staff=[{name:'Owner',role:'Owner',shift:'Full day'}]
 setPlateEstimates(d,true);return d
}
