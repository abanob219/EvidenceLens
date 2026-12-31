import {checkClaim,fetchPopulation,MAX_CLAIM} from "./engine.mjs";
const $=id=>document.getElementById(id);
const claim=$("claim"),check=$("check"),live=$("live"),clear=$("clear");
const extension=globalThis.chrome?.runtime?.id ? globalThis.chrome : null;
const labels={
  supported:["✓","SUPPORTED","Evidence supports this wording"],
  contradicted:["×","CONTRADICTED","Evidence conflicts with this wording"],
  insufficient:["?","INSUFFICIENT EVIDENCE","No reliable verdict"],
  lookup:["↗","LOOKUP AVAILABLE","A live check is available"]
};
let generation=0, current=null;
function render(r){
  current=r;const [symbol,label,title]=labels[r.status];
  $("verdict").className="verdict "+r.status;
  $("status-icon").textContent=symbol;$("status-label").textContent=label;$("status-title").textContent=title;
  $("explanation").textContent=r.explanation;$("method").textContent=r.method.replaceAll("-"," ");
  $("live-panel").hidden=r.status!=="lookup";live.disabled=false;
  $("citations").replaceChildren();
  for(const s of r.sources){
    const card=document.createElement("article");card.className="citation";
    const brand=document.createElement("small");brand.textContent=s.name;
    const a=document.createElement("a");a.textContent=s.label+" ↗";a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";
    const note=document.createElement("p");note.textContent=s.note;
    const stamp=document.createElement("span");stamp.className="stamp";stamp.textContent=s.reviewed?"Bundled source reviewed "+s.reviewed+" · Not fetched live":(s.retrievedAt?"Retrieved "+s.retrievedAt+(s.updated?" · Dataset update "+s.updated:""):"Official reference");
    card.append(brand,a,note,stamp);$("citations").append(card);
  }
}
function reset(){
  generation++;current=null;$("verdict").className="verdict neutral";$("status-icon").textContent="?";$("status-label").textContent="READY";$("status-title").textContent="Enter a factual claim";
  $("explanation").textContent="The assistant will display the relevant evidence, source and scope. It does not declare an unsupported claim false.";
  $("method").textContent="Waiting for input";$("citations").replaceChildren();$("live-panel").hidden=true;live.disabled=false;
}
function count(){ $("count").textContent=claim.value.length+" / "+MAX_CLAIM+" characters"+(claim.value.length>MAX_CLAIM?" · shorten to one complete claim":""); }
function evaluate(){generation++;render(checkClaim(claim.value));count();}
claim.addEventListener("input",()=>{count();reset();});check.addEventListener("click",evaluate);
clear.addEventListener("click",()=>{claim.value="";count();reset();claim.focus();});
claim.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter")evaluate();});
for(const [label,text] of [["Planet count","There are nine planets in our solar system."],["Moonlight","The Moon reflects sunlight."],["Unknown","This product cures every disease."],["Annual population","According to the World Bank, the population of Canada in 2020 was about 38 million."]]){
  const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",()=>{claim.value=text;evaluate();});
  $("examples").append(b);
}
live.addEventListener("click",async()=>{
  const r=current;if(r?.status!=="lookup")return;
  const token=++generation;live.disabled=true;
  if(!extension){render({status:"insufficient",explanation:"The standalone preview does not perform live network lookups. Load the unpacked browser extension for the optional permission flow.",sources:[],method:"preview-abstention"});return;}
  let allowed=false;
  try{allowed=await extension.permissions.request({origins:["https://api.worldbank.org/*"]});}catch{}
  if(token!==generation)return;
  if(!allowed){render({status:"insufficient",explanation:"Official data access was not authorized. No lookup or factual verdict was issued.",sources:[],method:"permission-declined"});return;}
  const answer=await fetchPopulation(r.lookup);
  if(token===generation)render(answer);
});
const domains={
  official:"(site:.gov OR site:who.int OR site:un.org)",
  science:"(site:science.nasa.gov OR site:nist.gov OR site:usgs.gov OR site:noaa.gov)",
  health:"(site:cdc.gov OR site:nih.gov OR site:who.int)",
  world:"(site:data.worldbank.org OR site:un.org OR site:oecd.org)",
  papers:"site:pubmed.ncbi.nlm.nih.gov"
};
$("research").addEventListener("click",()=>{
  const q=claim.value.trim();if(!q||q.length>MAX_CLAIM){claim.focus();return;}
  if(!globalThis.confirm("Open Google Search and send your selected claim to Google? Only continue if it contains no sensitive information.")) return;
  const family=domains[$("domain").value]??domains.official;
  // Quote the user text as a literal phrase; remove quotes so input cannot alter domain filters.
  const url="https://www.google.com/search?q="+encodeURIComponent('"'+q.replaceAll('"',"")+'" '+family);
  globalThis.open(url,"_blank","noopener,noreferrer");
});
if(extension&&/^#claim-[0-9a-f-]{36}$/.test(location.hash)){
  const key=location.hash.slice(1);
  try{
    const data=(await extension.storage.session.get(key))[key];
    await extension.storage.session.remove(key);
    if(data&&Date.now()-data.created<300000&&Date.now()>=data.created){
      if(data.long)render({status:"insufficient",explanation:"The selected text exceeded 600 characters. Select one short complete statement; no portion was silently evaluated.",sources:[],method:"selection-too-long"});
      else if(typeof data.text==="string"&&data.text.length<=MAX_CLAIM){claim.value=data.text;evaluate();}
    }
  }catch{}
  history.replaceState(null,"",location.pathname);
}
count();
