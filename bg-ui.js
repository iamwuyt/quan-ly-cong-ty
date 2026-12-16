/* Giao diện dễ dùng cho trang Tạo báo giá: tab Nhập thông tin / Xem trước, thanh tổng tiền cố định, tùy chọn nâng cao thu gọn */
(function(){
 try{
  if(window.__bgui)return;window.__bgui=1;
  var d=document,mode="f",busy=false;
  var st=d.createElement("style");
  st.textContent=".bgt{display:flex;gap:8px;margin:0 0 14px}.bgt button{font:600 13px system-ui,'Segoe UI',Roboto,sans-serif;padding:7px 14px;border:1px solid var(--line);background:var(--card);border-radius:10px;color:var(--ink);cursor:pointer}.bgt button.on{background:var(--acc);border-color:var(--acc);color:var(--accink,#fff)}"+
  ".bgbar{position:sticky;bottom:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin-top:12px;box-shadow:0 -4px 12px rgba(0,0,0,.06)}.bgbar .bb{display:flex;gap:8px;flex-wrap:wrap}"+
  "#step3:not(.bgadv)>div.grid+div.grid,#step3:not(.bgadv)>label{display:none}#bgadvb{align-self:flex-start;margin:6px 0}";
  d.head.appendChild(st);
  function mk(tag,cls,html){var e=d.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e}
  function total(){var t="";var tds=d.querySelectorAll("#sheetWrap td.r");for(var i=0;i<tds.length;i++){if(/T[ỔO]NG C[ỘO]NG/i.test(tds[i].textContent)){var tr=tds[i].parentNode,c=tr.children;t=(c[c.length-1].textContent||"").trim();break}}return t}
  function apply(){
   if(busy)return;busy=true;
   try{
    var q=d.getElementById("v-quote");if(!q)return;
    var flow=d.getElementById("flow"),lock=d.getElementById("lock"),pc=null,kids=q.children;
    for(var i=0;i<kids.length;i++){var h=kids[i].querySelector&&kids[i].querySelector("h2");if(kids[i].classList.contains("card")&&h&&/Xem trước/.test(h.textContent)){pc=kids[i];break}}
    if(!flow||!lock||!pc)return;
    if(!d.getElementById("bgt")){
     var tb=mk("div","bgt",'<button type="button" data-t="f" class="on">1. Nhập thông tin</button><button type="button" data-t="p">2. Xem trước và xuất báo giá</button>');tb.id="bgt";
     q.insertBefore(tb,flow);
     tb.onclick=function(e){var b=e.target.closest("button");if(b)setMode(b.dataset.t)};
    }
    if(!d.getElementById("bgbar")){
     var bar=mk("div","bgbar",'<div>Tổng cộng: <b id="bgtot">—</b></div><div class="bb"><button type="button" class="btn" id="bgsw">Xem trước và xuất →</button><button type="button" class="btn pri" id="bgsave">Lưu báo giá</button></div>');bar.id="bgbar";
     q.appendChild(bar);
     d.getElementById("bgsw").onclick=function(){setMode(mode==="f"?"p":"f")};
     d.getElementById("bgsave").onclick=function(){var b=d.getElementById("savetop");if(b)b.click()};
    }
    var s3=d.getElementById("step3");
    if(s3&&!d.getElementById("bgadvb")){var g=s3.querySelector("div.grid + div.grid");if(g){var ab=mk("button","btn","Tùy chọn nâng cao: tiêu đề bảng, tổng tiền, ghi chú ▾");ab.type="button";ab.id="bgadvb";ab.onclick=function(){s3.classList.toggle("bgadv");ab.textContent="Tùy chọn nâng cao: tiêu đề bảng, tổng tiền, ghi chú "+(s3.classList.contains("bgadv")?"▴":"▾")};g.parentNode.insertBefore(ab,g)}}
    var f=mode==="f";flow.style.display=lock.style.display=f?"":"none";pc.style.display=f?"none":"";
    var tt=total();var el=d.getElementById("bgtot");if(el)el.textContent=tt?tt+" đ":"—";
   }catch(e){}finally{busy=false}
  }
  function setMode(m){mode=m;var bs=d.querySelectorAll("#bgt button");for(var i=0;i<bs.length;i++)bs[i].classList.toggle("on",bs[i].dataset.t===m);var sw=d.getElementById("bgsw");if(sw)sw.textContent=m==="f"?"Xem trước và xuất →":"← Quay lại nhập thông tin";apply();try{window.scrollTo(0,0)}catch(e){}}
  var t=null;function later(){clearTimeout(t);t=setTimeout(apply,120)}
  new MutationObserver(later).observe(d.body,{childList:true,subtree:true});
  setInterval(apply,800);apply();
 }catch(e){}
})();
