/* Physical holds are suppressed; a new tap never waits for an animation to end. */
(function(root){
 function create(interval){var keys={};return {
  down:function(key,repeat,time){var old=keys[key];if(key===13&&old&&(repeat||time-old.last<900)){old.last=time;return false;}if(key!==13&&repeat&&old&&time-old.accepted<interval())return false;keys[key]={last:time,accepted:time};return true;},
  up:function(key){delete keys[key];},clear:function(){keys={};}
 };}
 if(typeof module!=='undefined'&&module.exports)module.exports={create:create};else root.NEONDECK_REMOTE_POLICY={create:create};
})(this);
