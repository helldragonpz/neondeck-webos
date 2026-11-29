'use strict';
// One owner-configured Moonlight target. No PC address, shell command or credentials in this API.
const fs=require('fs');
function create({file='/var/lib/tanados-tv/neondeck-display-target.json',luna}){
 let pending=null;
 function read(){
  let stat;try{stat=fs.lstatSync(file);}catch(e){if(e.code==='ENOENT')return null;throw e;}
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size>4096)throw Error('Invalid TV display target file');
  const t=JSON.parse(fs.readFileSync(file,'utf8'));
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(t.host_uuid||'')||!Number.isInteger(t.host_app_id)||t.host_app_id<1||t.host_app_id>2147483647)throw Error('Invalid TV display target');
  return {host_uuid:t.host_uuid,host_app_id:t.host_app_id};
 }
 const home=async()=> (await luna('com.webos.applicationManager/getForegroundAppInfo',{})).appId==='com.webos.app.home';
 async function launch(){
  if(pending)return pending;
  pending=(async()=>{
   const target=read();if(!target)return {configured:false};
   if(!await home())return {configured:true,deferred:true};
   const id='com.limelight.webos',running=await luna('com.webos.applicationManager/running',{});
   if((running.running||[]).some(a=>a.id===id)){
    await luna('com.webos.applicationManager/closeByAppId',{id});
    for(let i=0;i<15;i++){const r=await luna('com.webos.applicationManager/running',{});if(!(r.running||[]).some(a=>a.id===id))break;if(i===14)throw Error('Close Moonlight before connecting the TV monitor');await new Promise(r=>setTimeout(r,100));}
   }
   if(!await home())return {configured:true,deferred:true};
   await luna('com.webos.applicationManager/launch',{id,params:target});
   // Keep rapid repeat clicks joined until SAM hands foreground to the native client.
   for(let i=0;i<20;i++){if(!await home())break;await new Promise(r=>setTimeout(r,100));}
   return {configured:true,launched:true};
  })().finally(()=>{pending=null;});return pending;
 }
 return {read,launch};
}
module.exports={create};
