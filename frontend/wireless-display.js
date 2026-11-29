/* Launch the native PC display client; pairing and video stay in Moonlight. */
(function(){
 if(!window.NEONDECK_HOME)return;
 var H=NEONDECK_HOME,moonlight='com.limelight.webos',baseAct=act;
 var drawings={
  pc:'<rect x="4" y="5" width="56" height="37" rx="5"/><path d="M25 43v9m14-9v9M17 54h30M10 14c12-10 32-10 44 0M17 22c9-7 21-7 30 0M25 30c4-3 10-3 14 0"/><circle cx="32" cy="35" r="1"/>',
  share:'<rect x="5" y="7" width="54" height="34" rx="4"/><path d="M25 42v11m14-11v11M16 55h32M27 17l14 8-14 8Z"/>',
  guide:'<path d="M8 9h19c3 0 5 2 5 5v42c-3-4-6-5-11-5H8ZM56 9H37c-3 0-5 2-5 5v42c3-4 6-5 11-5h13Z"/><path d="M15 20h10m-10 9h10m14-9h10m-10 9h10"/>'
 };
 function icon(name){return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(drawings[name]||drawings.pc)+'</svg>';}
 function installed(id){return typeof apps!=='undefined'&&apps.some(function(a){return a.id===id;});}
 function guide(){openMenu('Connect your PC',[
  {label:'PC screen with Moonlight',ndWireless:'pc',desc:'1. Run Sunshine on your PC.\n2. Open PC screen on the TV and add your PC.\n3. Enter the TV’s pairing PIN in Sunshine’s local web page.\n4. Select Desktop to stream the screen and sound.',stay:true,fn:function(){openPC();}},
  {label:'Picture and sound',ndWireless:'share',desc:'Start with 1920 × 1080, 60 fps, H.264 and 15–20 Mbps in Moonlight Settings. Keep stereo sound. Try higher quality after the first stream is smooth. For films, select Desktop and start your player on the PC.',stay:true,fn:quality},
  {label:'Windows and Linux PCs',ndWireless:'pc',desc:'Run Sunshine on the PC you want to watch. Both Windows and supported Linux hosts use the same Moonlight receiver on the TV. Add and pair each PC separately, then select its Desktop.',stay:true,fn:openPC},
  {label:'Back to Home',ndWireless:'guide',desc:'The TV Home button returns to NeonDeck. Hold Back in Moonlight for the stream overlay, then disconnect without quitting the PC application to keep your player running.',fn:closeMenus}
 ]);}
 function openPC(){
  if(installed(moonlight)){launch(moonlight);return;}
  toast('Checking Moonlight in App Shop…');
  H.api('/apps/catalog?q=Moonlight').then(function(d){
   if(document.hidden)return;
   var app=d.apps&&d.apps.filter(function(a){return a.id===moonlight;})[0];
   if(!app)throw Error('Moonlight is not in the current Homebrew catalogue. Try App Shop again later.');
   if(app.installed){launch(moonlight);return;}
   H.appDetails(app,false);
  }).catch(function(e){toast(e.message,true);});
 }
 function quality(){openMenu('Picture and sound',[{note:'Change quality in Moonlight → Settings. These controls apply to the PC stream, independently of your Home wallpaper.'},{label:'Open Moonlight',ndWireless:'pc',desc:'Start with 1920 × 1080, 60 fps, H.264, stereo and 15–20 Mbps. Use a strong Wi-Fi signal or a wired connection. Try higher quality after the first stream is smooth. The PC screen must be available for Sunshine to capture.',fn:openPC}]);}
 function menu(){openMenu('Wireless display',[
  {label:'PC screen',sub:installed(moonlight)?'Moonlight installed':'Set up Moonlight',ndWireless:'pc',desc:'Stream your PC screen and sound to this TV over your home network. Open a paired PC in Moonlight, then choose Desktop. Sunshine must be running on the PC.',stay:true,fn:openPC},
  {label:'Picture and sound',sub:'Resolution · frame rate · audio',ndWireless:'share',desc:'Choose a sensible starting profile, adjust quality in Moonlight and keep the PC player running when disconnecting. Stream quality is separate from Home wallpaper settings.',stay:true,fn:quality},
  {label:'Connection guide',sub:'Pairing · quality · controls',ndWireless:'guide',desc:'Get started with Sunshine and Moonlight, choose stream quality and learn how to return Home without closing your film on the PC.',stay:true,fn:guide}
 ]);}
 act=function(e){if(e&&e._o&&e._o.action==='tanados-wireless-display'){menu();return;}return baseAct(e);};
 window.NEONDECK_DISPLAY={menu:menu,guide:guide,openPC:openPC,icon:icon};
})();
