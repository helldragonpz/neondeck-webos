'use strict';
// Save LG's setting before suppressing its early Home launch; restore it on uninstall.
const fs=require('fs'),cp=require('child_process');
function create({root='/var/lib/tanados-tv',luna=(uri,data)=>JSON.parse(cp.execFileSync('luna-send',['-n','1','-w','5000','luna://'+uri,JSON.stringify(data)],{encoding:'utf8',stdio:['ignore','pipe','pipe']}))}={}){
 const backup=root+'/neondeck-startup-backup.json',config=root+'/neondeck-startup.json';
 function checked(uri,data){const r=luna(uri,data);if(r.returnValue===false)throw Error(r.errorText||'Startup setting refused');return r;}
 function install(){
  const value=checked('com.webos.settingsservice/getSystemSettings',{category:'general',keys:['homeAutoLaunch']}).settings?.homeAutoLaunch;
  if(!['on','off'].includes(value))throw Error('TV does not expose Home Auto Launch; startup unchanged');
  if(!fs.existsSync(backup))fs.writeFileSync(backup,JSON.stringify({version:1,homeAutoLaunch:value}),{flag:'wx',mode:0o600});
  checked('com.webos.settingsservice/setSystemSettings',{category:'general',settings:{homeAutoLaunch:'off'}});
  const actual=checked('com.webos.settingsservice/getSystemSettings',{category:'general',keys:['homeAutoLaunch']}).settings?.homeAutoLaunch;
  if(actual!=='off')throw Error('TV did not keep Home Auto Launch off');
  // Preserve a future owner opt-out across updates.
  if(!fs.existsSync(config))fs.writeFileSync(config,JSON.stringify({version:1,enabled:true}),{mode:0o600});
 }
 function restore(){
  if(!fs.existsSync(backup))return;
  const value=JSON.parse(fs.readFileSync(backup)).homeAutoLaunch;
  if(!['on','off'].includes(value))throw Error('Invalid startup settings backup');
  checked('com.webos.settingsservice/setSystemSettings',{category:'general',settings:{homeAutoLaunch:value}});
 }
 return {install,restore};
}
module.exports={create};
