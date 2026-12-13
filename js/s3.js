
(function(){
  var el=document.getElementById("heroUsersCount");
  if(!el) return;
  var fallback=parseInt(el.textContent,10)||0;
  var target=null, inView=false, done=false;
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fmt(n){return Math.round(n).toLocaleString(document.documentElement.lang==="en"?"en-US":"ar-EG");}
  function run(){
    if(done||!inView||target===null) return;
    done=true;
    if(reduced||target===0){el.textContent=fmt(target);return;}
    var start=null,dur=900;
    function step(ts){
      if(!start)start=ts;
      var t=Math.min((ts-start)/dur,1);
      var eased=1-Math.pow(1-t,3);
      el.textContent=fmt(target*eased);
      if(t<1)requestAnimationFrame(step);else el.textContent=fmt(target);
    }
    el.textContent=fmt(0);
    requestAnimationFrame(step);
  }
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(entries){
      inView=entries[0].isIntersecting;
      run();
    },{threshold:0.4}).observe(el);
  }else{inView=true;}
  // stats.json is generated from the bot database (real aggregate
  // counts only, no personal data) and republished periodically.
  // Neutral-host note: the live counter is fetched from the GitHub
  // Pages copy first so it stays fresh without redeploys here; the
  // local stats.json is the fallback. The old URL never shows in
  // the address bar.
  var settled=false;
  function settle(v){if(settled)return;settled=true;target=v;run();}
  setTimeout(function(){settle(fallback);},1500);
  fetch("https://islamshenawi1-blip.github.io/vo-ai-website/stats.json?v="+Math.floor(Date.now()/3600000))
    .then(function(r){return r.ok?r.json():null;})
    .then(function(d){
      if(d&&typeof d.users_total==="number")settle(d.users_total);
      else return fetch("stats.json?v="+Math.floor(Date.now()/3600000)).then(function(r2){return r2.ok?r2.json():null;}).then(function(d2){if(d2&&typeof d2.users_total==="number")settle(d2.users_total);else settle(fallback);});
    })
    .catch(function(){settle(fallback);});
})();
