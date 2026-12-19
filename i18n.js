// English / Tamil switch. English is the source text; Tamil strings are looked up by their English text.
const LANG=(()=>{
 const q=new URLSearchParams(location.search).get('lang')
 if(q==='ta'||q==='en'){try{localStorage.setItem('klw-lang',q)}catch(e){}return q}
 try{return localStorage.getItem('klw-lang')==='ta'?'ta':'en'}catch(e){return 'en'}
})()
const TA={
 // chapters and layers
 'Birds':'பறவைகள்','Water':'நீர்','KAPMI work':'KAPMI பணிகள்','All together':'அனைத்தும் ஒன்றாக',
 'Bird sightings':'பறவைப் பதிவுகள்','Hyacinth estimate':'ஆகாயத்தாமரை மதிப்பீடு','Simulated work':'மாதிரிப் பணிகள்',
 'Open water':'திறந்த நீர்ப்பரப்பு','Work photos':'பணிப் புகைப்படங்கள்','Work types':'பணி வகைகள்','Lake boundary':'ஏரி எல்லை',
 // activities (simulated data)
 'Lake cleaning':'ஏரி சுத்தம்','Youth volunteering':'இளைஞர் தன்னார்வப் பணி','Garden maintenance':'தோட்டப் பராமரிப்பு',
 'Lake cleaning: water weeds':'ஏரி சுத்தம்: நீர்க் களைகள்','Awareness event':'விழிப்புணர்வு நிகழ்வு',
 'kg waste':'கிலோ கழிவு','saplings':'மரக்கன்றுகள்','volunteers':'தன்னார்வலர்கள்','tonnes':'டன்','people':'பேர்',
 'South-east corner':'தென்கிழக்கு மூலை','South bund, railway side':'தெற்குக் கரை, ரயில் பாதைப் பக்கம்',
 'East bund, Puthagaram':'கிழக்குக் கரை, புத்தகரம்','South bund, west end':'தெற்குக் கரை, மேற்கு முனை',
 'South bund, east':'தெற்குக் கரை, கிழக்குப் பகுதி','East bund, middle':'கிழக்குக் கரை, நடுப்பகுதி',
 'North-east bund':'வடகிழக்குக் கரை','East bund, steps':'கிழக்குக் கரை, படிக்கட்டுகள்','North tip':'வடக்கு முனை',
 // map panel
 'Selected location':'தேர்ந்தெடுத்த இடம்','Tap a map point for details.':'விவரங்களுக்கு வரைபடத்தில் ஒரு புள்ளியைத் தொடவும்.',
 '{n} sightings':'{n} பதிவுகள்','No named species in this selection.':'இந்தத் தேர்வில் பெயரிடப்பட்ட இனங்கள் இல்லை.',
 'Dense surface plant cover':'அடர்ந்த மேற்பரப்புத் தாவரப் போர்வை','Possible surface plant cover':'மேற்பரப்புத் தாவரங்கள் இருக்கலாம்',
 'Low surface plant signal':'மேற்பரப்புத் தாவர அறிகுறி குறைவு','Likely open water':'திறந்த நீராக இருக்க வாய்ப்பு அதிகம்',
 'Possible open water':'திறந்த நீராக இருக்கலாம்','Low open-water signal':'திறந்த நீர் அறிகுறி குறைவு',
 'Approximate {k} from map colours':'வரைபட நிறங்களிலிருந்து தோராயமான {k}',
 'Satellite reading from {d}. Field verification can confirm plant species and water conditions.':'{d} செயற்கைக்கோள் அளவீடு. தாவர இனத்தையும் நீரின் நிலையையும் களத்தில் நேரில் சரிபார்க்கலாம்.',
 'No readings at this point from the active layers. Tap a sighting or work marker, or turn on a water layer to inspect the imagery.':'இயக்கத்தில் உள்ள அடுக்குகளில் இந்த இடத்துக்கு அளவீடு இல்லை. ஒரு பதிவையோ பணிக் குறியையோ தொடவும், அல்லது படத்தை ஆய்வு செய்ய நீர் அடுக்கை இயக்கவும்.',
 'At this spot':'இந்த இடத்தில்','{n} volunteers':'{n} தன்னார்வலர்கள்','Illustrative activity photo':'பணியை விளக்கும் புகைப்படம்',
 'Clouds on {d}.':'{d} அன்று மேகமூட்டம்.','Estimates from {d}.':'மதிப்பீடுகள் {d} படத்திலிருந்து.',
 'No earlier clear reading in this range.':'இந்தக் காலத்தில் இதற்கு முந்தைய தெளிவான அளவீடு இல்லை.',
 '{n} bird sightings':'{n} பறவைப் பதிவுகள்','Public bird sightings':'பொதுப் பறவைப் பதிவுகள்',
 '{n} sightings · {a} to {b}':'{n} பதிவுகள் · {a} முதல் {b} வரை',
 // monthly chart
 '{n} species recorded':'{n} இனங்கள் பதிவு','{v}% estimated hyacinth cover · {w}% estimated open water':'{v}% ஆகாயத்தாமரை மதிப்பீடு · {w}% திறந்த நீர் மதிப்பீடு',
 'No clear satellite image':'தெளிவான செயற்கைக்கோள் படம் இல்லை','{n} activities':'{n} பணிகள்',
 'bird records':'பறவைப் பதிவுகள்','clear satellite imagery':'தெளிவான செயற்கைக்கோள் படம்','activity records':'பணிப் பதிவுகள்','No records':'பதிவுகள் இல்லை',
 'Bird species recorded by month':'மாதவாரியாகப் பதிவான பறவை இனங்கள்','Estimated hyacinth and open water by month':'மாதவாரியாக ஆகாயத்தாமரை மற்றும் திறந்த நீர் மதிப்பீடு',
 'KAPMI activities by month':'மாதவாரியாக KAPMI பணிகள்','Data available by month':'மாதவாரியாகக் கிடைக்கும் தரவு',
 'Scroll through the months and select a bar.':'மாதங்களை நகர்த்திப் பார்த்து ஒரு பட்டையைத் தேர்ந்தெடுக்கவும்.',
 'Satellite image · {d}':'செயற்கைக்கோள் படம் · {d}','No satellite image':'செயற்கைக்கோள் படம் இல்லை',
 '{a} to {b}':'{a} முதல் {b} வரை',' · Cloudy image':' · மேகமூட்டமான படம்',' · Clearest available image':' · கிடைக்கும் தெளிவான படம்',' · No imagery in range':' · இந்தக் காலத்தில் படம் இல்லை',
 '{n} sightings across {m} species':'{m} இனங்களில் {n} பதிவுகள்',
 // bird evidence
 'identified waterbird species':'கண்டறியப்பட்ட நீர்ப்பறவை இனங்கள்','flagged species across the archive':'காப்பில் குறிக்கப்பட்ட (பாதுகாப்புக்குரிய) இனங்கள்',
 'Dec–Feb records: {w}. Jun–Aug records: {s}. Seasonal totals reflect both birds and observation effort.':'டிசம்பர்–பிப்ரவரி பதிவுகள்: {w}. ஜூன்–ஆகஸ்ட் பதிவுகள்: {s}. பருவ மொத்தங்கள் பறவைகளையும் கண்காணிப்பு முயற்சியையும் சேர்த்தே காட்டுகின்றன.',
 'Most recorded species':'அதிகம் பதிவான இனங்கள்','Annual sightings':'ஆண்டுவாரியான பதிவுகள்',
 '{y} · {n} sightings':'{y} · {n} பதிவுகள்','{y}, {n} sightings':'{y}, {n} பதிவுகள்',
 'Waterbird groups use species names in the archive.':'நீர்ப்பறவைக் குழுக்கள் காப்பில் உள்ள இனப் பெயர்களை வைத்துக் கணக்கிடப்பட்டவை.',
 // water table
 'Annual averages and murkiness':'ஆண்டுச் சராசரிகளும் கலங்கல் நிலையும்','Year':'ஆண்டு','Est. cover %':'தாவரப் போர்வை % (மதிப்பீடு)',
 'Open water %':'திறந்த நீர் %','Murkiness index':'கலங்கல் குறியீடு',
 'Means of clear archive observations, with ellipses for continuing decimals. Murkiness is the archive’s satellite NDTI proxy.':'தெளிவான படங்களின் சராசரிகள்; தொடரும் தசம எண்களுக்குப் புள்ளிகள் இடப்பட்டுள்ளன. கலங்கல் என்பது செயற்கைக்கோள் NDTI அடிப்படையிலான தோராய அளவு.',
 '{d} · {v}% estimated hyacinth':'{d} · {v}% ஆகாயத்தாமரை மதிப்பீடு','{d} · {v}% open water':'{d} · {v}% திறந்த நீர்',
 'Estimated hyacinth cover and open water across the full Sentinel-2 archive':'முழு Sentinel-2 காப்பிலும் ஆகாயத்தாமரைப் போர்வையும் திறந்த நீரும்',
 'Estimated hyacinth':'ஆகாயத்தாமரை மதிப்பீடு',
 // chapter overview
 'Bird diversity':'பறவைப் பன்முகம்','Bird species recorded':'பதிவான பறவை இனங்கள்',
 '{n} sightings from {a} to {b}.':'{a} முதல் {b} வரை {n} பதிவுகள்.','Latest bird record {d}.':'கடைசிப் பறவைப் பதிவு {d}.',
 'Tap a pink circle for sightings at that spot.':'அந்த இடத்தின் பதிவுகளைக் காண இளஞ்சிவப்பு வட்டத்தைத் தொடவும்.','View on eBird':'eBird-இல் பார்க்க',
 'Water & habitat':'நீரும் வாழிடமும்','Water hyacinth cover estimate':'ஆகாயத்தாமரைப் போர்வை மதிப்பீடு',
 'Open water covered {w}% of the study area, or about {a} acres, on {d}. Tap a highlighted spot for its reading.':'{d} அன்று ஆய்வுப் பகுதியில் {w}%, அதாவது சுமார் {a} ஏக்கர், திறந்த நீராக இருந்தது. ஒரு இடத்தின் அளவீட்டைக் காண அதைத் தொடவும்.',
 'Sewage can fuel plant growth. The estimate covers surface plants. Compare similar seasons and verify species in the field.':'கழிவுநீர் தாவர வளர்ச்சியைத் தூண்டலாம். இந்த மதிப்பீடு மேற்பரப்புத் தாவரங்களுக்கு மட்டுமே. ஒரே பருவங்களை ஒப்பிட்டு, இனத்தைக் களத்தில் சரிபார்க்கவும்.',
 'No clear observation in the selected period.':'தேர்ந்தெடுத்த காலத்தில் தெளிவான படம் இல்லை.',
 'Community action':'மக்கள் செயல்பாடு','Weeks of volunteer work':'வாரங்கள் தன்னார்வப் பணி',
 '347 volunteers · weekly work since 2022 · project notes, Dec 2026':'347 தன்னார்வலர்கள் · 2022 முதல் வாராந்திரப் பணி · திட்டக் குறிப்புகள், டிசம்பர் 2026',
 '{n} activities in this period.':'இந்தக் காலத்தில் {n} பணிகள்.','Tap a work marker or photo for details.':'விவரங்களுக்கு ஒரு பணிக் குறியையோ புகைப்படத்தையோ தொடவும்.',
 'Activity records are simulated.':'பணிப் பதிவுகள் மாதிரித் தரவு (உருவாக்கப்பட்டவை).',
 'Choose map layers to explore birds, water and KAPMI work in the same period.':'ஒரே காலத்தில் பறவைகள், நீர், KAPMI பணிகளைக் காண வரைபட அடுக்குகளைத் தேர்ந்தெடுக்கவும்.',
 // headline metrics
 'bird species':'பறவை இனங்கள்','{n} sightings · 2014–2026':'{n} பதிவுகள் · 2014–2026','estimated water hyacinth':'ஆகாயத்தாமரை மதிப்பீடு',
 'weeks of volunteer work':'வாரங்கள் தன்னார்வப் பணி','Through Dec 2026':'டிசம்பர் 2026 வரை',
 // insight cards
 'A case for sanctuary status':'சரணாலய அந்தஸ்துக்கான சான்று','{n} sightings across {m} species.':'{m} இனங்களில் {n} பதிவுகள்.',
 'Public bird archive · 2014–2026':'பொதுப் பறவைப் பதிவுக் காப்பு · 2014–2026','Changes in habitat':'வாழிடத்தில் மாற்றங்கள்',
 'Sentinel-2 · 145 usable observations':'Sentinel-2 · பயன்படுத்தக்கூடிய 145 படங்கள்','KAPMI volunteer work':'KAPMI தன்னார்வப் பணிகள்',
 '{w} weeks of volunteer work and {v} volunteers, according to the December 2026 project notes.':'டிசம்பர் 2026 திட்டக் குறிப்புகளின்படி {w} வாரங்கள் தன்னார்வப் பணி, {v} தன்னார்வலர்கள்.',
 'Activity records':'பணிப் பதிவுகள்','KAPMI volunteer programme':'KAPMI தன்னார்வத் திட்டம்',
 'Migration and pressures on Korattur Lake':'கொரட்டூர் ஏரியில் வலசைப் பறவைகளும் அழுத்தங்களும்',
 'Water hyacinth and flood risk at Korattur Lake':'கொரட்டூர் ஏரியில் ஆகாயத்தாமரையும் வெள்ள அபாயமும்',
 // news (titles only; outlet names stay as published)
 'KAPMI volunteers raise slogans to declare Korattur a bird sanctuary and stop sewage':'கொரட்டூரை பறவைகள் சரணாலயமாக அறிவிக்கவும் கழிவுநீரைத் தடுக்கவும் KAPMI தன்னார்வலர்கள் முழக்கம்',
 'Citizens and NGOs clear seemai karuvelam, and ask for a bird sanctuary':'பொதுமக்களும் தொண்டு நிறுவனங்களும் சீமைக் கருவேலத்தை அகற்றி, பறவைகள் சரணாலயம் கோருகின்றனர்',
 'Bird sanctuary status for Korattur Lake raised in the Assembly':'கொரட்டூர் ஏரிக்கு பறவைகள் சரணாலய அந்தஸ்து: சட்டப்பேரவையில் கோரிக்கை',
 'Residents: the lake that gave drinking water is now a sewage pool':'குடிநீர் தந்த ஏரி இன்று கழிவுநீர்க் குட்டை: குடியிருப்போர் வேதனை',
 'Public protest to stop sewage mixing into Korattur Lake':'கொரட்டூர் ஏரியில் கழிவுநீர் கலப்பதைத் தடுக்கக் கோரி பொதுமக்கள் போராட்டம்',
 'Korattur Lake polluted by official neglect: seven years of people’s struggle':'அதிகாரிகளின் அலட்சியத்தால் மாசடைந்த கொரட்டூர் ஏரி: ஏழு ஆண்டு மக்கள் போராட்டம்',
 'S. Sekaran: people and government must work together to save Korattur Lake':'எஸ். சேகரன்: கொரட்டூர் ஏரியைக் காக்க மக்களும் அரசும் இணைந்து செயல்பட வேண்டும்',
 'Sunday lake work videos from KAPMI':'KAPMI-யின் ஞாயிறு ஏரிப் பணிக் காணொளிகள்'
}
// static page text, by data-i18n key
const TA_HTML={
 title:'கொரட்டூர் ஏரி கண்காணிப்பு | பறவைகள் சரணாலயத்தை நோக்கி',
 brand:'கொரட்டூர் ஏரி பாதுகாப்பு மக்கள் இயக்கம்',navMap:'ஏரி வரைபடம்',navInsights:'தகவல்கள்',navMedia:'ஊடகங்களில்',navSources:'ஆதாரங்கள்',
 h1:'கொரட்டூர் ஏரி கண்காணிப்பு',goal:'கொரட்டூர் ஏரியை பறவைகள் சரணாலயமாக்கும் நோக்கில்.',
 satellite:'செயற்கைக்கோள்',street:'தெரு வரைபடம்',noSatellite:'இந்தத் தேர்வுக்குச் செயற்கைக்கோள் படம் இல்லை',
 selTitle:'தேர்ந்தெடுத்த இடம்',selHint:'விவரங்களுக்கு வரைபடத்தில் ஒரு புள்ளியைத் தொடவும்.',
 overTime:'காலவாரியாகப் பார்க்க',allData:'முழுத் தரவு',six:'கடந்த 6 மாதங்கள்',from:'முதல்',to:'வரை',apply:'காட்டு',
 rangeError:'தொடக்க மாதம் முடிவு மாதத்துக்கு முன்போ அதே மாதமாகவோ இருக்க வேண்டும்.',
 keyHyacinth:'ஆகாயத்தாமரை மதிப்பீடு',keyWater:'திறந்த நீர் மதிப்பீடு',earlier:'முந்தைய',later:'பிந்தைய',
 insights:'ஏரி பற்றிய தகவல்கள்',insightsSub:'பறவைப் பதிவுகள், செயற்கைக்கோள் அளவீடுகள், KAPMI பணிகள்: முழுக் காப்பிலிருந்தும்.',
 media:'ஊடகங்களில்',sources:'ஆதாரங்கள்',
 srcBirds:'<b>பறவைகள்.</b> இந்தத் தளத்தில் eBird மற்றும் பிற GBIF ஆதாரங்களிலிருந்து <span id="sourceBirdCount"></span> உள்ளன. வரைபட ஏரி எல்லைக்குள்ளோ அதிலிருந்து 20 மீட்டருக்குள்ளோ உள்ள புள்ளிகள் மட்டும் சேர்க்கப்பட்டுள்ளன. ஒவ்வொரு பதிவும் ஓர் இனத்தின் பதிவு; தனிப் பறவைகளின் எண்ணிக்கை அல்ல. கண்காணிப்பு முயற்சி காலத்துக்கும் இடத்துக்கும் ஏற்ப மாறுபடும். பாதுகாப்புக்காகக் குறிக்கப்பட்ட இனங்கள் மொத்தக் கணக்கில் மட்டுமே சேர்க்கப்பட்டுள்ளன; அவற்றின் பெயர்களும் துல்லியமான இடங்களும் தளத்தில் இல்லை.',
 srcWater:'<b>நீர்.</b> Sentinel-2 காப்பில் 592 ஏக்கர் ஆய்வுப் பகுதிக்குப் பயன்படுத்தக்கூடிய 145 படங்களும் மேகமூட்டமான 39 பதிவுகளும் உள்ளன. மிதக்கும் தாவரப் படலங்களைக் குறிக்க, வரைபடத்தில் காட்டப்படும் தாவரப் போர்வையை “ஆகாயத்தாமரைப் போர்வை மதிப்பீடு” என்று குறிப்பிடுகிறோம். செயற்கைக்கோள் வகைப்படுத்தலில் பிற தாவரங்களும் சேரலாம்; அது தாவர இனத்தையோ நீரின் தரத்தையோ போர்வைக்கான காரணத்தையோ உறுதிப்படுத்தாது. கழிவுநீர் தாவர வளர்ச்சிக்கு ஊட்டம் சேர்க்கலாம். ஒரே பருவங்களை ஒப்பிட்டு, களத்தில் நிலையைச் சரிபார்க்கவும். திறந்த நீர்ப் பரப்பளவு ஆய்வுப் பகுதியில் வகைப்படுத்தப்பட்ட பங்கிலிருந்து மதிப்பிடப்பட்டது. கலங்கல் குறியீடு பார்வை அடிப்படையிலான தோராய அளவு; ஆய்வக அலகுகள் இல்லை.',
 srcMaps:'<b>வரைபடங்கள்.</b> தேதியிட்ட செயற்கைக்கோள் படங்கள் Sentinel-2-இலிருந்து. தெரு வரைபடம் © OpenStreetMap பங்களிப்பாளர்கள். புள்ளிக்கோடு ஆய்வு எல்லை. மேகமூட்டமான தேதிகளில் மேகப் படமும், தேர்ந்தெடுத்த காலத்தில் கிடைத்தால் கடைசித் தெளிவான அளவீடுகளும் காட்டப்படும்.',
 srcWork:'<b>KAPMI பணிகள்.</b> டிசம்பர் 2026 திட்டக் குறிப்புகளின்படி 240 வாராந்திரப் பணி அமர்வுகளும் 347 தன்னார்வலர்களும். பணிப் பதிவேடு, தேதிகள், இடங்கள், அளவுகள் அனைத்தும் மாதிரித் தரவு (உருவாக்கப்பட்டவை). புகைப்படங்கள் பணி வகைகளை விளக்க மட்டுமே. KAPMI பணிகள் பற்றி அறிய <a href="https://kapmi.org/">KAPMI இணையதளத்தைப்</a> பார்க்கவும்.',
 srcThumb:'<b>பகிர்வுப் படம்.</b> PARITHIMATHI எடுத்த புகைப்படத்திலிருந்து தழுவப்பட்டது. இந்தத் தழுவல் <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> உரிமத்தின் கீழ் கிடைக்கிறது. <a href="https://commons.wikimedia.org/wiki/File:Flamingos_at_Korattur_Lake.jpg">மூலப் புகைப்படம்</a>',
 builtBy:'உருவாக்கம்: <strong>Reckoning River</strong>',layers:'வரைபட அடுக்குகள்'
}
function t(text,vars){
 let out=LANG==='ta'&&TA[text]||text
 if(vars)for(const key in vars)out=out.split('{'+key+'}').join(vars[key])
 return out
}
const LOCALE=LANG==='ta'?'ta-IN':'en-GB'
function translateNote(note){
 let m
 if((m=note.match(/^(\d+) volunteers cleared plastic and debris on the (.+)\.$/)))return `${m[1]} தன்னார்வலர்கள் ${placeTa(m[2])} பகுதியில் பிளாஸ்டிக்கையும் குப்பைகளையும் அகற்றினர்.`
 if((m=note.match(/^(\d+) native saplings planted on the bund\.$/)))return `கரையில் ${m[1]} நாட்டு மரக்கன்றுகள் நடப்பட்டன.`
 if((m=note.match(/^Watering, weeding and fence repair by (\d+) volunteers\.$/)))return `${m[1]} தன்னார்வலர்கள் நீர் பாய்ச்சுதல், களையெடுத்தல், வேலி சீரமைப்பு செய்தனர்.`
 if((m=note.match(/^About (\d+) tonnes of water hyacinth pulled out at the shore\.$/)))return `கரையோரத்தில் சுமார் ${m[1]} டன் ஆகாயத்தாமரை அகற்றப்பட்டது.`
 if(note==='Morning bird walk for residents and students.')return 'குடியிருப்போருக்கும் மாணவர்களுக்கும் காலைப் பறவை நடை.'
 return note
}
function placeTa(place){
 const hit=Object.keys(TA).find(k=>k.toLowerCase()===place.toLowerCase())
 return hit?TA[hit]:place
}
if(LANG==='ta'){
 document.documentElement.lang='ta'
 document.title=TA_HTML.title
 for(const el of document.querySelectorAll('[data-i18n]')){
  const html=TA_HTML[el.dataset.i18n]
  if(html!==undefined)el.innerHTML=html
 }
 for(const act of activities){
  act.note=translateNote(act.note)
  act.title=t(act.title);act.unit=t(act.unit);act.location=t(act.location)
 }
 for(const item of news)item[1]=t(item[1])
}
const langButton=document.getElementById('langToggle')
if(langButton){
 langButton.textContent=LANG==='ta'?'English':'தமிழ்'
 langButton.setAttribute('aria-label',LANG==='ta'?'Switch to English':'தமிழில் பார்க்க')
 langButton.onclick=()=>{
  const next=LANG==='ta'?'en':'ta'
  try{localStorage.setItem('klw-lang',next)}catch(e){}
  const url=new URL(location.href)
  url.searchParams.set('lang',next)
  location.replace(url.toString())
 }
}
