/* A motion library with real symbol parts and focus-only, finite animations. */
(function(){
 if(!window.NEONDECK_EXPERIENCE)return;
 var E=NEONDECK_EXPERIENCE,H=NEONDECK_HOME,root=document.documentElement;
 var profiles=[['spring','Spring','A quick lift, with a soft spring in the symbol.'],['trace','Ink trace','The symbol draws itself, then settles.'],['cascade','Cascade','Separate parts arrive in a short sequence.'],['flip','Flip','A compact turn with a crisp finish.'],['orbit','Orbit','Rotating symbol details and a gentle lift.'],['snap','Snap','A short, firm response for fast browsing.'],['lift','Lift','The familiar, quiet lift.'],['pop','Pop','A playful scale change.'],['tilt','Tilt','A small angled lean.'],['breathe','Breathe','A slow pulse while selected.'],['off','Off','Keep all symbols still.']];
 var packs=[['kinetic','Kinetic','Sculpted consoles and layered streaming symbols. The artwork itself moves.'],['mono-tv','Minimal TV','Clean, light symbols inspired by uniform TV icon collections.'],['adaptive','Classic','Use the original line, filled, duotone or pixel artwork for each material.']];
 function get(k,d){return E.get(k,d);}
 function selected(){var v=get('iconArtwork','kinetic');return packs.some(function(p){return p[0]===v;})?v:'kinetic';}
 function apply(){var speed=get('motionSpeed','quick'),amount=get('motionAmount','normal');root.setAttribute('data-icon-animation',get('iconAnimation','spring'));root.setAttribute('data-icon-artwork',selected());root.style.setProperty('--nd-motion-ms',({quick:160,balanced:230,cinematic:340}[speed]||160)+'ms');root.style.setProperty('--nd-motion-size',({quiet:.55,normal:1,bold:1.35}[amount]||1));var amountScale=({quiet:.55,normal:1,bold:1.35}[amount]||1);root.style.setProperty('--nd-symbol-rise',(4*amountScale)+'px');root.style.setProperty('--nd-symbol-small',String(1-.12*amountScale));root.style.setProperty('--nd-symbol-pop',String(1+.06*amountScale));root.style.setProperty('--nd-symbol-turn',(-38*amountScale)+'deg');TANADOS_UI.iconArtwork=selected();TANADOS_UI.motionProfile=get('iconAnimation','spring');logLine('NeonDeck motion: '+JSON.stringify({artwork:selected(),profile:TANADOS_UI.motionProfile,speed:speed,amount:amount}));}
 function put(k,v){E.put(k,v);apply();}
 function options(title,key,values,def){openMenu(title,values.map(function(p){return {label:p[1],sub:get(key,def)===p[0]?'Selected':'',stay:true,fn:function(){put(key,p[0]);backMenu();}};}));}
 function animations(){openMenu('Icon animation',profiles.map(function(p){return {label:p[1],sub:get('iconAnimation','spring')===p[0]?'Selected':p[2],desc:p[2],ndAnimation:p[0],stay:true,fn:function(){put('iconAnimation',p[0]);backMenu();}};}));}
 function refresh(){NEONDECK_ICONS.refresh();[].forEach.call(document.querySelectorAll('#bar .pill'),function(n){var old=n.querySelector('svg'),name=n._o&&n._o.icon||old&&old.getAttribute('data-nd-base-icon');if(!old||!name)return;var host=document.createElement('div');host.innerHTML=svg(name);old.parentNode.replaceChild(host.firstChild,old);});var ev=document.createEvent('Event');ev.initEvent('neondeck:artwork',false,false);window.dispatchEvent(ev);}
 function setArtwork(value){if(!packs.some(function(p){return p[0]===value;}))return;put('iconArtwork',value);refresh();}
 function artworkMenu(){openMenu('Icon artwork',packs.map(function(p){return {label:p[1],sub:selected()===p[0]?'Selected':p[2],desc:p[2],ndArtwork:p[0],stay:true,fn:function(){setArtwork(p[0]);backMenu();}};}));}
 var oldSvg=svg;
 svg=function(name){if(NEONDECK_HOLIDAYS.active())return oldSvg(name);if(selected()==='adaptive')return NEONDECK_MOTION_ART.parts(oldSvg(name));var art=NEONDECK_MOTION_ART.icon(selected(),name);return art?art.replace('<svg ','<svg data-nd-base-icon="'+String(name).replace(/[^A-Za-z0-9_-]/g,'')+'" '):NEONDECK_MOTION_ART.parts(oldSvg(name));};
 E.motionMenu=function(){openBuilt('Motion & performance',function(){return [
  {label:'Animation library',sub:TANADOS_UI.motionProfile,stay:true,fn:animations},
  {label:'Icon artwork',sub:packs.filter(function(p){return p[0]===selected();})[0][1],stay:true,fn:artworkMenu},
  {label:'Animation speed',sub:get('motionSpeed','quick'),stay:true,fn:function(){options('Animation speed','motionSpeed',[['quick','Quick'],['balanced','Balanced'],['cinematic','Cinematic']],'quick');}},
  {label:'Animation amount',sub:get('motionAmount','normal'),stay:true,fn:function(){options('Animation amount','motionAmount',[['quiet','Quiet'],['normal','Normal'],['bold','Bold']],'normal');}},
  {label:'Button animations',sub:get('motion','subtle'),stay:true,fn:function(){options('Button animations','motion',[['off','Off / fastest'],['subtle','Subtle'],['expressive','Expressive']],'subtle');}},
  {label:'Remote & navigation',sub:'Response, wrapping and pointer hand-off',stay:true,fn:function(){NEONDECK_REMOTE.menu();}},
  {label:'Pause wallpaper in menus',sub:get('menuPause','on'),stay:true,fn:function(){put('menuPause',get('menuPause','on')==='on'?'off':'on');E.pauseMenu();}},
  {note:'Only the focused button animates. New effects finish and rest. Off and reduced motion are respected.'}
 ];});};
 window.NEONDECK_MOTION={profiles:profiles,packs:packs,apply:apply,put:put,animations:animations,artworkMenu:artworkMenu,setArtwork:setArtwork,selected:selected};
 apply();refresh();
})();
