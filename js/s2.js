
(function(){
  var btn=document.getElementById("statsBadgeBtn"),panel=document.getElementById("statsBadgePanel"),chev=document.getElementById("statsBadgeChevron");
  if(btn&&panel){btn.addEventListener("click",function(){var open=panel.classList.toggle("hidden")===false;btn.setAttribute("aria-expanded",open?"true":"false");if(chev)chev.style.transform=open?"rotate(180deg)":"";});}
  var barkotaWrap=document.getElementById("barkotaImgWrap");
  if(btn&&barkotaWrap){btn.addEventListener("click",function(){barkotaWrap.classList.remove("cartoon-boing");void barkotaWrap.offsetWidth;barkotaWrap.classList.add("cartoon-boing");});}
  var main=document.getElementById("heroUsersCount"),mirror=document.getElementById("statsBadgeUsers");
  if(main&&mirror){var sync=function(){mirror.textContent=main.textContent;};sync();new MutationObserver(sync).observe(main,{childList:true,characterData:true,subtree:true});}
})();
