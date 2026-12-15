/* PacEdu evidence retention guard — staging utility only.
 * Never truncates, migrates, clears, or repairs malformed evidence.
 * Not wired to learner runtime writers; localStorage has no cross-tab transaction.
 */
(function(root,factory){
  if(typeof module==="object"&&module.exports) module.exports=factory();
  else root.PacEduEvidenceRetention=factory();
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  function valid(storage,key){
    if(!storage||typeof storage.getItem!=="function"||typeof storage.setItem!=="function"||typeof key!=="string"||!key.trim())
      return {ok:false,status:"invalid-storage-or-key"};
    var raw;
    try{raw=storage.getItem(key);}catch(e){return {ok:false,status:"read-failed",error:e};}
    if(raw===null||raw===undefined||raw==="") return {ok:true,status:"empty",items:[],raw:raw};
    var parsed;
    try{parsed=JSON.parse(raw);}catch(e){return {ok:false,status:"malformed-json",raw:raw,error:e};}
    if(!Array.isArray(parsed)) return {ok:false,status:"wrong-shape",raw:raw};
    return {ok:true,status:"read",items:parsed,raw:raw};
  }
  function persist(storage,key,items){
    try{
      storage.setItem(key,JSON.stringify(items));
      return {ok:true,status:"saved",count:items.length};
    }catch(e){
      return {ok:false,status:"write-failed-preserved-previous-value",error:e};
    }
  }
  function append(storage,key,item){
    var current=valid(storage,key);
    if(!current.ok)return current;
    var next=current.items.slice();
    next.push(item);
    return persist(storage,key,next);
  }
  function replaceAt(storage,key,index,transform){
    var current=valid(storage,key);
    if(!current.ok)return current;
    if(!Number.isInteger(index)||index<0||index>=current.items.length||typeof transform!=="function")
      return {ok:false,status:"invalid-update-target"};
    var next=current.items.slice();
    var replacement=transform(next[index]);
    if(replacement===undefined)return {ok:false,status:"update-cancelled"};
    next[index]=replacement;
    return persist(storage,key,next);
  }
  return Object.freeze({read:valid,append:append,replaceAt:replaceAt});
});
