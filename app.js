let tabTouched=false
const $ = id => document.getElementById(id)
const chapters = ['Birds','Water','KAPMI work','All together']
const colors = ['#b63767','#196ba1','#26744e','#174b40']
const tints = ['#fce9ef','#e2f3ff','#e2f4e8']
const shapes = [
'M3 19l4-7 5-6a4 4 0 0 1 8 1l3 2-4 1q-1 9-10 9H3Zm3-1 7-6m4-5h.1M10 19l-1 3m5-4v4',
'M2 7q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 17q2-3 5 0t5 0 5 0 5 0',
'M15 21v-2a6 6 0 0 0-12 0v2M9 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M16 4q6 3 0 7m1 3q5 1 5 7',
'M2 7l10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5']
const icon = i => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[i]}"/></svg>`
const style = i => `style="--ink:${colors[i]};--tint:${tints[i]}"`
const dateLabel = date => new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const day = 86400000
const dayIndex = date => Date.parse(date) / day
const iso = index => new Date(index * day).toISOString().slice(0,10)
const archiveStart = '2014-07-12'
const archiveEnd = '2026-12-17'
const compact = date => +date.replaceAll('-', '')
const fromCompact = date => String(date).replace(/^(....)(..)(..)$/, '$1-$2-$3')
const monthLabel = month => new Date(month+'-01T12:00:00').toLocaleDateString('en-GB',{month:'short',year:'numeric'})
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char])
const number = value => value.toLocaleString('en-IN')
const latest = observations.at(-1)
const clearer = (current,next) => !current || next.clear>current.clear || (next.clear===current.clear&&next.date>current.date)?next:current
const clearest = readings => readings.reduce(clearer,null)
const bestArchive = clearest(observations)
const scenes = [...observations, ...cloudyScenes.map(scene=>({...scene,cloudy:true}))].sort((a,b)=>a.date.localeCompare(b.date))
const years = Array.from({length:13}, (_,i)=>String(2014+i))
const defaults = [[true,false,false,false,false],[false,true,false,false,false],[false,false,true,false,true],[true,true,true,false,false]]
const layerOptions=[
 {name:'Bird sightings',color:colors[0],chapters:[0,3]},
 {name:'Hyacinth estimate',color:'#1e7828',chapters:[1,3]},
 {name:'Simulated work',color:colors[2],chapters:[3]},
 {name:'Open water',color:'#3c96dc',chapters:[0,1,3]},
 {name:'Work photos',color:colors[2],chapters:[2]}
]
const workCategories=new Map(activities.map(({k,title,color})=>[k,{title,color}]))
const visibleWorkCategories=new Set(workCategories.keys())
let boundaryVisible=true
let chapter=0, start=archiveStart, end=archiveEnd
let layers=[...defaults[0]], pickedScene=bestArchive
let mapView='dated'
let zoom=1, dx=0, dy=0, drag
const map=$('map')
const world=$('world')
$('outline').firstElementChild.setAttribute('points',boundary.map(p=>p.join(',')).join(' '))

function position(){
 const width=map.clientWidth,height=map.clientHeight
 const size=Math.max(width,height*1568/1500)*zoom
 const limit=(n,max)=>Math.min(max,Math.max(-max,n))
 dx=limit(dx,Math.max(0,(size-width)/2))
 dy=limit(dy,Math.max(0,(size*1500/1568-height)/2))
 Object.assign(world.style,{width:size+'px',height:size*1500/1568+'px',transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`})
}
new ResizeObserver(position).observe(map)
$('plus').onclick=()=>{zoom=Math.min(4,zoom*1.3);position()}
$('minus').onclick=()=>{zoom=Math.max(.4,zoom/1.3);position()}
$('fit').onclick=()=>{zoom=Math.min(map.clientWidth,map.clientHeight*1568/1500)/Math.max(map.clientWidth,map.clientHeight*1568/1500);position()}
map.onpointerdown=event=>{
 if(event.target.closest('button,select,#layerOptions'))return
 drag={x:event.clientX,y:event.clientY,dx,dy,moved:false}
 map.setPointerCapture(event.pointerId)
}
map.onpointermove=event=>{
 if(!drag)return
 const x=event.clientX-drag.x, y=event.clientY-drag.y
 if(Math.abs(x)+Math.abs(y)>5)drag.moved=true
 if(drag.moved){dx=drag.dx+x;dy=drag.dy+y;position()}
}
map.onpointercancel=map.onlostpointercapture=()=>drag=null
map.onpointerup=event=>{
 if(drag&&!drag.moved)inspect(event)
 drag=null
}

function showSelection(title,html){
 const panel=$('selection')
 panel.innerHTML=`<h3 id="selectionTitle">${esc(title)}</h3>${html}`
 const sidebar=$('mapSidebar')
 sidebar.scrollTop=0
 if(matchMedia('(max-width: 740px)').matches)sidebar.scrollIntoView({block:'nearest'})
}
function clearSelection(){
 $('selection').innerHTML='<h3 id="selectionTitle">Selected location</h3><p>Tap a map point for details.</p>'
 $('mapSidebar').scrollTop=0
}
function pin(x,y,options){
 const {label,color,kind,body,diameter,photo}=options
 if(x<0||y<0||x>1568||y>1500)return
 const button=document.createElement('button')
 button.className='pin '+(photo?'picture':'dot')
 button.style.cssText=`--ink:${color};left:${x/15.68}%;top:${y/15}%;width:${diameter}px;height:${diameter}px`
 button.setAttribute('aria-label',label)
 button.title=label
 if(photo)button.innerHTML=`<img src="${esc(photo)}" alt="">`
 button.onclick=()=>{
  $('markers').querySelector('[aria-current]')?.removeAttribute('aria-current')
  button.setAttribute('aria-current','true')
  showSelection(kind,body)
 }
 $('markers').append(button)
}
function xy([lat,lon]){
 return [(lon*20037508.34/180-8924149.62)/(8927377.88-8924149.62)*1568,
   (1475445.69-Math.log(Math.tan((90+lat)*Math.PI/360))*6378137)/(1475445.69-1472359.46)*1500]
}
function tally(records){
 const totals=new Map()
 for(const [, , species] of records)totals.set(species,(totals.get(species)||0)+1)
 return totals
}
function topSpecies(totals,limit){
 return [...totals].filter(([id])=>birdNames[id]).sort((a,b)=>b[1]-a[1]).slice(0,limit)
}
function speciesList(totals,limit){
 const top=topSpecies(totals,limit)
 return top.length?'<ol class="data-list">'+top.map(([id,n])=>`<li>${esc(birdNames[id])} · ${number(n)} sightings</li>`).join('')+'</ol>':'<p>No named species in this selection.</p>'
}

const ramps={
 ndvi:[[-20,[30,60,120]],[0,[60,110,160]],[20,[230,210,120]],[40,[140,190,70]],[70,[30,120,40]]],
 ndwi:[[-40,[150,110,60]],[-10,[220,200,150]],[0,[200,230,240]],[30,[60,150,220]],[60,[15,60,160]]]
}
function inspect(event){
 const area=world.getBoundingClientRect()
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('2d',{willReadFrequently:true})
 const readings=[]
 for(const [id,key] of [['vegetation','ndvi'],['water','ndwi']]){
  const image=$(id)
  if(image.hidden||!image.complete||!image.naturalWidth)continue
  const x=Math.floor((event.clientX-area.left)/area.width*image.naturalWidth)
  const y=Math.floor((event.clientY-area.top)/area.height*image.naturalHeight)
  if(x<0||y<0||x>=image.naturalWidth||y>=image.naturalHeight)continue
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight
  context.drawImage(image,0,0)
  const pixel=context.getImageData(x,y,1,1).data
  if(pixel[3]<50)continue
  let best=null, distance=Infinity
  const ramp=ramps[key]
  for(let i=1;i<ramp.length;i++){
   const [low,a]=ramp[i-1], [high,b]=ramp[i]
   for(let value=low;value<=high;value++){
    const share=(value-low)/(high-low)
    const error=a.reduce((sum,color,j)=>sum+(color+(b[j]-color)*share-pixel[j])**2,0)
    if(error<distance){distance=error;best=value/100}
   }
  }
  const meaning=key==='ndvi'
   ?best>=.4?'Dense surface plant cover':best>=.2?'Possible surface plant cover':'Low surface plant signal'
   :best>.2?'Likely open water':best>0?'Possible open water':'Low open-water signal'
  readings.push(`<p><b>${meaning}</b><small>Approximate ${key.toUpperCase()} from map colours · ${best}</small></p>`)
 }
 $('markers').querySelector('[aria-current]')?.removeAttribute('aria-current')
 const detail=readings.length
  ?readings.join('')+`<small>Satellite reading from ${dateLabel(reading().date)}. Field verification can confirm plant species and water conditions.</small>`
  :'<p>No readings at this point from the active layers. Tap a sighting or work marker, or turn on a water layer to inspect the imagery.</p>'
 showSelection('At this spot',detail)
}

function inRange(item){return item.date>=start&&item.date<=end}
function reading(){
 if(pickedScene&&!pickedScene.cloudy)return pickedScene
 return observations.filter(o=>o.date>=start&&o.date<=(pickedScene?.date||end)).at(-1)
  ||(start.slice(0,7)===thisMonth?observations.filter(o=>o.date<=end).at(-1):undefined)
}
function subset(){
 const low=compact(start), high=compact(end)
 return birdRecords.filter(([,date])=>date>=low&&date<=high)
}
function sampleSubset(){return activities.filter(a=>a.date>=start&&a.date<=end)}
function activityDetails(act){
 return `<small>${dateLabel(act.date)} · ${esc(act.location)}</small><p>${esc(act.note)}</p><p>${act.vol} volunteers · ${act.qty} ${esc(act.unit)}</p>${act.ph?`<img class="selection-photo" src="${esc(act.ph)}" alt="Illustrative activity photo" loading="lazy">`:''}`
}
function draw(records= subset(),work=sampleSubset()){
 const measured=reading()
 $('outline').toggleAttribute('hidden',!boundaryVisible)
 const dated=pickedScene&&(!pickedScene.cloudy||pickedScene.image)
 const path=measured&&'images/'+measured.date
 const base=$('base')
 const street=mapView==='street'
 base.hidden=!street&&!dated
 if(!base.hidden)base.src=street?'road.jpg':'images/'+pickedScene.date+'tc.webp'
 else base.removeAttribute('src')
 $('noSatellite').hidden=!base.hidden
 $('credit').textContent=street?'© OpenStreetMap contributors':dated?'Sentinel-2 · '+dateLabel(pickedScene.date):''
 $('cloud').hidden=!pickedScene?.cloudy
 if(pickedScene?.cloudy)$('cloud').textContent='Clouds on '+dateLabel(pickedScene.date)+'. '+(measured?'Estimates from '+dateLabel(measured.date)+'.':'No earlier clear reading in this range.')
 for(const [id,key,on] of [['vegetation','ndvi',layers[1]],['water','ndwi',layers[3]]]){
  $(id).hidden=!(on&&measured)
  if(!$(id).hidden)$(id).src=path+key+'.webp'
 }
 $('markers').replaceChildren()
 if(layers[0]){
  const bySite=new Map()
  for(const record of records){
   const site=record[0]
   if(site===null)continue
   if(!bySite.has(site))bySite.set(site,[])
   bySite.get(site).push(record)
  }
  for(const [site,list] of bySite){
   pin(...xy(birdSites[site]),{label:number(list.length)+' bird sightings',kind:'Public bird sightings',color:colors[0],
      diameter:10+Math.log2(list.length+1)*4,
      body:`<p>${number(list.length)} sightings · ${dateLabel(start)} to ${dateLabel(end)}</p>`+speciesList(tally(list),12)})
  }
 }
 if(layers[2]){
  const visible=chapter===2?work.filter(act=>visibleWorkCategories.has(act.k)):work
  const photos=new Set(layers[4]?visible.filter(act=>act.ph).slice(-24):[])
  for(const act of visible){
   pin(...act.p,{label:act.title,kind:act.title,color:act.color,
    diameter:photos.has(act)?38:14,photo:photos.has(act)?act.ph:null,
    body:activityDetails(act)})
  }
 }
}

function selectChapter(i,scroll=false){
 const leaving=chapter
 chapter=i
 layers=[...defaults[i]]
 const clearMonth=latest.date.slice(0,7)
 const onThisMonth=start.slice(0,7)===clearMonth&&end.slice(0,7)===clearMonth
 if(i===1&&leaving!==1)showCurrent()
 else if(i!==1&&leaving===1&&onThisMonth)applyMonths(firstMonth,lastMonth)
 else render()
 if(scroll)$('explore').scrollIntoView({block:'start'})
}
const firstMonth=archiveStart.slice(0,7)
const lastMonth=archiveEnd.slice(0,7)
function shiftMonth(month,offset){
 const date=new Date(month+'-01T00:00:00Z')
 date.setUTCMonth(date.getUTCMonth()+offset)
 return date.toISOString().slice(0,7)
}
const lastSixMonths=shiftMonth(lastMonth,-5)
const thisMonth=[new Date().toISOString().slice(0,7),lastMonth].sort()[0]
function showCurrent(){const m=latest.date.slice(0,7);applyMonths(m,m);pickedScene=latest;render()}
function applyMonths(fromMonth,toMonth){
 $('rangeError').hidden=true
 start=fromMonth===firstMonth?archiveStart:fromMonth+'-01'
 end=toMonth===lastMonth?archiveEnd:iso(dayIndex(shiftMonth(toMonth,1)+'-01')-1)
 const clear=clearest(observations.filter(inRange))
 const cloudy=scenes.filter(shot=>shot.cloudy&&inRange(shot))
 pickedScene=clear||cloudy.at(-1)||null
 mapView='dated'
 render()
}
const archiveMonths=[]
const monthOptions=[]
for(let month=firstMonth;month<=lastMonth;month=shiftMonth(month,1)){
 archiveMonths.push(month)
 const [name,year]=monthLabel(month).split(" ")
 monthOptions.push(`<option value="${month}">${name.slice(0,3)} ${year.slice(2)}</option>`)
}
for(const id of ['from','to'])$(id).innerHTML=monthOptions.join('')
for(const button of document.querySelectorAll('[data-period]')){
 button.onclick=()=>button.dataset.period==='month'?showCurrent():applyMonths(button.dataset.period==='six'?lastSixMonths:firstMonth,lastMonth)
}
$('range').onsubmit=event=>{
 event.preventDefault()
 const first=$('from').value,last=$('to').value
 $('rangeError').hidden=first<=last
 if(first<=last)applyMonths(first,last)
}
const basemapButtons=[...$('basemaps').querySelectorAll('button')]
function updateBasemapButtons(){
 for(const button of basemapButtons){
  button.setAttribute('aria-pressed',String(button.dataset.basemap===mapView))
 }
}
$('basemaps').onclick=event=>{
 const button=event.target.closest('button')
 if(!button||mapView===button.dataset.basemap)return
 mapView=button.dataset.basemap
 updateBasemapButtons()
 clearSelection()
 draw()
}

function exactDecimal(numerator,denominator){
 const sign=numerator<0?'−':''
 numerator=Math.abs(numerator)
 const integer=Math.floor(numerator/denominator)
 let rest=numerator%denominator, digits=''
 for(let i=0;rest&&i<8;i++){
  rest*=10
  digits+=Math.floor(rest/denominator)
  rest%=denominator
 }
 return sign+integer+(digits?'.'+digits:'')+(rest?'…':'')
}
function meanText(items,key,scale){
 items=items.filter(item=>typeof item[key]==='number')
 if(!items.length)return '—'
 const sum=items.reduce((total,item)=>total+Math.round(item[key]*scale),0)
 return exactDecimal(sum,items.length*scale)
}
function waterHistory(){
 const min=dayIndex(observations[0].date),max=dayIndex(latest.date)
 const left=38,right=605,top=12,bottom=162
 const x=d=>left+(dayIndex(d)-min)/(max-min)*(right-left)
 const y=v=>bottom-v/100*(bottom-top)
 const path=key=>observations.map((o,i)=>(i?'L':'M')+x(o.date)+' '+y(o[key])).join(' ')
 const points=observations.map(o=>`<circle cx="${x(o.date)}" cy="${y(o.veg)}" r="2" fill="#8a4388"><title>${dateLabel(o.date)} · ${o.veg}% estimated hyacinth</title></circle><circle cx="${x(o.date)}" cy="${y(o.water)}" r="2" fill="#196ba1"><title>${dateLabel(o.date)} · ${o.water}% open water</title></circle>`).join('')
 return `<svg class="plot" role="img" aria-label="Estimated hyacinth cover and open water across the full Sentinel-2 archive" viewBox="0 0 615 185">
  ${[0,50,100].map(v=>`<path d="M${left} ${y(v)}H${right}" stroke="#c9d6d1"/><text x="1" y="${y(v)+4}">${v}%</text>`).join('')}
  <path d="${path('water')}" stroke="#196ba1" stroke-width="1.5" fill="none"/>
  <path d="${path('veg')}" stroke="#8a4388" stroke-width="1.5" fill="none"/>
  ${points}
  ${['2017','2020','2023','2026'].map(year=>`<text x="${Math.max(left,x(year+'-01-01'))}" y="182">${year}</text>`).join('')}
 </svg>`
}
const monthlyStats=new Map(archiveMonths.map(month=>[month,{birds:new Set(),work:new Map(),scene:null}]))
for(const [,date,species] of birdRecords){
 const month=fromCompact(date).slice(0,7)
 monthlyStats.get(month)?.birds.add(species)
}
for(const act of activities){
 const counts=monthlyStats.get(act.date.slice(0,7))?.work
 if(counts)counts.set(act.k,(counts.get(act.k)||0)+1)
}
for(const shot of observations){
 const stats=monthlyStats.get(shot.date.slice(0,7))
 if(stats)stats.scene=clearer(stats.scene,shot)
}
function monthlyMeasure(stats){
 const workCount=[...stats.work.values()].reduce((total,count)=>total+count,0)
 if(chapter===0)return {segments:[[stats.birds.size,colors[0]]],description:stats.birds.size+' species recorded'}
 if(chapter===1)return {
  segments:stats.scene?[[stats.scene.veg,layerOptions[1].color],[stats.scene.water,layerOptions[3].color]]:[],
  description:stats.scene?`${stats.scene.veg}% estimated hyacinth cover · ${stats.scene.water}% estimated open water`:'No clear satellite image'
 }
 if(chapter===2){
  const workTypes=[...stats.work].map(([type,count])=>`${workCategories.get(type).title}: ${count}`)
  return {
   segments:[...workCategories].map(([type,{color}])=>[stats.work.get(type)||0,color]),
   description:`${workCount} activities${workTypes.length?' · '+workTypes.join(', '):''}`
  }
 }
 const available=[
  [stats.birds.size>0,colors[0],'bird records'],
  [Boolean(stats.scene),colors[1],'clear satellite imagery'],
  [workCount>0,colors[2],'activity records']
 ].filter(([exists])=>exists)
 return {
  segments:available.map(([,color])=>[1,color]),
  description:available.length?available.map(([, ,label])=>label).join(', '):'No records'
 }
}
const monthScroll=$('monthScroll')
const monthBars=$('monthBars')
let plottedChapter=-1
let lastRange=''
let monthlyValues=[]
const chartNames=['Bird species recorded by month','Estimated hyacinth and open water by month','KAPMI activities by month','Data available by month']
function renderMonthChart(from,to){
 const changed=plottedChapter!==chapter
 const rangeChanged=lastRange!==from+to
 const active=from===to?archiveMonths.indexOf(from):-1
 const anchor=active>=0?active:archiveMonths.indexOf(to)
 if(changed){
  plottedChapter=chapter
  $('monthChartTitle').textContent=chartNames[chapter]
  $('monthWaterKey').hidden=chapter!==1
  monthBars.classList.toggle('is-paired',chapter===1)
  monthlyValues=archiveMonths.map(month=>monthlyMeasure(monthlyStats.get(month)))
  const totals=monthlyValues.map(row=>row.segments.reduce((sum,[count])=>sum+count,0))
  const max=chapter===1?100:chapter===3?3:Math.max(1,...totals)
  $('monthScaleMax').textContent=max+(chapter===1?'%':'')
  const oldScroll=monthScroll.scrollLeft
  monthBars.innerHTML=archiveMonths.map((month,i)=>{
   const date=monthLabel(month)
   const description=monthlyValues[i].description
   const jan=month.endsWith('-01')
   const segments=monthlyValues[i].segments.filter(([count])=>chapter===1||count>0).map(([count,color])=>
    `<span class="month-segment" style="--size:${100*count/max}%;--bar:${color}"></span>`).join('')
   return `<button type="button" class="month-bar ${jan?'is-january':''}" data-index="${i}" title="${esc(date+' · '+description)}" aria-label="${esc(date+' · '+description)}" aria-pressed="false" tabindex="-1"><span class="month-plot-area" aria-hidden="true">${segments}</span><span class="month-axis-label" aria-hidden="true">${date.slice(0,3)}<small>${jan||i===0?month.slice(0,4):month.slice(2,4)}</small></span></button>`
  }).join('')
  monthScroll.scrollLeft=oldScroll
 }
 if(changed||rangeChanged){
  const previous=monthBars.querySelector('[aria-pressed=true]')
  previous?.setAttribute('aria-pressed','false')
  if(active>=0)monthBars.children[active].setAttribute('aria-pressed','true')
  const oldTab=monthBars.querySelector('[tabindex="0"]')
  if(oldTab)oldTab.tabIndex=-1
  const target=monthBars.children[anchor]
  target.tabIndex=0
  if(rangeChanged){
   const left=target.offsetLeft-monthBars.offsetLeft
   const right=left+target.offsetWidth
   if(left<monthScroll.scrollLeft || right>monthScroll.scrollLeft+monthScroll.clientWidth){
    monthScroll.scrollLeft=left-(monthScroll.clientWidth-target.offsetWidth)/2
   }
  }
  lastRange=from+to
 }
 $('monthChartSelected').textContent=active>=0
  ?monthLabel(from)+' · '+monthlyValues[active].description
  :'Scroll through the months and select a bar.'
 updateMonthNavigation()
}
function updateMonthNavigation(){
 $('earlierMonths').disabled=monthScroll.scrollLeft<=1
 $('laterMonths').disabled=monthScroll.scrollLeft+monthScroll.clientWidth>=monthScroll.scrollWidth-1
}
monthScroll.onscroll=updateMonthNavigation
new ResizeObserver(updateMonthNavigation).observe(monthScroll)
$('earlierMonths').onclick=()=>monthScroll.scrollBy({left:-monthScroll.clientWidth*.85,behavior:'smooth'})
$('laterMonths').onclick=()=>monthScroll.scrollBy({left:monthScroll.clientWidth*.85,behavior:'smooth'})
monthBars.onclick=event=>{
 const button=event.target.closest('[data-index]')
 if(button){
  const month=archiveMonths[+button.dataset.index]
  applyMonths(month,month)
 }
}
monthBars.onkeydown=event=>{
 const button=event.target.closest('[data-index]')
 if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
 event.preventDefault()
 const index=+button.dataset.index
 const next=event.key==='Home'?0:event.key==='End'?archiveMonths.length-1:
  Math.max(0,Math.min(archiveMonths.length-1,index+(event.key==='ArrowLeft'?-1:1)))
 button.tabIndex=-1
 monthBars.children[next].tabIndex=0
 monthBars.children[next].focus()
}
function drawTimeline(){
 const from=start.slice(0,7),to=end.slice(0,7)
 $('from').value=from
 $('to').value=to
 renderMonthChart(from,to)
 document.querySelector('[data-period="all"]').setAttribute('aria-pressed',String(from===firstMonth&&to===lastMonth))
 document.querySelector('[data-period="six"]').setAttribute('aria-pressed',String(from===lastSixMonths&&to===lastMonth))
 document.querySelector('[data-period="month"]').setAttribute('aria-pressed',String(from===latest.date.slice(0,7)&&to===from))
 $('selectedImage').textContent=pickedScene?'Satellite image · '+dateLabel(pickedScene.date):'No satellite image'
 $('rangeSummary').textContent=(from===to?monthLabel(from):monthLabel(from)+' to '+monthLabel(to))+
  (pickedScene?.cloudy?' · Cloudy image':pickedScene?' · Clearest available image':' · No imagery in range')
}
const allTotals=tally(birdRecords)
$('sourceBirdCount').textContent=`${number(birdRecords.length)} sightings across ${allTotals.size} species`
const waterbirdPattern=/heron|egret|cormorant|sandpiper|waterhen|duck|pintail|openbill|darter|tern|coot|moorhen|stilt|jacana|stork|flamingo|spoonbill|ibis|swamphen|avocet|shoveler|garganey|grebe|^(Anas|Calidris|Charadrius|Chlidonias|Chroicocephalus|Gallicrex|Gallinago|Gelochelidon|Glareola|Mareca|Nettapus|Pluvialis|Porzana|Rostratula|Sterna|Sternula|Thalasseus|Tringa|Vanellus) /i
const birdYearly=(records)=>{
 const buckets=new Map()
 for(const record of records){
  const year=String(record[1]).slice(0,4)
  if(!buckets.has(year))buckets.set(year,[])
  buckets.get(year).push(record)
 }
 return buckets
}
function birdEvidence(records,totals){
 const concern=new Set(['Spot-billed Pelican','Black-tailed Godwit','Indian Roller','Red-necked Falcon','Black-bellied Plover'])
 const flagged=[...totals.keys()].filter(id=>concern.has(birdNames[id])).length
 const waterbirds=[...totals.keys()].filter(id=>birdNames[id]&&waterbirdPattern.test(birdNames[id])).length
 const counts=Array(12).fill(0)
 for(const [,date] of records)counts[Math.floor(date/100)%100-1]++
 const winter=counts[11]+counts[0]+counts[1], summer=counts[5]+counts[6]+counts[7]
 const buckets=birdYearly(records)
 const peak=Math.max(1,...[...buckets.values()].map(list=>list.length))
 return `<p><b>${waterbirds}</b> identified waterbird species · <b>${flagged}</b> species of conservation concern</p>
 <p>Dec–Feb records: ${number(winter)}. Jun–Aug records: ${number(summer)}. Seasonal totals reflect both birds and observation effort.</p>
 <div class="insight-detail bird-evidence-grid"><div><h4>Most recorded species</h4>${speciesList(totals,6)}</div>
 <div><h4>Annual sightings</h4><div class="bird-bars">${[...buckets].sort(([a],[b])=>a.localeCompare(b)).map(([year,list])=>`<div class="year-bar" role="img" style="--bar:${list.length/peak*100}%" title="${year} · ${number(list.length)} sightings" aria-label="${year}, ${number(list.length)} sightings"><span>${year.slice(2)}</span></div>`).join('')}</div>
 </div></div><small>Waterbird groups use species names in the archive.</small>`
}
function readingsTable(){
 return `<div class="insight-detail"><h4>Annual averages and murkiness</h4>
 <table class="year-water"><thead><tr><th>Year</th><th>Est. cover %</th><th>Open water %</th><th>Murkiness index</th></tr></thead><tbody>
 ${years.slice(3).map(year=>{
   const rows=observations.filter(r=>r.date.startsWith(year))
   return `<tr><td>${year}</td><td>${meanText(rows,'veg',10)}</td><td>${meanText(rows,'water',10)}</td><td>${meanText(rows,'ndti',1000)}</td></tr>`
 }).join('')}</tbody></table><small>Means of clear archive observations, with ellipses for continuing decimals. Murkiness is the archive’s satellite NDTI proxy.</small></div>`
}
function render(){
 const shot=reading()
 const records=subset(), totals=tally(records), work=sampleSubset()
 const story=$('story')
 $('explore').innerHTML=chapters.map((name,i)=>`<button ${style(i)} aria-pressed="${chapter===i}" data-chapter="${i}" class="${!tabTouched&&i!==chapter?'next':''}">${icon(i)}${name}</button>`).join('')
 story.style.setProperty('--ink',colors[chapter])
 const plottedThrough=records.length?dateLabel(fromCompact(Math.max(...records.map(r=>r[1])))):null
 const acres=shot&&number(Math.round(shot.water*5.92))
 const overview=(label,value,title,copy)=>`<div class="copy">
 <div><div class="label accent">${label}</div><div class="overview-metric"><span class="count accent">${value}</span><h3>${title}</h3></div></div>
 <div class="overview-copy">${copy}</div></div>`
 const bodies=[
  overview('Bird diversity',totals.size,'Bird species recorded',`<p>${number(records.length)} sightings from ${dateLabel(start)} to ${dateLabel(end)}. ${plottedThrough?'Latest bird record '+plottedThrough+'. ':''}Tap a pink circle for sightings at that spot.</p><a href="https://ebird.org/hotspot/L4991476">View on eBird</a>`),
  shot?overview('Water & habitat',shot.veg+'%','Water hyacinth cover estimate',`<p>Open water covered ${shot.water}% of the study area, or about ${acres} acres, on ${dateLabel(shot.date)}. Tap a highlighted spot for its reading.</p><small>Sewage can fuel plant growth. The estimate covers surface plants. Compare similar seasons and verify species in the field.</small>`):'<div class="copy"><h3>Water & habitat</h3><p>No clear observation in the selected period.</p></div>',
  overview('Community action','210+','Sundays of cleaning',`<p>347 volunteers · our YouTube channel, May 2026</p><p><b>${work.length} activities in this period.</b> Tap a work marker or photo for details.</p><small class="activity-note"><b>Simulated data for demo</b></small>`),
  '<div class="copy"><h3>All together</h3><div class="overview-copy"><p>Choose map layers to explore birds, water and KAPMI work in the same period.</p><small class="activity-note"><b>Simulated data for demo</b></small></div></div>'
 ]
 story.innerHTML=bodies[chapter]
 for(const label of $('layerOptions').querySelectorAll('label[data-layer-row]')){
  const i=+label.dataset.layerRow
  label.hidden=!layerOptions[i].chapters.includes(chapter)
  label.querySelector('input').checked=layers[i]
 }
 $('workLegend').hidden=chapter!==2
 updateBasemapButtons()
 clearSelection()
 draw(records,work)
 drawTimeline()
}
const layerMarkup=layerOptions.map(({name,color},i)=>
 `<label data-layer-row="${i}" style="--layer:${color}"><input type="checkbox" data-layer="${i}"><span class="layer-swatch" aria-hidden="true"></span>${name}</label>`)
const categoryMarkup=[...workCategories].map(([type,{title,color}])=>
 `<label class="category-layer" style="--layer:${color}"><input type="checkbox" data-work-type="${type}" checked><span class="layer-swatch" aria-hidden="true"></span>${esc(title)}</label>`).join('')
$('layerOptions').insertAdjacentHTML('beforeend',
 [layerMarkup[0],layerMarkup[1],layerMarkup[3],layerMarkup[2],`<details id="workLegend" open><summary>Work types</summary>${categoryMarkup}</details>`,layerMarkup[4]].join('')+
 '<label data-boundary style="--layer:#a2ffe0"><input type="checkbox" id="boundaryToggle" checked><span class="layer-swatch" aria-hidden="true"></span>Aeri boundary</label>')
$('layerOptions').onchange=event=>{
 if(event.target.id==='boundaryToggle'){
  boundaryVisible=event.target.checked
  $('outline').toggleAttribute('hidden',!boundaryVisible)
  return
 }
 const {layer,workType}=event.target.dataset
 if(workType){
  if(event.target.checked)visibleWorkCategories.add(workType)
  else visibleWorkCategories.delete(workType)
 }else layers[+layer]=event.target.checked
 clearSelection()
 draw()
}
document.addEventListener('click',event=>{
 const tab=event.target.closest('[data-chapter]')
 if(tab){tabTouched=true;$('mapHint')?.classList.remove('glow');return selectChapter(+tab.dataset.chapter)}
 const jump=event.target.closest('[data-go]')
 if(jump)selectChapter(+jump.dataset.go,true)
})

const activitiesByType = new Map()
for(const activity of activities){
 activitiesByType.set(activity.title,(activitiesByType.get(activity.title)||0)+1)
}
const activitySummary=[...activitiesByType].sort((a,b)=>b[1]-a[1]).map(([name,count])=>
 `<span class="archive-line">${esc(name)} <small>${number(count)} activities</small></span>`).join('')
const allNews=[
 ...news,
 ['The Times of India','Migration and pressures on Korattur Lake','https://timesofindia.indiatimes.com/city/chennai/mayday-for-winged-migrants/articleshow/120390673.cms'],
 ['The Times of India · 2022','Water hyacinth and flood risk at Korattur Lake','https://timesofindia.indiatimes.com/city/chennai/water-hyacinth-chokes-korattur-lake-poses-threat-of-flooding/articleshow/94954044.cms']
]
const press=(id,pattern)=>{$(id).innerHTML=allNews.filter(([source,title])=>pattern.test(source+' '+title)).map(([source,title,url])=>`<a href="${esc(url)}"><small>${esc(source)}</small>${esc(title)}</a>`).join('')}
press('press1',/Migration/)
press('press2',/sewage pool|Public protest|neglect|hyacinth/i)
press('press4',/sanctuary|Sekaran|YouTube/i)
const speciesCount=allTotals.size
$('introSpecies').textContent=speciesCount
$('birdFacts').innerHTML=[[number(speciesCount),'bird species recorded at the Aeri','eBird and GBIF, 2014 to 2026'],[number(birdRecords.length),'sightings logged by birders','eBird and GBIF']]
 .map(([n,what,src])=>`<div><b>${n}</b><span>${what}</span><small>${src}</small></div>`).join('')
const statusName={NT:'Near threatened',VU:'Vulnerable',EN:'Endangered',CR:'Critically endangered'}
$('protectList').innerHTML=Object.entries(birdStatus).map(([name,code])=>[name,code,birdNames.indexOf(name)]).filter(([,,id])=>id>=0)
 .sort((a,b)=>(allTotals.get(b[2])||0)-(allTotals.get(a[2])||0))
 .map(([name,code,id])=>`<div><b>${esc(name)}</b><em class="${code.toLowerCase()}">${statusName[code]}</em><small>${number(allTotals.get(id)||0)} sighting${(allTotals.get(id)||0)===1?'':'s'} at the Aeri</small></div>`).join('')
const birdRow=([id,n])=>`<li>${esc(birdNames[id])}<span>${number(n)}</span></li>`
$('mostSeen').innerHTML=topSpecies(allTotals,8).map(birdRow).join('')
const bigNames=['Spot-billed Pelican','Painted Stork','Grey Heron','Purple Heron','Glossy Ibis','Asian Openbill','Oriental Darter','Greater Flamingo']
$('bigBirds').innerHTML=bigNames.map(n=>birdNames.indexOf(n)).filter(id=>id>=0&&allTotals.get(id)).map(id=>[id,allTotals.get(id)]).sort((a,b)=>b[1]-a[1]).map(birdRow).join('')
$('birdMore').innerHTML=birdEvidence(birdRecords,allTotals)
const febs=observations.filter(o=>o.date.slice(5,7)==='02')
const febOf=year=>clearest(febs.filter(o=>o.date.startsWith(year)))
const febYears=[...new Set(febs.map(o=>o.date.slice(0,4)))]
const first=observations.find(o=>o.date==='2017-11-17'), last=febOf(febYears.at(-1))
const worst=febYears.map(febOf).reduce((a,b)=>b.veg>a.veg?b:a)
const shots=[first,worst,last]
$('satIntro').textContent=`Satellite photos of the Aeri from ${shots.map(o=>monthLabel(o.date.slice(0,7))).join(', ').replace(/, ([^,]*)$/,' and $1')}.`
$('satTrio').innerHTML=shots.map(o=>`<figure><div class="ph"><img src="images/${o.date}tc.webp" alt="Satellite photo of Korattur Aeri, ${dateLabel(o.date)}" loading="lazy"><img class="ndvi" src="images/${o.date}ndvi.webp" alt="" loading="lazy"></div><figcaption><b>${monthLabel(o.date.slice(0,7))}</b>${Math.round(o.veg)}% weeds<div class="bar"><i style="width:${o.veg}%"></i></div></figcaption></figure>`).join('')
$('satToggle').onclick=()=>{const on=$('satTrio').classList.toggle('plain');$('satToggle').textContent=on?'Show the weeds':'Show the plain photos';$('satToggle').setAttribute('aria-pressed',String(!on))}
$('satText').innerHTML=`Open water went from <b>${Math.round(first.water)}%</b> of the Aeri in ${first.date.slice(0,4)} to <b>${Math.round(worst.water)}%</b> in ${worst.date.slice(0,4)}. In ${last.date.slice(0,4)} it was <b>${Math.round(last.water)}%</b>${last.water<first.water?`, still short of ${first.date.slice(0,4)}`:''}.`
$('waterMore').innerHTML=`<div class="chart-key"><b style="--key:#8a4388">Estimated hyacinth</b><b style="--key:#196ba1">Open water</b></div>${waterHistory()}${readingsTable()}`
$('askText').textContent=`Korattur Aeri has ${number(speciesCount)} recorded bird species, including ${Object.keys(birdStatus).length} listed as threatened or near threatened on the IUCN Red List. The data shows that the lake is under strain but has the potential to recover. Only sanctuary status would help secure lasting protection from sewage, pollution and encroachment.`
const taleLinks=[...document.querySelectorAll('.tale-bar a')]
const taleSections=taleLinks.map(a=>$(a.getAttribute('href').slice(1)))
const taleBar=document.querySelector('.tale-bar')
let taleTick=false
function markTale(){
 taleTick=false
 const line=taleBar.getBoundingClientRect().bottom+12
 let current=-1
 taleSections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=line)current=i})
 if(current>=0&&taleSections[current].getBoundingClientRect().bottom<=line)current=$('ask').getBoundingClientRect().top<=line?-1:current
 taleLinks.forEach((a,i)=>a.classList.toggle('cur',i===current))
}
addEventListener('scroll',()=>{if(!taleTick){taleTick=true;requestAnimationFrame(markTale)}},{passive:true})
addEventListener('resize',markTale)
markTale()
render()

document.querySelectorAll('.glow').forEach(el=>el.addEventListener('click',()=>el.classList.remove('glow'),{once:true}))
