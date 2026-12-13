
// Barkota leaderboard — shown only after phone + OTP login (public
// pages stay open; account, «علّم البوت» and this board are
// login-only). Board data comes from stats.json (display names only)
// or, when the platform server is live, from /api/web/barkota.
(function(){
  function $(id){return document.getElementById(id);}
  function loggedIn(){
    return !!(window.VOAI_API_BASE &&
      localStorage.getItem("voai_session_token"));
  }
  function medal(rank){
    return rank===1?"🥇":rank===2?"🥈":rank===3?"🥉":rank+".";
  }
  function renderBoard(list){
    var ol=$("barkotaLeaderboard"), empty=$("barkotaEmpty");
    if(!ol) return;
    ol.innerHTML="";
    if(!list || !list.length){ if(empty) empty.classList.remove("hidden"); return; }
    if(empty) empty.classList.add("hidden");
    list.forEach(function(row, idx){
      var rank = idx + 1;
      var li=document.createElement("li");
      li.className="flex items-center gap-3 bg-white/85 border border-zinc-200/80 rounded-2xl px-3 py-2";
      var m=document.createElement("span");
      m.className="text-base font-extrabold w-8 text-center";
      m.textContent=medal(rank);
      var n=document.createElement("span");
      n.className="flex-1 font-extrabold text-zinc-900 text-sm";
      n.textContent=row.name;
      var l=document.createElement("span");
      l.className="text-xs font-bold text-zinc-500";
      l.textContent=row.level;
      var p=document.createElement("span");
      p.className="text-sm font-extrabold text-zinc-950";
      p.textContent=row.points+" نقطة";
      li.appendChild(m); li.appendChild(n);
      li.appendChild(l); li.appendChild(p);
      ol.appendChild(li);
    });
  }
  function renderMyScore(d){
    var el=$("barkotaMyScore");
    if(!el) return;
    if(d && typeof d.points==="number"){
      el.textContent="نقاطك: "+d.points+" نقطة — مستواك: "+d.level+
        (d.rank?(" — ترتيبك: "+d.rank):"");
      el.classList.remove("hidden");
    } else { el.classList.add("hidden"); }
  }
  function fromStats(){
    fetch("stats.json?v="+Math.floor(Date.now()/3600000))
      .then(function(r){return r.ok?r.json():null;})
      .then(function(d){ if(d) renderBoard(d.leaderboard||[]); })
      .catch(function(){});
  }
  function refreshBarkotaGate(){
    var gate=$("barkotaLoginGate"), wrap=$("barkotaBoardWrap");
    if(!gate || !wrap) return;
    if(!loggedIn()){
      gate.classList.remove("hidden");
      wrap.classList.add("hidden");
      return;
    }
    gate.classList.add("hidden");
    wrap.classList.remove("hidden");
    if(window.VOAI_API_BASE){
      var token=localStorage.getItem("voai_session_token")||"";
      fetch(window.VOAI_API_BASE+"/api/web/barkota",{headers:{
        "Authorization":"Bearer "+token}})
        .then(function(r){return r.ok?r.json():null;})
        .then(function(d){
          if(d && d.ok){ renderMyScore(d); renderBoard(d.leaderboard||[]); }
          else fromStats();
        }).catch(fromStats);
    } else { fromStats(); }
  }
  var btn=$("barkotaLoginBtn");
  if(btn) btn.addEventListener("click", function(){
    var box=$("otpLoginBox");
    if(box) box.scrollIntoView({behavior:"smooth", block:"center"});
  });
  window.addEventListener("voai-logged-in", refreshBarkotaGate);
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded", refreshBarkotaGate);
  } else { refreshBarkotaGate(); }
})();
