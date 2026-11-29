'use strict';
// Home is opened only after SAM sees the mounted web launcher, never LG's stock app.
const fs=require('fs'),cp=require('child_process');
const ROOT='/var/lib/tanados-tv',HOME='/usr/palm/applications/com.webos.app.home',D='/media/developer/cleanyourtv';
const PASSIVE=/^com\.webos\.app\.(hdmi[1-4]|livetv|externalinput\..+)$/;
function createController({luna,ready,enabled,uptime,handled,markHandled,log=console.log,schedule=setTimeout,cancel=clearTimeout,now=Date.now}){
 let power='',pending=null,timer=null,generation=0,stopped=false,result='Waiting for power state';
 const later=delay=>{timer=schedule(()=>{timer=null;attempt();},delay);timer?.unref?.();};
 function finish(message){result=message;pending=null;markHandled();log('Startup Home: '+message);}
 async function attempt(){
  const mine=generation;
  if(stopped||!pending||power!=='Active')return;
  if(!enabled()){finish('Disabled; current app preserved');return;}
  if(now()>pending.deadline){finish('Home was not ready; current app preserved');return;}
  try{
   if(!await ready()){if(mine===generation)later(1500);return;}
   const fg=await luna('com.webos.applicationManager/getForegroundAppInfo',{});
   if(mine!==generation||power!=='Active'||stopped)return;
   if(fg.returnValue===false||typeof fg.appId!=='string')throw Error('Foreground unavailable');
   if(fg.appId&&fg.appId!=='com.webos.app.home'&&!PASSIVE.test(fg.appId)){finish('App launch preserved: '+fg.appId);return;}
   const setting=await luna('com.webos.settingsservice/getSystemSettings',{category:'general',keys:['homeAutoLaunch']});
   if(setting.settings?.homeAutoLaunch!=='off')await luna('com.webos.settingsservice/setSystemSettings',{category:'general',settings:{homeAutoLaunch:'off'}});
   if(mine!==generation||power!=='Active'||stopped||!enabled())return;
   // Recheck after the settings call in case an app shortcut was used meanwhile.
   const current=await luna('com.webos.applicationManager/getForegroundAppInfo',{});
   if(mine!==generation||power!=='Active'||stopped)return;
   if(current.returnValue===false||typeof current.appId!=='string')throw Error('Foreground unavailable');
   if(current.appId&&current.appId!=='com.webos.app.home'&&!PASSIVE.test(current.appId)){finish('App launch preserved: '+current.appId);return;}
   if(current.appId!=='com.webos.app.home'){
    const r=await luna('com.webos.applicationManager/launch',{id:'com.webos.app.home'});
    if(r.returnValue===false)throw Error('Home launch refused');
   }
   if(mine===generation&&!stopped)finish('NeonDeck ready ('+pending.reason+')');
  }catch(e){if(mine===generation&&!stopped&&pending){result=e.message;later(1500);}}
 }
 function onPower(message){
  if(stopped||typeof message.state!=='string')return;
  const previous=power;power=message.state;
  if(power!=='Active'){generation++;if(timer)cancel(timer);timer=null;pending=null;return;}
  if(previous==='Active')return;
  const wake=['Active Standby','Suspend','Power Off'].includes(previous);
  const boot=!previous&&!handled()&&uptime()<180;
  if(!wake&&!boot){if(!previous){if(!handled())markHandled();result='TV already running; current app preserved';}return;}
  generation++;pending={reason:wake?'wake':'boot',deadline:now()+120000};
  result='Waiting for NeonDeck ('+pending.reason+')';later(wake?3000:0);
 }
 return {onPower,status:()=>({power,pending:pending?.reason||'',result}),stop(){stopped=true;generation++;if(timer)cancel(timer);pending=null;}};
}
function start({luna,extract}){
 const config=ROOT+'/neondeck-startup.json',marker='/tmp/neondeck-startup-boot-done';
 function enabled(){try{return JSON.parse(fs.readFileSync(config)).enabled===true&&!fs.existsSync(ROOT+'/DISABLE-PERSONAL-UI')&&!fs.existsSync(D+'/DISABLE');}catch(_){return false;}}
 if(!enabled())return {stop(){},status:()=>({enabled:false})};
 const controller=createController({luna,enabled,uptime:()=>Number(fs.readFileSync('/proc/uptime','utf8').split(' ')[0]),handled:()=>fs.existsSync(marker),markHandled:()=>fs.writeFileSync(marker,'handled\n'),
  ready:async()=>{
   if(!fs.readFileSync('/proc/mounts','utf8').includes(' '+HOME+' '))return false;
   const approved=fs.statSync(ROOT+'/personal-ui/index.html'),mounted=fs.statSync(HOME+'/index.html'),staged=fs.statSync(D+'/app/index.html');
   if(mounted.size!==approved.size||staged.size!==approved.size)return false;
   // Compare content only once Home is mounted. Size alone cannot identify our frontend.
   if(!fs.readFileSync(HOME+'/index.html').equals(fs.readFileSync(ROOT+'/personal-ui/index.html')))return false;
   const r=await luna('com.webos.applicationManager/getAppInfo',{id:'com.webos.app.home'});
   return r.returnValue!==false&&r.appInfo?.type==='web'&&r.appInfo?.main==='index.html';
  }});
 let watcher,retry,stopped=false;
 function connect(){
  if(stopped)return;let buffer='';
  watcher=cp.spawn('luna-send',['-i','luna://com.webos.service.tvpower/power/getPowerState','{"subscribe":true}'],{stdio:['ignore','pipe','pipe']});
  watcher.stderr.resume();
  watcher.stdout.on('data',b=>{try{buffer+=b;if(buffer.length>65536)throw Error('Power reply too large');const p=extract(buffer);buffer=p.rest;for(const m of p.messages)controller.onPower(m);}catch(e){console.error('Startup power watch: '+e.message);watcher.kill();}});
  let ended=false;function reconnect(){if(ended)return;ended=true;if(!stopped){retry=setTimeout(connect,3000);retry.unref();}}
  watcher.on('error',reconnect);watcher.on('exit',reconnect);
 }
 connect();
 return {status:()=>({enabled:enabled(),...controller.status()}),stop(){stopped=true;controller.stop();clearTimeout(retry);watcher?.kill();}};
}
module.exports={createController,start};
