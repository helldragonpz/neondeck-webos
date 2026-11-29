'use strict';
const assert=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const {create}=require('../service/display_target');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'neondeck-target-')),file=path.join(dir,'target.json');
 let foreground='com.webos.app.home',running=['netflix','com.limelight.webos'],calls=[];
 const luna=async(uri,data)=>{calls.push([uri,data]);if(uri.endsWith('/getForegroundAppInfo'))return {appId:foreground};if(uri.endsWith('/running'))return {running:running.map(id=>({id}))};if(uri.endsWith('/closeByAppId')){running=running.filter(x=>x!==data.id);return {returnValue:true};}if(uri.endsWith('/launch'))foreground=data.id;return {returnValue:true};};
 const api=create({file,luna});
 try{
  assert.deepEqual(await api.launch(),{configured:false});assert.equal(calls.length,0);
  const target={host_uuid:'12345678-1234-1234-1234-123456789abc',host_app_id:42};fs.writeFileSync(file,JSON.stringify({...target,command:'ignored'}));
  foreground='netflix';assert((await api.launch()).deferred);assert(!calls.some(c=>c[0].endsWith('/closeByAppId')),'native viewing must not be interrupted');
  foreground='com.webos.app.home';calls=[];const results=await Promise.all([api.launch(),api.launch()]);assert(results.every(r=>r.launched));
  const closes=calls.filter(c=>c[0].endsWith('/closeByAppId'));assert.deepEqual(closes.map(c=>c[1].id),['com.limelight.webos']);assert(running.includes('netflix'));
  const launches=calls.filter(c=>c[0].endsWith('/launch'));assert.equal(launches.length,1);assert.deepEqual(launches[0][1],{id:'com.limelight.webos',params:target});
  fs.writeFileSync(file,JSON.stringify({...target,host_uuid:'not-a-host'}));assert.throws(()=>api.read(),/Invalid/);
  fs.writeFileSync(file,JSON.stringify({...target,host_app_id:-1}));assert.throws(()=>api.read(),/Invalid/);
  fs.unlinkSync(file);fs.symlinkSync(path.join(dir,'other'),file);assert.throws(()=>api.read(),/Invalid/);
  console.log('Display target: fixed client, validated parameters, native-viewing guard and duplicate-launch protection passed');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
