// Athlete Profile - Supabase: team login, shared athlete data, public sports bulletin.
// Your project URL and public key live in config.js.
(function(){
  var cfg=window.APP_CONFIG||{},$=function(id){return document.getElementById(id)},B=document.body;
  var ok=cfg.SUPABASE_URL&&cfg.SUPABASE_KEY&&cfg.SUPABASE_URL.indexOf("YOUR-")<0;
  var sb=ok?supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_KEY):null;
  var posts=[],firstPosts=true;
  function intro(id){var e=$(id);e.classList.add("intro");setTimeout(function(){e.classList.remove("intro")},1400)}
  function note(m){var t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},5000)}

  // Views: guest (public bulletin), team in athletes area, team in bulletin
  function setGuest(){
    B.classList.add("locked");B.classList.remove("vb");
    $("login").hidden=true;$("logoutBtn").hidden=true;
    $("bLogin").hidden=false;$("bApp").hidden=true;$("bNew").hidden=true;$("bForm").hidden=true;renderPosts();
  }
  function setTeam(view){
    B.classList.remove("locked");B.classList.toggle("vb",view==="bulletin");
    $("login").hidden=true;$("logoutBtn").hidden=false;
    $("bLogin").hidden=true;$("bApp").hidden=false;$("bNew").hidden=false;$("bForm").hidden=true;renderPosts();
  }

  // Bulletin posts (public to read, team only to write)
  function ago(d){
    var s=(Date.now()-new Date(d).getTime())/1000;
    if(s<60)return"now";if(s<3600)return Math.floor(s/60)+"m";if(s<86400)return Math.floor(s/3600)+"h";if(s<604800)return Math.floor(s/86400)+"d";
    return new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  }
  function fmt(d){return new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
  function renderPosts(){
    var team=!B.classList.contains("locked");
    var tk=posts.map(function(p){return'<span class="tk"><b>'+esc(p.category||"News")+'</b> '+esc(p.title)+'</span>'}).join("");
    $("ticker").hidden=!posts.length;
    $("ticker").innerHTML=posts.length?'<span class="tklabel">Latest</span><div class="tkwin"><div class="tkin" style="animation-duration:'+Math.max(20,posts.length*9)+'s">'+tk+tk+'</div></div>':'';
    $("bGrid").innerHTML=posts.length?posts.map(function(p){
      return'<article class="tpost"><div class="tcol"><span class="tav" aria-hidden="true">SB</span><span class="tline"></span></div><div class="tmain"><div class="thead"><b>Sports Bulletin</b><span class="btag">'+esc(p.category||"News")+'</span><time title="'+fmt(p.created_at)+'">'+ago(p.created_at)+'</time></div><div class="ttitle">'+esc(p.title)+'</div>'+(p.body?'<p class="ttext">'+esc(p.body)+'</p>':'')+(p.photo?'<img class="timg" src="'+esc(p.photo)+'" alt="">':'')+(team?'<div class="tact"><button class="btn ghost small" type="button" data-bdel="'+p.id+'">Delete</button></div>':'')+'</div></article>';
    }).join(""):'<p class="empty">No posts yet.</p>';
  }
  async function loadPosts(){
    var r=await sb.from("bulletins").select("*").order("created_at",{ascending:false});
    if(r.error){$("bGrid").innerHTML='<p class="empty">Could not load the bulletin: '+esc(r.error.message)+'</p>';return}
    posts=r.data;renderPosts();if(firstPosts){firstPosts=false;intro("bGrid")}
  }
  $("bGrid").addEventListener("click",async function(e){
    var id=e.target.dataset.bdel;if(!id)return;
    if(e.target.dataset.sure!=="1"){e.target.dataset.sure="1";e.target.textContent="Click again to delete";return}
    var r=await sb.from("bulletins").delete().eq("id",id);
    if(r.error){note("Could not delete: "+r.error.message);return}
    loadPosts();
  });
  $("bForm").addEventListener("submit",async function(e){
    e.preventDefault();
    var t=$("bTitle").value.trim();
    if(!t){$("bErr").textContent="Enter a title.";return}
    var f=$("bPhoto").files[0];
    var photo=await new Promise(function(res){f?readPhoto(f,res,800):res("")});
    var r=await sb.from("bulletins").insert({title:t,category:$("bCat").value,body:$("bText").value.trim(),photo:photo||null});
    if(r.error){$("bErr").textContent="Could not post: "+r.error.message;return}
    $("bForm").reset();$("bErr").textContent="";$("bForm").hidden=true;loadPosts();
  });

  // Athletes data (team only)
  async function loadAll(){
    var r=await sb.from("athletes").select("id,data").order("updated_at",{ascending:true});
    if(r.error){note("Could not load data: "+r.error.message);return}
    athletes.length=0;
    r.data.forEach(function(row){var a=row.data;a._id=row.id;athletes.push(a)});
    selected=0;renderAll();intro("list");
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

  // Navigation and login
  $("bLogin").addEventListener("click",function(){$("login").hidden=false;$("lEmail").focus()});
  $("lCancel").addEventListener("click",function(){$("login").hidden=true;$("lErr").textContent=""});
  $("toBulletin").addEventListener("click",function(){closeModal();setTeam("bulletin")});
  $("bApp").addEventListener("click",function(){setTeam("app")});
  $("bNew").addEventListener("click",function(){
    $("bForm").hidden=false;$("bTitle").focus();
    $("bForm").scrollIntoView({behavior:"smooth",block:"center"});
  });
  $("bCancel").addEventListener("click",function(){$("bForm").reset();$("bErr").textContent="";$("bForm").hidden=true});

  if(!ok){athletes.length=0;renderAll();setGuest();$("bGrid").innerHTML='<p class="empty">Site not set up yet. Add your Supabase details to config.js.</p>';return}

  $("loginForm").addEventListener("submit",async function(e){
    e.preventDefault();$("lErr").textContent="";
    var r=await sb.auth.signInWithPassword({email:$("lEmail").value.trim(),password:$("lPass").value});
    if(r.error){$("lErr").textContent=r.error.message;return}
    $("lPass").value="";setTeam("app");loadAll();
  });
  $("logoutBtn").addEventListener("click",async function(){
    await sb.auth.signOut();closeModal();athletes.length=0;renderAll();setGuest();
  });
  athletes.length=0;renderAll();
  loadPosts();
  sb.auth.getSession().then(function(r){if(r.data.session){setTeam("app");loadAll()}else setGuest()}).catch(function(){setGuest()});
})();
