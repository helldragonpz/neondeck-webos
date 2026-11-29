/* Original, layered TV glyphs. Every moving part belongs to the symbol itself. */
(function(){
 var mono={},kinetic={},aliases={apps:'app',grid:'app',inputs:'tvbox',input:'tvbox',wallpapers:'photo',wallpaper:'photo',store:'shop',customize:'settings',appearance:'settings',remove:'trash',delete:'trash'};
 function p(d,cls,extra){return '<path pathLength="100" class="nd-part '+(cls||'nd-body')+'" d="'+d+'" '+(extra||'')+'/>';}
 function rect(x,y,w,h,r,cls){return '<rect pathLength="100" class="nd-part '+(cls||'nd-body')+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';}
 function dot(x,y,r,cls){return '<circle pathLength="100" class="nd-part '+(cls||'nd-spark')+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';}
 mono.ps4=p('M9 17 48 10l8 12-39 7ZM10 32l43-7v12l-43 8Z')+p('M15 50h31m-24-3v7m17-7v7','nd-detail');
 mono.ps5=p('M21 8q-5 21-2 45l11 3V10Zm22 0q5 21 2 45l-11 3V10Z')+p('M14 57h38M38 18v20','nd-detail');
 mono.tvbox=rect(8,12,48,31,5)+p('M21 54h22m-11-11v11','nd-detail')+p('M27 21v13l12-7Z','nd-action');
 mono.youtube=rect(6,15,52,35,11)+p('M27 23v19l16-10Z','nd-action','fill="currentColor" stroke="none"');
 mono.netflix=p('M18 10v45l8-1V10ZM38 10v44l8 1V10Z')+p('M18 10h9l19 45-9-1Z','nd-action','fill="currentColor"');
 mono.jellyfin=p('M29 9q3-4 6 0l23 40q3 6-4 7H10q-7-1-4-7Z')+p('M30 25q2-3 4 0l11 20q1 3-3 3H22q-4 0-3-3Z','nd-action');
 mono.prime=p('M23 12v26l24-13Z','nd-action')+p('M9 45q23 17 46-1m-10-1 11-2-2 11','nd-detail');
 mono.disney=p('M8 24Q32 0 57 22','nd-orbit')+p('M17 32v23q25 4 25-12T17 32Z')+p('M49 32v16m-8-8h16','nd-action');
 mono.shop=p('M13 22h38l5 34H8Z')+p('M23 22v-5a9 9 0 0 1 18 0v5','nd-detail')+p('M23 39h18m-9-9v18','nd-action');
 mono.app=rect(9,9,18,18,5)+rect(37,9,18,18,5,'nd-action')+rect(9,37,18,18,5,'nd-detail')+rect(37,37,18,18,5,'nd-orbit');
 mono.settings=p('m27 8 10 0 2 8 7 4 8-2 5 9-6 6v8l6 6-5 9-8-2-7 4-2 8H27l-2-8-7-4-8 2-5-9 6-6v-8l-6-6 5-9 8 2 7-4Z','nd-orbit')+dot(32,33,9,'nd-action');
 mono.photo=rect(7,11,50,43,6)+p('m9 44 14-15 11 12 7-7 14 15','nd-action')+dot(42,24,4,'nd-detail');
 mono.clock=dot(32,32,25,'nd-body')+p('M32 15v18l12 7','nd-action');
 mono.search=dot(27,27,17,'nd-orbit')+p('m40 40 15 15','nd-action');
 mono.back=p('M29 14 10 32l19 18M10 32h44','nd-action');
 mono.close=p('m16 16 32 32M48 16 16 48','nd-action');
 mono.download=p('M32 8v33M19 28l13 14 13-14','nd-action')+p('M10 43v12h44V43','nd-body');
 mono.trash=p('M11 17h42M23 17V9h18v8M16 17l3 39h26l3-39')+p('M27 28v17m10-17v17','nd-action');
 mono.info=dot(32,32,25)+p('M32 29v18','nd-action')+dot(32,19,1.8,'nd-detail');
 mono.star=p('m32 6 8 17 19 3-14 14 3 19-16-9-17 9 4-19L5 26l19-3Z','nd-action');
 mono.power=p('M32 6v26','nd-action')+p('M19 15a23 23 0 1 0 26 0','nd-orbit');
 mono.home=p('m7 29 25-21 25 21M14 25v31h13V38h10v18h13V25');
 mono.check=p('m12 33 14 14 28-31','nd-action');
 mono.usb=p('M32 57V10m-8 8 8-9 8 9M32 41l-14-9V20m14 12 15-9v-7','nd-action')+dot(18,16,3,'nd-detail')+rect(44,9,6,6,1,'nd-detail');
 mono.edit=p('m13 39 30-30 12 12-30 30-16 4Z','nd-action')+p('m35 17 12 12M32 55h24','nd-detail');
 // Sculpted silhouettes have different geometry, not a frame around the mono set.
 kinetic.ps4=p('m6 17 38-9 14 15-43 9Zm9 20 43-8v12l-43 9Z','nd-body','fill="currentColor"')+p('m15 26 39-8','nd-detail')+p('M21 48q-8 0-11 8h16l5-4h9l5 4h12q-3-11-12-11Z','nd-action','fill="var(--personal-secondary)" stroke="none"');
 kinetic.ps5=p('M16 7q12 4 13 1v46q-8 0-16 4 6-27 3-51Z','nd-body','fill="currentColor"')+p('M36 8q7 4 12-1-3 25 3 51-8-4-15-4Z','nd-detail','fill="var(--personal-secondary)" stroke="none"')+p('M31 14v36','nd-action');
 kinetic.tvbox=rect(5,11,54,36,9)+p('M13 39h38V20H13Z','nd-detail','fill="var(--personal-secondary)" stroke="none"')+p('M26 23v13l13-6Z','nd-action','fill="var(--personal-panel)" stroke="none"')+p('M23 55h18','nd-body');
 kinetic.youtube=p('M17 12h30q12 0 12 12v17q0 12-12 12H17Q5 53 5 41V24q0-12 12-12Z','nd-body','fill="currentColor"')+p('M26 22v22l19-11Z','nd-action','fill="var(--personal-panel)" stroke="none"');
 kinetic.netflix=p('M15 8h11v48l-11 2Z','nd-body','fill="currentColor"')+p('M39 8h11v50l-11-2Z','nd-detail','fill="currentColor"')+p('M15 8h13l22 50-13-2Z','nd-action','fill="var(--personal-secondary)" stroke="none"');
 kinetic.jellyfin=p('M28 7q4-6 8 0l24 43q4 8-5 9H9q-9-1-5-9Z','nd-body','fill="currentColor"')+p('M30 24q2-3 4 0l13 23q2 4-3 4H20q-5 0-3-4Z','nd-action','fill="var(--personal-panel)" stroke="none"')+p('m32 34 6 11H26Z','nd-detail','fill="var(--personal-secondary)" stroke="none"');
 kinetic.prime=p('M19 6q-4 0-4 5v29q0 7 6 3l29-16q6-4 0-8L22 7Z','nd-action','fill="currentColor"')+p('M7 49q24 17 49-1m-11-1 12-2-2 12','nd-detail');
 kinetic.disney=p('M8 24Q30-2 58 23','nd-orbit')+p('M14 30h11q23 0 23 15T14 59Zm9 7v15q15 0 15-7T23 37Z','nd-body','fill="currentColor" fill-rule="evenodd" stroke="none"')+p('M49 29h12m-6-6v12','nd-action');
 kinetic.shop=p('M10 24h44l5 35H5Z','nd-body','fill="currentColor"')+p('M22 24v-8a10 10 0 0 1 20 0v8','nd-detail')+p('M22 41h20m-10-10v20','nd-action','stroke="var(--personal-panel)"');
 kinetic.app=rect(5,6,24,24,8,'nd-body')+rect(35,6,24,24,8,'nd-action')+rect(5,36,24,24,8,'nd-detail')+p('m47 35 13 13-13 13-13-13Z','nd-orbit','fill="var(--personal-secondary)" stroke="none"');
 kinetic.settings=p('m26 5 12 0 4 12 12 5 7 11-9 9-2 14-13 5-9-9-14-2-5-13 9-9 2-14Z','nd-orbit','fill="currentColor"')+dot(32,33,10,'nd-action');
 kinetic.photo=p('M5 12h54v44H5Z','nd-body','fill="currentColor"')+p('m8 49 17-21 13 14 7-8 11 15Z','nd-action','fill="var(--personal-panel)" stroke="none"')+dot(44,24,5,'nd-detail');
 kinetic.clock=dot(32,32,28,'nd-body')+p('M32 13v20l14 9','nd-action')+dot(32,32,3,'nd-detail');
 kinetic.search=p('M7 27a20 20 0 1 0 40 0 20 20 0 1 0-40 0Z','nd-body','fill="currentColor"')+p('m40 41 17 17','nd-action')+p('M17 26a10 10 0 0 1 11-10','nd-detail');
 kinetic.back=p('M33 8 7 32l26 24V41h26V23H33Z','nd-action','fill="currentColor"');
 kinetic.close=p('m15 6 17 17L49 6l9 9-17 17 17 17-9 9-17-17-17 17-9-9 17-17L6 15Z','nd-action','fill="currentColor"');
 kinetic.download=p('M23 5h18v24h15L32 52 8 29h15Z','nd-action','fill="currentColor"')+p('M7 57h50','nd-detail');
 kinetic.trash=p('M11 19h42l-4 40H15Z','nd-body','fill="currentColor"')+p('M6 13h52M23 6h18','nd-orbit')+p('M25 30v17m14-17v17','nd-action');
 kinetic.info=dot(32,32,28,'nd-body')+p('M32 28v19','nd-action')+dot(32,17,3,'nd-detail');
 kinetic.star=p('m32 3 10 19 21 4-15 16 3 21-19-10-19 10 4-21L1 26l21-4Z','nd-action','fill="currentColor"');
 kinetic.power=p('M25 3h14v29H25Z','nd-action','fill="currentColor"')+p('M17 15a25 25 0 1 0 30 0','nd-orbit');
 kinetic.home=p('m2 29 30-26 30 26-9 1v30H37V41H27v19H11V30Z','nd-body','fill="currentColor"');
 kinetic.check=p('m5 33 20 22L61 13 50 4 24 35 15 24Z','nd-action','fill="currentColor"');
 kinetic.usb=p('M32 58V6m-8 11 8-11 8 11M32 43 15 32V17m17 17 18-11V12','nd-action')+dot(15,13,5,'nd-detail')+rect(45,3,10,10,2,'nd-body');
 kinetic.edit=p('m7 43 32-32 14 14-32 32-17 3Z','nd-action','fill="currentColor"')+p('m45 5 5-3 12 12-3 5Z','nd-detail','fill="var(--personal-secondary)" stroke="none"');
 function key(name){return aliases[name]||name;}
 function icon(set,name){var k=key(name),data=set==='kinetic'?kinetic:mono;if(!data[k])return '';return '<svg class="nd-icon-art nd-motion-art" data-art-family="'+set+'" data-symbol="'+k+'" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="'+(set==='kinetic'?3.2:2.5)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+data[k]+'</svg>';}
 function parts(art){var i=0;return art.replace(/<(path|rect|circle|polygon|ellipse|line|polyline)(?=[\s>])/g,function(tag){return tag+' pathLength="100" class="nd-part '+['nd-body','nd-detail','nd-action','nd-orbit'][i++%4]+'"';});}
 window.NEONDECK_MOTION_ART={icon:icon,parts:parts,names:Object.keys(mono)};
})();
