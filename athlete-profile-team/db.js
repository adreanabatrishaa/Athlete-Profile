(function(){
  var cfg=window.APP_CONFIG||{},$=function(id){return document.getElementById(id)};
  var ok=cfg.SUPABASE_URL&&cfg.SUPABASE_KEY&&cfg.SUPABASE_URL.indexOf("YOUR-")<0;
  var sb=ok?supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_KEY):null;
  function lock(on){document.body.classList.toggle("locked",on);$("login").hidden=!on;$("logoutBtn").hidden=on}
  function note(m){var t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},5000)}
  async function loadAll(){
    var r=await sb.from("athletes").select("id,data").order("updated_at",{ascending:true});
    if(r.error){note("Could not load data: "+r.error.message);return}
    athletes.length=0;
    r.data.forEach(function(row){var a=row.data;a._id=row.id;athletes.push(a)});
    selected=0;renderAll();
  }
  window.persist=async function(a){
    var d=JSON.parse(JSON.stringify(a));delete d._id;var r;
    if(a._id)r=await sb.from("athletes").update({data:d,updated_at:new Date().toISOString()}).eq("id",a._id);
    else{r=await sb.from("athletes").insert({data:d}).select("id").single();if(!r.error)a._id=r.data.id}
    if(r.error)note("Could not save: "+r.error.message);
  };
  window.removeRemote=async function(a){
    if(!a||!a._id)return;
    var r=await sb.from("athletes").delete().eq("id",a._id);
    if(r.error)note("Could not delete: "+r.error.message);
  };
  if(!ok){lock(true);$("lErr").textContent="Set SUPABASE_URL and SUPABASE_KEY in config.js first.";return}
  $("loginForm").addEventListener("submit",async function(e){
    e.preventDefault();$("lErr").textContent="";
    var r=await sb.auth.signInWithPassword({email:$("lEmail").value.trim(),password:$("lPass").value});
    if(r.error){$("lErr").textContent=r.error.message;return}
    $("lPass").value="";lock(false);loadAll();
  });
  $("logoutBtn").addEventListener("click",async function(){
    await sb.auth.signOut();closeModal();athletes.length=0;renderAll();lock(true);
  });
  sb.auth.getSession().then(function(r){if(r.data.session){lock(false);loadAll()}else lock(true)});
})();
