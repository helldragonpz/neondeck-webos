/* Immediate Home/menu input. Native apps, text entry, pages and Live TV keep their input. */
(function(){
 if(!window.NEONDECK_REMOTE_POLICY||!window.NEONDECK_HOME)return;
 var E=NEONDECK_EXPERIENCE,root=document.documentElement,press=null,holdTimer=0,lastDown=0,anchorX=-1,anchorY=-1,stats={keys:0,repeats:0,ups:0,handler:[],frame:[]},lastReport=0,framePending=false;
 var gate=NEONDECK_REMOTE_POLICY.create(function(){return E.get('remoteSpeed','quick')==='quick'?65:E.get('remoteSpeed','quick')==='relaxed'?140:95;});
 function editable(n){return n&&(n.tagName==='INPUT'||n.tagName==='TEXTAREA'||n.tagName==='SELECT'||n.isContentEditable);}
 function owns(e){return !editable(e.target)&&!moving&&!CS.on&&!LIVE.on&&!PAGER.on;}
 function cancelPress(){clearTimeout(holdTimer);if(press&&press.target)press.target.classList.remove('nd-pressed');press=null;}
 function record(start){stats.keys++;stats.handler.push(performance.now()-start);if(stats.handler.length>64)stats.handler.shift();if(!framePending){framePending=true;requestAnimationFrame(function(){framePending=false;stats.frame.push(performance.now()-start);if(stats.frame.length>64)stats.frame.shift();});}if(stats.keys%20===0&&Date.now()-lastReport>30000){lastReport=Date.now();logLine('Remote response: '+JSON.stringify(report()));}}
 function report(){function percentile(list,p){var a=list.slice().sort(function(a,b){return a-b;});return a.length?Math.round(a[Math.floor((a.length-1)*p)]*10)/10:0;}return {keys:stats.keys,keyUps:stats.ups,heldRepeatsSuppressed:stats.repeats,handlerP95ms:percentile(stats.handler,.95),nextFrameP95ms:percentile(stats.frame,.95),samples:stats.frame.length};}
 function stop(e){e.preventDefault();e.stopImmediatePropagation();}
 function keyDown(e){var code=e.keyCode||e.which;if([13,37,38,39,40,461,27,8].indexOf(code)<0||!owns(e))return;
  var started=performance.now(),time=Date.now();stop(e);seenActivity();pointerKeyPress(code);lastDown=time;anchorX=lastMX;anchorY=lastMY;
  if(!gate.down(code,!!e.repeat,time)){stats.repeats++;return;}
  if(code!==13)cancelPress();
  var k=rtl()&&(code===37||code===39)?76-code:code;
  if(code===13){
   cancelPress();var menu=stack[stack.length-1],item=menu&&menu.items[menu.idx],target=menu?ovEl&&ovEl.querySelector('.row.f'):rows[r]&&rows[r][c];
   press={target:target,menu:menu||null,held:false,immediate:!!menu&&!(item&&item.hold)};
   if(target)target.classList.add('nd-pressed');
   if(menu&&!(item&&item.hold)){menuKey(13);record(started);return;}
   if(!menu&&E.get('homeOK','release')==='instant'){press.immediate=true;if(target)act(target);record(started);return;}
   var current=press;holdTimer=setTimeout(function(){if(press!==current)return;current.held=true;if(current.target)current.target.classList.remove('nd-pressed');if(current.menu){if(stack[stack.length-1]===current.menu&&item&&item.hold)item.hold();}else if(current.target)options(current.target);},650);
   record(started);return;
  }
  if(stack.length){menuKey(k);record(started);return;}
  if(code===461||code===27||code===8){if((TH.overlay||TH.push)&&r>=2)setFocus(1,Math.min(c,rows[1].length-1));else runningMenu();record(started);return;}
  if(!rows[r]||!rows[r].length)return;
  var len=rows[r].length,wrap=E.get('wrapNavigation','on')==='on';
  if(k===37&&(c>0||wrap))setFocus(r,c>0?c-1:len-1);
  else if(k===39&&(c<len-1||wrap))setFocus(r,c<len-1?c+1:0);
  else if(k===38&&r>0&&rows[r-1].length)setFocus(r-1,vertCol(r,r-1,len,rows[r-1].length,c));
  else if(k===40&&r<rows.length-1&&rows[r+1].length)setFocus(r+1,vertCol(r,r+1,len,rows[r+1].length,c));
  record(started);
 }
 function keyUp(e){var k=e.keyCode||e.which;gate.up(k);if(owns(e)&&[13,37,38,39,40,461,27,8].indexOf(k)>=0)stats.ups++;if(k!==13||!press)return;stop(e);var p=press;cancelPress();if(p.held||p.immediate||!owns(e))return;if(p.menu){if(stack[stack.length-1]===p.menu)pickMenu();}else if(!stack.length&&p.target)act(p.target);}
 document.addEventListener('keydown',keyDown,true);document.addEventListener('keyup',keyUp,true);
 // Genuine pointer travel ends keyboard suppression; tiny/no-motion events do not steal focus.
 document.addEventListener('mousemove',function(e){if(!owns(e)||Date.now()-lastDown<110)return;var x=anchorX<0?lastMX:anchorX,y=anchorY<0?lastMY:anchorY;if(x<0||y<0){anchorX=e.clientX;anchorY=e.clientY;return;}if(Math.abs(e.clientX-x)+Math.abs(e.clientY-y)>10)lastKey=Date.now()-1600;},true);
 function reset(){gate.clear();cancelPress();downEnter=false;swallowUp=false;clearTimeout(downT);}
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',function(){if(document.hidden)reset();});
 function choices(title,key,values,def){openMenu(title,values.map(function(v){return {label:v[1],sub:E.get(key,def)===v[0]?'Selected':'',stay:true,fn:function(){E.put(key,v[0]);backMenu();}};}));}
 function menu(){openBuilt('Remote & navigation',function(){var d=report();return [
  {label:'Held navigation speed',sub:E.get('remoteSpeed','quick'),stay:true,fn:function(){choices('Held navigation speed','remoteSpeed',[['quick','Quick'],['balanced','Balanced'],['relaxed','Relaxed']],'quick');}},
  {label:'Wrap left / right',sub:E.get('wrapNavigation','on'),stay:true,fn:function(){E.put('wrapNavigation',E.get('wrapNavigation','on')==='on'?'off':'on');}},
  {label:'Home OK action',sub:E.get('homeOK','release')==='instant'?'Open on press':'Tap to open; hold for options',stay:true,fn:function(){choices('Home OK action','homeOK',[['release','Tap to open; hold for options'],['instant','Open on press (no OK hold menu)']],'release');}},
  {label:'Response diagnostics',sub:'Handler '+d.handlerP95ms+' ms · next frame '+d.nextFrameP95ms+' ms',stay:true,fn:function(){var s=report();openMenu('Response diagnostics',[{note:s.keys+' handled keys. '+s.samples+' recent frame samples. Handler p95 '+s.handlerP95ms+' ms; next-frame p95 '+s.nextFrameP95ms+' ms. These start when the page receives a key; they do not measure the remote radio or display latency.'},{label:'Reset samples',stay:true,fn:function(){stats={keys:0,repeats:0,ups:0,handler:[],frame:[]};backMenu();}}]);}},
  {note:'First arrow presses update focus immediately. Menu OK acts on press; held OK cannot repeatedly select new menus. Pointer control resumes after real movement.'}
 ];});}
 window.NEONDECK_REMOTE={menu:menu,report:report,reset:reset};root.setAttribute('data-remote-response','immediate');TANADOS_UI.remoteVersion=1;logLine('Remote input ready: '+JSON.stringify({version:1,arrows:E.get('remoteSpeed','quick'),homeOK:E.get('homeOK','release'),pointerEvents:cursorEvents}));
})();
