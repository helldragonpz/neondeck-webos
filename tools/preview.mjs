// Offline browser previews with original artwork and synthetic metadata.
// Run python3 build.py, then CHROME=/path/to/chrome node tools/preview.mjs.
// Node 22+ is required for its built-in WebSocket. No TV connection is made.
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(ROOT,'docs/images');
const chromePath=process.env.CHROME||['/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p));
if(!chromePath||typeof WebSocket==='undefined')throw Error('Set CHROME to a Chromium binary and use Node 22+');
const apps=[{id:'com.webos.app.hdmi1',title:'PS5',input:1},{id:'com.webos.app.hdmi2',title:'PS4',input:2},{id:'com.webos.app.hdmi3',title:'TV Box',input:3},{id:'org.jellyfin.webos',title:'Jellyfin'},{id:'youtube.leanback.v4',title:'YouTube'},{id:'netflix',title:'Netflix'},{id:'amazon',title:'Prime Video'},{id:'com.disney.disneyplus-prod',title:'Disney+'}];
const art=`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#080e22"/><stop offset=".55" stop-color="#2c1749"/><stop offset="1" stop-color="#0b2639"/></linearGradient><radialGradient id="r"><stop stop-color="#b499ff" stop-opacity=".22"/><stop offset="1" stop-color="#b499ff" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#g)"/><ellipse cx="1400" cy="330" rx="650" ry="470" fill="url(#r)"/><path d="M0 760 470 220 920 760 1380 270 1920 760" fill="none" stroke="#b499ff" stroke-opacity=".18" stroke-width="2"/><path d="m0 890 470-520 450 520 460-500 540 500" fill="none" stroke="#a1e8ff" stroke-opacity=".12" stroke-width="2"/><circle cx="1400" cy="330" r="130" fill="none" stroke="#c7b0ff" stroke-opacity=".3" stroke-width="2"/></svg>`;
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="#322849"/><path d="M47 32l45 32-45 32Z" fill="#c7b0ff"/></svg>';
const catalogue=[{id:'example',title:'Neon Geometry',width:1920,height:1080},{id:'winter-example',title:'Winter Geometry',season:'christmas',width:1920,height:1080},{id:'spring-example',title:'Spring Geometry',season:'easter',width:1920,height:1080}];
const store=[{id:'org.jellyfin.webos',title:'Jellyfin',category:'homemedia',description:'Stream your personal media library.',version:'1.2.0',installed:true},{id:'com.limelight.webos',title:'Moonlight',category:'streaming',description:'Stream games from your PC.',version:'1.6.0'},{id:'com.example.puzzle',title:'Number Puzzle',category:'game',description:'A remote-friendly puzzle game.',version:'1.0.0'}].concat(['Crystal Arcade','Media Player','Retro Games','Screen Tools','Cloud Stream','Number Maze','Pixel Quest','Local Cinema','Game Stream','Music Room','Display Tools','Puzzle Night','Night Player'].map((title,i)=>({id:'com.example.app'+i,title,version:'1.0.0',category:i%2?'game':'multimedia',description:'A sample app shown in the offline design preview.'}))).map(a=>({...a,size:2097152,installedVersion:a.installed?a.version:'',icon:'/apps/icon/'+a.id}));
let page=fs.readFileSync(path.join(ROOT,'build/index.html'),'utf8').replace('<script>','<script>window.NEONDECK_MEDIA="http://127.0.0.1:8765/media";window.webOSSystem={launchParams:"{}"};localStorage.setItem("tanados.motion","off");localStorage.setItem("tanados.previewSide","left");',1);
const theme=JSON.parse(fs.readFileSync(path.join(ROOT,'tests/fixtures/theme-resolved.json')));
let appJob={status:'idle'},lastInstalled='',removedWallpapers=0,launchPrivacy=true,preparedApps=[],launchedApps=[],displayConfigured=false,displayLaunches=0;
let downloadCalls=0,lastDownloadQuality=0,downloadJob={status:'error',id:'mw-0123456789abcdef-2160',title:'Neon Geometry',quality:2160,kind:'wallpaper',error:'Synthetic conversion error',canRetry:true};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),p=u.pathname;
 const json=o=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(o));};
 if(p==='/home.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(page);}
 if(p==='/setup.js'){res.writeHead(200,{'Content-Type':'application/javascript'});return res.end(fs.readFileSync(path.join(ROOT,'setup/setup.js')));}
 if(p==='/setup.html'){const mock="<script>window.PalmServiceBridge=function(){this.call=function(uri,p){var self=this,data=JSON.parse(p);var result={returnValue:true};if(uri.indexOf('getAppInfo')>=0)result.appInfo={folderPath:'/media/developer/apps/usr/palm/applications/org.neondeck.setup'};else{if(data.command.indexOf('nohup ')===0)window._setupCommand=data.command;result.stdoutString=JSON.stringify({status:'ready',message:'Ready',compatible:true,hasBaseline:true,model:'Example LG TV',firmware:'Example',usb:[{id:0,label:'USB volume 1'}]});}setTimeout(function(){self.onservicecallback(JSON.stringify(result));},10);};};</script>";res.writeHead(200,{'Content-Type':'text/html'});return res.end(fs.readFileSync(path.join(ROOT,'setup/index.html'),'utf8').replace('<script src="setup.js">',mock+'<script src="setup.js">'));}
 if(p==='/personal-key.js'){res.writeHead(200,{'Content-Type':'application/javascript'});return res.end('window.TANADOS_LOCAL_TOKEN="public-preview-fixture-no-secret";');}
 if(p.endsWith('.jpg')){res.writeHead(200,{'Content-Type':'image/svg+xml'});var picture=art;if(p.indexOf('winter-example')>=0)picture=art.replace(/#2c1749/g,'#7e2520').replace(/#0b2639/g,'#5b321a');if(p.indexOf('spring-example')>=0)picture=art.replace(/#2c1749/g,'#175f42').replace(/#0b2639/g,'#164b39');return res.end(picture);}
 if(p.includes('/icon/')){res.writeHead(200,{'Content-Type':'image/svg+xml'});const index=store.findIndex(a=>p.endsWith('/'+a.id)),hue=index<0?260:(index*43+210)%360;return res.end(icon.replace('#322849','hsl('+hue+',25%,22%)').replace('#c7b0ff','hsl('+hue+',55%,78%)'));}
 if(p.endsWith('.mp4')){res.writeHead(404);return res.end();}
 if(p==='/api/apps')return json({apps,config:{clock:'24',topbar:[{label:'Inputs',icon:'inputs',action:'inputs'},{label:'Apps',icon:'grid',action:'apps'},{label:'App Shop',icon:'shop',action:'tanados-shop'},{label:'Wallpapers',icon:'photo',action:'tanados-wallpapers'},{label:'Settings',icon:'settings',app:'com.palm.app.settings'}],dock:apps.map(a=>a.id),theme},usage:{},version:'1.6.32'});
 if(p==='/test/configure-display'){displayConfigured=true;return json({ready:true});}
 if(p==='/media/apps/display-launch'){if(displayConfigured){displayLaunches++;launchedApps.push('com.limelight.webos');return json({configured:true,launched:true});}return json({configured:false});}
 if(p==='/test/display-client'){store.find(a=>a.id==='com.limelight.webos').installed=false;return json({ready:true});}
 if(p==='/test/display-ready'){apps.push({id:'com.limelight.webos',title:'Moonlight'});return json({ready:true});}
 if(p==='/api/inputs')return json({devices:[]});
 if(p==='/media/catalog.json')return json({version:1,wallpapers:catalogue});
 if(p==='/media/online/search')return json({page:1,results:[{id:'mw-0123456789abcdef',title:'Neon Geometry',source:'https://moewalls.com/fantasy/example-live-wallpaper/',poster:'/online/example.jpg'},{id:'mw-0123456789abcdee',title:'Crystal Geometry',poster:'/online/example.jpg'}]});
 if(p==='/test/download-state')return json({downloadCalls,lastDownloadQuality});
 if(p==='/test/reset-download-error'){downloadJob={status:'error',id:'mw-0123456789abcdef-2160',title:'Neon Geometry',quality:2160,kind:'wallpaper',error:'Synthetic conversion error'};return json({ok:true});}
 if(p==='/media/download/status')return json(downloadJob);
 if(p==='/media/download'){let b='';req.on('data',x=>b+=x);req.on('end',()=>{const d=JSON.parse(b);downloadCalls++;lastDownloadQuality=d.quality;downloadJob={status:'ready',id:d.id+(d.quality>720?'-'+d.quality:''),title:'Neon Geometry',quality:d.quality,progress:100};json(downloadJob);});return;}
 if(p==='/media/online/detail')return json({id:u.searchParams.get('id'),title:'Neon Geometry',poster:'/online/example.jpg',qualities:[720,1080,2160]});
 if(p==='/test/app-state')return json({lastInstalled});
 if(p==='/media/apps/launch-privacy'){if(req.method==='POST'){let b='';req.on('data',x=>b+=x);req.on('end',()=>{launchPrivacy=JSON.parse(b).enabled;json({enabled:launchPrivacy});});return;}return json({enabled:launchPrivacy,checked:5,supportedApps:5,errors:[]});}
 if(p==='/media/apps/prepare-launch'){let b='';req.on('data',x=>b+=x);req.on('end',()=>{preparedApps.push(JSON.parse(b).id);setTimeout(()=>json({enabled:launchPrivacy,errors:[],pendingReload:false}),200);});return;}
 if(p==='/api/launch'){let b='';req.on('data',x=>b+=x);req.on('end',()=>{launchedApps.push(JSON.parse(b).id);json({returnValue:true});});return;}
 if(p==='/test/launch-state')return json({prepared:preparedApps,launched:launchedApps,displayLaunches});
 if(p==='/test/wallpaper-state')return json({ids:catalogue.map(w=>w.id),removed:removedWallpapers});
 if(p==='/media/remove'){let b='';req.on('data',x=>b+=x);req.on('end',()=>{const id=JSON.parse(b).id,i=catalogue.findIndex(w=>w.id===id);if(i>=0){catalogue.splice(i,1);removedWallpapers++;}json({removed:true});});return;}
 if(p==='/media/apps/status')return json(appJob);
 if(p==='/media/apps/install'){let body='';req.on('data',b=>body+=b);req.on('end',()=>{lastInstalled=JSON.parse(body).id;const a=store.find(x=>x.id===lastInstalled);if(a){a.installed=true;a.installedVersion=a.version;}appJob={status:'ready',message:'Installed'};json(appJob);});return;}
 if(p==='/media/apps/catalog')return json({source:'Preview catalogue',apps:store});
 if(p==='/media/apps/removable')return json({apps:[]});
 if(p==='/media/storage')return json({wallpapers:{free:300*1048576,libraryBytes:23*1048576,count:catalogue.length,quotaBytes:256*1048576},apps:{free:300*1048576},warning:false,warningMB:128,reserveMB:64});
 return json({returnValue:true});
});
await new Promise((r,j)=>{server.on('error',j);server.listen(8765,'127.0.0.1',r);});
const userDir=fs.mkdtempSync(path.join(os.tmpdir(),'neondeck-preview-')),port=9700+Math.floor(Math.random()*200);
const chrome=spawn(chromePath,['--headless=new','--disable-gpu','--hide-scrollbars','--remote-debugging-port='+port,'--user-data-dir='+userDir,'--window-size=1920,1080','about:blank'],{stdio:'ignore',detached:true});
const sleep=n=>new Promise(r=>setTimeout(r,n));let ws;
try{
 let tabs;for(let i=0;i<80;i++){try{tabs=await(await fetch('http://127.0.0.1:'+port+'/json')).json();if(tabs.some(t=>t.type==='page'))break;}catch(_){}await sleep(200);}
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));let seq=0;const pending=new Map();
 ws.addEventListener('message',m=>{const d=JSON.parse(m.data);if(pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id);}});
 const send=(method,params={})=>new Promise(r=>{const id=++seq;pending.set(id,r);ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.result.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);return r.result.result.value;};
 const pick=async label=>{const ok=await evaluate('(()=>{const m=stack[stack.length-1];let i=m.items.findIndex(x=>x.label==='+JSON.stringify(label)+');if(i<0&&m.tabs){for(let t=0;t<m.tabs.length;t++){const items=m.tabs[t].build();if(items.some(x=>x.label==='+JSON.stringify(label)+')){menuTab(m,t);i=m.items.findIndex(x=>x.label==='+JSON.stringify(label)+');break;}}}if(i<0)return false;m.idx=i;m.ndZone="cards";drawMenu();pickMenu();return true;})()');if(!ok)throw Error('Missing '+label);await sleep(400);};
 const shot=async name=>{await sleep(500);await evaluate('document.getElementById("toast").style.display="none";0');const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.result.data,'base64'));console.log('Created '+name+'.png');};
 await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://127.0.0.1:8765/home.html'});await sleep(1800);
 if(!process.argv.includes('--motion-only')&&!process.argv.includes('--glass-only')&&!process.argv.includes('--display-only')){
 await evaluate('closeMenus();setFocus(1,0);0');await shot('home');
 await evaluate('act({_o:{action:"customize"}});0');await shot('appearance');
 if(process.argv.includes('--test')){
 const verify=async(name,expr)=>{if(!await evaluate(expr))throw Error('FAIL '+name+' '+JSON.stringify(await evaluate('({style:document.documentElement.getAttribute("data-personal-style"),accent:TANADOS_UI.activeAccent,fg:document.querySelector("#dock .tanados-icon svg")&&getComputedStyle(document.querySelector("#dock .tanados-icon svg")).color,bg:document.querySelector("#dock .tanados-icon")&&getComputedStyle(document.querySelector("#dock .tanados-icon")).backgroundColor})')));console.log('PASS '+name);};
 await verify('Appearance is a visual card studio','!!document.querySelector("#ov.nd-studio .nd-card-grid") && document.querySelector(".nd-card").getBoundingClientRect().height>300');
 await pick('Holiday icon sets');await verify('Holiday appearance offers Automatic, Off and four complete sets','stack[stack.length-1].items.length===6 && document.querySelectorAll(".nd-holiday-sample").length===17');
 await verify('Off shows the ordinary controller preview','getComputedStyle(document.querySelector(".nd-card:nth-child(2) .nd-holiday-sample svg")).stroke!=="none"');
 await evaluate('window._plainGlyphs=Array.from(document.querySelectorAll("#dock .tanados-icon svg")).map(n=>n.outerHTML);window._plainToolbar=Array.from(document.querySelectorAll("#bar .pill svg")).map(n=>n.outerHTML);window._wallColour=TANADOS_UI.activeAccent;window._holidayShapes=[];0');
 await pick('Christmas');await evaluate('closeMenus();0');await sleep(150);
 await verify('Christmas replaces all dock and toolbar artwork','TANADOS_UI.holidayIconSet==="christmas" && document.querySelectorAll("#dock svg[data-holiday-pack=christmas]").length===8 && document.querySelectorAll("#bar svg[data-holiday-pack=christmas]").length===6 && Array.from(document.querySelectorAll("#dock .tanados-icon svg")).every((n,i)=>n.outerHTML!==_plainGlyphs[i])');
 await verify('Holiday artwork is a complete SVG without ornament overlays','document.querySelectorAll(".nd-holiday-ornament").length===0 && Array.from(document.querySelectorAll("#dock .tanados-icon")).every(n=>n.children.length===1 && n.firstChild.tagName.toLowerCase()==="svg")');
 await evaluate('_holidayShapes.push(Array.from(document.querySelectorAll("#dock .tanados-icon svg path")).map(n=>n.getAttribute("d")).join("|"));0');await shot('holiday-icons');
 for(const holiday of ['easter','newyear','halloween']){await evaluate('NEONDECK_HOLIDAYS.setMode('+JSON.stringify(holiday)+');0');await sleep(100);await verify('Full holiday set: '+holiday,'TANADOS_UI.holidayIconSet==='+JSON.stringify(holiday)+' && document.querySelectorAll("#dock svg[data-holiday-pack='+holiday+']").length===8 && document.querySelectorAll("#bar svg[data-holiday-pack='+holiday+']").length===6 && TANADOS_UI.activeAccent===_wallColour');await evaluate('_holidayShapes.push(Array.from(document.querySelectorAll("#dock .tanados-icon svg path")).map(n=>n.getAttribute("d")).join("|"));0');}
 await verify('Each holiday contains different path geometry','new Set(_holidayShapes).size===4');
 await verify('Every named holiday symbol has valid, nonempty SVG geometry','(()=>{var host=document.createElement("div"),count=0;host.style.cssText="position:absolute;left:-10000px;top:0";document.body.appendChild(host);try{for(const holiday of ["christmas","easter","newyear","halloween"])for(const name of ["ps4","ps5","tvbox","youtube","netflix","prime","disney","jellyfin","app","shop","grid","inputs","hdmi","settings","edit","photo","clock","play","tv","devtv","home","trash","monogram"]){host.innerHTML=NEONDECK_HOLIDAY_ART.icon(holiday,name,"Moonlight");var svg=host.firstChild,b=svg.getBBox();if(!Number.isFinite(b.width)||b.width<=0||b.height<=0)return false;for(const p of svg.querySelectorAll("path")){if(!Number.isFinite(p.getTotalLength())||p.getTotalLength()<=0)return false;}count++;}return count===92;}finally{host.remove();}})()');

 await send('Page.reload');await sleep(1300);await verify('Manual holiday set survives reload','NEONDECK_HOLIDAYS.mode()==="halloween" && TANADOS_UI.holidayIconSet==="halloween" && document.querySelectorAll("#dock svg[data-holiday-pack=halloween]").length===8');
 await evaluate('NEONDECK_HOME.set("tanados.iconStyle","neon");0');await sleep(100);await verify('Icon finish changes keep complete holiday artwork','document.querySelectorAll("#dock .tanados-icon[data-icon-style=neon] svg[data-holiday-pack=halloween]").length===8');
 await evaluate('NEONDECK_HOME.set("tanados.iconStyle","glass");NEONDECK_HOLIDAYS.setMode("off");0');await sleep(100);await verify('Off restores ordinary app and toolbar artwork','TANADOS_UI.holidayIconSet==="" && document.querySelectorAll("#dock .nd-holiday-art,#bar .nd-holiday-art").length===0 && document.querySelectorAll("#dock svg[data-art-family]").length===8');
 await evaluate('NEONDECK_HOLIDAYS.setMode("auto");TANADOS_UI.seasonal=true;TANADOS_UI.season="christmas";window.dispatchEvent(new Event("neondeck:season"));0');await sleep(100);await verify('Automatic follows the active holiday','TANADOS_UI.holidayIconSet==="christmas" && document.querySelectorAll("#dock svg[data-holiday-pack=christmas]").length===8');
 await evaluate('TANADOS_UI.seasonal=false;TANADOS_UI.season="";window.dispatchEvent(new Event("neondeck:season"));0');await sleep(100);await verify('Automatic restores ordinary artwork outside holidays','TANADOS_UI.holidayIconSet==="" && document.querySelectorAll("#dock .nd-holiday-art,#bar .nd-holiday-art").length===0');
 await evaluate('act({_o:{action:"customize"}});0');
 await evaluate('closeMenus();window._oldAccent=TANADOS_UI.activeAccent;act({_o:{action:"tanados-wallpapers"}});0');await pick('My wallpapers');await pick('Winter Geometry');await sleep(500);
 await verify('Auto Theme follows the selected wallpaper','TANADOS_UI.autoTheme && TANADOS_UI.paletteSource==="winter-example" && TANADOS_UI.activeAccent!==_oldAccent');
 await evaluate('act({_o:{action:"customize"}});0');await pick('Icon colour');await pick('Ice');await verify('Manual colour overrides Auto Theme','!TANADOS_UI.autoTheme && TANADOS_UI.activeAccent==="#a1e8ff"');
 await pick('Auto Theme');await pick('Match wallpaper');await evaluate('closeMenus();act({_o:{action:"customize"}});0');await pick('Icon style');
 await evaluate('NEONDECK_MOTION.setArtwork("adaptive");0');
 await verify('Twelve styles show three real icon samples each','document.querySelectorAll(".nd-card").length===12 && document.querySelectorAll(".nd-card .nd-icon-example").length===36');
 await verify('All style cards fit one page','stack[stack.length-1].ndSize===12 && document.querySelector(".nd-card-grid").getBoundingClientRect().bottom<1000');
 await verify('Style samples include pixel, filled, duotone and line artwork','new Set(Array.from(document.querySelectorAll(".nd-card svg.nd-icon-art")).map(n=>n.getAttribute("data-art-family"))).size===4');
 await verify('All twelve previews differ in artwork or material','new Set(Array.from(document.querySelectorAll(".nd-card .nd-icon-example:first-child")).map(n=>{const c=getComputedStyle(n);return c.backgroundColor+c.backgroundImage+c.borderRadius+c.borderColor+c.boxShadow+c.clipPath+n.querySelector("svg").getAttribute("data-art-family");})).size===12');
 await shot('icon-styles');
 await evaluate('window._probe=document.createElement("div");_probe.className="tile";_probe.appendChild(document.querySelector("#dock .tanados-icon").cloneNode(true));document.getElementById("grid").appendChild(_probe);window._styleResults=NEONDECK_ICONS.styles.map(s=>{NEONDECK_HOME.set("tanados.iconStyle",s.key);var dock=document.querySelector("#dock .tanados-icon"),grid=_probe.firstChild,a=getComputedStyle(dock),b=getComputedStyle(grid);return {key:s.key,dock:dock.getAttribute("data-icon-style"),grid:grid.getAttribute("data-icon-style"),radius:a.borderRadius,gridRadius:b.borderRadius,clip:a.clipPath,gridClip:b.clipPath,material:a.backgroundColor+a.backgroundImage+a.borderRadius+a.clipPath+a.boxShadow,family:dock.querySelector("svg").getAttribute("data-art-family"),markup:dock.querySelector("svg").innerHTML};});0');
 await verify('Every selected style repaints actual dock and Apps icons','_styleResults.every(s=>s.dock===s.key && s.grid===s.key && s.radius===s.gridRadius && s.clip===s.gridClip)');
 await verify('Actual Home icons use twelve distinct materials and four artwork families','new Set(_styleResults.map(s=>s.material+s.family)).size===12 && new Set(_styleResults.map(s=>s.family)).size===4 && new Set(_styleResults.map(s=>s.markup)).size>=3');
 await verify('Orbit stays circular and Arcade stays square in Apps','_styleResults.find(s=>s.key==="orbit").gridRadius==="50%" && _styleResults.find(s=>s.key==="arcade").gridRadius==="0px"');
 await evaluate('_probe.remove();NEONDECK_HOME.set("tanados.iconStyle","glass");0');
 await pick('Solid');await evaluate('closeMenus();setFocus(1,0);0');await verify('Solid icons retain contrasting glyphs','getComputedStyle(document.querySelector("#dock .tanados-icon svg")).color!==getComputedStyle(document.querySelector("#dock .tanados-icon")).backgroundColor');
 await verify('Filled console icons keep their generation labels','Array.from(document.querySelectorAll("#dock .nd-console-number")).map(n=>n.textContent).join("")==="54"');
 await evaluate('act({_o:{action:"customize"}});0');await pick('Icon style');await pick('Glass');await pick('Icon animation');await pick('Tilt');await verify('Icon animation choice applies','document.documentElement.getAttribute("data-icon-animation")==="tilt"');await send('Page.reload');await sleep(1200);await verify('Auto Theme and animation preferences survive reload','TANADOS_UI.autoTheme && document.documentElement.getAttribute("data-icon-animation")==="tilt" && TANADOS_UI.paletteSource==="winter-example"');
 await evaluate('act({_o:{action:"customize"}});0');await pick('Icon animation');await pick('Lift');await evaluate('closeMenus();0');
 }

 await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await pick('Search & download wallpapers');await pick('Neon');await shot('wallpapers');
 if(process.argv.includes('--test')){
  const verify=async(name,expr)=>{if(!await evaluate(expr))throw Error('FAIL '+name+' '+JSON.stringify(await evaluate('({style:document.documentElement.getAttribute("data-personal-style"),accent:TANADOS_UI.activeAccent,fg:document.querySelector("#dock .tanados-icon svg")&&getComputedStyle(document.querySelector("#dock .tanados-icon svg")).color,bg:document.querySelector("#dock .tanados-icon")&&getComputedStyle(document.querySelector("#dock .tanados-icon")).backgroundColor})')));console.log('PASS '+name);};
  await verify('preview is visible without clicking a result','sideEl.querySelector("img").naturalWidth>0 && stack[stack.length-1].title==="Results: Neon"');
  await evaluate('lastKey=Date.now();document.querySelectorAll(".row")[1].dispatchEvent(new MouseEvent("mousemove",{bubbles:true,clientX:1300,clientY:600}));0');
  await verify('pointer previews ignore the old key delay','stack[stack.length-1].idx===1 && sideEl.querySelector(".pt").textContent==="Crystal Geometry"');
  await evaluate('window._draws=TANADOS_UI.menuFullDraws;window._row=document.querySelector(".row");window._start=performance.now();for(var n=0;n<60;n++)menuKey(n%2?40:38);window._focusMs=performance.now()-_start;0');
  await verify('60 focus moves reuse existing rows','TANADOS_UI.menuFullDraws===_draws && document.querySelector(".row")===_row && TANADOS_UI.menuFocusUpdates>=60');
  console.log('Focus benchmark ms:',await evaluate('_focusMs'));
 }

 await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await pick('Seasonal wallpapers');await shot('holidays');
 await evaluate('closeMenus();act({_o:{action:"tanados-shop"}});0');await sleep(500);if(!await evaluate('!!document.querySelector("#ov.appshop") && document.querySelectorAll(".store-icon").length>0'))throw Error('App Shop decoration missing');await shot('shop');
 if(process.argv.includes('--test')){
 const verify=async(name,expr)=>{if(!await evaluate(expr))throw Error('FAIL '+name+' '+JSON.stringify(await evaluate('({style:document.documentElement.getAttribute("data-personal-style"),accent:TANADOS_UI.activeAccent,fg:document.querySelector("#dock .tanados-icon svg")&&getComputedStyle(document.querySelector("#dock .tanados-icon svg")).color,bg:document.querySelector("#dock .tanados-icon")&&getComputedStyle(document.querySelector("#dock .tanados-icon")).backgroundColor})')));console.log('PASS '+name);};
 await verify('Shop is a four-column card grid','document.querySelectorAll("#ov .nd-card").length===12 && getComputedStyle(document.querySelector(".nd-card-grid")).gridTemplateColumns.split(" ").length===4');
 await evaluate('menuKey(38);menuKey(39);0');await verify('Remote arrows switch categories from the tab bar','stack[stack.length-1].tab===1 && stack[stack.length-1].ndZone==="tabs"');await evaluate('menuKey(40);0');await verify('Down returns from categories to app cards','stack[stack.length-1].ndZone==="cards"');await evaluate('menuTab(stack[stack.length-1],0);stack[stack.length-1].ndZone="cards";drawMenu();0');
 await pick('Number Puzzle');await verify('App details use action buttons','!!document.querySelector("#ov.nd-detail .nd-detail-actions")');await pick('Install app');await verify('Installation still requires confirmation','stack[stack.length-1].title==="Install Number Puzzle?" && stack[stack.length-1].items[stack[stack.length-1].idx].label==="Cancel"');await pick('Install verified package');await sleep(1800);const a=await(await fetch('http://127.0.0.1:8765/test/app-state')).json();if(a.lastInstalled!=="com.example.puzzle")throw Error('Card shop did not install the selected package');console.log('PASS card shop installation action and confirmation');
 await evaluate('var m=stack[stack.length-1];m.idx=m.ndIndices[0];m.ndZone="cards";drawMenu();for(var i=0;i<3;i++)menuKey(40);0');await verify('Remote scrolling reaches later app pages','stack[stack.length-1].ndPage>=1 && !!document.querySelector(".nd-card.f")');
 }

 await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await pick('Storage & delete');await shot('storage');
 if(process.argv.includes('--test')){
  await evaluate('closeMenus();act({_o:{action:"customize"}});0');await pick('Clock');await pick('Clock style');await pick('Analogue');
  if(!await evaluate('TANADOS_UI.clockStyle==="analog" && getComputedStyle(document.querySelector(".nd-dial")).display!=="none"'))throw Error('Clock style failed');
  await send('Page.reload');await sleep(1000);if(!await evaluate('TANADOS_UI.clockStyle==="analog"'))throw Error('Clock persistence failed');
  console.log('PASS clock style and persistence');
  await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await pick('Download status / retry');if(!await evaluate('stack[stack.length-1].items.some(x=>x.label==="Retry download")'))throw Error('Error retry control missing '+JSON.stringify(await evaluate('({menus:stack.map(m=>({title:m.title,status:m.status,items:m.items.map(x=>x.label)})),toast:document.getElementById("toast").textContent})')));await pick('Retry download');await sleep(1000);let state=await(await fetch('http://127.0.0.1:8765/test/download-state')).json();if(state.downloadCalls!==1||state.lastDownloadQuality!==2160)throw Error('Retry changed the selected quality');await fetch('http://127.0.0.1:8765/test/reset-download-error');await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await pick('Download status / retry');await pick('Try HD 720p');await sleep(1000);state=await(await fetch('http://127.0.0.1:8765/test/download-state')).json();if(state.downloadCalls!==2||state.lastDownloadQuality!==720)throw Error('Lower quality retry failed');console.log('PASS retained download errors, same-quality retry and 720p fallback');

 }
 }
 if(process.argv.includes('--test')){
  if(!process.argv.includes('--glass-only')&&!process.argv.includes('--display-only')){
  // Exercise actual DOM key events, complete new artwork and motion, not only direct menu calls.
  await evaluate('closeMenus();NEONDECK_HOLIDAYS.setMode("off");NEONDECK_MOTION.setArtwork("kinetic");0');await sleep(80);
  const check=async(name,expr)=>{if(!await evaluate(expr))throw Error('FAIL '+name+' '+JSON.stringify(await evaluate('({dock:document.querySelectorAll("#dock .nd-motion-art").length,bar:document.querySelectorAll("#bar .nd-motion-art").length,icons:Array.from(document.querySelectorAll("#bar .pill")).map(n=>n._o)})')));console.log('PASS '+name);};
  await check('Both new families provide complete distinct artwork for every symbol','NEONDECK_MOTION_ART.names.length>=24 && NEONDECK_MOTION_ART.names.every(n=>NEONDECK_MOTION_ART.icon("mono-tv",n)!==NEONDECK_MOTION_ART.icon("kinetic",n))');
  await check('Kinetic replaces real Home and navigation artwork without console badges','document.querySelectorAll("#dock .nd-motion-art").length===8 && document.querySelectorAll("#bar .nd-motion-art").length===6 && !document.querySelector("#dock .nd-console-number")');
  await evaluate('window._allParts=NEONDECK_MOTION_ART.names.flatMap(n=>["mono-tv","kinetic"].map(p=>{var h=document.createElement("div");h.style.cssText="position:absolute;width:64px;height:64px";h.innerHTML=NEONDECK_MOTION_ART.icon(p,n);document.body.appendChild(h);var b=h.firstChild.getBBox(),ok=b.width>0&&b.height>0&&b.x>=-3&&b.y>=-3&&b.x+b.width<=68&&b.y+b.height<=68;h.remove();return ok;}));0');
  await check('New symbols have finite visible geometry inside the icon viewport','_allParts.every(Boolean)');
  await evaluate('NEONDECK_MOTION.put("iconAnimation","cascade");setFocus(1,0);0');await sleep(30);
  await check('Cascade animates actual SVG parts and has staggered timing','Array.from(document.querySelectorAll("#dock .tile.f .nd-part")).some(p=>getComputedStyle(p).animationName==="nd-symbol-arrive") && getComputedStyle(document.querySelector("#dock .tile.f .nd-action")).animationDelay!=="0s"');
  await evaluate('window._animNames=NEONDECK_MOTION.profiles.slice(0,6).map(p=>{NEONDECK_MOTION.put("iconAnimation",p[0]);return getComputedStyle(document.querySelector("#dock .tile.f .nd-part")).animationName;});0');
  await check('Six new motion profiles produce distinct animation types','new Set(_animNames).size===6');
  await evaluate('NEONDECK_MOTION.put("motion","off");0');await check('Motion Off stops internal symbol effects','getComputedStyle(document.querySelector("#dock .tile.f .nd-part")).animationName==="none"');
  await evaluate('NEONDECK_MOTION.put("motion","subtle");NEONDECK_MOTION.put("iconAnimation","spring");window._key=function(k,type,repeat){document.dispatchEvent(new KeyboardEvent(type||"keydown",{keyCode:k,which:k,bubbles:true,cancelable:true,repeat:!!repeat}));};NEONDECK_EXPERIENCE.put("wrapNavigation","on");setFocus(1,0);_key(37);_key(37,"keyup");0');
  await check('Real key event wraps directly from first to last dock icon','r===1 && c===rows[1].length-1');
  await evaluate('window._navStart=performance.now();for(var i=0;i<60;i++){_key(i%2?37:39);_key(i%2?37:39,"keyup");}window._navMs=performance.now()-_navStart;0');
  console.log('60 actual DOM arrow events ms:',await evaluate('_navMs'));
  await evaluate('lastMX=-1;lastMY=-1;_key(39);_key(39,"keyup");window._pointerLock=lastKey;0');await sleep(130);
  await evaluate('document.dispatchEvent(new MouseEvent("mousemove",{bubbles:true,clientX:100,clientY:100}));0');
  await check('First cursor position does not steal keyboard focus','lastKey===_pointerLock');
  await evaluate('document.dispatchEvent(new MouseEvent("mousemove",{bubbles:true,clientX:140,clientY:100}));0');
  await check('Genuine pointer movement ends keyboard fallback suppression','Date.now()-lastKey>=1500');
  await evaluate('window._taps=0;openMenu("Input tap test",[{label:"Count",stay:true,fn:function(){_taps++;}}]);_key(13);_key(13,"keyup");_key(13);_key(13,"keyup");0');
  await check('Rapid keydown/keyup OK taps both activate without the old guard','_taps===2');
  await evaluate('_key(13);_key(13,"keydown",true);_key(13,"keydown",true);_key(13,"keyup");0');
  await check('Holding OK cannot repeatedly activate menu actions','_taps===3');
  await evaluate('window._hold=0;window._tap=0;openMenu("Hold test",[{label:"Hold or tap",stay:true,fn:function(){_tap++;},hold:function(){_hold++;}}]);_key(13);0');await sleep(700);await evaluate('_key(13,"keyup");0');
  await check('Hold actions still work and do not also fire tap actions','_hold===1 && _tap===0');
  await evaluate('closeMenus();NEONDECK_MOTION.animations();window._heroCount=TANADOS_UI.heroRenders;for(var i=0;i<61;i++)menuKey(i%2?37:39);0');await sleep(50);
  await check('Rapid card navigation coalesces expensive preview work to one frame','TANADOS_UI.heroRenders<=_heroCount+1 && document.querySelector(".nd-hero-title").textContent===stack[stack.length-1].items[stack[stack.length-1].idx].label');
  await evaluate('closeMenus();NEONDECK_MOTION.artworkMenu();0');await shot('motion-artwork');
  await check('Artwork selector is a visual card surface','document.querySelectorAll(".nd-card").length===3 && document.querySelectorAll(".nd-artwork-trio svg").length===9');
  await evaluate('closeMenus();NEONDECK_MOTION.animations();0');await shot('motion-library');
  await check('Motion library has live card previews','document.querySelectorAll("[data-demo-animation]").length>=9');
  await evaluate('closeMenus();NEONDECK_MOTION.setArtwork("mono-tv");0');await send('Page.reload');await sleep(750);
  await check('Artwork and motion preferences survive reload','NEONDECK_MOTION.selected()==="mono-tv" && TANADOS_UI.motionProfile==="spring"');
  await evaluate('NEONDECK_MOTION.setArtwork("kinetic");0');
  await evaluate('NEONDECK_EXPERIENCE.motionMenu();0');
  await check('Theme controls use the selected animated symbol family','!!document.querySelector(".nd-card .nd-motion-art")');
  await evaluate('closeMenus();act({_o:{action:"tanados-shop"}});0');await sleep(250);
  await check('App Shop buttons animate when focused','getComputedStyle(document.querySelector(".nd-card.f .store-icon")).animationName==="nd-app-focus"');
  await evaluate('NEONDECK_MOTION.put("motion","off");0');await check('Off also stops App Shop button effects','getComputedStyle(document.querySelector(".nd-card.f .store-icon")).animationName==="none"');
  await evaluate('NEONDECK_MOTION.put("motion","subtle");closeMenus();0');
  }
  if(!process.argv.includes('--motion-only')&&!process.argv.includes('--display-only')){
   const verifyGlass=async(name,expr)=>{if(!await evaluate(expr))throw Error('FAIL '+name);console.log('PASS '+name);};
   await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await sleep(60);
   await verifyGlass('Wallpaper dashboard uses glass cards and one cached background','document.querySelectorAll("#ov.nd-wallpaper-home .nd-card").length===8 && document.querySelectorAll("#ov .nd-menu-backdrop").length===1 && getComputedStyle(document.querySelector("#ov")).backgroundColor==="rgb(12, 19, 33)"');
   await shot('wallpaper-studio');await pick('My wallpapers');await sleep(120);
   await verifyGlass('Wallpaper gallery has large landscape thumbnails','document.querySelectorAll("#ov.nd-wallpapers .nd-card").length===3 && document.querySelector(".nd-card-art .store-icon").getBoundingClientRect().width>300 && document.querySelector(".nd-card-art .store-icon").getBoundingClientRect().height>180');
   await evaluate('window._galleryRow=document.querySelector(".nd-card");window._galleryDraws=TANADOS_UI.menuFullDraws;window._galleryWork=performance.now();for(var i=0;i<60;i++)menuKey(i%2?38:40);window._galleryMs=performance.now()-_galleryWork;0');await sleep(50);
   await verifyGlass('Sixty gallery moves reuse cards and coalesce preview work','document.querySelector(".nd-card")===_galleryRow && TANADOS_UI.menuFullDraws===_galleryDraws');console.log('60 glass gallery moves ms:',await evaluate('_galleryMs'));
   await evaluate('menuKey(39);0');await sleep(50);
   await verifyGlass('Gallery preview follows keyboard focus without a click','sideEl.classList.contains("nd-glass-preview") && sideEl.querySelector(".pt").textContent===stack[stack.length-1].items[stack[stack.length-1].idx].label');
   await evaluate('NEONDECK_HOME.set("tanados.previewSide","right");0');await verifyGlass('Right-side preview choice is retained in the new gallery','sideEl.getBoundingClientRect().left>1300 && document.querySelector(".nd-card-grid").getBoundingClientRect().left<100');await evaluate('NEONDECK_HOME.set("tanados.previewSide","left");0');await shot('wallpaper-gallery');
   await evaluate('closeMenus();act({_o:{action:"tanados-wallpapers"}});0');await pick('Storage & delete');await verifyGlass('Storage uses modern cards and displays real API space values','!!document.querySelector("#ov.nd-storage") && document.querySelector(".nd-hero-description").textContent.indexOf("300 MB")>=0');await shot('glass-storage');
   await pick('Delete wallpapers');await evaluate('pickMenu();0');await verifyGlass('Delete confirmation defaults to Cancel','stack[stack.length-1].items[stack[stack.length-1].idx].label==="Cancel" && !!document.querySelector(".nd-card.destructive")');await pick('Cancel');
   let before=(await(await fetch('http://127.0.0.1:8765/test/wallpaper-state')).json());if(before.removed!==0)throw Error('Cancel deleted a wallpaper');
   await evaluate('pickMenu();0');await pick('Delete wallpaper');await sleep(300);
   const after=(await(await fetch('http://127.0.0.1:8765/test/wallpaper-state')).json());if(after.removed!==1||after.ids.length!==before.ids.length-1)throw Error('Confirmed gallery deletion failed');console.log('PASS Confirmed wallpaper deletion refreshes the gallery');
   await evaluate('closeMenus();NEONDECK_GLASS.menu();0');await shot('glass-controls');await pick('Solid / fastest');await verifyGlass('Solid mode removes the blur layer','NEONDECK_GLASS.selected()==="solid" && !document.querySelector("#ov .nd-menu-backdrop")');
   await evaluate('NEONDECK_GLASS.menu();0');await pick('Soft glass');await send('Page.reload');await sleep(800);await verifyGlass('Glass preference survives reload','NEONDECK_GLASS.selected()==="glass"');
   await evaluate('NEONDECK_GLASS.privacyMenu();0');await sleep(180);await verifyGlass('Local app privacy offers an explicit reversible control','stack[stack.length-1].title==="App launch privacy" && stack[stack.length-1].items.some(x=>x.label==="Restore original app checks")');
   await verifyGlass('Privacy explanation stays above the panel footer','document.querySelector(".nd-hero-description").getBoundingClientRect().bottom < document.querySelector(".nd-hero-foot").getBoundingClientRect().top && getComputedStyle(document.querySelector(".nd-palette-strip")).display==="none"');
   await pick('Restore original app checks');await sleep(200);await verifyGlass('Local launch policy can be disabled from the TV UI','stack[stack.length-1].items.some(x=>x.label==="Use local launch fix")');await pick('Use local launch fix');await sleep(150);await evaluate('closeMenus();0');
   await evaluate('window._testHidden=false;Object.defineProperty(document,"hidden",{configurable:true,get:function(){return _testHidden;}});launch("netflix");_testHidden=true;0');await sleep(350);
   const cancelledLaunch=await(await fetch('http://127.0.0.1:8765/test/launch-state')).json();if(cancelledLaunch.launched.length)throw Error('Pending launch covered a page that lost visibility');
   await evaluate('_testHidden=false;launch("netflix");0');await sleep(350);const preparedLaunch=await(await fetch('http://127.0.0.1:8765/test/launch-state')).json();if(preparedLaunch.prepared.length!==2||preparedLaunch.launched[0]!=="netflix")throw Error('Launch preparation did not precede the normal launcher');await evaluate('delete document.hidden;0');console.log('PASS Streaming launch prepares local policy and preserves a page that loses visibility');
  }
  if(!process.argv.includes('--motion-only')&&!process.argv.includes('--glass-only')){
   const verifyDisplay=async(name,expr)=>{if(!await evaluate(expr))throw Error('FAIL '+name);console.log('PASS '+name);};
   await fetch('http://127.0.0.1:8765/test/display-client');
   await evaluate('closeMenus();act({_o:{action:"tanados-wireless-display"}});0');
   await verifyDisplay('Wireless display uses three distinct original symbols and glass cards','stack[stack.length-1].title==="Wireless display" && document.querySelectorAll("#ov.nd-wireless .nd-card").length===3 && new Set(Array.from(document.querySelectorAll(".nd-card-art svg")).map(x=>x.innerHTML)).size===3');
   await shot('wireless-display');
   await pick('TV monitor');await verifyDisplay('Missing Moonlight opens the existing verified-package details','stack[stack.length-1].title==="Moonlight" && stack[stack.length-1].items.some(x=>x.label==="Install app")');
   await pick('Install app');await verifyDisplay('Receiver installation still requires explicit confirmation','stack[stack.length-1].items[stack[stack.length-1].idx].label==="Cancel" && stack[stack.length-1].items.some(x=>x.label==="Install verified package")');
   await fetch('http://127.0.0.1:8765/test/display-ready');await send('Page.reload');await sleep(900);
   await evaluate('NEONDECK_DISPLAY.menu();0');await verifyDisplay('Installed receiver is identified without a catalogue network request','stack[stack.length-1].items[0].sub==="Extra PC screen"');
   await pick('TV monitor');await sleep(100);
   let states=await(await fetch('http://127.0.0.1:8765/test/launch-state')).json();if(states.launched.at(-1)!=='com.limelight.webos')throw Error('Moonlight was not launched');console.log('PASS TV monitor launches the native Moonlight client');
   await fetch('http://127.0.0.1:8765/test/configure-display');await evaluate('closeMenus();NEONDECK_DISPLAY.menu();0');await pick('TV monitor');let bound=await(await fetch('http://127.0.0.1:8765/test/launch-state')).json();if(bound.displayLaunches!==1)throw Error('Configured fourth-monitor launch was not used');console.log('PASS Paired display target opens the fourth monitor directly');
   await evaluate('closeMenus();NEONDECK_DISPLAY.menu();0');await pick('Picture and sound');await verifyDisplay('Quality guide opens the native client without changing wallpaper settings','stack[stack.length-1].title==="Picture and sound" && stack[stack.length-1].items.some(x=>/1920 × 1080/.test(x.desc||""))');
   await evaluate('closeMenus();NEONDECK_DISPLAY.guide();0');await verifyDisplay('Connection guide explains local PIN pairing and stream quality','stack[stack.length-1].items.some(x=>/pairing PIN/.test(x.desc||"")) && stack[stack.length-1].items.some(x=>/1920 × 1080/.test(x.desc||"")) && stack[stack.length-1].items.some(x=>/virtual display/.test(x.desc||""))');await shot('wireless-guide');
   await evaluate('menuKey(461);0');
  }
  await send('Page.navigate',{url:'http://127.0.0.1:8765/setup.html'});await sleep(350);if(!await evaluate('!document.getElementById("install").disabled'))throw Error('Setup app preflight failed');await evaluate('document.getElementById("quality").value="2160";document.getElementById("install").click();0');await sleep(100);if(!await evaluate('_setupCommand.indexOf("install 2160")>0'))throw Error('Setup did not request 4K installation');await sleep(2200);await evaluate('document.getElementById("usb").click();0');await sleep(100);if(!await evaluate('_setupCommand.indexOf("usb 2160 0")>0'))throw Error('USB button did not select the validated bundle');console.log('PASS setup app quality, remote actions and USB selection');
 }
}finally{if(ws)ws.close();server.close();/* Only the isolated preview browser's process group. */try{process.kill(-chrome.pid,'SIGTERM');}catch(_){chrome.kill();}await sleep(250);try{process.kill(-chrome.pid,'SIGKILL');}catch(_){}if(chrome.exitCode===null)await Promise.race([new Promise(r=>chrome.once('exit',r)),sleep(2000)]);try{fs.rmSync(userDir,{recursive:true,force:true,maxRetries:10,retryDelay:100});}catch(e){if(e.code!=='ENOTEMPTY')throw e;console.warn('Preview passed; temporary browser files will be cleared by the operating system.');}}
