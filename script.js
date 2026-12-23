// Athlete Profile - page logic (sample data, profile popup, forms, medals).
// Saving to the database is handled in db.js.
function ph(t,c1,c2){
  var s="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='"+c1+"'/><stop offset='1' stop-color='"+c2+"'/></linearGradient></defs><rect width='400' height='400' fill='url(#g)'/><circle cx='200' cy='170' r='80' fill='rgba(255,255,255,.28)' stroke='#fff' stroke-width='10'/><text x='200' y='195' font-size='72' font-family='Impact,sans-serif' text-anchor='middle' fill='#fff'>"+t+"</text><text x='200' y='340' font-size='34' font-family='Arial,sans-serif' text-anchor='middle' fill='#fff'>Achievement</text></svg>";
  return"data:image/svg+xml;utf8,"+encodeURIComponent(s);
}
var athletes=[
 {name:"Aiman Hakim bin Zulkifli",ic:"030412-14-5521",sid:"1211104567",scholarship:"100",achievements:[{photo:ph("1st","#f5c542","#c79a12"),desc:"Gold medal in Men’s Singles at Inter-Campus Games 2026."},{photo:ph("2nd","#b8c2d1","#7d8899"),desc:"Silver medal in Men’s Doubles at Inter-Campus Games 2026."},{photo:ph("MVP","#0b3d91","#e11d2e"),desc:"Most Valuable Player award at the Faculty Futsal Cup, for outstanding performance and sportsmanship."},{photo:ph("DL","#0b3d91","#5b86d6"),desc:"Dean’s List Athlete Award for balancing top grades with sports training."}],campus:"Cyberjaya Campus",sports:["Badminton","Futsal"],tournaments:[{name:"Inter-Campus Games 2026",month:"2026-08",wakil:"Cyberjaya Campus",items:[{category:"Badminton – Men’s Singles",result:"Gold"},{category:"Badminton – Men’s Doubles",result:"Silver"}]},{name:"Faculty Futsal Cup",month:"2026-04",wakil:"Faculty",items:[{category:"Futsal – Open",result:""}]}]},
 {name:"Nurul Izzah binti Rahman",ic:"020927-10-0348",sid:"1201103321",scholarship:"50",achievements:[{photo:ph("1st","#f5c542","#c79a12"),desc:"Gold medal in the 4x100m Relay at Inter-Campus Games 2026."},{photo:ph("2nd","#b8c2d1","#7d8899"),desc:"Silver medal in the Women’s 100m at Inter-Campus Games 2026."}],campus:"Cyberjaya Campus",sports:["Athletics","Netball"],tournaments:[{name:"Inter-Campus Games 2026",month:"2026-08",wakil:"Cyberjaya Campus",items:[{category:"Athletics – Women’s 100m",result:"Silver"},{category:"Athletics – 4x100m Relay",result:"Gold"}]},{name:"Campus Netball League",month:"2026-02",wakil:"Cyberjaya Campus",items:[{category:"Netball – Women’s Team",result:"Gold"}]}]},
 {name:"Tan Wei Jie",ic:"040105-07-1189",sid:"1221106014",scholarship:"50",achievements:[{photo:ph("3rd","#d28a4a","#8a4f1a"),desc:"Bronze medal in the 200m Freestyle at Inter-Campus Games 2026."}],campus:"Melaka Campus",sports:["Table Tennis","Swimming"],tournaments:[{name:"Inter-Campus Games 2026",month:"2026-08",wakil:"Melaka Campus",items:[{category:"Swimming – 200m Freestyle",result:"Bronze"},{category:"Swimming – 100m Backstroke",result:""}]},{name:"Campus Table Tennis Open",month:"2026-05",wakil:"Melaka Campus",items:[{category:"Table Tennis – Men’s Singles",result:""},{category:"Table Tennis – Men’s Doubles",result:"Bronze"}]}]},
 {name:"Kavitha a/p Murugan",ic:"030618-08-6642",sid:"1211102298",scholarship:"100",achievements:[{photo:ph("1st","#f5c542","#c79a12"),desc:"Gold medal in Recurve Women archery at Inter-Campus Games 2026."},{photo:ph("TOP","#e11d2e","#8f0f1b"),desc:"Top scorer of the Melaka Campus archery team."}],campus:"Melaka Campus",sports:["Archery","Volleyball"],tournaments:[{name:"Inter-Campus Games 2026",month:"2026-08",wakil:"Melaka Campus",items:[{category:"Archery – Recurve Women",result:"Gold"},{category:"Volleyball – Women’s Team",result:""}]}]},
 {name:"Muhammad Danish Irfan",ic:"010830-12-4457",sid:"1191109850",scholarship:"50",campus:"Melaka Campus",sports:["Football","Sepak Takraw","Futsal"],tournaments:[{name:"Inter-Campus Games 2026",month:"2026-08",wakil:"Melaka Campus",items:[{category:"Football – Men’s Team",result:"Silver"}]}]}
];
var selected=0,revealed=false;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function initials(n){var p=n.trim().split(/\s+/);return((p[0]||"")[0]||"")+((p[1]||"")[0]||"")}
function av(a){return a.photo?'<img src="'+esc(a.photo)+'" alt="">':esc(initials(a.name).toUpperCase())}
function readPhoto(f,cb,max){
  if(!f||!/^image\//.test(f.type))return cb(null);
  var r=new FileReader();
  r.onload=function(){var im=new Image();im.onload=function(){
    var s=Math.min(1,(max||400)/Math.max(im.width,im.height)),c=document.createElement("canvas");
    c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    cb(c.toDataURL("image/jpeg",0.85));
  };im.onerror=function(){cb(null)};im.src=r.result};
  r.readAsDataURL(f);
}
function allSports(){var s={};athletes.forEach(function(a){a.sports.forEach(function(x){s[x]=1})});return Object.keys(s).sort()}

function renderFilter(){
  var cur=$("sportFilter").value;
  $("sportFilter").innerHTML='<option value="">All sports</option>'+allSports().map(function(s){return'<option>'+esc(s)+'</option>'}).join("");
  $("sportFilter").value=cur;
}
function filtered(){
  var q=$("q").value.trim().toLowerCase(),sp=$("sportFilter").value;
  return athletes.map(function(a,i){return{a:a,i:i}}).filter(function(o){
    var a=o.a;
    var hit=!q||(a.name+" "+a.sid+" "+a.campus).toLowerCase().indexOf(q)>-1;
    return hit&&(!sp||a.sports.indexOf(sp)>-1);
  });
}
function renderList(){
  var f=filtered();
  $("count").textContent=f.length+" of "+athletes.length+" participants";
  $("list").innerHTML=f.length?f.map(function(o){
    return'<li><button class="row" type="button" data-i="'+o.i+'"'+'><span class="av">'+av(o.a)+'</span><span><b>'+esc(o.a.name)+'</b><small>'+esc(o.a.sports.join(", "))+'</small></span></button></li>';
  }).join(""):'<li class="empty">No participants match. Clear the search or pick another sport.</li>';
}
function renderProfile(){
  var a=athletes[selected];
  if(!a){$("view").innerHTML='<div class="sec"><h3>No athlete selected</h3><p class="empty">Add an athlete to see their profile.</p></div>';return}
  $("view").innerHTML='<div class="lanes" aria-hidden="true"></div>'+
  '<div class="pass-top"><div class="big-av" aria-hidden="true">'+av(a)+'</div><div><h2>'+esc(a.name)+'</h2><div class="campus">'+esc(a.campus)+'</div>'+schBadge(a)+'<div class="pbtns"><button class="btn small" type="button" data-pedit="1">Edit photo</button>'+(a.photo?'<button class="btn small" type="button" data-pdl="1">Download photo</button>':'')+'</div></div></div>'+
  '<dl><div><dt>IC number</dt><dd>'+esc(a.ic)+'</dd></div>'+
  '<div><dt>Student ID</dt><dd>'+esc(a.sid)+'</dd></div>'+
  '<div><dt>Campus</dt><dd>'+esc(a.campus)+'</dd></div>'+
  '<div><dt>Scholarship</dt><dd>'+esc(schLabel(a))+'</dd></div></dl>'+
  '<div class="sec"><h3>Sports</h3><div class="chips">'+a.sports.map(function(s){return'<span class="chip">'+esc(s)+'</span>'}).join("")+'</div></div>'+
  tournamentsHtml(a)+achievementsHtml(a)+
  '<div class="sec" style="padding-top:0;display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" type="button" id="edit">Edit profile</button><button class="btn ghost small" type="button" id="del">Remove athlete</button></div>';
}
function schLabel(a){return a.scholarship==="100"?"100% Scholarship":a.scholarship==="50"?"50% Scholarship":"No scholarship"}
function schBadge(a){return(a.scholarship==="100"||a.scholarship==="50")?'<span class="sch s'+a.scholarship+'">'+schLabel(a)+'</span>':''}
var MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmtMonth(m){var p=String(m).split("-");return(p.length>=2&&MONTHS[+p[1]-1])?MONTHS[+p[1]-1]+" "+p[0]:(m||"-")}
function resultOpts(v){return["","Gold","Silver","Bronze"].map(function(r){return'<option value="'+r+'"'+(r===(v||"")?' selected':'')+'>'+(r||"-")+'</option>'}).join("")}
function tournamentsHtml(a){
  var t=a.tournaments||[];
  var rows=t.length?t.map(function(x,i){
    var it=(x.items&&x.items.length)?x.items:[{category:"",result:""}];
    return it.map(function(c,j){
      var sp=' rowspan="'+it.length+'"';
      return'<tr>'+(j===0?'<td'+sp+'>'+esc(x.name)+'</td><td'+sp+'>'+esc(fmtMonth(x.month))+'</td>':'')+'<td>'+esc(c.category||"-")+'</td><td>'+resHtml(c.result)+'</td>'+(j===0?'<td'+sp+'>'+esc(x.wakil||"-")+'</td>':'')+'</tr>';
    }).join("");
  }).join(""):'<tr><td colspan="5" class="empty">No tournaments yet. Use Edit profile to add one.</td></tr>';
  return'<div class="sec"><h3>Tournaments joined</h3><div class="tbl"><table><thead><tr><th>Tournament</th><th>Month</th><th>Category</th><th>Result</th><th>Representing</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}
function renderStats(){
  var m={Gold:0,Silver:0,Bronze:0};
  athletes.forEach(function(a){(a.tournaments||[]).forEach(function(t){(t.items||[]).forEach(function(c){if(m[c.result]!==undefined)m[c.result]++})})});
  var d=[[m.Gold,"Gold"],[m.Silver,"Silver"],[m.Bronze,"Bronze"]];
  $("stats").innerHTML=d.map(function(x){return'<div class="medal"><i class="dot m'+x[1]+'" aria-hidden="true"></i><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join("");countUp();
}
function achievementsHtml(a){
  var t=a.achievements||[];
  var body=t.length?'<div class="gal">'+t.slice(0,3).map(function(x,i){return'<figure class="ach">'+(x.photo?'<img data-pv="'+i+'" title="Click to view and print" src="'+esc(x.photo)+'" alt="Achievement photo">':'')+'</figure>'}).join("")+'</div>':'<p class="empty" style="padding:0">No achievements yet. Use Edit profile to add photos and descriptions.</p>';
  var btn=t.length?'<button class="btn ghost small seemore" type="button" data-aview="page">See more</button><span class="cnt">'+t.length+(t.length===1?' photo':' photos')+'</span>':'';
  return'<div class="sec"><div class="achhead"><h3>Achievements</h3>'+btn+'</div>'+body+'</div>';
}
function renderAll(){renderFilter();renderList();renderProfile();renderStats()}

$("list").addEventListener("click",function(e){
  var b=e.target.closest(".row");if(!b)return;
  selected=+b.dataset.i;revealed=false;showForm(false);renderProfile();openModal();
});
$("view").addEventListener("click",function(e){
  if(e.target.id==="edit")showForm(true,selected);
  if(e.target.dataset.aview!==undefined)openLb(0,e.target);
  if(e.target.dataset.pv!==undefined)openPv(+e.target.dataset.pv,e.target);
  if(e.target.dataset.pedit!==undefined)editPhoto();
  if(e.target.dataset.pdl!==undefined)downloadPhoto();
  if(e.target.id==="del"){
    if(e.target.dataset.sure!=="1"){e.target.dataset.sure="1";e.target.textContent="Click again to confirm removal";return}
    var gone=athletes.splice(selected,1)[0];if(window.removeRemote)removeRemote(gone);selected=0;revealed=false;renderAll();closeModal();
  }
});
$("q").addEventListener("input",renderList);
$("sportFilter").addEventListener("change",renderList);

var editing=-1,formT=[],formA=[],lbBtn=null;
// Single achievement photo viewer: click a photo to see it big, with a Print button for that photo only.
var pvBtn=null,pvItem=null;
function openPv(i,el){
  var x=(athletes[selected].achievements||[])[i];if(!x)return;
  pvItem=x;$("pvImg").src=x.photo||"";$("pvText").textContent=x.desc||"";
  $("photoView").hidden=false;pvBtn=el;$("pvClose").focus();
}
function closePv(){$("photoView").hidden=true;if(pvBtn&&document.body.contains(pvBtn))pvBtn.focus()}
function printPhoto(){
  if(!pvItem)return;
  $("printArea").innerHTML='<img class="pimg" src="'+esc(pvItem.photo||"")+'" alt="">';
  document.body.classList.add("printing");
  // wait for the photo to be ready so the print preview is not blank
  var im=$("printArea").querySelector("img"),ready=(im&&im.decode)?im.decode().catch(function(){}):Promise.resolve();
  ready.then(function(){setTimeout(function(){window.print()},150)});
}
window.addEventListener("afterprint",function(){document.body.classList.remove("printing")});
$("pvClose").addEventListener("click",closePv);
$("pvPrint").addEventListener("click",printPhoto);
$("photoView").addEventListener("click",function(e){if(e.target===this)closePv()});
$("lbBody").addEventListener("click",function(e){if(e.target.dataset.pv!==undefined)openPv(+e.target.dataset.pv,e.target)});

// ---- Photo editor: move + zoom to crop a square, change the picture, then apply ----
var cropImg=null,cropCb=null,cz={s:1,x:0,y:0,base:1},CS=320;
function openCrop(src,cb){
  cropCb=cb;cropImg=null;cz={s:1,x:0,y:0,base:1};
  $("cZoom").value=1;$("crop").hidden=false;
  if(src)loadCropImg(src);else drawCrop();
  $("cApply").focus();
}
function closeCrop(){$("crop").hidden=true;cropImg=null;cropCb=null}
function loadCropImg(src){
  var im=new Image();
  im.onload=function(){cropImg=im;cz.base=Math.max(CS/im.width,CS/im.height);cz.s=1;cz.x=0;cz.y=0;$("cZoom").value=1;drawCrop()};
  im.src=src;
}
function cropPlace(size){
  var f=size/CS,k=cz.base*cz.s*f,w=cropImg.width*k,h=cropImg.height*k;
  var mx=(w-size)/2,my=(h-size)/2;
  cz.x=Math.max(-mx/f,Math.min(mx/f,cz.x));cz.y=Math.max(-my/f,Math.min(my/f,cz.y));
  return{x:size/2+cz.x*f-w/2,y:size/2+cz.y*f-h/2,w:w,h:h};
}
function drawCrop(){
  var g=$("cCanvas").getContext("2d");
  g.fillStyle="#000";g.fillRect(0,0,CS,CS);
  if(!cropImg){g.fillStyle="#fff";g.font="16px sans-serif";g.textAlign="center";g.fillText("Choose a photo below",CS/2,CS/2);return}
  var p=cropPlace(CS);g.drawImage(cropImg,p.x,p.y,p.w,p.h);
}
(function(){
  var v=$("cView"),drag=null;
  v.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY};try{if(v.setPointerCapture)v.setPointerCapture(e.pointerId)}catch(x){}});
  v.addEventListener("pointermove",function(e){
    if(!drag||!cropImg)return;
    var r=CS/(v.clientWidth||CS);cz.x+=(e.clientX-drag.x)*r;cz.y+=(e.clientY-drag.y)*r;drag={x:e.clientX,y:e.clientY};drawCrop();
  });
  v.addEventListener("pointerup",function(){drag=null});
  v.addEventListener("pointercancel",function(){drag=null});
  v.addEventListener("wheel",function(e){
    e.preventDefault();var z=$("cZoom");z.value=Math.max(1,Math.min(4,+z.value+(e.deltaY<0?.1:-.1)));cz.s=+z.value;drawCrop();
  },{passive:false});
})();
$("cZoom").addEventListener("input",function(){cz.s=+this.value;if(cropImg)drawCrop()});
$("cFile").addEventListener("change",function(){
  var f=this.files[0];if(!f)return;
  readPhoto(f,function(d){if(d)loadCropImg(d)},1000);
  this.value="";
});
$("cApply").addEventListener("click",function(){
  if(!cropImg)return;
  var o=document.createElement("canvas");o.width=o.height=400;
  var p=cropPlace(400);o.getContext("2d").drawImage(cropImg,p.x,p.y,p.w,p.h);
  var out=o.toDataURL("image/jpeg",0.9),cb=cropCb;closeCrop();if(cb)cb(out);
});
$("cCancel").addEventListener("click",closeCrop);
$("crop").addEventListener("click",function(e){if(e.target===this)closeCrop()});

// Profile photo: edit (crop / change) and download
function editPhoto(){
  var a=athletes[selected];
  openCrop(a.photo||"",function(out){
    a.photo=out;if(window.persist)persist(a);renderList();renderProfile();
  });
}
function downloadPhoto(){
  var a=athletes[selected];if(!a||!a.photo)return;
  var l=document.createElement("a");
  l.href=a.photo;l.download=(a.name||"athlete").replace(/[^A-Za-z0-9]+/g,"_")+".jpg";
  document.body.appendChild(l);l.click();l.remove();
}
function openLb(i,btn){
  var t=athletes[selected].achievements||[];
  var a=athletes[selected];
  $("lbTitle").textContent="Achievements \u2013 "+a.name;
  $("lbBody").innerHTML='<div class="lgrid">'+t.map(function(x,i){return'<figure class="lcell">'+(x.photo?'<img data-pv="'+i+'" title="Click to view and print" src="'+esc(x.photo)+'" alt="Achievement photo">':'')+(x.desc?'<figcaption>'+esc(x.desc)+'</figcaption>':'')+'</figure>'}).join("")+'</div>';
  $("lightbox").hidden=false;lbBtn=btn;$("lbClose").focus();
}
function closeLb(){$("lightbox").hidden=true;if(lbBtn&&document.body.contains(lbBtn))lbBtn.focus()}
$("lbClose").addEventListener("click",closeLb);
$("lightbox").addEventListener("click",function(e){if(e.target===this)closeLb()});
function renderARows(){
  $("aRows").innerHTML=formA.map(function(x,i){
    return'<div class="arow">'+(x.photo?'<img class="athumb" src="'+esc(x.photo)+'" alt="Achievement photo">':'<div class="athumb" aria-hidden="true"></div>')+'<div class="acol"><input type="file" accept="image/*" data-ai="'+i+'" aria-label="Achievement photo"><textarea data-ad="'+i+'" placeholder="Description, e.g. Gold medal at Inter-Campus Games 2026" aria-label="Description">'+esc(x.desc||"")+'</textarea></div><button type="button" class="btn ghost small" data-arm="'+i+'" aria-label="Remove achievement">Remove</button></div>';
  }).join("");
}
$("aRows").addEventListener("input",function(e){var i=e.target.dataset.ad;if(i!==undefined)formA[+i].desc=e.target.value});
$("aRows").addEventListener("change",function(e){
  var i=e.target.dataset.ai;if(i===undefined)return;
  readPhoto(e.target.files[0],function(d){
    if(!d){$("err").textContent="That file is not an image. Choose a JPG or PNG.";return}
    $("err").textContent="";formA[+i].photo=d;renderARows();
  });
});
$("aRows").addEventListener("click",function(e){var i=e.target.dataset.arm;if(i===undefined)return;formA.splice(+i,1);renderARows()});
$("aAddRow").addEventListener("click",function(){formA.push({photo:"",desc:""});renderARows();var t=$("aRows").querySelectorAll("textarea");t[t.length-1].focus()});
var SPORT_LIST=["Archery","Football","Table Tennis","Badminton","Futsal","Athletics","Netball","Swimming","Volleyball","Sepak Takraw","Basketball","Tennis"];
function formSports(){return $("fSports").value.split(",").map(function(x){return x.trim()}).filter(Boolean)}
function syncPicks(){
  var cur=formSports().map(function(x){return x.toLowerCase()});
  $("picks").innerHTML=SPORT_LIST.map(function(s){return'<button type="button" class="chip pick" data-s="'+esc(s)+'" aria-pressed="'+(cur.indexOf(s.toLowerCase())>-1)+'">'+esc(s)+'</button>'}).join("");
}
$("picks").addEventListener("click",function(e){
  var s=e.target.dataset.s;if(!s)return;
  var l=formSports(),i=l.map(function(x){return x.toLowerCase()}).indexOf(s.toLowerCase());
  if(i>-1)l.splice(i,1);else l.push(s);
  $("fSports").value=l.join(", ");syncPicks();refreshSportList();
});
$("fSports").addEventListener("input",syncPicks);
function openModal(){$("overlay").hidden=false;document.body.classList.add("lock");$("closeBtn").focus()}
function closeModal(){
  $("overlay").hidden=true;document.body.classList.remove("lock");editing=-1;
  var el=$("list").querySelector('[data-i="'+selected+'"]');if(el)el.focus();
}
$("closeBtn").addEventListener("click",closeModal);
$("overlay").addEventListener("click",function(e){if(e.target===this)closeModal()});
document.addEventListener("keydown",function(e){
  if(!$("crop").hidden){
    if(e.key==="Escape"){closeCrop();return}
    if(e.key==="Tab"){var cf=[].slice.call($("crop").querySelectorAll("button,input")).filter(function(x){return x.type!=="file"&&!x.hidden}),ci=cf.indexOf(document.activeElement);e.preventDefault();cf[(ci+(e.shiftKey?-1:1)+cf.length)%cf.length].focus()}
    return;
  }
  if(!$("photoView").hidden){
    if(e.key==="Escape"){closePv();return}
    if(e.key==="Tab"){var pf=[].slice.call($("photoView").querySelectorAll("button")),pi=pf.indexOf(document.activeElement);e.preventDefault();pf[(pi+(e.shiftKey?-1:1)+pf.length)%pf.length].focus()}
    return;
  }
  if(!$("lightbox").hidden){if(e.key==="Escape")closeLb();if(e.key==="Tab")e.preventDefault();return}
  if($("overlay").hidden)return;
  if(e.key==="Escape"){closeModal();return}
  if(e.key!=="Tab")return;
  var f=[].slice.call($("modal").querySelectorAll("button,input,select,textarea")).filter(function(x){return x.offsetParent!==null&&!x.disabled});
  if(!f.length)return;
  var first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
function renderTRows(){
  $("tRows").innerHTML=formT.map(function(x,i){
    return'<div class="tcard"><div class="trow"><input data-f="name" data-i="'+i+'" value="'+esc(x.name||"")+'" placeholder="Tournament name" aria-label="Tournament name"><input type="month" data-f="month" data-i="'+i+'" value="'+esc(x.month||"")+'" aria-label="Month"><input data-f="wakil" data-i="'+i+'" value="'+esc(x.wakil||"")+'" list="wakilList" placeholder="Representing" aria-label="Representing"><button type="button" class="btn ghost small" data-trm="'+i+'" aria-label="Remove tournament">Remove</button></div>'+
      (x.items||[]).map(function(c,j){return'<div class="crow"><input data-i="'+i+'" data-j="'+j+'" data-cf="category" value="'+esc(c.category||"")+'" list="sportList" placeholder="Category, e.g. Badminton – Men’s Singles" aria-label="Category"><select data-i="'+i+'" data-j="'+j+'" data-cf="result" aria-label="Result">'+resultOpts(c.result)+'</select><button type="button" class="btn ghost small" data-crm="'+i+'-'+j+'" aria-label="Remove category">×</button></div>'}).join("")+
      '<div><button type="button" class="btn ghost small" data-cadd="'+i+'">Add category</button></div></div>';
  }).join("");
}
function refreshSportList(){
  var s=$("fSports").value.split(",").map(function(x){return x.trim()}).filter(Boolean);
  $("sportList").innerHTML=s.map(function(x){return'<option value="'+esc(x)+'">'}).join("");
}
$("fSports").addEventListener("input",refreshSportList);
$("tRows").addEventListener("input",function(e){
  var d=e.target.dataset;if(d.f)formT[+d.i][d.f]=e.target.value;else if(d.cf)formT[+d.i].items[+d.j][d.cf]=e.target.value;
});
$("tRows").addEventListener("click",function(e){
  var d=e.target.dataset;
  if(d.trm!==undefined){formT.splice(+d.trm,1);renderTRows()}
  else if(d.cadd!==undefined){
    formT[+d.cadd].items.push({category:"",result:""});renderTRows();
    var cs=$("tRows").querySelectorAll('[data-i="'+d.cadd+'"][data-cf="category"]');cs[cs.length-1].focus();
  }
  else if(d.crm!==undefined){var p=d.crm.split("-");formT[+p[0]].items.splice(+p[1],1);renderTRows()}
});
$("tAddRow").addEventListener("click",function(){
  formT.push({name:"",month:"",wakil:"",items:[{category:"",result:""}]});renderTRows();
  var n=$("tRows").querySelectorAll('[data-f="name"]');n[n.length-1].focus();
});
function showForm(on,idx){
  $("formWrap").hidden=!on;$("view").hidden=on;
  if(!on)return;openModal();
  editing=(typeof idx==="number")?idx:-1;
  var a=editing>-1?athletes[editing]:null;
  $("form").reset();$("err").textContent="";
  $("formTitle").textContent=a?"Edit athlete":"New athlete";
  $("saveBtn").textContent=a?"Save changes":"Save athlete";
  $("fName").value=a?a.name:"";$("fIc").value=a?a.ic:"";$("fSid").value=a?a.sid:"";
  $("fCampus").value=a?a.campus:"";$("fSports").value=a?a.sports.join(", "):"";$("fSch").value=a?(a.scholarship||""):"";
  photoData=a?(a.photo||""):"";
  formT=a?JSON.parse(JSON.stringify(a.tournaments||[])):[];renderTRows();refreshSportList();syncPicks();
  formA=a?JSON.parse(JSON.stringify(a.achievements||[])):[];renderARows();
  setPrev();
  $("fName").focus();
}
$("addBtn").addEventListener("click",function(){showForm(true)});
var photoData="";
$("fPhoto").addEventListener("change",function(){
  var f=this.files[0];if(!f)return;
  readPhoto(f,function(d){
    if(!d){$("err").textContent="That file is not an image. Choose a JPG or PNG.";return}
    $("err").textContent="";
    openCrop(d,function(out){photoData=out;setPrev()});
  },1000);
});
function setPrev(){$("pPrev").hidden=!photoData;if(photoData)$("pPrev").src=photoData;$("rmPhoto").hidden=!photoData;$("cropPhoto").hidden=!photoData;$("fPhoto").value=""}
$("rmPhoto").addEventListener("click",function(){photoData="";setPrev()});
$("cropPhoto").addEventListener("click",function(){openCrop(photoData,function(out){photoData=out;setPrev()})});
$("cancel").addEventListener("click",function(){if(editing>-1)showForm(false);else closeModal()});
$("fIc").addEventListener("input",function(){
  var d=this.value.replace(/\D/g,"").slice(0,12),o=d;
  if(d.length>8)o=d.slice(0,6)+"-"+d.slice(6,8)+"-"+d.slice(8);
  else if(d.length>6)o=d.slice(0,6)+"-"+d.slice(6);
  this.value=o;
});
$("form").addEventListener("submit",function(e){
  e.preventDefault();
  var name=$("fName").value.trim(),ic=$("fIc").value,sid=$("fSid").value.trim(),campus=$("fCampus").value.trim();
  var sports=$("fSports").value.split(",").map(function(s){return s.trim()}).filter(Boolean);
  if(!name||!sid||!campus||!sports.length){$("err").textContent="Fill in every field. Add at least one sport.";return}
  if(ic.replace(/\D/g,"").length!==12){$("err").textContent="IC number needs 12 digits.";return}
  if(!$("fSch").value){$("err").textContent="Choose 100% or 50% scholarship.";return}
  var bad=formT.some(function(x){var n=x.name.trim();var has=n||x.month||x.wakil.trim()||x.items.some(function(c){return c.category.trim()||c.result});return has&&(!n||!x.month)});
  if(bad){$("err").textContent="Each tournament needs a name and a month, or remove the row.";return}
  var rec={name:name,ic:ic,sid:sid,campus:campus,sports:sports,photo:photoData,scholarship:$("fSch").value,tournaments:formT.filter(function(x){return x.name.trim()&&x.month}).map(function(x){return{name:x.name.trim(),month:x.month,wakil:(x.wakil||"").trim(),items:x.items.map(function(c){return{category:(c.category||"").trim(),result:c.result||""}}).filter(function(c){return c.category||c.result})}}).sort(function(x,y){return x.month<y.month?1:-1}),achievements:formA.filter(function(x){return x.photo||(x.desc||"").trim()}).map(function(x){return{photo:x.photo||"",desc:(x.desc||"").trim()}})};
  if(editing>-1){rec._id=athletes[editing]._id;athletes[editing]=rec;selected=editing}else{athletes.push(rec);selected=athletes.length-1}
  if(window.persist)persist(athletes[selected]);editing=-1;revealed=false;showForm(false);renderAll();
});
renderAll();

function countUp(){
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  [].forEach.call(document.querySelectorAll(".stats b"),function(b){
    var to=+b.textContent,t0=null;if(!to)return;
    b.textContent="0";
    function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/900,1);b.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  });
}

function resHtml(r){return r?'<span class="res"><i class="mdl m'+esc(r)+'" aria-hidden="true"></i>'+esc(r)+'</span>':'-'}
