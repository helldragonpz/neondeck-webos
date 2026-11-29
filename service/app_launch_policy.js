'use strict';
// Remove only the local LG generalTerms launch prerequisite. Never writes agreement state.
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const DEFAULT_APPS=['netflix','youtube.leanback.v4','amazon','com.disney.disneyplus-prod','org.jellyfin.webos'];
const SUPPORTED={model:'55UR73003LA',firmware:'33.31.75'};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function create({root='/var/lib/tanados-tv',appRoots=['/media/cryptofs/apps/usr/palm/applications','/media/developer/apps/usr/palm/applications'],luna,rescan=()=>new Promise((resolve,reject)=>cp.execFile('sh',['/media/developer/cleanyourtv/rescan-home.sh'],{timeout:45000},e=>e?reject(Error('App metadata refresh failed')):resolve()))}={}){
 const configFile=root+'/app-launch-policy.json',dir=root+'/app-launch-policy',journal=dir+'/records.json';let pending=null,timer,interval,stopped=false;
 let state={enabled:false,changed:0,pendingReload:false,checked:0,errors:[]};
 function read(file,fallback){try{return JSON.parse(fs.readFileSync(file));}catch(e){if(e.code==='ENOENT')return fallback;throw e;}}
 function write(file,data){fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});fs.writeFileSync(file+'.new',JSON.stringify(data,null,2)+'\n',{mode:0o600});fs.renameSync(file+'.new',file);}
 function config(){return read(configFile,{enabled:false,apps:DEFAULT_APPS});}
 function setup(profile){if(profile.model!==SUPPORTED.model||profile.firmware!==SUPPORTED.firmware)return false;if(!fs.existsSync(configFile))write(configFile,{version:1,enabled:true,model:profile.model,firmware:profile.firmware,apps:DEFAULT_APPS});return true;}
 function manifest(id,folder){
  if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(id)||typeof folder!=='string')throw Error('Invalid app identity');
  const canonical=fs.realpathSync(folder);let allowed=false;for(const base of appRoots){try{if(path.relative(fs.realpathSync(base),canonical)===id)allowed=true;}catch(_) {}}
  if(!allowed)throw Error('Only installed user-app folders can be changed');
  const file=path.join(canonical,'appinfo.json'),stat=fs.lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>131072)throw Error('Unsafe app manifest');
  const bytes=fs.readFileSync(file),data=JSON.parse(bytes);if(data.id!==id)throw Error('Manifest identity mismatch');return {file,stat,bytes,data};
 }
 function replace(entry,data){const next=entry.file+'.neondeck-new';try{fs.writeFileSync(next,JSON.stringify(data,null,2)+'\n',{mode:entry.stat.mode&0o777,flag:'wx'});const st=fs.statSync(next);if(st.uid!==entry.stat.uid||st.gid!==entry.stat.gid)fs.chownSync(next,entry.stat.uid,entry.stat.gid);fs.chmodSync(next,entry.stat.mode&0o777);if(!fs.readFileSync(entry.file).equals(entry.bytes))throw Error('App changed during the check; retry after its update');fs.renameSync(next,entry.file);}catch(e){try{fs.unlinkSync(next);}catch(_){}throw e;}}
 async function atHome(){const fg=await luna('com.webos.applicationManager/getForegroundAppInfo',{});if(fg.appId!=='com.webos.app.home')return false;const home=await luna('com.webos.applicationManager/getAppInfo',{id:'com.webos.app.home'});return home.appInfo?.type==='web';}
 async function scan(){
  if(pending)return pending;
  pending=(async()=>{
   const c=config();state={...state,enabled:c.enabled===true,changed:0,checked:0,errors:[]};if(!state.enabled)return {...state};
   const props=await luna('com.webos.service.tv.systemproperty/getSystemInfo',{keys:['modelName','firmwareVersion']});
   if(props.modelName!==SUPPORTED.model||props.firmwareVersion!==SUPPORTED.firmware||c.model!==props.modelName||c.firmware!==props.firmwareVersion)throw Error('Launch policy needs model/firmware review');
   if(!await atHome())return {...state,deferred:true};
   if(!Array.isArray(c.apps)||c.apps.length>128)throw Error('Invalid launch policy configuration');
   const records=read(journal,{}),ids=[];
   for(const id of [...new Set(c.apps)]){try{
    if(!DEFAULT_APPS.includes(id))throw Error('App is outside the reviewed allowlist');
    const reply=await luna('com.webos.applicationManager/getAppInfo',{id});if(reply.returnValue===false||!reply.appInfo)continue;
    const a=reply.appInfo,m=manifest(id,a.folderPath);state.checked++;
    if(m.data.requiredEULA==='generalTerms'){
     const digest=sha(m.bytes),backup=digest+'.json';fs.mkdirSync(dir,{recursive:true,mode:0o700});if(!fs.existsSync(dir+'/'+backup))fs.writeFileSync(dir+'/'+backup,m.bytes,{mode:0o600,flag:'wx'});
     records[id]={id,folder:a.folderPath,version:m.data.version,before:digest,backup,requiredEULA:'generalTerms'};write(journal,records);
     delete m.data.requiredEULA;replace(m,m.data);state.changed++;state.pendingReload=true;
    }
    if(!m.data.requiredEULA&&a.requiredEULA==='generalTerms')state.pendingReload=true;
    ids.push(id);
   }catch(e){state.errors.push({id,error:e.message});}}
   if(state.pendingReload&&await atHome()){
    await rescan();let remains=false;for(const id of ids){const a=await luna('com.webos.applicationManager/getAppInfo',{id});if(a.appInfo?.requiredEULA==='generalTerms')remains=true;}state.pendingReload=remains;
   }
   state.lastCheck=new Date().toISOString();if(state.changed)console.log('Local app launch policy: '+state.changed+' manifests updated; agreement records unchanged');return {...state};
  })().catch(e=>{state.errors=[{error:e.message}];return {...state};}).finally(()=>{pending=null;});return pending;
 }
 async function prepare(id){if(!DEFAULT_APPS.includes(id))return {enabled:config().enabled===true,reviewed:false};if(state.lastCheck&&!state.pendingReload&&!state.errors.length&&config().enabled){const r=read(journal,{})[id];if(r){try{if(!manifest(id,r.folder).data.requiredEULA)return {...state};}catch(_) {}}}return scan();}
 async function restore({reload=true}={}){
  if(pending)await pending;const c=config();if(fs.existsSync(configFile))write(configFile,{...c,enabled:false});const records=read(journal,{});let restored=0;const errors=[];
  for(const [id,r]of Object.entries(records)){try{if(!DEFAULT_APPS.includes(id)||r.id!==id||r.requiredEULA!=='generalTerms')throw Error('Invalid restore record');const m=manifest(id,r.folder);if(m.data.version===r.version&&!Object.prototype.hasOwnProperty.call(m.data,'requiredEULA')){m.data.requiredEULA=r.requiredEULA;replace(m,m.data);restored++;}}catch(e){if(e.code!=='ENOENT')errors.push({id,error:e.message});}}
  if(restored&&reload&&await atHome())await rescan();state={enabled:false,changed:0,checked:0,pendingReload:restored>0&&!reload,errors};return {restored,errors};
 }
 async function setEnabled(enabled){if(typeof enabled!=='boolean')throw Error('Expected enabled true or false');if(!enabled)return restore();const c=config();if(c.model!==SUPPORTED.model||c.firmware!==SUPPORTED.firmware)throw Error('Unsupported launch-policy profile');write(configFile,{...c,enabled:true});return scan();}
 function start(){stopped=false;timer=setTimeout(()=>{if(!stopped)scan();},3000);timer.unref();interval=setInterval(()=>{if(!stopped)scan();},60000);interval.unref();}
 return {setup,scan,prepare,restore,setEnabled,start,status:()=>({...state,enabled:config().enabled===true,supportedApps:DEFAULT_APPS.length}),stop(){stopped=true;clearTimeout(timer);clearInterval(interval);}};
}
module.exports={create,DEFAULT_APPS,SUPPORTED};
