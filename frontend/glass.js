/* Frosted wallpaper surfaces: one static background layer, reusable cards and existing actions. */
(function(){
 if(!window.NEONDECK_HOME)return;
 var H=NEONDECK_HOME,E=NEONDECK_EXPERIENCE,root=document.documentElement,baseDraw=drawMenu,baseSide=drawSide,baseLaunch=launch,launchPending=false;
 var modes=[['glass','Soft glass','Translucent panels with a softly blurred wallpaper.'],['frosted','Frosted glass','Deeper panels and stronger separation from the background.'],['solid','Solid / fastest','Opaque panels with no wallpaper blur.']];
 function selected(){var v=E.get('menuMaterial','glass');return modes.some(function(m){return m[0]===v;})?v:'glass';}
 function skin(){var material=selected();if(root.getAttribute('data-menu-material')!==material)root.setAttribute('data-menu-material',material);if(!ovEl||!ovEl.classList.contains('nd-surface'))return;var wall=NEONDECK_THEME.wallpaper(),img=ovEl.querySelector('.nd-menu-backdrop');if(!wall||selected()==='solid'){if(img)img.remove();return;}if(!img){img=document.createElement('img');img.className='nd-menu-backdrop';img.alt='';img.setAttribute('aria-hidden','true');ovEl.insertBefore(img,ovEl.firstChild);}var url=H.media+'/wallpaper/'+wall.id+'.jpg';if(img.getAttribute('src')!==url)img.src=url;}
 function menu(){openMenu('Menu surface',modes.map(function(m){return {label:m[1],sub:selected()===m[0]?'Selected':m[2],desc:m[2],ndGlass:m[0],stay:true,fn:function(){E.put('menuMaterial',m[0]);skin();backMenu();}};}));}
 drawMenu=function(win){baseDraw(win);skin();};
 drawSide=function(it){baseSide(it);if(sideEl){var m=stack[stack.length-1];sideEl.classList.toggle('nd-glass-preview',!!m&&(m.ndType==='wallpapers'||m.ndType==='wallpaper-actions'));}};
 function privacyMenu(){H.api('/apps/launch-privacy').then(function(s){openMenu('App launch privacy',[
  {note:'The reviewed apps open without accepting LG agreements. Your saved agreement choices, accounts and subscriptions stay unchanged.'},
  {label:s.enabled?'Restore original app checks':'Use local launch fix',sub:s.enabled?'Local fix is enabled':'Standard LG checks',stay:true,fn:function(){H.api('/apps/launch-privacy',{enabled:!s.enabled}).then(function(){backMenu();privacyMenu();}).catch(function(e){toast(e.message,true);});}},
  {note:s.errors&&s.errors.length?'Some app checks need review. No agreement is accepted automatically.':'Changes are backed up and checked again after app updates.'}
 ]);}).catch(function(e){toast(e.message,true);});}
 // Only reviewed streaming IDs use the local preparation step. HDMI stays on the direct path.
 var reviewed=['netflix','youtube.leanback.v4','amazon','com.disney.disneyplus-prod','org.jellyfin.webos'];
 launch=function(id){var self=this,args=arguments;if(reviewed.indexOf(id)<0)return baseLaunch.apply(self,args);if(launchPending)return;launchPending=true;function open(result){launchPending=false;if(document.hidden||result&&result.deferred)return;return baseLaunch.apply(self,args);}H.api('/apps/prepare-launch',{id:id}).then(open,open);};
 window.NEONDECK_GLASS={menu:menu,privacyMenu:privacyMenu,selected:selected,apply:skin};
 window.addEventListener('neondeck:wallpaper',skin);window.addEventListener('neondeck:theme',skin);skin();
})();
