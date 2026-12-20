const $=s=>document.querySelector(s), main=$('main'),pop=$('dialog')
const tabs=['Home','My Meal Plan','Meal Prep','Grocery List','Recipe Library','My Pantry','Favorites'], days='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '),types=['Breakfast','Lunch','Dinner'],appliances=['Microwave','Oven','Stovetop','Air fryer','Blender','Refrigerator','Freezer'], diets=['Vegetarian','Vegan','High-protein','Gluten-free','Dairy-free'],skills=['Beginner','Intermediate','Advanced']
let s=JSON.parse(localStorage.getItem('campus')||'null')||{p:{budget:75,count:7,people:1,diet:[],gear:appliances,busy:[],prep:['Sunday'],minutes:90,daily:45,skill:skills[0],style:'Variety'},fav:[],plan:[],stock:{},ticks:{}}
s.sweets ??= {}
let F,R,page=0,filter='',query=''
const save=()=>localStorage.setItem('campus',JSON.stringify(s)),money=n=>'$'+n.toFixed(2),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),join=a=>a.join(''),sum=a=>a.reduce((x,y)=>x+y,0),btn=(label,fn,c='soft')=>`<button class="${c}" onclick="${fn}">${label}</button>`, options=(a,v)=>join(a.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`))
const methods={
bites:[10,22,0,'Oven'], blend:[4,0,0,'Blender'], cakes:[5,10,9,'Stovetop'],
grill:[4,6,5,'Stovetop'], hash:[5,16,7,'Stovetop'], spud:[4,10,2,'Microwave'],
eggs:[3,5,5,'Stovetop'], soup:[5,10,4,'Stovetop'], noodle:[5,15,4,'Stovetop'],
fried:[4,12,10,'Stovetop'], bake:[12,22,0,'Oven'], pizza:[7,13,0,'Oven'],
layer:[4,0,0,''],stack:[5,0,0,''],wrap:[5,0,0,''],toss:[5,0,0,''],
heat:[4,8,1,'Microwave'],pasta:[5,14,3,'Stovetop'],pan:[5,10,8,'Stovetop']}
fetch('recipes.json?v=8').then(x=>x.json()).then(([foods,recipes])=>{
 F=foods;R=recipes.map((r,id)=>{
 let [a,c,h,tool]=r.timing||methods[r.method],val=i=>sum(r.ids.map(j=>F[j][i]))
 return {...r,id,a,c,h,tool,total:a+c+(r.wait||0),cost:val(3),cal:val(4),protein:val(5),level:r.method=='pan'?1:0}
 })
 if(!s.libraryVersion){
   const retired=[0,1,2,3,4,5,6,7,9,11,12]
   delete s.stock[19]
   s.fav=s.fav.filter(i=>!retired.includes(i))
   if(s.plan.some(i=>retired.includes(i))){s.plan=[];s.ticks={};s.refreshPlan=true}
   s.libraryVersion=3;save()
 }
 if(s.libraryVersion<6){
   const changed=[11, 19, 27, 29, 31, 33, 34, 35, 41, 44, 48, 52, 56, 58, 59, 63, 32, 22, 28, 39, 55]
   for(const id of [12,13,15])delete s.stock[id]
   s.fav=s.fav.filter(i=>!changed.includes(i))
   if(s.plan.some(i=>changed.includes(i))){s.plan=[];s.sweets={};s.ticks={};s.refreshPlan=true}
   s.libraryVersion=6;save()
 }
 if(s.libraryVersion<7){
   delete s.stock[28]
   delete s.ticks.g28
   s.p.have=words(s.p.have).filter(x=>!/(sunflower|tuna|lentil)/i.test(x)).join(', ')
   if(s.plan.some(i=>[3,8,9,30].includes(i))){
     delete s.ticks.g50
     if(s.plan.some(i=>!fits(R[i],s.p))||totalCost()>s.p.budget+.00001){
       s.plan=[];s.sweets={};s.ticks={};s.refreshPlan=true
     }
   }
   s.libraryVersion=7;save()
 }
 if(s.libraryVersion<8){
   const selected=[...s.plan,...Object.values(s.sweets)]
   if(selected.some(i=>!fits(R[i],s.p))||totalCost()>s.p.budget+.00001){
     s.plan=[];s.sweets={};s.ticks={};s.refreshPlan=true
   }
   s.libraryVersion=8;save()
 }
 go(0)
}).catch(e=>{main.textContent='Could not load Campus Kitchen. Serve this folder over HTTP and refresh.';console.error(e)})
function modal(html){pop.innerHTML=btn('×','pop.close()','close')+html;pop.querySelector('button').ariaLabel='Close';if(!pop.open)pop.showModal();pop.scrollTop=0}
function go(n){page=n;pop.close();filter=query='';draw();scrollTo(0,0)}
function heart(id){return btn(s.fav.includes(id)?'♥':'♡',`favorite(${id})`, 'heart '+(s.fav.includes(id)?'saved':'')).replace('<button','<button aria-label="Toggle favorite" aria-pressed="'+s.fav.includes(id)+'"')}
function favorite(id){s.fav=s.fav.includes(id)?s.fav.filter(x=>x!=id):[...s.fav,id];save();draw();if(pop.open)pop.querySelector('.heart').outerHTML=heart(id)}
function dishImage(r,detail=false){
 if(r.img>=99&&r.img<107){
 const i=(r.img-99)%4,y=detail?15:23
 return `<span class="dish ${detail?'fullDish':''}" role="img" aria-label="${r.name}" style="background-image:url(photos/set-${r.img>=103?12:11}.jpg);background-size:204% auto;background-position:${i%2?99:1}% ${i<2?y:100-y}%"></span>`
 }
 const col=r.img%3,row=Math.floor(r.img/3)%3
 const pos=detail?[4.19,50,95.81]:[6.52,50,93.48]
 return `<span class="dish ${detail?'fullDish':''}" role="img" aria-label="${r.name}" style="background-image:url(photos/set-${Math.floor(r.img/9)}.jpg);background-position:${[0.6,50,99.4][col]}% ${pos[row]}%"></span>`
}
function card(id,k=-1){
 let r=R[id],batch=k>=0&&schedule().batches.find(x=>x.slots.includes(k)),prev=batch&&batch.slots[0]!==k,b=!!batch
 return `<article><button class="photo" aria-label="Open ${r.name}" onclick="recipe(${id})">${dishImage(r)}</button>${heart(id)}<div class=pad><span class=tag>${(types[r.t]||'Desserts')}</span>${btn(r.name,'recipe('+id+')','title')}<p>◷ ${r.total} min · ${money(r.cost)} / serving</p><small>${r.cal} kcal · ${r.protein} g protein · ${skills[r.level]}</small>${k<0?'':`<p><small>${r.a} min prep + ${r.c} min cook<br>${b?(prev?'Leftovers':'Prepped ahead'):'Make fresh'} · ${b?finish(r):r.total} min to serve</small></p><div class=row>${btn('Swap','swap('+k+')')}${check('m'+k,'Done')}</div>`}</div></article>`
}
function draw(){
 $('nav').innerHTML=join(tabs.map((x,i)=>btn(x,'go('+i+')',i===page?'on':'')))
 if(!page){main.innerHTML=`<div class=hero><h1>Eat Better.<br>Spend Less.<br><i>Save Time.</i></h1><p>Personalized weekly meal planning designed for busy college students.</p>${btn('Plan My Week <span>→</span>','setup()','primary')}</div><section><div class=bar><h2>Quick Meals</h2>${btn('View all recipes →','go(4)','')}</div><div class="grid home">${join([1,20,40,26].map(i=>card(i)))}</div>${note}</section>`;return}
 main.innerHTML='<section><h2>'+tabs[page]+'</h2><div id=body></div>'+note+'</section>'
 let body=$('#body')
 if(page<=3&&!s.plan.length){body.innerHTML='<p>'+(s.refreshPlan?'Recipes changed and your previous plan needs an update. Generate a fresh plan with your saved preferences.':'Start with your schedule, budget and favorite foods.')+'</p>'+btn('Plan My Week','setup()','primary');return}
 if(page===1)body.innerHTML=week()
 if(page===2)body.innerHTML=prepView()
 if(page===3)body.innerHTML=groceries()
 if(page===5)body.innerHTML=pantry()
 if(page===4||page===6){body.innerHTML=`<div class=bar><input type=search aria-label="Search recipes" placeholder="Search recipes or ingredients" value="${esc(query)}" oninput="query=this.value;library()"><select aria-label="Filter recipes" onchange="filter=this.value;library()">${options(['All recipes',...types,'Desserts','Salads','Bento Boxes','Pickles','Quick Meals','Fits my preferences'],filter)}</select></div><div class="row collections">${join(['Salads','Bento Boxes','Pickles'].map(x=>btn(x,`filter='${x}';query='';draw()`)))}</div><div class=grid id=results></div>`;library()}
}
const note='<p><small>U.S. measures are approximate. Wash fresh produce before preparing. Use fully cooked meats. Measure meats diced, cheese shredded, canned foods drained and pasta dry. Prices, nutrition and times are estimates. Images are AI-generated serving suggestions. Check ingredient labels for allergens.</small></p>'
function library(){
 $('#results').innerHTML=join(R.filter(r=>(page==4||s.fav.includes(r.id))&&(r.name+' '+(r.bento?'bento box ':'')+(r.ids.includes(96)?'pickles ':'')+r.ids.map(j=>F[j][0]).join(' ')).toLowerCase().includes(query.toLowerCase())&&(!filter||filter=='All recipes'||filter==(types[r.t]||'Desserts')||filter=='Salads'&&r.salad||filter=='Bento Boxes'&&r.bento||filter=='Pickles'&&r.ids.includes(96)||filter=='Quick Meals'&&r.total<15||filter=='Fits my preferences'&&fits(r,s.p))).map(r=>card(r.id)))||'<p>No matches. Use the heart on a meal to save it to Favorites.</p>'
}
const safety='Refrigerate promptly in shallow containers at 40°F or below within 2 hours (1 hour above 90°F). Use cooked batches within 3 days. Freeze extra cooked portions promptly at 0°F. Thaw overnight in the fridge. Reheat leftovers to 165°F, stirring and checking with a thermometer.'
function recipe(id,n=s.p.people){
 let r=R[id]
 const prep=r.storage|| (r.method==='blend'?'Chill the liquid and wash produce ahead. Keep the banana whole until blending. Blend fresh and drink immediately.':id===31?'Cool pasta promptly, refrigerate in a sealed container and add basil just before serving. Enjoy cold within one day. Avoid freezing the dressed salad.':r.c?'Divide into single servings in shallow containers. Label with the cooking date. Reheat one portion at a time in a vented microwave-safe dish, checking every 30 seconds until 165°F throughout.': 'Prepare components up to a day ahead. Keep wet fillings separate from dry ingredients, refrigerate perishables and assemble just before serving. Avoid freezing assembled meals.')
 const pairing=r.drinks?`<div class="box drinks"><h3>Drinks with dinner</h3><ul>${join(r.drinks.map(d=>'<li>'+d+'</li>'))}</ul><small>Optional, per person. Drinks are separate from grocery and nutrition totals. Check ingredients for allergens.</small></div>`:''
 
 modal(`<h2>${r.name}</h2>${dishImage(r,true)}<div class=row><label>Servings <input id=serv type=number min=1 max=210 value="${n}" oninput="scaleMeal(${id})"></label><div style="position:relative;width:60px;height:60px">${heart(id)}</div></div><p>${r.a} min prep · ${r.c} min cook · ${r.total} min total · ${r.wait?r.wait+' min chill · ':''}${id===78?'Freezer + ':''}${r.tool||'No cooking appliance'} · ${skills[r.level]}</p><p>${r.cal} kcal · ${r.protein} g protein · ${money(r.cost)} per serving</p><h3>Ingredients</h3><small>New seasonings are in bold. Start with less and adjust to taste.</small><ul id=amount></ul><h3>Directions</h3><ol>${join(r.steps.map(step=>'<li>'+step+'</li>'))}</ol><aside class="cookTip"><strong>Kitchen tip</strong><br>${r.tip}</aside>${pairing}<h3>Prep & storage</h3><p>${prep}</p><p>${safety}</p><h3>Ingredient swap</h3><p>${r.swap} Recheck allergies and adjust shopping manually.</p>${r.bloor?'<p>Adapted from <a href="https://thegirlonbloor.com/healthy-bento-lunch-box-recipes-5-ways/" target="_blank" rel="noopener">The Girl on Bloor’s bento box ideas</a>.</p>':r.source?'<p>Inspired by <a href="https://ohsweetbasil.com/easy-college-meals/" target="_blank" rel="noopener">Oh Sweet Basil’s easy college meals</a>.</p>':''}${note}`);scaleMeal(id)
}
// Approximate US teaspoons per serving, keyed by food ID. Scale before formatting.
const volumes = {
  1:19, 6:56, 9:34, 10:48, 11:45, 12:30, 13:48, 14:32, 15:24,
  16:39, 17:12, 19:36, 22:45, 23:42, 25:32, 26:32, 27:6, 28:6,
  29:40, 30:24, 31:9, 32:9, 33:2, 34:24, 35:0.375, 36:4, 37:2,38:24,42:24,43:1,44:48,45:24,46:6,47:24,48:0.5,49:3,50:24,51:24,52:6,53:3,54:6,55:6,56:3,59:16,60:3,61:3,63:1,64:36,65:24,66:24,67:24,68:48,70:0.25,71:48,92:24,93:12,94:9,95:24,97:12,98:24,99:24
}
function fraction(value) {
  const whole=Math.floor(value)
  const part=['','⅛','¼','⅜','½','⅝','¾','⅞'][Math.round((value-whole)*8)]
  return (whole||'')+part
}
function measure(id, servings) {
  const [,qty,unit]=F[id]
  if (unit==='each'||unit==='slices') return fraction(qty*servings)+' '+unit
  let left=(unit==='tsp'?qty:volumes[id])*servings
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
function scaleMeal(id){let el=$('#serv'),n=+el.value;$('#amount').innerHTML=n&&el.validity.valid?join(R[id].ids.map(j=>`<li>${measure(j,n)} · ${R[id].seasoning.includes(j)?`<strong>${F[j][0]}</strong>`:F[j][0]} — ${money(F[j][3]*n)}</li>`))+'Total '+money(R[id].cost*n):'Choose 1–210 whole servings.'}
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
const groups={dill:[82,96],pickle:[96],garlic:[48,69,92],oat:[],oats:[],milk:[16,17,38,46,47,54,55,61,65,71,73,92,93,100],dairy:[16,17,38,46,47,54,55,61,65,71,73,92,93,100],soy:[29,33,36,61],wheat:[12,20,21,23,41,45,58,64,68,71,73,92,99,100,101],gluten:[12,20,21,23,41,45,58,64,68,71,73,92,99,100,101],egg:[18,19,21,23,61,64,68,73,100],fish:[],beef:[15,73,97,99,101],pork:[72,97,99],chicken:[9],pasta:[23,64,68],lettuce:[13],peanut:[27],nut:[27,46],sesame:[36,59,100],shellfish:[],meat:[9,14,15,72,73,97,99,101],beans:[10,11,66],cheese:[17,38,46,47,55,93],berries:[1,50],lactose:[16,17,38,46,47,54,55,61,65,71,73,92,93,100]}
function matches(x){let t=x.replace(/ies$/,'y').replace(/s$/,'');return groups[x]||groups[t]||F.flatMap(([n],j)=>n.toLowerCase().includes(t)&&t?[j]:[])}
function fits(r,p){
 let d=x=>p.diet.includes(x),ban=[...words(p.allergy),...words(p.avoid)].flatMap(matches)
 if(d('Vegan')||d('Vegetarian'))ban.push(9,14,15,72,73,97,99,101)
 if(d('Vegan')||d('Dairy-free'))ban.push(16,17,38,46,47,54,55,61,65,71,73,92,93,100)
 if(d('Vegan'))ban.push(18,19,12)
 if(d('Gluten-free'))ban.push(12,20,21,23,41,45,58,64,68,71,73,92,99,100,101)
 return (r.id!==78||p.gear.includes('Freezer'))&&!r.ids.some(j=>ban.includes(j))&&(r.t===3||!d('High-protein')||r.protein>=20)&&(!r.tool||p.gear.includes(r.tool))&&skills.indexOf(p.skill)>=r.level&&(!r.ids.some(j=>[25,26].includes(j))||p.gear.includes('Freezer'))
}
function age(j){let d=s.stock[j];return d?Math.round((Date.parse(d)-Date.parse(new Date().toLocaleDateString('sv-SE')))/86400000):Infinity}
function owned(j,p){return j in s.stock?age(j)>=0:words(p.have).some(x=>matches(x).includes(j))}
const cost=(r,p)=>sum(r.ids.map(j=>owned(j,p)?0:F[j][3]))*p.people,finish=r=>r.c?3:2
function schedule(plan=s.plan,p=s.p){
 let batches=[],ahead=new Set(),daily=Array(p.count).fill(0),active=0,wait=0,reheat=0,saved=0
 plan.forEach((id,k)=>{
 let r=R[id],day=Math.floor(k/3),f=finish(r),eligible=![31,28,32,48,84,87,96].includes(id)&&r.method!=="blend"&&p.gear.includes('Refrigerator')&&(!r.c||p.gear.includes('Microwave'))&&r.total>f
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
 return t.daily.every((x,i)=>x+(p===s.p&&s.sweets[i]!=null?R[s.sweets[i]].a+R[s.sweets[i]].c:0)<=p.daily)&&plan.every((id,k)=>!p.busy.includes(days[Math.floor(k/3)])||t.ahead.has(k)||R[id].total<=5)
}
function generate(e){
 e?.preventDefault()
 let p={...s.p}
 if(e){let data=new FormData(e.target);for(let [k,v] of data)p[k]=typeof s.p[k]=='number'?+v:v
 for(let k of ['gear','diet','prep','busy'])p[k]=data.getAll(k)}
 function fail(msg){if(e)$('[role=alert]').textContent=msg;else modal('<h2>Plan unchanged</h2>'+msg)}
 if(words(p.allergy).some(x=>!matches(x).length&&!['shellfish','fish','oat','oats','tofu','tuna','lentil','lentils','sunflower','sunflower seeds','sunflower seed','sunflower seed butter'].includes(x)))return fail('Unrecognized allergy. Use a specific ingredient name or a common allergen such as milk, egg or wheat.')
 let pool=R.filter(r=>fits(r,p)),best,score=-Infinity,likes=words(p.like).flatMap(matches)
 if(types.some((_,t)=>!pool.some(r=>r.t==t)))return fail('No complete day matches your dietary, allergy and equipment settings. Review the filters or available appliances.')
 const minimum=types.map((_,t)=>Math.min(...pool.filter(r=>r.t===t).map(r=>cost(r,p))))
 const reserve=[...Array(3*p.count+1)].fill(0)
 for(let k=3*p.count-1;k>=0;k--)reserve[k]=reserve[k+1]+minimum[k%3]
 for(let attempt=0;attempt<65;attempt++){
 let plan=[],used=new Set(),total=0,value=0
 for(let k=0;k<3*p.count;k++){
 let choices=pool.filter(r=>r.t===k%3).map(r=>{
 let rank=sum(r.ids.map(j=>(likes.includes(j)?4:0)+(owned(j,p)?age(j)<=3?7:3:0)+(used.has(j)?.38:0)))+(plan.includes(r.id)?p.style=='Variety'?-14:4:0)-(p.style=='Variety'?plan.filter(i=>R[i].t===r.t&&R[i].method===r.method).length*2:0)+Math.random()*4-(s.plan[k]===r.id?2:0)
 return {r,rank,weight:attempt===0?-cost(r,p):rank-cost(r,p)*attempt/5}
 }).sort((a,b)=>b.weight-a.weight)
 let pick=choices.find(({r})=>total+cost(r,p)+reserve[k+1]<=p.budget+.00001&&valid([...plan,r.id],p))
 if(!pick)break
 plan.push(pick.r.id);total+=cost(pick.r,p);value+=pick.rank;pick.r.ids.forEach(j=>used.add(j))
 }
 if(plan.length==3*p.count&&value>score){best=plan;score=value}
 }
 if(!best)return fail('Could not fit the full plan within your budget and time limits. Try fewer days, more cooking time or a higher budget.')
 s.refreshPlan=false;s.p=p;s.sweets={};s.plan=best;s.ticks={};save();go(1)
}
function swap(k){
 let choices=R.filter(r=>r.t===k%3&&r.id!==s.plan[k]&&fits(r,s.p)).filter(r=>{let a=s.plan.slice();a[k]=r.id;return valid(a,s.p)&&totalCost(a)<=s.p.budget+.00001})
 modal('<h2>Swap '+types[k%3]+'</h2>'+ (join(choices.map(r=>'<p>'+btn(r.name+' · '+r.total+' min · '+money(r.cost),'replaceMeal('+k+','+r.id+')')+'</p>'))||'No other meal fits the current settings.'))
}
function replaceMeal(k,id){s.plan[k]=id;delete s.ticks['m'+k];resetLists();pop.close()}
function resetLists(){for(let k in s.ticks)if(!k.startsWith('m'))delete s.ticks[k];save();draw()}
function check(key,label){return `<label class="${s.ticks[key]?'done':''}"><input type=checkbox ${s.ticks[key]?'checked':''} onchange="s.ticks['${key}']=this.checked;save();draw()"> ${label}</label>`}
function totalCost(plan=s.plan){return sum([...plan,...Object.values(s.sweets)].map(i=>cost(R[i],s.p)))}
function dessertRow(i){
 const id=s.sweets[i]
 return '<div class="row box">'+(id==null?btn('+ Add dessert','chooseSweet('+i+')'):btn(R[id].name,'recipe('+id+')')+check('mDessert'+i,'Done')+btn('Change','chooseSweet('+i+')')+btn('Remove','setSweet('+i+')'))+'</div>'
}
function chooseSweet(i){
 const base=totalCost()-(s.sweets[i]==null?0:cost(R[s.sweets[i]],s.p))
 const list=R.filter(r=>r.t===3&&fits(r,s.p)&&base+cost(r,s.p)<=s.p.budget+.00001&&r.a+r.c+schedule().daily[i]<=s.p.daily&&(!s.p.busy.includes(days[i])||r.a+r.c<=5))
 modal('<h2>'+days[i]+' dessert</h2><p>Optional treats follow your budget, allergies and equipment. The protein target applies to meals only. Allow extra time for chilling.</p>'+ (join(list.map(r=>'<p>'+btn(r.name+' · '+money(cost(r,s.p))+' · '+r.total+' min','setSweet('+i+','+r.id+')')+'</p>'))||'No dessert fits the remaining budget and time with these preferences.'))
}
function setSweet(i,id){
 if(id==null)delete s.sweets[i];else s.sweets[i]=id
 delete s.ticks['mDessert'+i];pop.close();resetLists()
}
function week(){
 let t=schedule(),p=s.p,c=totalCost(),n=s.plan.length+Object.keys(s.sweets).length
 for(const [i,id] of Object.entries(s.sweets)){const r=R[id];t.daily[i]+=r.a+r.c;t.active+=r.a;t.wait+=r.c}
 return `<div class=bar>${btn('Edit preferences','setup()')}${btn('Regenerate week','generate()','primary')}</div><div class=box><div class=bar><h3>${money(c)} of ${money(p.budget)}</h3><strong>${money(p.budget-c)} remaining</strong></div><progress max="${p.budget}" value="${c}"></progress><div class=grid>${join([[n,'meals & desserts'],[money(c/n/p.people),'per serving'],[t.prep,'min in prep sessions'],[t.active,'min active prep & cooking'],[t.wait,'min unattended'],[t.reheat,'min reheating or assembly'],[Math.round(sum(t.daily)/p.count),'min/day outside prep'],[t.saved,'min saved'],[t.ahead.size,'prepared ahead']].map(([v,l])=>`<div><span class=metric>${v}</span>${l}</div>`))}</div></div><p>Prep sessions are included in active and unattended time. Desserts are optional. Chilling time is separate. Regenerating clears dessert selections.</p>${join(days.map((d,i)=>`<div class=bar style="margin-top:28px"><h3>${d}</h3>${i<p.count?(p.busy.includes(d)?'Busy · ':'')+t.daily[i]+' min outside prep':'Off'}</div><div class="grid week">${join(s.plan.slice(i*3,i*3+3).map((id,j)=>card(id,i*3+j)))}</div>${i<p.count?dessertRow(i):''}`))}`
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
 let counts={};[...s.plan,...Object.values(s.sweets)].forEach(i=>R[i].ids.forEach(j=>counts[j]=(counts[j]||0)+s.p.people))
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
