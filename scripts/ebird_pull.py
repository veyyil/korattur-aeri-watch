"""Monthly eBird pull for Korattur Lake Watch.

Fetches every eBird checklist submitted in the lake's district since the last run,
keeps the checklists whose location lies inside the mapped lake boundary (or up to
20 m outside it, the same rule as the GBIF data), and writes them to ebird.js.
Each record is one species on one checklist, placed at the checklist's own location.
Species eBird marks as sensitive are already hidden by the API. Species flagged for
conservation are counted but not named, as on the rest of the site.

Needs the EBIRD_KEY environment variable (a GitHub Actions secret). Standard library only.
"""
import datetime, json, math, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'ebird.js')
HOTSPOT = 'L4991476'            # eBird hotspot: Korattur Lake
FIRST_DAY = '2026-01-01'        # GBIF already carries eBird data up to 2025
BUFFER_M = 20
# Conservation-flagged species: counted, never named (matches the site's rule)
FLAGGED = {'Pelecanus philippensis', 'Limosa limosa', 'Coracias benghalensis',
           'Falco chicquera', 'Pluvialis squatarola'}
KEY = os.environ.get('EBIRD_KEY', '').strip()
API = 'https://api.ebird.org/v2/'


def get(path, **params):
    url = API + path + ('?' + urllib.parse.urlencode(params) if params else '')
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'X-eBirdApiToken': KEY, 'User-Agent': 'korattur-lake-watch'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception as e:  # retry transient errors
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))
    return None


# --- lake boundary (pixel polygon on the site's 1568 x 1500 image) ---
def load_boundary():
    src = open(os.path.join(ROOT, 'data.js'), encoding='utf-8').read()
    m = re.search(r'const boundary=(\[\[.*?\]\])', src, re.S)
    return json.loads(m.group(1))


def xy(lat, lon):  # same projection as app.js
    x = (lon * 20037508.34 / 180 - 8924149.62) / (8927377.88 - 8924149.62) * 1568
    y = (1475445.69 - math.log(math.tan((90 + lat) * math.pi / 360)) * 6378137) / (1475445.69 - 1472359.46) * 1500
    return x, y


def near_lake(poly, lat, lon):
    x, y = xy(lat, lon)
    inside = False
    n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
    if inside:
        return True
    metres_per_px = (8927377.88 - 8924149.62) / 1568 * math.cos(math.radians(lat))
    best = float('inf')
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        dx, dy = x2 - x1, y2 - y1
        t = max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy or 1)))
        best = min(best, math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)))
    return best * metres_per_px <= BUFFER_M


# --- previous output ---
def load_previous():
    if not os.path.exists(OUT):
        return None
    src = open(OUT, encoding='utf-8').read()
    m = re.search(r'const ebirdData=(\{.*?\});\n', src, re.S)
    return json.loads(m.group(1)) if m else None


def main():
    if not KEY:
        sys.exit('EBIRD_KEY is not set')
    poly = load_boundary()
    prev = load_previous() or {'through': None, 'sites': [], 'species': [], 'records': [], 'checklists': []}
    start = os.environ.get('EBIRD_START') or (prev['through'] and (datetime.date.fromisoformat(prev['through']) - datetime.timedelta(days=7)).isoformat()) or FIRST_DAY
    day = datetime.date.fromisoformat(start)
    today = datetime.date.today()

    info = get('ref/hotspot/info/' + HOTSPOT)
    regions = [info['subnational2Code']] if info.get('subnational2Code') else [info['subnational1Code']]
    # the lake sits on the Tiruvallur / Chennai district line, so read both districts
    for r in get('ref/region/list/subnational2/' + info['subnational1Code']) or []:
        if 'chennai' in r.get('name', '').lower() and r['code'] not in regions:
            regions.append(r['code'])
    print('regions', regions, 'from', day, 'to', today)

    taxa = {t['speciesCode']: t for t in get('ref/taxonomy/ebird', fmt='json', locale='en_IN')}

    sites = [tuple(s) for s in prev['sites']]
    site_ix = {s: i for i, s in enumerate(sites)}
    species = [tuple(s) for s in prev['species']]  # (display name or None, scientific name)
    sp_ix = {s[1]: i for i, s in enumerate(species)}
    records = [tuple(r) for r in prev['records']]
    done = set(prev['checklists'])
    rec_set = set(records)

    while day <= today:
        for region in regions:
            lists = get(f'product/lists/{region}/{day.year}/{day.month}/{day.day}', maxResults=200) or []
            for cl in lists:
                sub = cl.get('subId') or cl.get('subID')
                loc = cl.get('loc') or {}
                lat, lon = loc.get('latitude', loc.get('lat')), loc.get('longitude', loc.get('lng'))
                if not sub or sub in done or lat is None or lon is None:
                    continue
                if not near_lake(poly, float(lat), float(lon)):
                    continue
                view = get('product/checklist/view/' + sub)
                done.add(sub)
                site = (round(float(lat), 5), round(float(lon), 5))
                if site not in site_ix:
                    site_ix[site] = len(sites); sites.append(site)
                date = (view.get('obsDt') or str(day))[:10].replace('-', '')
                for ob in view.get('obs', []):
                    t = taxa.get(ob.get('speciesCode'))
                    if not t or t.get('category') != 'species':
                        continue
                    sci = t['sciName']
                    if sci not in sp_ix:
                        sp_ix[sci] = len(species)
                        species.append((None if sci in FLAGGED else t['comName'], sci))
                    rec = (site_ix[site], date, sp_ix[sci])
                    if rec not in rec_set:
                        rec_set.add(rec); records.append(rec)
                time.sleep(0.2)
            time.sleep(0.2)
        day += datetime.timedelta(days=1)

    data = {'through': today.isoformat(), 'sites': [list(s) for s in sites], 'species': [list(s) for s in species],
            'records': [list(r) for r in sorted(records, key=lambda r: (r[1], r[0], r[2]))], 'checklists': sorted(done)}
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('// eBird checklists at Korattur Lake, written by scripts/ebird_pull.py. Data: eBird (ebird.org), Cornell Lab of Ornithology.\n')
        f.write('const ebirdData=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
        f.write(MERGE)
    print(f"{len(done)} checklists, {len(records)} records, {len(species)} species, {len(sites)} sites")


# Adds the eBird records to the site's bird data, skipping any species-day GBIF already has.
MERGE = r"""(()=>{
 const norm=n=>String(n).toLowerCase().replace(/\s*\(.*?\)/g,'').replace(/gray/g,'grey').replace(/[^a-z]/g,'')
 // eBird names that differ from the names already on the site
 const alias={eurasianmoorhen:'commonmoorhen',indianpiedstarling:'indianpiedmyna',asiangreenbeeeater:'greenbeeeater',argyaaffinis:'turdoidesaffinis',copsychusfulicatus:'saxicoloidesfulicatus',hierococcyxvarius:'cuculusvarius',currucacurruca:'sylviacurruca'}
 const byName=new Map()
 birdNames.forEach((n,i)=>{if(n)byName.set(norm(n),i)})
 const seen=new Set(birdRecords.map(r=>r[1]+'|'+r[2]))
 let nextSite=Math.max(-1,...Object.keys(birdSites).map(Number))+1
 const siteIds=ebirdData.sites.map(p=>{const id=nextSite++;birdSites[id]=p;return id})
 const speciesIds=ebirdData.species.map(([name,sci])=>{
  const key=norm(name||''),skey=norm(sci)
  const hit=name&&(byName.get(key)??byName.get(alias[key])??byName.get(skey)??byName.get(alias[skey]))
  if(hit!==undefined&&hit!==null)return hit
  birdNames.push(name?String(name).replace(/\s*\(.*?\)/g,''):null)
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
"""

if __name__ == '__main__':
    main()
