
// VO AI platform login: phone + OTP on Telegram.
// ACTIVATION (one line): set VOAI_API_BASE to the public HTTPS base of
// the bot web layer once it runs on a fixed server, e.g.
// "https://api.example.com". Until then the form explains honestly
// that activation is pending instead of pretending to send codes.
var VOAI_API_BASE = "";
(function(){
  var phoneMemory = "";  // memory only; never stored on the site
  function $(id){return document.getElementById(id);}
  function msg(t){var e=$("otpMsg"); if(e) e.textContent=t||"";}
  function api(path, body){
    return fetch(VOAI_API_BASE+path, {method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(body||{})}).then(function(r){
        return r.json().catch(function(){return {};}).then(function(d){
          return {status:r.status, data:d};});});
  }
  function apiAuth(path, method, body){
    var token=localStorage.getItem("voai_session_token")||"";
    return fetch(VOAI_API_BASE+path, {method:method||"GET",
      headers:{"Content-Type":"application/json",
               "Authorization":"Bearer "+token},
      body: body?JSON.stringify(body):undefined}).then(function(r){
        return r.json().catch(function(){return {};}).then(function(d){
          return {status:r.status, data:d};});});
  }
  function pending(){
    msg("تسجيل الدخول بالرقم وكود التأكيد جاهز، وتفعيله على الموقع " +
        "العام بيتم مع تشغيل خادم المنصة الثابت. لحد ما يتفعل، " +
        "إعداداتك تقدر تغيرها من البوت نفسه @GetVOAIBot.");
  }
  function showAccount(d){
    $("otpLoginBox").classList.add("hidden");
    $("tgLoginBox").classList.add("hidden");
    $("accountPanel").classList.remove("hidden");
    var teachNote=$("teachLoginNote"), teachForms=$("teachForms");
    if(teachNote) teachNote.classList.add("hidden");
    if(teachForms) teachForms.classList.remove("hidden");
    loadTeach();
    $("accountName").textContent = d.name || d.username || "";
    var s=d.settings||{};
    if(s.reply_length) $("setReplyLength").value=s.reply_length;
    if(s.reply_tone) $("setReplyTone").value=s.reply_tone;
    if(s.reply_language) $("setReplyLanguage").value=s.reply_language;
    if(d.is_admin){
      var note=$("adminNote");
      note.classList.remove("hidden");
      note.innerHTML = "انت أدمن المنصة والبوت. داش بورد التحكم: " +
        (VOAI_API_BASE
          ? '<a class="underline font-bold" href="'+VOAI_API_BASE+
            '/admin">افتح الداش بورد</a>'
          : "ابعت /admin للبوت @GetVOAIBot من حسابك، وداش بورد الويب " +
            "تتفتح من المتصفح مع الخادم الثابت.");
    }
    window.dispatchEvent(new Event("voai-logged-in"));
  }
  function saveSetting(key, value){
    apiAuth("/api/web/settings","POST",{[key]:value}).then(function(r){
      $("settingsMsg").textContent = r.status===200
        ? "اتحفظت، وهتسمع في البوت على طول ✅"
        : "ما اتحفظتش، جرّب تاني.";
    }).catch(function(){$("settingsMsg").textContent="ما اتحفظتش، جرّب تاني.";});
  }
  $("setReplyLength").addEventListener("change",function(){saveSetting("reply_length",this.value);});
  $("setReplyTone").addEventListener("change",function(){saveSetting("reply_tone",this.value);});
  $("setReplyLanguage").addEventListener("change",function(){saveSetting("reply_language",this.value);});

  // «علّم البوت»: plain-words teaching. Login-gated like the
  // account panel; entries are this user's only, rendered with
  // textContent so teaching text can never inject markup.
  function teachMsg(t){var e=$("teachMsg"); if(e) e.textContent=t||"";}
  function teachKindLabel(k){
    return k==="correction" ? "تصحيح" : (k==="fact" ? "معلومة" : "تفضيل");
  }
  function renderTeachList(entries){
    var ul=$("teachList"); if(!ul) return;
    ul.textContent="";
    if(!entries || !entries.length){
      var li=document.createElement("li");
      li.textContent="لسه ما علّمتش البوت حاجة — ابدأ بأول تصحيح أو معلومة فوق.";
      li.className="text-zinc-500";
      ul.appendChild(li);
      return;
    }
    entries.forEach(function(e){
      var li=document.createElement("li");
      li.className="rounded-xl border border-zinc-200 bg-white px-4 py-3 flex items-start justify-between gap-3";
      var span=document.createElement("span");
      var text = e.kind==="correction"
        ? ("تصحيح — لما تسأل عن «"+(e.question||"")+"» الرد الصح: "+(e.correct_answer||""))
        : (teachKindLabel(e.kind)+" — "+(e.content||""));
      span.textContent=text;
      var btn=document.createElement("button");
      btn.type="button";
      btn.textContent="حذف";
      btn.className="shrink-0 text-xs font-bold text-red-700 hover:text-red-900 underline";
      btn.addEventListener("click",function(){
        if(!VOAI_API_BASE){teachMsg("صفحة «علّم البوت» لسه ما اتفعلتش على الموقع العام — التفعيل مع تشغيل خادم المنصة الثابت.");return;}
        apiAuth("/api/web/training","DELETE",{id:e.id}).then(function(r){
          teachMsg(r.status===200 ? "اتحذف، والبوت مش هيستخدمه تاني ✅" : "ما اتحذفش، جرّب تاني.");
          if(r.status===200) loadTeach();
        }).catch(function(){teachMsg("حصلت مشكلة في الاتصال، جرّب تاني.");});
      });
      li.appendChild(span);
      li.appendChild(btn);
      ul.appendChild(li);
    });
  }
  function loadTeach(){
    if(!VOAI_API_BASE){
      teachMsg("صفحة «علّم البوت» جاهزة، وتفعيلها على الموقع العام بيتم مع تشغيل خادم المنصة الثابت. لحد ما تتفعل، تقدر تعلّم البوت من الشات نفسه بكلام عادي.");
      return;
    }
    apiAuth("/api/web/training","GET").then(function(r){
      if(r.status===200 && r.data && r.data.entries) renderTeachList(r.data.entries);
    }).catch(function(){});
    apiAuth("/api/web/barkota","GET").then(function(r){
      if(r.status===200 && r.data){
        var t=$("teachPointsTotal"), l=$("teachPointsLevel"),
            rk=$("teachPointsRank");
        if(t) t.textContent=(r.data.points!=null?r.data.points:"0");
        if(l) l.textContent=r.data.level||"";
        if(rk) rk.textContent=(r.data.rank?(" — ترتيبك #"+r.data.rank):"");
      }
    }).catch(function(){});
  }
  function addTeach(kind, payload){
    if(!VOAI_API_BASE){teachMsg("صفحة «علّم البوت» لسه ما اتفعلتش على الموقع العام — التفعيل مع تشغيل خادم المنصة الثابت.");return;}
    payload.kind=kind;
    teachMsg("بنحفظها...");
    apiAuth("/api/web/training","POST",payload).then(function(r){
      if(r.status===200 && r.data && r.data.ok){
        var extra=(r.data.points_awarded
          ? (" وكسبت +"+r.data.points_awarded+" نقطة بركوته 🏆")
          : "");
        teachMsg("اتحفظت، وهتسمع في البوت على طول ✅"+extra);
        if(kind==="correction"){$("teachQ").value="";$("teachA").value="";}
        if(kind==="fact"){$("teachFact").value="";}
        if(kind==="preference"){$("teachPref").value="";}
        loadTeach();
      }else{
        teachMsg((r.data && r.data.error) ? r.data.error : "ما اتحفظتش، جرّب تاني.");
      }
    }).catch(function(){teachMsg("حصلت مشكلة في الاتصال، جرّب تاني.");});
  }
  function bindTeachButtons(){
    var c=$("teachCorrectionBtn");
    if(c) c.addEventListener("click",function(){
      var q=$("teachQ").value.trim(), a=$("teachA").value.trim();
      if(!q||!a){teachMsg("اكتب السؤال والرد الصح الأول.");return;}
      addTeach("correction",{question:q, correct_answer:a});
    });
    var f=$("teachFactBtn");
    if(f) f.addEventListener("click",function(){
      var v=$("teachFact").value.trim();
      if(!v){teachMsg("اكتب المعلومة الأول.");return;}
      addTeach("fact",{content:v});
    });
    var p=$("teachPrefBtn");
    if(p) p.addEventListener("click",function(){
      var v=$("teachPref").value.trim();
      if(!v){teachMsg("اكتب التفضيل الأول.");return;}
      addTeach("preference",{content:v});
    });
  }
  bindTeachButtons();
  $("otpRequestBtn").addEventListener("click",function(){
    if(!VOAI_API_BASE){pending();return;}
    phoneMemory=$("otpPhone").value.trim();
    if(!phoneMemory){msg("اكتب رقم تليفونك الأول.");return;}
    msg("بنبعت الكود...");
    api("/api/web/otp/request",{phone:phoneMemory}).then(function(){
      $("otpStepPhone").classList.add("hidden");
      $("otpStepCode").classList.remove("hidden");
      msg("لو الرقم مسجل في البوت، هيوصلك كود تأكيد على تليجرام " +
          "خلال لحظات، صالح ٥ دقائق. لو ما وصلكش، ابدأ البوت " +
          "@GetVOAIBot وأكّد رقمك فيه الأول.");
      $("otpCode").focus();
    }).catch(function(){msg("حصلت مشكلة في الاتصال، جرّب تاني.");});
  });
  $("otpBackBtn").addEventListener("click",function(){
    $("otpStepCode").classList.add("hidden");
    $("otpStepPhone").classList.remove("hidden");
    msg("");
  });
  $("otpVerifyBtn").addEventListener("click",function(){
    if(!VOAI_API_BASE){pending();return;}
    var code=$("otpCode").value.trim();
    if(!code){msg("اكتب الكود اللي وصلك.");return;}
    api("/api/web/otp/verify",{phone:phoneMemory,code:code})
      .then(function(r){
        if(r.status===200 && r.data.session_token){
          localStorage.setItem("voai_session_token",r.data.session_token);
          phoneMemory="";
          showAccount(r.data);
        }else{
          msg("الكود غلط أو انتهت صلاحيته. اطلب كود جديد وجرّب تاني.");
        }
      }).catch(function(){msg("حصلت مشكلة في الاتصال، جرّب تاني.");});
  });
  $("accountLogoutBtn").addEventListener("click",function(){
    localStorage.removeItem("voai_session_token");
    location.reload();
  });
  window.onTelegramAuth=function(user){
    if(!VOAI_API_BASE){pending();return;}
    api("/api/web/telegram-login",user).then(function(r){
      if(r.status===200 && r.data.session_token){
        localStorage.setItem("voai_session_token",r.data.session_token);
        showAccount(r.data);
      }else{msg("الدخول ما كملش، جرّب تاني.");}
    }).catch(function(){msg("حصلت مشكلة في الاتصال، جرّب تاني.");});
  };
  if(VOAI_API_BASE && localStorage.getItem("voai_session_token")){
    apiAuth("/api/web/me").then(function(r){
      if(r.status===200) showAccount(r.data);
      else localStorage.removeItem("voai_session_token");
    }).catch(function(){});
  }
})();
