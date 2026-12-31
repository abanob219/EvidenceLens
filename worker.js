// The only stored content is a short-lived selected claim; consumed and removed by the page.
import {MAX_CLAIM} from "./engine.mjs";
const MENU="evidencelens-check";
chrome.runtime.onInstalled.addListener(()=>{
  chrome.contextMenus.removeAll(()=>{
    chrome.contextMenus.create({id:MENU,title:"Check selected claim with EvidenceLens",contexts:["selection"]});
  });
});
chrome.contextMenus.onClicked.addListener(async info=>{
  if(info.menuItemId!==MENU)return;
  const key="claim-"+crypto.randomUUID();
  const text=typeof info.selectionText==="string"?info.selectionText:"";
  await chrome.storage.session.set({[key]:text.length<=MAX_CLAIM?{text,created:Date.now()}:{long:true,created:Date.now()}});
  // Request id, never the text, is in the URL. No durable storage.
  const url=chrome.runtime.getURL("index.html")+"#"+key;
  try { await chrome.tabs.create({url}); } catch(e) { await chrome.storage.session.remove(key); throw e; }
  // Clean expired or abandoned records when subsequent user requests occur.
  const now=Date.now(), records=await chrome.storage.session.get(null);
  await chrome.storage.session.remove(Object.entries(records).filter(([k,v])=>k.startsWith("claim-")&&now-v.created>300000).map(([k])=>k));
});
chrome.action.onClicked.addListener(()=>chrome.tabs.create({url:chrome.runtime.getURL("index.html")}));
