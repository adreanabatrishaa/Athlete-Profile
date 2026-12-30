// Athlete Profile - Supabase: team login, shared athlete data, public sports bulletin.
// Your project URL and public key live in config.js.
(function(){
  var cfg=window.APP_CONFIG||{},$=function(id){return document.getElementById(id)},B=document.body;
  var ok=cfg.SUPABASE_URL&&cfg.SUPABASE_KEY&&cfg.SUPABASE_URL.indexOf("YOUR-")<0;
  var sb=ok?supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_KEY):null;
  var posts=[],firstPosts=true;
  // Team members log in with a username. Supabase needs an email, so the username is turned into
  // a private address like aiman@team.local (nothing is ever emailed). A real email still works too.
  function toLoginEmail(v){
    v=(v||"").trim().toLowerCase();
    if(v.indexOf("@")>-1)return v;
    return v.replace(/\s+/g,"")+"@"+(cfg.USERNAME_DOMAIN||"team.local");
  }
  function intro(id){var e=$(id);e.classList.add("intro");setTimeout(function(){e.classList.remove("intro")},1400)}
  function note(m){var t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},5000)}

  // Views: guest (public bulletin), team in athletes area, team in bulletin
  function setGuest(){
    B.classList.add("locked");B.classList.remove("vb");
    $("login").hidden=true;$("logoutBtn").hidden=true;
    $("bLogin").hidden=false;$("bApp").hidden=true;$("bNew").hidden=true;$("bEvents").hidden=true;$("eForm").hidden=true;$("pManage").hidden=true;$("pForm").hidden=true;$("bForm").hidden=true;renderPosts();
  }
  function setTeam(view){
    B.classList.remove("locked");B.classList.toggle("vb",view==="bulletin");
    $("login").hidden=true;$("logoutBtn").hidden=false;
    $("bLogin").hidden=true;$("bApp").hidden=false;$("bNew").hidden=false;$("bEvents").hidden=false;$("pManage").hidden=false;$("bForm").hidden=true;renderPosts();
  }

  // Bulletin posts (public to read, team only to write)
  // which posts this browser has liked (kept on the device so one person cannot like twice)
  function likedSet(){try{return JSON.parse(localStorage.getItem("liked")||"{}")}catch(e){return{}}}
  function saveLiked(o){try{localStorage.setItem("liked",JSON.stringify(o))}catch(e){}}
  function ago(d){
    var s=(Date.now()-new Date(d).getTime())/1000;
    if(s<60)return"now";if(s<3600)return Math.floor(s/60)+"m";if(s<86400)return Math.floor(s/3600)+"h";if(s<604800)return Math.floor(s/86400)+"d";
    return new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  }
  function fmt(d){return new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
  function renderPosts(){
    var team=!B.classList.contains("locked"),lk=likedSet();
    var tk=posts.map(function(p){return'<span class="tk"><b>'+esc(p.category||"News")+'</b> '+esc(p.title)+'</span>'}).join("");
    $("ticker").hidden=!posts.length;
    $("ticker").innerHTML=posts.length?'<span class="tklabel">Latest</span><div class="tkwin"><div class="tkin" style="animation-duration:'+Math.max(20,posts.length*9)+'s">'+tk+tk+'</div></div>':'';
    $("bGrid").innerHTML=posts.length?posts.map(function(p){
      return'<article class="tpost"><div class="tcol"><span class="tav" aria-hidden="true">SB</span><span class="tline"></span></div><div class="tmain"><div class="thead"><b>Sports Bulletin</b><span class="btag">'+esc(p.category||"News")+'</span><time title="'+fmt(p.created_at)+'">'+ago(p.created_at)+'</time></div><div class="ttitle">'+esc(p.title)+'</div>'+(p.body?'<p class="ttext">'+esc(p.body)+'</p>':'')+(p.photo?'<img class="timg" src="'+esc(p.photo)+'" alt="">':'')+'<div class="tact"><button class="like" type="button" data-like="'+p.id+'" aria-pressed="'+(lk[p.id]?'true':'false')+'" aria-label="Like"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3.2 5 6.7 5c2 0 3.6 1.1 5.3 3 1.7-1.9 3.3-3 5.3-3 3.5 0 5.4 3.6 4.2 6.8C19.5 16.4 12 21 12 21z"/></svg><span>'+(p.likes||0)+'</span></button>'+(team?'<button class="btn ghost small" type="button" data-bedit="'+p.id+'">Edit</button><button class="btn ghost small" type="button" data-bdel="'+p.id+'">Delete</button>':'')+'</div>'+'</div></article>';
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
  $("bGrid").addEventListener("click",async function(e){
    var b=e.target.closest(".like");if(!b)return;
    var id=b.dataset.like,lk=likedSet(),on=!lk[id],post=posts.filter(function(p){return p.id===id})[0];
    if(on)lk[id]=1;else delete lk[id];
    saveLiked(lk);b.setAttribute("aria-pressed",on?"true":"false");
    var n=Math.max(0,((post&&post.likes)||0)+(on?1:-1));if(post)post.likes=n;
    b.querySelector("span").textContent=n;
    b.classList.add("pop");setTimeout(function(){b.classList.remove("pop")},450);
    var r=await sb.rpc("like_post",{p_id:id,p_delta:on?1:-1});
    if(r.error){note("Like kept on this device only: "+r.error.message);return}
    if(typeof r.data==="number"){if(post)post.likes=r.data;b.querySelector("span").textContent=r.data}
  });
  // The post form works in two modes: a new post, or editing an existing one
  var editingPost=null;
  function setPostMode(p){
    editingPost=p?p.id:null;
    $("bForm").reset();
    $("bFormTitle").textContent=p?"Edit post":"New post";
    $("bSave").textContent=p?"Save changes":"Post";
    $("bRmWrap").hidden=!(p&&p.photo);
    $("bPhotoHint").textContent=(p&&p.photo)?"Optional. Choose a new photo to replace the current one.":"Optional";
    if(p){$("bTitle").value=p.title||"";$("bCat").value=p.category||"News";$("bText").value=p.body||""}
  }
  $("bGrid").addEventListener("click",function(e){
    var id=e.target.dataset.bedit;if(!id)return;
    var p=posts.filter(function(x){return x.id===id})[0];if(!p)return;
    $("eForm").hidden=true;setPostMode(p);$("bErr").textContent="";$("bForm").hidden=false;$("bTitle").focus();
    $("bForm").scrollIntoView({behavior:"smooth",block:"center"});
  });
  $("bForm").addEventListener("submit",async function(e){
    e.preventDefault();
    var t=$("bTitle").value.trim();
    if(!t){$("bErr").textContent="Enter a title.";return}
    var f=$("bPhoto").files[0];
    var photo=await new Promise(function(res){f?readPhoto(f,res,800):res("")});
    var row={title:t,category:$("bCat").value,body:$("bText").value.trim()},r;
    if(editingPost){
      if(photo)row.photo=photo;else if($("bRmPhoto").checked)row.photo=null;   // otherwise the current photo is kept
      r=await sb.from("bulletins").update(row).eq("id",editingPost);
    }else{row.photo=photo||null;r=await sb.from("bulletins").insert(row)}
    if(r.error){$("bErr").textContent="Could not save: "+r.error.message;return}
    setPostMode(null);$("bErr").textContent="";$("bForm").hidden=true;loadPosts();
  });

  // Countdown + upcoming events (public to read, team only to change)
  var events=[],cdBuilt="";
  function upcoming(){var now=Date.now();return events.filter(function(e){return new Date(e.starts_at).getTime()+3*3600e3>now})}
  function when(d){return new Date(d).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit",hour12:true})}
  function renderEvents(){
    var up=upcoming(),next=up[0],now=Date.now();
    $("bSide").hidden=!next;$("bCols").classList.toggle("noside",!next);
    if(next){
      var started=new Date(next.starts_at).getTime()<=now;
      $("cdCard").innerHTML='<span class="cdlab">'+(started?"Happening now":"Next event")+'</span><b class="cdname">'+esc(next.name)+'</b><span class="cdmeta">'+when(next.starts_at)+(next.place?" \u00b7 "+esc(next.place):"")+'</span>'+(started?"":'<div class="cdgrid"><div class="cdbox"><div data-cd="d">0</div><span>Days</span></div><div class="cdbox"><div data-cd="h">00</div><span>Hours</span></div><div class="cdbox"><div data-cd="m">00</div><span>Minutes</span></div><div class="cdbox"><div data-cd="s">00</div><span>Seconds</span></div></div>');
      var later=up.slice(1,4);
      $("cdLater").hidden=!later.length;
      $("cdLater").innerHTML='<span class="cdlab">Later</span>'+later.map(function(e){return'<div class="lrow"><span>'+esc(e.name)+'</span><span>'+new Date(e.starts_at).toLocaleDateString("en-GB",{day:"numeric",month:"short"})+'</span></div>'}).join("");
    }
    $("eList").innerHTML=events.length?events.map(function(e){
      var over=new Date(e.starts_at).getTime()+3*3600e3<=now;
      return'<div class="erow"><div>'+esc(e.name)+'<small>'+when(e.starts_at)+(e.place?" \u00b7 "+esc(e.place):"")+(over?" \u00b7 Ended":"")+'</small></div><button class="btn ghost small" type="button" data-edel="'+e.id+'">Delete</button></div>'}).join(""):'<p class="empty" style="padding:8px 0">No events yet.</p>';
    tickCd();
  }
  function tickCd(){
    var next=upcoming()[0];if(!next)return;
    var s=Math.floor((new Date(next.starts_at).getTime()-Date.now())/1000);
    if(s<=0){if($("cdCard").querySelector("[data-cd]"))renderEvents();return}
    var v={d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
    [].forEach.call($("cdCard").querySelectorAll("[data-cd]"),function(el){var k=el.getAttribute("data-cd");el.textContent=k==="d"?v.d:(v[k]<10?"0":"")+v[k]});
  }
  setInterval(tickCd,1000);
  async function loadEvents(){
    var r=await sb.from("events").select("*").order("starts_at",{ascending:true});
    events=r.error?[]:r.data;renderEvents();
  }
  $("eList").addEventListener("click",async function(e){
    var id=e.target.dataset.edel;if(!id)return;
    if(e.target.dataset.sure!=="1"){e.target.dataset.sure="1";e.target.textContent="Click again to delete";return}
    var r=await sb.from("events").delete().eq("id",id);
    if(r.error){note("Could not delete: "+r.error.message);return}
    loadEvents();
  });
  $("eForm").addEventListener("submit",async function(e){
    e.preventDefault();
    var n=$("eName").value.trim(),dt=$("eDate").value,tm=$("eTime").value||"09:00";
    if(!n||!dt){$("eErr").textContent="Enter the event name and the date.";return}
    var at=new Date(dt+"T"+tm);
    if(isNaN(at.getTime())){$("eErr").textContent="That date or time is not valid.";return}
    var r=await sb.from("events").insert({name:n,starts_at:at.toISOString(),place:$("ePlace").value.trim()||null});
    if(r.error){$("eErr").textContent="Could not save: "+r.error.message;return}
    $("eName").value="";$("ePlace").value="";$("eDate").value="";$("eErr").textContent="";loadEvents();
  });

  // Footer: contact details come from config.js, partner logos are managed by the team
  var partners=[];
  function safeUrl(u){u=(u||"").trim();if(!u||/^(javascript|data|vbscript|file|blob):/i.test(u))return"";if(!/^https?:\/\//i.test(u))u="https://"+u;return/^https?:\/\/[^\s]+\.[^\s]+$/i.test(u)?u:""}
  function renderFooter(){
    var l=[];
    if(cfg.CONTACT_EMAIL)l.push('<p><span class="bfk">Email</span><a href="mailto:'+esc(cfg.CONTACT_EMAIL)+'">'+esc(cfg.CONTACT_EMAIL)+'</a></p>');
    if(cfg.CONTACT_PHONE)l.push('<p><span class="bfk">Phone</span><a href="tel:'+esc(String(cfg.CONTACT_PHONE).replace(/[^+\d]/g,""))+'">'+esc(cfg.CONTACT_PHONE)+'</a></p>');
    if(cfg.CONTACT_PLACE)l.push('<p><span class="bfk">Location</span>'+esc(cfg.CONTACT_PLACE)+'</p>');
    if(cfg.CONTACT_IG){
      var ig=String(cfg.CONTACT_IG).trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,"").replace(/^@/,"").replace(/[\/?#].*$/,"");
      if(ig)l.push('<p><span class="bfk">Instagram</span><a href="https://www.instagram.com/'+encodeURIComponent(ig)+'" target="_blank" rel="noopener">@'+esc(ig)+'</a></p>');
    }
    $("bfLines").innerHTML=l.join("")||'<p>Contact details coming soon.</p>';
    var pm=cfg.PARTNER_EMAIL||cfg.CONTACT_EMAIL;
    $("bfPartnerBtn").hidden=!pm;if(pm)$("bfPartnerBtn").setAttribute("href","mailto:"+pm+"?subject=Partnership");
  }
  function renderPartners(){
    $("bfStrip").hidden=!partners.length;
    if(partners.length){
      var k=Math.max(1,Math.ceil(8/partners.length)),half="";
      for(var i=0;i<k;i++)partners.forEach(function(p){
        var inner=p.logo?'<img src="'+esc(p.logo)+'" alt="'+esc(p.name)+'">':esc(p.name);
        half+=p.url?'<a class="ptile" href="'+esc(p.url)+'" target="_blank" rel="noopener" title="'+esc(p.name)+'">'+inner+'</a>':'<div class="ptile" title="'+esc(p.name)+'">'+inner+'</div>';
      });
      $("pTrack").style.animationDuration=Math.max(24,k*partners.length*4)+"s";
      $("pTrack").innerHTML=half+half;
    }
    $("pList").innerHTML=partners.length?partners.map(function(p){return'<div class="erow"><div>'+esc(p.name)+'<small>'+esc(p.url||"")+'</small></div><button class="btn ghost small" type="button" data-pdel="'+p.id+'">Delete</button></div>'}).join(""):'<p class="empty" style="padding:8px 0">No partners yet.</p>';
  }
  async function loadPartners(){
    var r=await sb.from("partners").select("*").order("created_at",{ascending:true});
    partners=r.error?[]:r.data;renderPartners();
  }
  // logos keep their clear background (PNG), unlike photos
  function readLogo(f,cb){
    if(!f||!/^image\//.test(f.type))return cb("");
    var r=new FileReader();
    r.onload=function(){var im=new Image();im.onload=function(){
      var s=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);cb(c.toDataURL("image/png"));
    };im.onerror=function(){cb("")};im.src=r.result};
    r.readAsDataURL(f);
  }
  $("pManage").addEventListener("click",function(){var f=$("pForm");f.hidden=!f.hidden;if(!f.hidden){$("pName").focus();f.scrollIntoView({behavior:"smooth",block:"center"})}});
  $("pClose").addEventListener("click",function(){$("pForm").hidden=true;$("pErr").textContent=""});
  $("pList").addEventListener("click",async function(e){
    var id=e.target.dataset.pdel;if(!id)return;
    if(e.target.dataset.sure!=="1"){e.target.dataset.sure="1";e.target.textContent="Click again to delete";return}
    var r=await sb.from("partners").delete().eq("id",id);
    if(r.error){note("Could not delete: "+r.error.message);return}
    loadPartners();
  });
  $("pForm").addEventListener("submit",async function(e){
    e.preventDefault();
    var n=$("pName").value.trim(),raw=$("pUrl").value.trim(),u=safeUrl(raw);
    if(!n){$("pErr").textContent="Enter the partner name.";return}
    if(raw&&!u){$("pErr").textContent="That website address is not valid.";return}
    var logo=await new Promise(function(res){readLogo($("pLogo").files[0],res)});
    var r=await sb.from("partners").insert({name:n,url:u||null,logo:logo||null});
    if(r.error){$("pErr").textContent="Could not save: "+r.error.message;return}
    $("pForm").reset();$("pErr").textContent="";loadPartners();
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
    $("eForm").hidden=true;setPostMode(null);$("bForm").hidden=false;$("bTitle").focus();
    $("bForm").scrollIntoView({behavior:"smooth",block:"center"});
  });
  $("bCancel").addEventListener("click",function(){setPostMode(null);$("bErr").textContent="";$("bForm").hidden=true});
  $("bEvents").addEventListener("click",function(){
    $("bForm").hidden=true;$("eForm").hidden=false;$("eName").focus();
    $("eForm").scrollIntoView({behavior:"smooth",block:"center"});
  });
  $("eClose").addEventListener("click",function(){$("eForm").hidden=true;$("eErr").textContent=""});

  if(!ok){athletes.length=0;renderAll();setGuest();$("bGrid").innerHTML='<p class="empty">Site not set up yet. Add your Supabase details to config.js.</p>';return}

  $("loginForm").addEventListener("submit",async function(e){
    e.preventDefault();$("lErr").textContent="";
    var r=await sb.auth.signInWithPassword({email:toLoginEmail($("lEmail").value),password:$("lPass").value});
    if(r.error){$("lErr").textContent=/invalid login/i.test(r.error.message)?"Wrong username or password.":r.error.message;return}
    $("lPass").value="";setTeam("app");loadAll();
  });
  $("logoutBtn").addEventListener("click",async function(){
    await sb.auth.signOut();closeModal();athletes.length=0;renderAll();setGuest();
  });
  athletes.length=0;renderAll();
  loadPosts();loadEvents();renderFooter();loadPartners();
  sb.auth.getSession().then(function(r){if(r.data.session){setTeam("app");loadAll()}else setGuest()}).catch(function(){setGuest()});
})();
