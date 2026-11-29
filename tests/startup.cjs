'use strict';
const assert=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const {createController}=require('../service/startup_home');
function fixture(options={}){
 let clock=0,done=!!options.handled,ready=options.ready!==false,fg=options.fg??'com.webos.app.hdmi2';
 const jobs=new Map(),calls=[],logs=[];let sequence=0,failLaunch=!!options.failLaunch;
 const c=createController({luna:async(uri,data)=>{calls.push({uri,data});if(uri.endsWith('/getForegroundAppInfo'))return {appId:fg};if(uri.endsWith('/getSystemSettings'))return {settings:{homeAutoLaunch:'off'}};if(uri.endsWith('/launch')&&failLaunch)throw Error('SAM not ready');return {returnValue:true};},ready:async()=>ready,enabled:()=>options.enabled!==false,uptime:()=>options.uptime??50,handled:()=>done,markHandled:()=>{done=true;},log:m=>logs.push(m),now:()=>clock,schedule:(fn,ms)=>{const id=++sequence;jobs.set(id,{fn,at:clock+ms});return id;},cancel:id=>jobs.delete(id)});
 return {c,calls,logs,get done(){return done;},setReady:v=>{ready=v;},setForeground:v=>{fg=v;},setLaunchFailure:v=>{failLaunch=v;},async advance(ms){clock+=ms;const due=[...jobs.entries()].filter(([,j])=>j.at<=clock);for(const [id,j]of due){jobs.delete(id);j.fn();}for(let i=0;i<20;i++)await Promise.resolve();},launches:()=>calls.filter(c=>c.uri.endsWith('/launch'))};
}
(async()=>{
 let f=fixture({ready:false});f.c.onPower({state:'Active'});await f.advance(0);assert.equal(f.launches().length,0,'never launch stock Home before takeover');f.setReady(true);await f.advance(1500);assert.equal(f.launches().length,1);assert(f.done);f.c.onPower({state:'Active'});await f.advance(5000);assert.equal(f.launches().length,1,'one launch per activation');
 for(const fg of ['netflix','youtube.leanback.v4','com.webos.app.settings','com.webos.app.eula']){f=fixture({fg});f.c.onPower({state:'Active'});await f.advance(0);assert.equal(f.launches().length,0,'preserve '+fg);assert(f.done);}
 f=fixture({fg:'com.webos.app.home'});f.c.onPower({state:'Active'});await f.advance(0);assert.equal(f.launches().length,0,'do not relaunch Home already in front');
 f=fixture({uptime:900});f.c.onPower({state:'Active'});await f.advance(5000);assert.equal(f.calls.length,0,'install/service restart does not cover current input');
 for(const state of ['Active Standby','Suspend','Power Off']){f=fixture({uptime:900,handled:true});f.c.onPower({state});f.c.onPower({state:'Active'});await f.advance(2999);assert.equal(f.launches().length,0);await f.advance(1);assert.equal(f.launches().length,1,'wake from '+state);}
 f=fixture({uptime:900,handled:true});f.c.onPower({state:'Screen Off'});f.c.onPower({state:'Active'});await f.advance(5000);assert.equal(f.calls.length,0,'screen on is not a power-on');
 f=fixture();f.c.onPower({state:'Active'});f.c.onPower({state:'Suspend'});await f.advance(0);assert.equal(f.launches().length,0,'cancel pending launch when TV sleeps');
 f=fixture();f.c.onPower({state:'Active'});f.c.stop();await f.advance(5000);assert.equal(f.calls.length,0,'stop cancels pending launch');
 f=fixture({ready:false});f.c.onPower({state:'Active'});await f.advance(120001);assert(f.done);assert.equal(f.launches().length,0,'bounded wait preserves input on failure');
 f=fixture({enabled:false});f.c.onPower({state:'Active'});await f.advance(0);assert.equal(f.calls.length,0,'honor recovery disable switch');
 f=fixture({failLaunch:true});f.c.onPower({state:'Active'});await f.advance(0);assert(!f.done,'retry failed launch');f.setLaunchFailure(false);await f.advance(1500);assert(f.done);
 f=fixture({ready:false});f.c.onPower({state:'Active'});await f.advance(0);f.setReady(true);f.setForeground('netflix');await f.advance(1500);assert.equal(f.launches().length,0,'app shortcut during boot wins');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'neondeck-startup-'));try{
  const {create}=require('../installer/startup-settings');let value='on';const writes=[];
  const settings=create({root:dir,luna:(uri,data)=>{if(uri.endsWith('/setSystemSettings')){value=data.settings.homeAutoLaunch;writes.push(value);return {returnValue:true};}return {returnValue:true,settings:{homeAutoLaunch:value}};}});
  settings.install();assert.equal(value,'off');assert.equal(JSON.parse(fs.readFileSync(dir+'/neondeck-startup-backup.json')).homeAutoLaunch,'on');settings.install();settings.restore();assert.equal(value,'on','updates retain original LG setting');assert.equal(fs.statSync(dir+'/neondeck-startup-backup.json').mode&0o777,0o600);
  fs.unlinkSync(dir+'/neondeck-startup-backup.json');value='off';settings.install();settings.restore();assert.equal(value,'off','respect original off preference');
  fs.writeFileSync(dir+'/neondeck-startup.json','{"enabled":false}');settings.install();assert.equal(JSON.parse(fs.readFileSync(dir+'/neondeck-startup.json')).enabled,false);
  const refused=create({root:dir,luna:()=>({returnValue:false,errorText:'denied'})});assert.throws(()=>refused.install(),/denied/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
 console.log('Startup: takeover readiness, boot/wake, app shortcuts, retries, recovery and settings backup passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
