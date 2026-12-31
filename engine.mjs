// Original, deterministic evidence rules. No LLM, browser scraping, or remote claim upload.
export const MAX_CLAIM = 600;
const REVIEWED = "2026-12-31";
const source = (name, label, url, note) => Object.freeze({name,label,url,note,reviewed:REVIEWED});
export const SOURCES = Object.freeze({
  planets: source("NASA", "About the Planets", "https://science.nasa.gov/solar-system/planets/", "NASA recognizes eight planets in the Solar System; Jupiter is the largest."),
  sun: source("NASA", "Our Solar System", "https://science.nasa.gov/svs/our-solar-system/", "The Solar System contains a central star, the Sun, and eight planets."),
  moon: source("NASA", "Moon Phases", "https://science.nasa.gov/moon/moon-phases/", "We see the Moon because sunlight illuminates its surface, and its visible illuminated portion changes during its orbit."),
  mars: source("NASA", "Mars: Facts", "https://science.nasa.gov/mars/facts/", "Mars is planet number four in order of distance from the Sun."),
  antibiotics: source("CDC", "Healthy Habits: Antibiotic Do's and Don'ts", "https://www.cdc.gov/antibiotic-use/about/index.html", "Antibiotics act against certain bacterial infections; they do not treat viral infections."),
  boiling: source("USGS", "Yellowstone's Boiling Waters", "https://www.usgs.gov/observatories/yvo/news/how-hot-are-yellowstones-boiling-waters-some-are-hotter-others", "Pure water boils at 100 °C (212 °F) under standard atmospheric pressure; pressure and dissolved materials affect boiling temperature."),
  light: source("NIST", "CODATA: Speed of light in vacuum", "https://physics.nist.gov/cuu/Constants/Value/c.html", "The SI-defined speed of light in vacuum is exactly 299,792,458 m/s."),
  oceans: source("NOAA", "How many oceans are there?", "https://oceanservice.noaa.gov/facts/howmanyoceans.html", "One interconnected ocean covers roughly 71 percent of the Earth's surface.")
});
const planets = ["mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"];
const words = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10};
function n(raw) { return words[raw] ?? Number(raw.replace(/,/g,"")); }
function normalize(s) {
  return s.normalize("NFKC").replace(/[’‘]/gu,"'").replace(/\s+/gu," ").trim().toLowerCase().replace(/\.$/u,"");
}
function result(status, explanation, sources = [], extra = {}) {
  return {status,explanation,sources,method:"reviewed-local-rule",...extra};
}
const unknown = (explanation = "No reviewed rule covers the entire statement. This does not mean it is false.") =>
  result("insufficient", explanation, [], {method:"abstention"});
function decide(actual, expected, explanation, key) {
  return result(actual === expected ? "supported" : "contradicted", explanation, [SOURCES[key]]);
}
export function checkClaim(input) {
  if (typeof input !== "string" || !input.trim()) return unknown("Select or enter one factual statement.");
  if (input.length > MAX_CLAIM) return unknown("This selection is longer than 600 characters. Select one complete, short statement; the extension never silently truncates it.");
  const q = normalize(input);
  // Anchored grammars avoid matching a clause inside a quote, hypothetical, question, or multi-claim sentence.
  let m;
  m = q.match(/^(?:(?:our|the) solar system (?:has|contains) (\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) planets|there are (\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) planets in (?:our|the) solar system)$/u);
  if (m) return decide(n(m[1] || m[2]),8,"The recognized planet count is eight.", "planets");
  m = q.match(/^(mercury|venus|earth|mars|jupiter|saturn|uranus|neptune|pluto) is the largest planet in (?:our|the) solar system$/u);
  if (m) return decide(m[1],"jupiter","NASA identifies Jupiter as the largest planet in this Solar System.","planets");
  m = q.match(/^(mercury|venus|earth|mars|jupiter|saturn|uranus|neptune) is the (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) planet from the sun$/u);
  if (m) return decide(planets.indexOf(m[1])+1,n(m[2]),`NASA places ${m[1][0].toUpperCase()+m[1].slice(1)} at position ${planets.indexOf(m[1])+1} from the Sun.`,m[1]==="mars"?"mars":"planets");
  m = q.match(/^the sun is (a star|a planet)$/u);
  if (m) return decide(m[1],"a star","The Sun is our Solar System's star.","sun");
  m = q.match(/^the moon (reflects sunlight|produces its own visible light|shines with its own visible light)$/u);
  if (m) return decide(m[1],"reflects sunlight","Moonlight as seen from Earth is reflected sunlight, rather than self-produced visible light.","moon");
  m = q.match(/^antibiotics (can|cannot|can't|do|do not|don't) treat (?:viral infections|infections caused by viruses)$/u);
  if (m) return decide(["cannot","can't","do not","don't"].includes(m[1]),true,"CDC explains that antibiotics do not treat infections caused by viruses. This is educational information, not a prescribing recommendation.","antibiotics");
  m = q.match(/^(?:pure water boils at (-?\d{1,4}(?:\.\d{1,3})?)\s*(?:°\s*)?(c|f|degrees celsius|degrees fahrenheit) (?:at sea level|at standard atmospheric pressure)|at (?:sea level|standard atmospheric pressure), pure water boils at (-?\d{1,4}(?:\.\d{1,3})?)\s*(?:°\s*)?(c|f|degrees celsius|degrees fahrenheit))$/u);
  if (m) {
    const num=Number(m[1]??m[3]), unit=m[2]??m[4];
    const expected=["c","degrees celsius"].includes(unit)?100:212;
    const near=Math.abs(num-expected)<= (expected===100?2:3.6);
    if(q.includes("sea level")&&num!==expected&&near) return result("insufficient","Local pressure varies even at sea level; the claim is near the standard reference value. A precise local measurement needs pressure information.",[SOURCES.boiling],{method:"abstention"});
    return decide(num,expected,"The reference boiling point for pure water at one atmosphere is 100 °C / 212 °F. The rule uses that standard, not instantaneous local pressure.","boiling");
  }
  m = q.match(/^the speed of light in (?:a )?vacuum is (\d{1,3}(?:,\d{3})+|\d{1,12})\s*(m\/s|meters per second|metres per second)$/u);
  if (m) return decide(n(m[1]),299792458,"NIST's SI-defined value is exactly 299,792,458 m/s. This check applies to an exact measurement claim, not an approximation.","light");
  m = q.match(/^(?:the ocean covers (?:about|roughly|approximately) (\d{1,2}(?:\.\d{1,2})?)\s*(?:%|percent) of (?:the )?earth's surface|(?:about|roughly|approximately) (\d{1,2}(?:\.\d{1,2})?)\s*(?:%|percent) of (?:the )?earth's surface is covered by (?:the )?ocean)$/u);
  if (m) {
    const p=Number(m[1]??m[2]);
    // NOAA publishes a rounded figure: support near 71, contradict only clearly far values,
    // abstain at boundary instead of inventing exact uncertainty.
    if (Math.abs(p-71)<=1) return result("supported","NOAA gives approximately 71%; the claim is within one percentage point of that rounded figure.",[SOURCES.oceans]);
    if (Math.abs(p-71)>=5) return result("contradicted","NOAA gives approximately 71%; the claim differs by at least five percentage points.",[SOURCES.oceans]);
    return result("insufficient","The claim is close to, but not clearly supported by, the rounded NOAA estimate. Consult the original source.",[SOURCES.oceans],{method:"abstention"});
  }
  const live = parsePopulation(q);
  if (live) return result("lookup","A narrowly defined annual population claim can be compared with World Bank's population indicator. The lookup is optional and has not yet happened.",[],{method:"live-lookup-required",lookup:live});
  return unknown();
}
const COUNTRIES = Object.freeze({canada:"CAN",egypt:"EGY","united states":"USA","united states of america":"USA","united kingdom":"GBR",india:"IND",china:"CHN",brazil:"BRA",germany:"DEU",france:"FRA",japan:"JPN",mexico:"MEX",australia:"AUS",nigeria:"NGA","south africa":"ZAF","saudi arabia":"SAU","south korea":"KOR",italy:"ITA",spain:"ESP",indonesia:"IDN","new zealand":"NZL",argentina:"ARG",pakistan:"PAK","united arab emirates":"ARE",turkey:"TUR","turkiye":"TUR",sweden:"SWE",norway:"NOR",kenya:"KEN"});
export function parsePopulation(input) {
  const q=normalize(input);
  const m=q.match(/^according to the world bank,? the population of ([a-z ]{2,40}) in (\d{4}) was (?:(about|approximately) )?(\d{1,3}(?:,\d{3})+|\d{1,12})(?:\.(\d{1,3}))?(?: (thousand|million|billion))?(?: people)?$/u);
  if (!m) return null;
  const country=m[1],code=COUNTRIES[country],year=Number(m[2]);
  if (!code || year<1960 || year>2030 || (!m[3] && (m[5]||m[6]))) return null;
  const scale={thousand:1e3,million:1e6,billion:1e9}[m[6]]??1;
  const value=n(m[4]+(m[5]?"."+m[5]:""))*scale;
  if (!Number.isFinite(value) || value<=0 || value>1e10) return null;
  // Approximate unit means rounding to its least significant displayed place.
  const tolerance = m[3] ? scale * (10**-(m[5]?.length??0))/2 : 0;
  return {country,code,year,value,tolerance};
}
export function populationURL(lookup) {
  // Do not permit arbitrary URLs, hostnames, indicators or query strings.
  if (!lookup || COUNTRIES[lookup.country] !== lookup.code || !Number.isInteger(lookup.year) || lookup.year<1960 || lookup.year>2030 ||
      !Number.isFinite(lookup.value)||lookup.value<=0||lookup.value>1e10||!Number.isFinite(lookup.tolerance)||lookup.tolerance<0||lookup.tolerance>5e8) throw new Error("Invalid structured request");
  return `https://api.worldbank.org/v2/country/${lookup.code}/indicator/SP.POP.TOTL?date=${lookup.year}&format=json`;
}
export function comparePopulation(lookup, payload, retrievedAt = new Date().toISOString()) {
  let url; try { url = populationURL(lookup); } catch { return unknown("Invalid data lookup request."); }
  const records = payload?.[1], meta=payload?.[0];
  if (!Array.isArray(records) || records.length!==1 || !meta || meta.sourceid!=="2" ||
      records[0]?.countryiso3code!==lookup.code || records[0]?.date!==String(lookup.year) ||
      records[0]?.indicator?.id!=="SP.POP.TOTL" || !Number.isInteger(records[0]?.value) || records[0].value<=0)
    return result("insufficient","The World Bank response did not contain one matching, nonmissing population record. No verdict.",[],{method:"live-data-abstention"});
  const value=records[0].value, match=Math.abs(value-lookup.value)<=lookup.tolerance;
  const display=x=>x.toLocaleString("en-US",{maximumFractionDigits:3});
  const evidence={name:"World Bank",label:`Population, total — ${lookup.code}, ${lookup.year}`,url,note:`Returned value: ${display(value)} people. This indicator uses annual population estimates and may be revised.`,retrievedAt,updated:typeof meta.lastupdated==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(meta.lastupdated)?meta.lastupdated:null};
  return result(match?"supported":"contradicted",`World Bank reports ${display(value)} people for ${lookup.code} in ${lookup.year}; claim: ${display(lookup.value)}. Applied tolerance: ±${display(lookup.tolerance)} people. Verdict is relative to this indicator, not every possible population definition.`,[evidence,{name:"World Bank",label:"Population indicator methodology",url:"https://data.worldbank.org/indicator/SP.POP.TOTL",note:"World Development Indicators, CC BY 4.0."}],{method:"live-data-comparison"});
}
export async function fetchPopulation(lookup, fetcher=globalThis.fetch) {
  try {
    const response=await fetcher(populationURL(lookup),{method:"GET",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw new Error("response");
    const raw=await response.text();
    if (raw.length>100000) throw new Error("response size");
    return comparePopulation(lookup, JSON.parse(raw));
  } catch {
    return result("insufficient","The official data lookup failed or could not be validated. No factual verdict was issued.",[],{method:"live-data-abstention"});
  }
}
