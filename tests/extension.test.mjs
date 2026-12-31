import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const manifest=JSON.parse(await fs.readFile(new URL("../manifest.json",import.meta.url)));
test("MV3 only requests minimal required permissions, no broad access",()=>{
 assert.equal(manifest.manifest_version,3);
 assert.deepEqual(manifest.permissions,["contextMenus","storage"]);
 assert.deepEqual(manifest.optional_host_permissions,["https://api.worldbank.org/*"]);
 assert.equal(manifest.host_permissions,undefined);assert.equal(manifest.content_scripts,undefined);
});
test("extension files exist and UI uses explicit modules",async()=>{
 for(const f of [manifest.background.service_worker,...Object.values(manifest.icons),"index.html","styles.css","ui.mjs","engine.mjs"])assert.ok((await fs.stat(new URL("../"+f,import.meta.url))).size>0);
 const html=await fs.readFile(new URL("../index.html",import.meta.url),"utf8");
 assert.match(html,/type="module" src="ui.mjs"/);assert.doesNotMatch(html,/<script[^>]*https?:/i);
});
function event(){return {handler:null,addListener(fn){this.handler=fn}}}
test("context-menu service worker stores only selected short text and no URL or full page",async()=>{
 const data={},tabs=[],menu=[];
 globalThis.chrome={
   runtime:{onInstalled:event(),getURL:p=>"chrome-extension://local/"+p},
   contextMenus:{onClicked:event(),removeAll:fn=>fn(),create:c=>menu.push(c)},
   action:{onClicked:event()},tabs:{create:async p=>tabs.push(p)},
   storage:{session:{set:async d=>Object.assign(data,d),get:async()=>({...data}),remove:async ks=>{for(const k of Array.isArray(ks)?ks:[ks])delete data[k]}}}
 };
 await import("../worker.js");
 chrome.runtime.onInstalled.handler();
 assert.deepEqual(menu[0].contexts,["selection"]);
 await chrome.contextMenus.onClicked.handler({menuItemId:menu[0].id,selectionText:"The Sun is a star.",pageUrl:"https://example.test/private"});
 assert.equal(Object.values(data)[0].text,"The Sun is a star.");
 assert.equal(Object.values(data)[0].pageUrl,undefined);
 assert.match(tabs[0].url,/#claim-/);assert.doesNotMatch(tabs[0].url,/The Sun|private/);
 await chrome.contextMenus.onClicked.handler({menuItemId:menu[0].id,selectionText:"x".repeat(601)});
 assert.ok(Object.values(data).some(v=>v.long&&!v.text));
 chrome.action.onClicked.handler();
 assert.equal(tabs.at(-1).url,"chrome-extension://local/index.html");
 delete globalThis.chrome;
});
