const $=s=>document.querySelector(s), main=$('main'),pop=$('dialog')
const tabs=['Home','My Meal Plan','Meal Prep','Grocery List','Recipe Library','My Pantry','Favorites'], days='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '),types=['Breakfast','Lunch','Dinner'],appliances=['Microwave','Oven','Stovetop','Air fryer','Blender','Refrigerator','Freezer'], diets=['Vegetarian','Vegan','High-protein','Gluten-free','Dairy-free'],skills=['Beginner','Intermediate','Advanced']
let s=JSON.parse(localStorage.getItem('campus')||'null')||{p:{budget:75,count:7,people:1,diet:[],gear:appliances,busy:[],prep:['Sunday'],minutes:90,daily:45,skill:skills[0],style:'Variety'},fav:[],plan:[],stock:{},ticks:{}}
let F,R,page=0,filter='',query=''
const save=()=>localStorage.setItem('campus',JSON.stringify(s)),money=n=>'$'+n.toFixed(2),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),join=a=>a.join(''),sum=a=>a.reduce((x,y)=>x+y,0),btn=(label,fn,c='soft')=>`<button class="${c}" onclick="${fn}">${label}</button>`, options=(a,v)=>join(a.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`))
const methods={
oats:[3,3,1,'Microwave','Combine oats and soy milk in a deep microwave-safe bowl. Microwave in 60-second bursts, stirring until thick, following the oat label.','Fold in the remaining toppings. Thin with water if needed.'],
layer:[4,0,0,'','Spoon half the yogurt into a jar and add half the toppings.','Repeat the layers. Keep crunchy toppings separate until serving.'],
stack:[5,0,0,'','Lay out bread. Mash any soft fillings and spread evenly over one slice.','Layer remaining fillings, top with the second slice and halve.'],
wrap:[5,0,0,'','Mash any beans or tofu lightly. Arrange fillings in a strip across the lower third of the tortilla.','Fold in the sides, roll tightly and cut in half.'],
toss:[5,0,0,'','Combine the prepared ingredients in a bowl, reserving any dressing, lime or tortillas.','Toss with any dressing or squeezed lime. Spoon into tortillas if included.'],
heat:[4,8,1,'Microwave','Cook frozen vegetables in a covered, vented microwave dish following package directions.','Stir in rice, protein and toppings with a splash of water. Heat in short intervals, stirring until 165°F throughout.'],
pasta:[5,14,3,'Stovetop','Boil penne in water according to package directions. Drain, reserving a spoonful of water.','Return to the pot with the reserved water, sauce and other ingredients. Stir over medium heat until 165°F throughout.'],
pan:[5,10,8,'Stovetop','Heat oil in a skillet over medium heat. Cook frozen vegetables according to package directions.','Add remaining ingredients and a splash of water. Stir until evenly coated and heated through to 165°F.']}
fetch('recipes.json').then(x=>x.json()).then(([foods,recipes])=>{
 F=foods;R=recipes.map((r,id)=>{
 let [a,c,h,tool]=methods[r.method],val=i=>sum(r.ids.map(j=>F[j][i]))
 return {...r,id,a,c,h,tool,total:a+c,cost:val(3),cal:val(4),protein:val(5),level:r.method=='pan'?1:0}
 });go(0)
}).catch(e=>{main.textContent='Could not load Campus Kitchen. Serve this folder over HTTP and refresh.';console.error(e)})
function modal(html){pop.innerHTML=btn('×','pop.close()','close')+html;pop.querySelector('button').ariaLabel='Close';if(!pop.open)pop.showModal();pop.scrollTop=0}
function go(n){page=n;pop.close();filter=query='';draw();scrollTo(0,0)}
function heart(id){return btn(s.fav.includes(id)?'♥':'♡',`favorite(${id})`, 'heart '+(s.fav.includes(id)?'saved':'')).replace('<button','<button aria-label="Toggle favorite" aria-pressed="'+s.fav.includes(id)+'"')}
function favorite(id){s.fav=s.fav.includes(id)?s.fav.filter(x=>x!=id):[...s.fav,id];save();draw();if(pop.open)pop.querySelector('.heart').outerHTML=heart(id)}
function card(id,k=-1){
 let r=R[id],batch=k>=0&&schedule().batches.find(x=>x.slots.includes(k)),prev=batch&&batch.slots[0]!==k,b=!!batch
 return `<article><button class="photo" aria-label="Open ${r.name}" onclick="recipe(${id})" style="background-position:${id===-1?0:r.img%3*50}% ${Math.floor(r.img/3)*50}%"></button>${heart(id)}<div class=pad><span class=tag>${types[r.t]}</span>${btn(r.name,'recipe('+id+')','title')}<p>◷ ${r.total} min · ${money(r.cost)} / serving</p><small>${r.cal} kcal · ${r.protein} g protein · ${skills[r.level]}</small>${k<0?'':`<p><small>${r.a} min prep + ${r.c} min cook<br>${b?(prev?'Leftovers':'Prepped ahead'):'Make fresh'} · ${b?finish(r):r.total} min to serve</small></p><div class=row>${btn('Swap','swap('+k+')')}${check('m'+k,'Done')}</div>`}</div></article>`
}
function draw(){
 $('nav').innerHTML=join(tabs.map((x,i)=>btn(x,'go('+i+')',i===page?'on':'')))
 if(!page){main.innerHTML=`<div class=hero><h1>Eat Better.<br>Spend Less.<br><i>Save Time.</i></h1><p>Personalized weekly meal planning designed for busy college students.</p>${btn('Plan My Week <span>→</span>','setup()','primary')}</div><section><div class=bar><h2>Quick Meals</h2>${btn('View all recipes →','go(4)','')}</div><div class="grid home">${join([0,20,40,26].map(i=>card(i)))}</div>${note}</section>`;return}
 main.innerHTML='<section><h2>'+tabs[page]+'</h2><div id=body></div>'+note+'</section>'
 let body=$('#body')
 if(page<=3&&!s.plan.length){body.innerHTML='<p>Start with your schedule, budget and favorite foods.</p>'+btn('Plan My Week','setup()','primary');return}
 if(page===1)body.innerHTML=week()
 if(page===2)body.innerHTML=prepView()
 if(page===3)body.innerHTML=groceries()
 if(page===5)body.innerHTML=pantry()
 if(page===4||page===6){body.innerHTML=`<div class=bar><input type=search aria-label="Search recipes" placeholder="Search recipes or ingredients" value="${esc(query)}" oninput="query=this.value;library()"><select aria-label="Filter recipes" onchange="filter=this.value;library()">${options(['All recipes',...types,'Quick Meals','Fits my preferences'],filter)}</select></div><div class=grid id=results></div>`;library()}
}
const note='<p><small>U.S. measures are approximate. Measure meats and tofu diced, cheese shredded, canned foods drained and pasta dry. Prices, nutrition and times are estimates. Photos illustrate meal styles. Check ingredient labels for allergens.</small></p>'
function library(){
 $('#results').innerHTML=join(R.filter(r=>(page==4||s.fav.includes(r.id))&&(r.name+' '+r.ids.map(j=>F[j][0]).join(' ')).toLowerCase().includes(query.toLowerCase())&&(!filter||filter=='All recipes'||filter==types[r.t]||filter=='Quick Meals'&&r.total<15||filter=='Fits my preferences'&&fits(r,s.p))).map(r=>card(r.id)))||'<p>No matches. Use the heart on a meal to save it to Favorites.</p>'
}
const safety='Refrigerate promptly in shallow containers at 40°F or below within 2 hours (1 hour above 90°F). Use cooked batches within 3 days. Freeze extra cooked portions promptly at 0°F. Thaw overnight in the fridge. Reheat leftovers to 165°F, stirring and checking with a thermometer.'
function recipe(id,n=s.p.people){
 let r=R[id],m=methods[r.method]
 modal(`<h2>${r.name}</h2><div class=row><label>Servings <input id=serv type=number min=1 max=210 value="${n}" oninput="scaleMeal(${id})"></label><div style="position:relative;width:60px;height:60px">${heart(id)}</div></div><p>${r.a} min prep · ${r.c} min cook · ${r.total} min total · ${r.tool||'No cooking appliance'} · ${skills[r.level]}</p><p>${r.cal} kcal · ${r.protein} g protein · ${money(r.cost)} per serving</p><ul id=amount></ul><ol><li>Wash, trim and slice fresh produce. Drain canned items, rinse beans and dice any large pieces of protein. Use fully cooked, ready-to-eat proteins and rice.</li><li>${m[4]}</li><li>${m[5]}</li></ol><h3>Prep & storage</h3><p>${r.c?'Cook as directed, divide into labeled portions. Reheat covered with a splash of water until hot throughout, about 3 minutes.':'Portion ingredients separately up to one day ahead, keeping bread dry and fruit whole. Refrigerate perishables. Assemble cold just before eating. Avoid freezing assembled meals.'}</p><p>${safety}</p><p>Substitution · ${r.t===0&&!['stack','wrap'].includes(r.method)?'Swap fruit or seeds for an equal weight of diced pear.':'Replace the main protein with an equal portion of drained chickpeas or ready-to-eat tofu.'} Recheck allergies and adjust shopping manually.</p>${note}`);scaleMeal(id)
}
// Approximate US teaspoons per serving, keyed by food ID. Scale before formatting.
const volumes = {
  1:19, 6:56, 9:34, 10:48, 11:45, 12:30, 13:32, 14:32, 15:39,
  16:39, 17:12, 19:36, 22:45, 23:42, 25:32, 26:32, 27:6, 28:9,
  29:40, 30:24, 31:9, 32:9, 33:2, 34:24, 35:0.375, 36:4, 37:2
}
function fraction(value) {
  const whole=Math.floor(value)
  const part=['','⅛','¼','⅜','½','⅝','¾','⅞'][Math.round((value-whole)*8)]
  return (whole||'')+part
}
function measure(id, servings) {
  const [,qty,unit]=F[id]
  if (unit==='each'||unit==='slices') return fraction(qty*servings)+' '+unit
  let left=volumes[id]*servings
  if (left%16===0 && left%48!==0) {
    return (Math.floor(left/48)||'')+(left%48===16?'⅓':'⅔')+(left>48?' cups':' cup')
  }
  const parts=[]
  for (const [size,label] of [[48,'cup'],[3,'tablespoon'],[1,'teaspoon']]) {
    const amount=size===48?Math.floor(left/12)/4:size===3?Math.floor(left/3):left
    if (amount) parts.push(fraction(amount)+' '+label+(amount>1?'s':''))
    left-=amount*size
  }
  return parts.join(' + ')
}
function scaleMeal(id){let el=$('#serv'),n=+el.value;$('#amount').innerHTML=n&&el.validity.valid?join(R[id].ids.map(j=>`<li>${measure(j,n)} · ${F[j][0]} — ${money(F[j][3]*n)}</li>`))+'Total '+money(R[id].cost*n):'Choose 1–210 whole servings.'}
function boxes(name,label,items,p=s.p){return `<fieldset><legend>${label}</legend><div class=row>${join(items.map(x=>`<label><input name=${name} type=checkbox value="${x}" ${p[name].includes(x)?'checked':''}> ${x}</label>`))}</div></fieldset>`}
function setup(){
 let p=s.p
 modal(`<h2>Plan My Week</h2><form onsubmit="generate(event)"><div class=grid>${join([['budget','Weekly budget ($)',25,150],['count','Days from Monday',1,7],['people','People',1,30],['minutes','Minutes per prep session',0,600],['daily','Daily cooking limit (min)',0,600]].map(([k,l,a,b])=>`<label>${l}<input required type=number min=${a} max=${b} name=${k} value="${p[k]}"></label>`))}
<label>Experience<select name=skill>${options(skills,p.skill)}</select></label><label>Meal pattern<select name=style>${options(['Variety','Leftovers'],p.style)}</select></label></div>
${boxes('diet','Diet · leave blank for no restrictions',diets)}<small>High-protein means 20 g or more per serving. Use commas to separate foods. Check packaged foods for allergens and cross-contact.</small>
<div class=grid>${join([['allergy','Allergies'],['avoid','Dislikes'],['like','Favorite foods'],['have','Already stocked']].map(([k,l])=>`<label>${l}<input name=${k} value="${esc(p[k])}"></label>`))}</div>
${boxes('gear','Available appliances',appliances)}${boxes('prep','Preferred prep days',days)}${boxes('busy','Busy Day Mode · 5 min per meal',days)}
<div role=alert></div><button class=primary>Generate My Meal Plan</button></form>`)
}
const words=x=>(x||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean)
const groups={milk:[16,17],dairy:[16,17],soy:[12,29,33,36],wheat:[20,21,23],gluten:[20,21,23],egg:[18,21,23],fish:[13],peanut:[27],nut:[27],sesame:[36],shellfish:[],meat:[9,13,14],beans:[10,11],cheese:[17],berries:[1],lactose:[16,17]}
function matches(x){let t=x.replace(/ies$/,'y').replace(/s$/,'');return groups[x]||groups[t]||F.flatMap(([n],j)=>n.toLowerCase().includes(t)&&t?[j]:[])}
function fits(r,p){
 let d=x=>p.diet.includes(x),ban=[...words(p.allergy),...words(p.avoid)].flatMap(matches)
 if(d('Vegan')||d('Vegetarian'))ban.push(9,13,14)
 if(d('Vegan')||d('Dairy-free'))ban.push(16,17)
 if(d('Vegan'))ban.push(18)
 if(d('Gluten-free'))ban.push(20,21,23)
 return !r.ids.some(j=>ban.includes(j))&&(!d('High-protein')||r.protein>=20)&&(!r.tool||p.gear.includes(r.tool))&&skills.indexOf(p.skill)>=r.level&&(!r.ids.some(j=>[25,26].includes(j))||p.gear.includes('Freezer'))
}
function age(j){let d=s.stock[j];return d?Math.round((Date.parse(d)-Date.parse(new Date().toLocaleDateString('sv-SE')))/86400000):Infinity}
function owned(j,p){return j in s.stock?age(j)>=0:words(p.have).some(x=>matches(x).includes(j))}
const cost=(r,p)=>sum(r.ids.map(j=>owned(j,p)?0:F[j][3]))*p.people,finish=r=>r.c?3:2
function schedule(plan=s.plan,p=s.p){
 let batches=[],ahead=new Set(),daily=Array(p.count).fill(0),active=0,wait=0,reheat=0,saved=0
 plan.forEach((id,k)=>{
 let r=R[id],day=Math.floor(k/3),f=finish(r),eligible=p.gear.includes('Refrigerator')&&(!r.c||p.gear.includes('Microwave'))&&r.total>f
 let start=day-1
 while(start>=day-7&&!p.prep.includes(days[(start+7)%7]))start--
 let frozen=day-start>3
 let ok=eligible&&start>=day-7&&(r.c?(!frozen||p.gear.includes('Freezer')):day-start===1)
 let batch=batches.find(b=>b.start===start&&b.id===id)
 if(ok&&(batch||sum(batches.filter(b=>b.start===start).map(b=>R[b.id].total))+r.total<=p.minutes)){
 if(!batch){batch={id,start,slots:[]};batches.push(batch);active+=r.a+r.h;wait+=r.c-r.h}
 else saved+=r.total
 batch.slots.push(k);ahead.add(k);daily[day]+=f;reheat+=f
 }else{daily[day]+=r.total;active+=r.a+r.h;wait+=r.c-r.h}
 })
 return {batches,ahead,daily,active,wait,reheat,saved:Math.max(0,saved-reheat),prep:sum(batches.map(b=>R[b.id].total))}
}
function valid(plan,p){
 let t=schedule(plan,p)
 return t.daily.every(x=>x<=p.daily)&&plan.every((id,k)=>!p.busy.includes(days[Math.floor(k/3)])||t.ahead.has(k)||R[id].total<=5)
}
function generate(e){
 e?.preventDefault()
 let p={...s.p}
 if(e){let data=new FormData(e.target);for(let [k,v] of data)p[k]=typeof s.p[k]=='number'?+v:v
 for(let k of ['gear','diet','prep','busy'])p[k]=data.getAll(k)}
 function fail(msg){if(e)$('[role=alert]').textContent=msg;else modal('<h2>Plan unchanged</h2>'+msg)}
 if(words(p.allergy).some(x=>!matches(x).length&&x!='shellfish'))return fail('Unrecognized allergy. Use a specific ingredient name or a common allergen such as milk, egg or wheat.')
 let pool=R.filter(r=>fits(r,p)),best,score=-Infinity,likes=words(p.like).flatMap(matches)
 if(types.some((_,t)=>!pool.some(r=>r.t==t)))return fail('No complete day matches your dietary, allergy and equipment settings. Review the filters or available appliances.')
 for(let attempt=0;attempt<65;attempt++){
 let plan=[],used=new Set(),total=0,value=0
 for(let k=0;k<3*p.count;k++){
 let choices=pool.filter(r=>r.t===k%3).map(r=>{
 let rank=sum(r.ids.map(j=>(likes.includes(j)?4:0)+(owned(j,p)?age(j)<=3?7:3:0)+(used.has(j)?.38:0)))+(plan.includes(r.id)?p.style=='Variety'?-6:4:0)+Math.random()*4-(s.plan[k]===r.id?2:0)
 return {r,rank,weight:attempt===0?-cost(r,p):rank-cost(r,p)*attempt/25}
 }).sort((a,b)=>b.weight-a.weight)
 let pick=choices.find(({r})=>total+cost(r,p)<=p.budget+.00001&&valid([...plan,r.id],p))
 if(!pick)break
 plan.push(pick.r.id);total+=cost(pick.r,p);value+=pick.rank;pick.r.ids.forEach(j=>used.add(j))
 }
 if(plan.length==3*p.count&&value>score){best=plan;score=value}
 }
 if(!best)return fail('Could not fit the full plan within your budget and time limits. Try fewer days, more cooking time or a higher budget.')
 s.p=p;s.plan=best;s.ticks={};save();go(1)
}
function swap(k){
 let choices=R.filter(r=>r.t===k%3&&r.id!==s.plan[k]&&fits(r,s.p)).filter(r=>{let a=s.plan.slice();a[k]=r.id;return valid(a,s.p)&&totalCost(a)<=s.p.budget+.00001})
 modal('<h2>Swap '+types[k%3]+'</h2>'+ (join(choices.map(r=>'<p>'+btn(r.name+' · '+r.total+' min · '+money(r.cost),'replaceMeal('+k+','+r.id+')')+'</p>'))||'No other meal fits the current settings.'))
}
function replaceMeal(k,id){s.plan[k]=id;delete s.ticks['m'+k];resetLists();pop.close()}
function resetLists(){for(let k in s.ticks)if(!k.startsWith('m'))delete s.ticks[k];save();draw()}
function check(key,label){return `<label class="${s.ticks[key]?'done':''}"><input type=checkbox ${s.ticks[key]?'checked':''} onchange="s.ticks['${key}']=this.checked;save();draw()"> ${label}</label>`}
function totalCost(plan=s.plan){return sum(plan.map(i=>cost(R[i],s.p)))}
function week(){
 let t=schedule(),p=s.p,c=totalCost(),n=s.plan.length
 return `<div class=bar>${btn('Edit preferences','setup()')}${btn('Regenerate week','generate()','primary')}</div><div class=box><div class=bar><h3>${money(c)} of ${money(p.budget)}</h3><strong>${money(p.budget-c)} remaining</strong></div><progress max="${p.budget}" value="${c}"></progress><div class=grid>${join([[n,'meals planned'],[money(c/n/p.people),'per serving'],[t.prep,'min in prep sessions'],[t.active,'min active prep & cooking'],[t.wait,'min unattended'],[t.reheat,'min reheating or assembly'],[Math.round(sum(t.daily)/p.count),'min/day outside prep'],[t.saved,'min saved'],[t.ahead.size,'prepared ahead']].map(([v,l])=>`<div><span class=metric>${v}</span>${l}</div>`))}</div></div><p>Prep sessions are included in active and unattended time. Estimates assume one batch fits your equipment.</p>${join(days.map((d,i)=>`<div class=bar style="margin-top:28px"><h3>${d}</h3>${i<p.count?(p.busy.includes(d)?'Busy · ':'')+t.daily[i]+' min outside prep':'Off'}</div><div class="grid week">${join(s.plan.slice(i*3,i*3+3).map((id,j)=>card(id,i*3+j)))}</div>`))}`
}
function prepView(){
 let t=schedule(),starts=[...new Set(t.batches.map(b=>b.start))].sort((a,b)=>a-b)
 return `<form onsubmit="changePrep(event)">${boxes('prep','Meal prep days',days)}<button class=primary>Generate schedule</button><p role=alert></p></form><p>${t.prep} minutes estimated · ${t.ahead.size} meals ahead. Sessions cover the following days.</p>`+join(starts.map(start=>{
 let m=0,bs=t.batches.filter(b=>b.start===start),all=bs.flatMap(b=>R[b.id].ids),shared=[...new Set(all.filter((j,i)=>all.indexOf(j)!=i))]
 return '<div class=box><h3>'+days[(start+7)%7]+(start<0?' before plan':'')+' · '+sum(bs.map(b=>R[b.id].total))+' min</h3><p>Wash produce together. '+(shared.length?'Measure shared ingredients once — '+shared.map(j=>F[j][0]).join(', ')+'. ':'')+'Reuse a clean bowl. Label containers while food cooks.</p>'+join(bs.map(b=>{
 let r=R[b.id],a=m;m+=r.total
 return check('p'+start+'_'+b.id,a+'–'+m+' min · '+(r.c?'Cook ':'Portion components for ')+r.name+' × '+b.slots.length*s.p.people)+btn('Recipe','recipe('+r.id+','+b.slots.length*s.p.people+')')+'<p>'+b.slots.map(k=>{let d=Math.floor(k/3);return days[d]+(d-start>3?' — freeze now, move to fridge '+days[d-1]+' evening':' — refrigerate')}).join('<br>')+'</p>'
 }))+'</div>'
 }))+(t.ahead.size<s.plan.length?'<p>Make remaining meals fresh. Add Wednesday for a midweek session. Advance prep needs refrigeration and hot batches need a microwave.</p>':'')+'<p>'+safety+'</p>'
}
function changePrep(e){e.preventDefault();let p={...s.p,prep:new FormData(e.target).getAll('prep')};if(!valid(s.plan,p))return $('[role=alert]').textContent='These days would exceed your cooking limits. Try another day.';s.p=p;resetLists()}
function groceries(){
 let counts={};s.plan.forEach(i=>R[i].ids.forEach(j=>counts[j]=(counts[j]||0)+s.p.people))
 return '<div class=bar><h3>Estimated total · '+money(totalCost())+'</h3>'+btn('Print list','window.print()')+'</div><p class=noprint>Choose “Have it” to move the full quantity to My Pantry.</p>'+join(['Fruits and vegetables','Meat and protein','Dairy and eggs','Grains and bread','Frozen foods','Pantry items','Seasonings and sauces'].map((name,i)=>{
 let rows=join(Object.keys(counts).filter(j=>F[j][6]==i&&!owned(+j,s.p)).map(j=>{
 let [n,,,c]=F[j];return '<div class=bar>'+check('g'+j,n+' · '+measure(j,counts[j]))+'<div>'+money(c*counts[j])+' '+btn('Have it','stock('+j+')')+'</div></div>'
 }));return rows?'<div class=box><h3>'+name+'</h3>'+rows+'</div>':''
 }))+'<p>Stocked items are excluded. Prices reflect quantities used, excluding package rounding.</p>'
}
function stock(j,date=''){s.stock[j]=date;delete s.ticks['g'+j];save();draw()}
function removeItem(j){delete s.stock[j];save();draw()}
function pantry(){
 let stocked=Object.keys(s.stock).map(Number).sort((a,b)=>age(a)-age(b))
 let matches=R.filter(r=>fits(r,s.p)&&r.ids.some(j=>owned(j,s.p))).sort((a,b)=>Math.min(...a.ids.map(j=>age(j)<0?Infinity:age(j)))-Math.min(...b.ids.map(j=>age(j)<0?Infinity:age(j))))
 return `<p>Choose an ingredient and optional use-by date. Stock covers the full weekly quantity.</p><form class=row onsubmit="event.preventDefault();stock(+this.food.value,this.exp.value)"><select aria-label="Ingredient" name=food>${join(F.map(([n],j)=>`<option value=${j}>${n}</option>`).sort((a,b)=>a.split('>')[1].localeCompare(b.split('>')[1])))}</select><label>Use by <input type=date name=exp></label><button class=primary>Add / update</button></form>${s.p.have?'<p>Also stocked in preferences · '+esc(s.p.have)+btn('Edit','setup()')+'</p>':''}${join(stocked.map(j=>`<div class="bar box">${F[j][0]} <span class="${age(j)<=3?'warn':''}">${age(j)<0?'Expired · excluded':age(j)<=3?'Use soon':''} ${s.stock[j]}</span>${btn('Remove','removeItem('+j+')')}</div>`))}<h3 style="margin-top:30px">Cook from your pantry</h3><div class=grid>${join(matches.map(r=>card(r.id)))||'Add ingredients to see matching recipes.'}</div>`
}
