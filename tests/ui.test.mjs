import {test} from "node:test";
import assert from "node:assert/strict";
class Element {
  constructor(){this.textContent="";this.value="";this.hidden=false;this.disabled=false;this.children=[];this.events={};}
  addEventListener(n,cb){this.events[n]=cb;}
  append(...c){this.children.push(...c)}
  replaceChildren(...c){this.children=c}
  focus(){}
}
test("UI module: selected context text is consumed, verdict/source shown, clear resets, and optional network permission declined",async()=>{
 const ids=new Map(),tabs=[];const $=id=>{if(!ids.has(id))ids.set(id,new Element());return ids.get(id);};
 globalThis.document={getElementById:$,createElement:()=>new Element()};
 const key="claim-00000000-0000-0000-0000-000000000000";
 const removed=[];
 globalThis.location={hash:"#"+key,pathname:"/index.html"};
 globalThis.history={replaceState:()=>{}};
 globalThis.chrome={runtime:{id:"test"},storage:{session:{get:async()=>({[key]:{text:"There are nine planets in our solar system.",created:Date.now()}}),remove:async k=>removed.push(k)}},permissions:{request:async p=>{assert.deepEqual(p,{origins:["https://api.worldbank.org/*"]});return false;}}};
 globalThis.open=(...x)=>tabs.push(x);
 await import("../ui.mjs");
 assert.equal($("claim").value,"There are nine planets in our solar system.");
 assert.deepEqual(removed,[key]);assert.equal($("status-label").textContent,"CONTRADICTED");assert.equal($("citations").children.length,1);
 assert.match($("citations").children[0].children[1].href,/^https:\/\/science.nasa.gov/);
 $("clear").events.click();assert.equal($("claim").value,"");assert.equal($("status-label").textContent,"READY");
 $("claim").value="According to the World Bank, the population of Canada in 2020 was about 38 million.";
 $("check").events.click();assert.equal($("live-panel").hidden,false);
 await $("live").events.click();assert.equal($("status-label").textContent,"INSUFFICIENT EVIDENCE");
 assert.match($("explanation").textContent,/not authorized/);
 // Long paste is not silently shortened in the engine or UI.
 $("claim").value="The Sun is a star. "+"x".repeat(600);$("check").events.click();assert.equal($("status-label").textContent,"INSUFFICIENT EVIDENCE");
 assert.match($("count").textContent,/shorten/);
 assert.equal(tabs.length,0);
 for(const name of ["document","location","history","chrome","open"])delete globalThis[name];
});
