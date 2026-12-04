// Supabase এর মতো কল ব্যবহার করে Firebase (Firestore + Auth) চালানোর ছোট স্তর
(function(){
var B='https://www.gstatic.com/firebasejs/10.12.2/';
window.makeSB=function(cfg){
  var P=null;
  function init(){return P||(P=Promise.all([import(B+'firebase-app.js'),import(B+'firebase-firestore.js'),import(B+'firebase-auth.js')]).then(function(m){var app=m[0].initializeApp(cfg);return{fs:m[1],au:m[2],db:m[1].getFirestore(app),auth:m[2].getAuth(app)}}))}
  function Q(t){this.t=t;this.m='select';this.w=[];this.ord=null;this.single=false;this.pl=null}
  Q.prototype.select=function(){return this};
  Q.prototype.insert=function(o){this.m='insert';this.pl=o;return this};
  Q.prototype.update=function(o){this.m='update';this.pl=o;return this};
  Q.prototype.upsert=function(o){this.m='upsert';this.pl=o;return this};
  Q.prototype.delete=function(){this.m='delete';return this};
  Q.prototype.eq=function(k,v){this.w.push([k,v]);return this};
  Q.prototype.order=function(k,o){this.ord=[k,!(o&&o.ascending===false)];return this};
  Q.prototype.maybeSingle=function(){this.single=true;return this};
  Q.prototype.then=function(a,b){return this.run().then(a,b)};
  Q.prototype.run=async function(){
    try{
      var s=await init(),fs=s.fs,db=s.db,col=fs.collection(db,this.t),pl=this.pl?JSON.parse(JSON.stringify(this.pl)):null;
      var idf=this.w.filter(function(x){return x[0]==='id'})[0];
      if(this.m==='insert'){var id=pl.id||fs.doc(col).id;pl.id=id;if(!pl.created_at)pl.created_at=new Date().toISOString();await fs.setDoc(fs.doc(db,this.t,id),pl);return{data:pl,error:null}}
      if(this.m==='upsert'){await fs.setDoc(fs.doc(db,this.t,String(pl.id)),pl,{merge:true});return{data:pl,error:null}}
      if(this.m==='update'){await fs.updateDoc(fs.doc(db,this.t,String(idf[1])),pl);return{error:null}}
      if(this.m==='delete'){await fs.deleteDoc(fs.doc(db,this.t,String(idf[1])));return{error:null}}
      var rows,cs=[];
      this.w.forEach(function(x){if(x[0]!=='id')cs.push(fs.where(x[0],'==',x[1]))});
      if(idf){var d=await fs.getDoc(fs.doc(db,this.t,String(idf[1])));rows=d.exists()?[d.data()]:[]}
      else{var sn=await fs.getDocs(cs.length?fs.query.apply(null,[col].concat(cs)):col);rows=sn.docs.map(function(x){var o=x.data();if(o.id==null)o.id=x.id;return o})}
      if(this.ord){var k=this.ord[0],asc=this.ord[1];rows.sort(function(a,b){var x=a[k],y=b[k];if(x==null)x='';if(y==null)y='';return x===y?0:(x>y?1:-1)*(asc?1:-1)})}
      return{data:this.single?(rows[0]||null):rows,error:null};
    }catch(e){var em='';try{var cu=(await init()).auth.currentUser;em=cu?cu.email:'লগইন নেই'}catch(x){}
      return{data:null,error:{message:(e.code||e.message||String(e))+(e.code==='permission-denied'?' — ইমেইল: '+em+' (Firestore Rules পাবলিশ হয়েছে কিনা আর ইমেইল মিলছে কিনা দেখো)':'')}}}
  };
  return{
    from:function(t){return new Q(t)},
    auth:{
      signInWithPassword:async function(c){try{var s=await init();await s.au.signInWithEmailAndPassword(s.auth,c.email,c.password);return{data:{},error:null}}catch(e){return{data:null,error:{message:e.code||e.message}}}},
      signOut:async function(){var s=await init();await s.au.signOut(s.auth);return{error:null}},
      getSession:async function(){var s=await init();await new Promise(function(r){var u=s.au.onAuthStateChanged(s.auth,function(){u();r()})});return{data:{session:s.auth.currentUser?{}:null}}}
    }
  };
};
})();
