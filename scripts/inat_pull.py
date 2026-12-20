"""Monthly iNaturalist pull for Korattur Aeri Watch.

Reads iNaturalist's community-confirmed ("research grade") records through GBIF,
which copies them every week. Birds are left out: the bird layer already carries
them through GBIF and eBird. Keeps records inside the mapped Aeri boundary (or up
to 20 m outside it, the same rule as the bird data) and writes wildlife.js.

Records whose location is fuzzier than 500 m (often a pin dropped on the whole
Aeri) are kept without a spot: the site lists them but does not place them. Threatened species
(IUCN VU, EN, CR) are counted but neither named nor placed on the map.
No key needed. Standard library only.
"""
import datetime, json, os, sys, time, urllib.parse, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ebird_pull import load_boundary, near_lake, ROOT  # same boundary rule

OUT = os.path.join(ROOT, 'wildlife.js')
API = 'https://api.gbif.org/v1/'
INAT = '50c9509d-22c7-4a22-a47d-8c48425ef4a7'  # GBIF dataset: iNaturalist research-grade observations
MAX_UNCERTAINTY_M = 500
THREATENED = {'VU', 'EN', 'CR'}

# Group name, colour. Birds are pink on the site, so none of these are pink.
GROUPS = [
    ('Butterflies & moths', '#e07b00'),
    ('Dragonflies & damselflies', '#0097a7'),
    ('Other insects', '#b59a00'),
    ('Reptiles', '#8d5a2b'),
    ('Frogs & toads', '#4f9a2a'),
    ('Fish', '#3949ab'),
    ('Mammals', '#c62828'),
    ('Spiders, snails & others', '#7b5ea7'),
    ('Plants', '#5d7d3a'),
]
FISH_CLASSES = {'Actinopterygii', 'Elasmobranchii'}


def get(path, **params):
    url = API + path + ('?' + urllib.parse.urlencode(params, doseq=True) if params else '')
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'korattur-aeri-watch'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))


def group_of(r):
    kingdom, cls, order = r.get('kingdom'), r.get('class'), r.get('order')
    if kingdom == 'Plantae':
        return 8
    if cls == 'Insecta':
        return {'Lepidoptera': 0, 'Odonata': 1}.get(order, 2)
    if cls in ('Squamata', 'Reptilia', 'Testudines', 'Crocodylia') or order in ('Squamata', 'Testudines'):
        return 3
    if cls == 'Amphibia':
        return 4
    if cls in FISH_CLASSES or (r.get('phylum') == 'Chordata' and not cls and order not in (None, 'Squamata')):
        return 5
    if cls == 'Mammalia':
        return 6
    return 7


def bbox(poly):
    import math
    def inv(x, y):
        mx = x / 1568 * (8927377.88 - 8924149.62) + 8924149.62
        my = 1475445.69 - y / 1500 * (1475445.69 - 1472359.46)
        return math.degrees(2 * math.atan(math.exp(my / 6378137)) - math.pi / 2), mx / 20037508.34 * 180
    pts = [inv(*p) for p in poly]
    la, lo = [p[0] for p in pts], [p[1] for p in pts]
    return f'{min(la) - .001},{max(la) + .001}', f'{min(lo) - .001},{max(lo) + .001}'


common_cache = {}
def common_name(key):
    if not key:
        return None
    if key not in common_cache:
        names = (get(f'species/{key}/vernacularNames', limit=100) or {}).get('results', [])
        eng = [n['vernacularName'] for n in names if n.get('language') == 'eng']
        common_cache[key] = eng[0].strip() if eng else None
    return common_cache[key]


def main():
    poly = load_boundary()
    lat, lon = bbox(poly)
    rows, offset = [], 0
    while True:
        page = get('occurrence/search', datasetKey=INAT, decimalLatitude=lat, decimalLongitude=lon,
                   limit=300, offset=offset)
        rows += page['results']
        offset += 300
        if page.get('endOfRecords') or offset >= page['count']:
            break

    names, name_ix, records, withheld, fuzzy = [], {}, [], 0, 0
    for r in rows:
        if r.get('class') == 'Aves' or r.get('decimalLatitude') is None:
            continue
        if not near_lake(poly, r['decimalLatitude'], r['decimalLongitude']):
            continue
        exact = (r.get('coordinateUncertaintyInMeters') or 0) <= MAX_UNCERTAINTY_M
        fuzzy += not exact
        if r.get('iucnRedListCategory') in THREATENED:
            withheld += 1
            continue
        sci = r.get('species') or r.get('genus') or r.get('scientificName')
        if not sci:
            continue
        if sci not in name_ix:
            name_ix[sci] = len(names)
            names.append([common_name(r.get('speciesKey') or r.get('taxonKey')), sci])
        photo = next((m['identifier'] for m in r.get('media', []) if m.get('identifier')), '')
        photo = photo.replace('/original.', '/medium.')
        records.append([round(r['decimalLatitude'], 5) if exact else None, round(r['decimalLongitude'], 5) if exact else None,
                        r['eventDate'][:10].replace('-', ''), name_ix[sci], group_of(r),
                        photo, r.get('recordedBy') or '', r.get('references') or ''])
    records.sort(key=lambda x: x[2])
    data = {'through': datetime.date.today().isoformat(), 'groups': GROUPS, 'names': names,
            'records': records, 'withheld': withheld}
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('// iNaturalist research-grade records at Korattur Aeri (via GBIF), written by scripts/inat_pull.py.\n'
                '// Photos and records belong to their observers (licences on iNaturalist).\n')
        f.write('const wildlife=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(rows), 'rows ·', len(records), 'kept ·', len(names), 'species ·', withheld, 'threatened withheld ·', fuzzy, 'without exact spot')


if __name__ == '__main__':
    main()
