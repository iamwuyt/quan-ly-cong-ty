/* Đồng bộ màu giao diện hệ thống (nền, màu nhấn, sáng/tối) sang các khung Báo giá và Hợp đồng */
(function(){
  var last="";
  function sync(){
    try{
      var root=document.documentElement,cs=getComputedStyle(root);
      var v=function(n){return cs.getPropertyValue(n).trim()};
      var dark=root.getAttribute("data-theme")==="dark";
      var m={
        "--bg":v("--bg"),"--card":v("--surface"),"--ink":v("--ink"),"--tx":v("--ink"),
        "--mute":v("--muted"),"--mu":v("--muted"),"--line":v("--line"),
        "--acc":v("--accent"),"--ac":v("--accent"),"--accink":v("--on-accent")||"#fff",
        "--ac2":v("--accent2")||v("--accent"),
        "--soft":"color-mix(in srgb, "+v("--accent")+" 14%, "+v("--surface")+")"
      };
      var sig=dark+JSON.stringify(m);
      var frames=document.querySelectorAll("iframe.bgframe");
      var key=sig+frames.length;
      for(var i=0;i<frames.length;i++){
        var d=null;try{d=frames[i].contentDocument}catch(e){}
        if(!d||!d.documentElement)continue;
        var r=d.documentElement;
        if(!d.getElementById("ts-style")){var st=d.createElement("style");st.id="ts-style";st.textContent="nav>b,aside .brand{display:none!important}";(d.head||r).appendChild(st)}
        if(r.getAttribute("data-sync")===sig)continue;
        r.setAttribute("data-theme",dark?"dark":"light");
        r.style.colorScheme=dark?"dark":"light";
        for(var k in m)if(m[k])r.style.setProperty(k,m[k]);
        r.setAttribute("data-sync",sig);
        if(/bao-gia-vishiko/.test(frames[i].src||"")&&d.body&&d.readyState!=="loading"&&!d.getElementById("bg-ui-js")){var sc=d.createElement("script");sc.id="bg-ui-js";sc.src="bg-ui.js";d.body.appendChild(sc)}
      }
      last=key;
    }catch(e){}
  }
  document.addEventListener("load",function(e){var t=e.target;if(t&&t.classList&&t.classList.contains("bgframe")){sync();setTimeout(sync,300);setTimeout(sync,1500)}},true);
  try{var mo=new MutationObserver(sync);mo.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","style","class"]});mo.observe(document.body||document.documentElement,{attributes:true,attributeFilter:["class","style"]})}catch(e){}
  setInterval(sync,1500);
  sync();
})();
