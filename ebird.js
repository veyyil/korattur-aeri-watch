// eBird checklists at Korattur Lake, written by scripts/ebird_pull.py. Data: eBird (ebird.org), Cornell Lab of Ornithology.
const ebirdData={"through":null,"sites":[],"species":[],"records":[],"checklists":[]};
(()=>{
 const norm=n=>String(n).toLowerCase().replace(/gray/g,'grey').replace(/[^a-z]/g,'')
 const byName=new Map()
 birdNames.forEach((n,i)=>{if(n)byName.set(norm(n),i)})
 const seen=new Set(birdRecords.map(r=>r[1]+'|'+r[2]))
 let nextSite=Math.max(-1,...Object.keys(birdSites).map(Number))+1
 const siteIds=ebirdData.sites.map(p=>{const id=nextSite++;birdSites[id]=p;return id})
 const speciesIds=ebirdData.species.map(([name,sci])=>{
  const hit=name&&(byName.get(norm(name))??byName.get(norm(sci)))
  if(hit!==undefined&&hit!==null)return hit
  birdNames.push(name||null)
  const id=birdNames.length-1
  if(name)byName.set(norm(name),id)
  return id
 })
 for(const [site,date,sp] of ebirdData.records){
  const id=speciesIds[sp]
  if(seen.has(date+'|'+id))continue
  birdRecords.push([siteIds[site],date,id])
 }
})()
