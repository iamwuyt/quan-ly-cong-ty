/* Giao diện ngày lễ: hình vẽ (từ bản mẫu) + hiệu ứng rơi. Dùng: QLHOL.set({th:"xmas"|"tet"|"vn"|"none",fx,dc,dn}) */
(function(){
/* ---------- tiện ích ---------- */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const $=id=>document.getElementById(id), PI=Math.PI;
const rand=(a,b)=>a+Math.random()*(b-a);
function cubic(p,t){const u=1-t;return[u*u*u*p[0][0]+3*u*u*t*p[1][0]+3*u*t*t*p[2][0]+t*t*t*p[3][0],u*u*u*p[0][1]+3*u*u*t*p[1][1]+3*u*t*t*p[2][1]+t*t*t*p[3][1]]}
const f1=n=>Math.round(n*10)/10;

/* ---------- Giáng sinh: các hình vẽ ---------- */
function gift(x,y,w,h,c,rb){
  const k=w/50,bx=x+w/2,lid=Math.max(9,h*.22);
  return `<g stroke="#2a1410" stroke-opacity=".75" stroke-width="1.8" stroke-linejoin="round"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>
  <rect x="${x-2}" y="${y}" width="${w+4}" height="${lid}" rx="3" fill="${c}"/><rect x="${x-2}" y="${y}" width="${w+4}" height="${lid}" rx="3" fill="#000" opacity=".13"/>
  <rect x="${bx-w*.085}" y="${y}" width="${w*.17}" height="${h}" fill="${rb}"/>
  <rect x="${x}" y="${y+h*.56}" width="${w}" height="${Math.max(3,w*.07)}" fill="${rb}" opacity=".9"/>
  <path d="M${bx} ${y} C${bx-22*k} ${y-26*k} ${bx-32*k} ${y+1} ${bx} ${y}Z" fill="${rb}"/>
  <path d="M${bx} ${y} C${bx+22*k} ${y-26*k} ${bx+32*k} ${y+1} ${bx} ${y}Z" fill="${rb}"/>
  <path d="M${bx} ${y} C${bx-22*k} ${y-26*k} ${bx-32*k} ${y+1} ${bx} ${y}Z" fill="#000" opacity=".1"/>
  <circle cx="${bx}" cy="${y}" r="${4*k+1}" fill="${rb}"/><circle cx="${bx}" cy="${y}" r="${4*k+1}" fill="#000" opacity=".15"/></g>`;
}
function star5(cx,cy,R,r){let p=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r:R;p.push(f1(cx+Math.cos(a)*rr)+","+f1(cy+Math.sin(a)*rr))}return p.join(" ")}
function xmasRight(){
  const r=rng(11),cx=160,cols=['#ff4d4d','#ffd54a','#4dd2ff','#ff7ad9','#7dff7a'];
  const tiers=[{a:150,b:292,hw:100},{a:92,b:224,hw:78},{a:40,b:160,hw:56}];
  const OL='#082f19';
  let s=`<svg viewBox="0 0 270 345" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="xtg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#46c97c"/><stop offset=".45" stop-color="#1f9150"/><stop offset="1" stop-color="#0d5a31"/></linearGradient>
  <linearGradient id="xtr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a0662f"/><stop offset=".5" stop-color="#7a4a22"/><stop offset="1" stop-color="#4f2f14"/></linearGradient>
  <radialGradient id="xst" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff6a8"/><stop offset="1" stop-color="#ffc21a"/></radialGradient>
  <filter id="xglow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4"/></filter></defs>
  <ellipse cx="150" cy="335" rx="124" ry="7" fill="#0b2a4a" opacity=".2"/>
  <g class="tsway"><rect x="${cx-14}" y="284" width="28" height="50" rx="3" fill="url(#xtr)" stroke="#3b2210" stroke-width="2.2"/>
  <path d="M${cx-6} 290 V330 M${cx+2} 288 V332 M${cx+8} 292 V328" stroke="#3b2210" stroke-opacity=".45" stroke-width="1.3"/>`;
  tiers.forEach((t,ti)=>{
    const n=5,w=t.hw*2/n;let bot='';
    for(let i=0;i<n;i++)bot+=` Q${f1(cx+t.hw-(i+.5)*w)} ${t.b+17} ${f1(cx+t.hw-(i+1)*w)} ${t.b}`;
    const d=`M${cx} ${t.a} L${cx+t.hw} ${t.b}${bot}Z`;
    s+=`<path d="${d}" fill="url(#xtg)" stroke="${OL}" stroke-width="2.8" stroke-linejoin="round"/>`;
    {const q=rng(40+ti);let dk='',lt='',mid='';
      for(let k=0;k<120;k++){const y=t.a+(t.b-t.a)*(.04+q()*.98),half=t.hw*((y-t.a)/(t.b-t.a)),x=cx+(q()*2-1)*half*.97,side=x<cx?-1:1,base=(30+q()*40)*PI/180,L=7+q()*6;
        let seg='';[-.34,0,.34].forEach(o=>{const an=base+o;seg+=`M${f1(x)} ${f1(y)} l${f1(Math.cos(an)*L*side)} ${f1(Math.sin(an)*L)} `});
        const c=k%3;if(c===0)dk+=seg;else if(c===1)lt+=seg;else mid+=seg}
      s+=`<clipPath id="xtc${ti}"><path d="${d}"/></clipPath><g clip-path="url(#xtc${ti})" fill="none" stroke-linecap="round"><path d="${dk}" stroke="#05301a" stroke-opacity=".6" stroke-width="1.5"/><path d="${mid}" stroke="#2fae66" stroke-opacity=".8" stroke-width="1.3"/><path d="${lt}" stroke="#9ff5bf" stroke-opacity=".55" stroke-width="1.3"/></g>`;
      for(let i=1;i<n;i++){const xx=cx+t.hw-i*w;let tu='';[62,76,90,104,118].forEach(an=>{const r2=an*PI/180;tu+=`M${f1(xx)} ${t.b+1} l${f1(Math.cos(r2)*10)} ${f1(Math.sin(r2)*10)} `});s+=`<path d="${tu}" stroke="#05301a" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/>`}}
    /* tầng lá */
    [.3,.48,.66,.84].forEach((f,ri)=>{const y=t.a+(t.b-t.a)*f,w2=t.hw*f*.92;
      let dk='',lt='';for(let x=-w2+8;x<w2-12;x+=17){dk+=`M${f1(cx+x)} ${f1(y)} q7 10 14 0 `;lt+=`M${f1(cx+x)} ${f1(y-2.4)} q7 9 14 0 `}
      s+=`<path d="${dk}" fill="none" stroke="#06361b" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/><path d="${lt}" fill="none" stroke="#8cf0b4" stroke-opacity=".5" stroke-width="1.3" stroke-linecap="round"/>`});
    /* đường chiếu sáng cạnh trái + bóng cạnh phải */
    s+=`<path d="M${cx-2} ${t.a+6} L${cx-t.hw+8} ${t.b-4}" stroke="#a6f5c3" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    /* dây vàng + hạt */
    [.62,.88].forEach(f=>{const yg=t.a+(t.b-t.a)*f,w3=t.hw*f*.95;
      s+=`<path d="M${cx-w3} ${yg} Q${cx} ${yg+22} ${cx+w3} ${yg}" fill="none" stroke="#8a5a00" stroke-width="5.4" stroke-linecap="round"/><path d="M${cx-w3} ${yg} Q${cx} ${yg+22} ${cx+w3} ${yg}" fill="none" stroke="#ffd96a" stroke-width="3.4" stroke-linecap="round"/><path d="M${cx-w3} ${yg-1} Q${cx} ${yg+20} ${cx+w3} ${yg-1}" fill="none" stroke="#fff6c2" stroke-width="1" stroke-dasharray="1 7" stroke-linecap="round"/>`});
    /* tuyết đọng trên vai tầng */
    if(ti>0)s+=`<path d="M${cx-t.hw*.34} ${t.a+(t.b-t.a)*.26} q10 -6 20 0 q9 -7 18 0 q-6 6 -18 5 q-12 2 -20 -5Z" fill="#fff" stroke="#b9cde5" stroke-width="1.2" opacity=".95"/>`;
  });
  for(let i=0;i<14;i++){const t=tiers[Math.floor(r()*3)],y=t.a+(t.b-t.a)*(.25+.65*r()),hw=t.hw*((y-t.a)/(t.b-t.a))*.85,x=cx+(r()*2-1)*hw;
    s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="1.7" fill="#fff" opacity=".9"/>`}
  /* bóng treo */
  [[0,-38,'#d62839'],[0,34,'#f6c453'],[1,-46,'#2a7da3'],[1,26,'#d62839'],[2,-18,'#f6c453'],[0,70,'#2a7da3'],[1,56,'#f6c453'],[2,14,'#d62839']].forEach(([ti,dx,c],i)=>{
    const t=tiers[ti],f=.5+(i%3)*.12,y=t.a+(t.b-t.a)*f+10,hw=t.hw*f*.8,x=cx+Math.max(-hw,Math.min(hw,dx*1.3));
    s+=`<g class="orn" style="animation-delay:${-i*.5}s"><path d="M${f1(x)} ${f1(y-12)} V${f1(y-6)}" stroke="#8a5a00" stroke-width="1.2"/><rect x="${f1(x-2.6)}" y="${f1(y-9)}" width="5.2" height="3.6" rx="1" fill="#f6c453" stroke="#8a5a00" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${c}" stroke="#2a0a0a" stroke-opacity=".7" stroke-width="1.5"/><circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="url(#xst)" opacity=".0"/><path d="M${f1(x-5)} ${f1(y+1)} Q${f1(x)} ${f1(y+5)} ${f1(x+5)} ${f1(y+1)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none"/><ellipse cx="${f1(x-2.4)}" cy="${f1(y-2.6)}" rx="2.2" ry="1.5" fill="#fff" opacity=".85"/></g>`});
  /* đèn nhấp nháy */
  for(let i=0;i<22;i++){const t=tiers[Math.floor(r()*3)],y=t.a+(t.b-t.a)*(.18+.74*r()),hw=t.hw*((y-t.a)/(t.b-t.a))*.88,x=cx+(r()*2-1)*hw,c=cols[i%5];
    s+=`<g class="bulb" style="animation-delay:${(i%5)*.34}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="7.5" fill="${c}" opacity=".3"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3.1" fill="${c}" stroke="#222" stroke-opacity=".5" stroke-width=".8"/></g>`}
  /* ngôi sao */
  s+=`<circle class="pulse" cx="${cx}" cy="28" r="22" fill="#ffd54a" filter="url(#xglow)"/><polygon points="${star5(cx,28,19,8.4)}" fill="url(#xst)" stroke="#9a6200" stroke-width="2.2" stroke-linejoin="round"/><polygon points="${star5(cx,28,9.5,4.2)}" fill="#fff6c0" opacity=".8"/><path d="M${cx} 28 L${cx} 9 M${cx} 28 L${cx+18} 22 M${cx} 28 L${cx-18} 22 M${cx} 28 L${cx+11} 44 M${cx} 28 L${cx-11} 44" stroke="#c98a00" stroke-opacity=".55" stroke-width="1"/>`;
  s+=`</g>`;
  s+=gift(8,292,58,40,'#c0392b','#f6c453')+gift(60,278,46,54,'#2a7da3','#f4f4f4')+gift(106,306,36,26,'#f6c453','#c0392b')+gift(222,300,34,32,'#8e44ad','#f6c453');
  return s+`</svg>`;
}
function xmasLeft(){
  const OL='#3c5d8c',SH='#a9c3e3';
  const ball=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#snb)" stroke="${OL}" stroke-width="2.6"/><path d="M${cx+r*.62} ${cy-r*.7} A${r} ${r} 0 0 1 ${cx+r*.62} ${cy+r*.7} A${r*.72} ${r*.95} 0 0 0 ${cx+r*.62} ${cy-r*.7}Z" fill="${SH}" opacity=".45"/>`;
  const stick=(d)=>`<path d="${d}" stroke="#3a2210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="#8a5a2d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="#c49a63" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round" transform="translate(-.8 -1)" fill="none"/>`;
  const cane=(x,top,w,cr,gap)=>{const d=`M${x} 238 V${top+w} Q${x} ${top} ${x-w} ${top} Q${x-2*w} ${top} ${x-2*w} ${top+w}`;return `<path d="${d}" stroke="#6b1d24" stroke-width="${gap+4}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="${gap}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${cr}" stroke-width="${gap}" fill="none" stroke-dasharray="7 7"/><path d="${d}" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" transform="translate(-2 0)"/>`};
  return `<svg viewBox="-4 -12 196 254" xmlns="http://www.w3.org/2000/svg"><defs>
  <radialGradient id="snb" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f1f7fd"/><stop offset="1" stop-color="#c6daef"/></radialGradient></defs>
  <ellipse cx="82" cy="238" rx="76" ry="7" fill="#0b2a4a" opacity=".2"/>
  <g class="sway">
  <g class="arm arm-l">${stick("M46 112 L8 88 M26 99 L16 80 M18 93 L4 98")}</g>
  <g class="arm arm-r">${stick("M116 112 L158 90 M138 100 L150 84 M148 94 L160 100")}</g>
  ${ball(80,186,50)}${ball(80,118,38)}${ball(80,60,28)}
  <path d="M58 168 q6 -8 14 -4 M96 196 q5 -6 11 -3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>
  <g class="hat"><ellipse cx="80" cy="35" rx="35" ry="7" fill="#17171c" stroke="#000" stroke-width="2.2"/><path d="M60 35 V8 Q60 3 65 3 H95 Q100 3 100 8 V35Z" fill="#26262e" stroke="#000" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="80" cy="4" rx="20" ry="3.4" fill="#34343e" stroke="#000" stroke-width="1.8"/>
  <path d="M60 24 H100 V32 H60Z" fill="#c0392b" stroke="#6b1d17" stroke-width="2"/><rect x="74" y="23" width="12" height="10" rx="1.5" fill="none" stroke="#f6c453" stroke-width="2.4"/><path d="M65 8 V22" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>
  <path d="M92 28 q6 -8 12 -2 q-4 6 -12 2Z M96 29 q10 -2 12 6 q-8 3 -12 -6Z" fill="#2f9e5b" stroke="#1b6a3b" stroke-width="1.2"/><circle cx="94" cy="29" r="2.6" fill="#d62839" stroke="#7a1520" stroke-width="1"/><circle cx="99" cy="32" r="2.4" fill="#d62839" stroke="#7a1520" stroke-width="1"/></g>
  <g class="eye"><circle cx="71" cy="54" r="3.8" fill="#15151a"/><circle cx="72.2" cy="52.8" r="1.2" fill="#fff"/></g><g class="eye"><circle cx="89" cy="54" r="3.8" fill="#15151a"/><circle cx="90.2" cy="52.8" r="1.2" fill="#fff"/></g>
  <path d="M65 49 q5 -4 10 -1 M85 48 q5 -3 10 1" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M80 59 L110 65 L80 70Z" fill="#f39c12" stroke="#a85a00" stroke-width="1.8" stroke-linejoin="round"/><path d="M92 62 L94 66 M100 64 L101 67" stroke="#a85a00" stroke-width="1"/>
  <g class="m-dots" fill="#15151a"><circle cx="65" cy="71" r="1.9"/><circle cx="70" cy="75.4" r="1.9"/><circle cx="77" cy="77.6" r="1.9"/><circle cx="85" cy="77.6" r="1.9"/><circle cx="92" cy="75.4" r="1.9"/><circle cx="97" cy="71" r="1.9"/></g>
  <g class="m-big"><path d="M63 69 Q80 92 97 69Z" fill="#7a1520" stroke="#15151a" stroke-width="2" stroke-linejoin="round"/><path d="M69 77 Q80 85 91 77 Q80 80 69 77Z" fill="#ff7a88"/><path d="M69 70.5 H91" stroke="#fff" stroke-width="2.6"/></g><circle cx="62" cy="65" r="5.4" fill="#ff8a96" opacity=".6"/><circle cx="99" cy="65" r="5.4" fill="#ff8a96" opacity=".6"/>
  <rect x="47" y="80" width="66" height="14" rx="7" fill="#c8372b" stroke="#6b1d17" stroke-width="2.4"/>
  <rect x="93" y="88" width="17" height="46" rx="5" fill="#c8372b" stroke="#6b1d17" stroke-width="2.4"/>
  <path d="M56 80.6 V93.4 M68 80.6 V93.4 M80 80.6 V93.4 M96 80.6 V93.4 M104 80.6 V93.4" stroke="#fff" stroke-width="2.6" opacity=".85"/>
  <path d="M95 104 H108 M95 114 H108 M95 124 H108" stroke="#fff" stroke-width="2.6" opacity=".85"/><path d="M96 134 v5 M101 134 v6 M106 134 v5" stroke="#6b1d17" stroke-width="2" stroke-linecap="round"/>
  <path d="M50 86 q30 6 60 0" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>
  <g fill="#15151a"><circle cx="80" cy="110" r="3.8"/><circle cx="80" cy="126" r="3.8"/><circle cx="80" cy="158" r="3.8"/><circle cx="80" cy="177" r="3.8"/><circle cx="80" cy="196" r="3.8"/></g>
  <g fill="#fff" opacity=".8"><circle cx="79" cy="109" r="1.1"/><circle cx="79" cy="125" r="1.1"/><circle cx="79" cy="157" r="1.1"/><circle cx="79" cy="176" r="1.1"/><circle cx="79" cy="195" r="1.1"/></g>
  </g>
  ${cane(158,166,16,'#d62839',9)}${cane(180,190,11,'#2f9e5b',7)}
  </svg>`;
}
function xmasGarland(){
  const W=CW(),n=Math.max(4,Math.round(W/150)),sw=W/n,sag=22,cols=['#ff4d4d','#ffd54a','#46c2ff','#ff7ad9','#6ef36e'];
  let s=`<svg width="${W}" height="70" viewBox="0 0 ${W} 70" style="overflow:visible">`,w='M0 -2',b='';
  for(let i=0;i<n;i++){const x0=i*sw;w+=` Q${f1(x0+sw/2)} ${2*sag-2} ${f1(x0+sw)} -2`;
    for(let j=1;j<=5;j++){const t=j/6,x=x0+t*sw,y=4*sag*t*(1-t)-2,c=cols[(i*5+j)%5];
      b+=`<g class="bulb" style="animation-delay:${((i*5+j)%7)*.25}s"><rect x="${f1(x-2)}" y="${f1(y-1)}" width="4" height="5" fill="#2d2d2d"/><ellipse cx="${f1(x)}" cy="${f1(y+9)}" rx="9" ry="11" fill="${c}" opacity=".25"/><ellipse cx="${f1(x)}" cy="${f1(y+8)}" rx="3.6" ry="5.2" fill="${c}"/></g>`}}
  return s+`<path d="${w}" fill="none" stroke="#2d2d2d" stroke-width="1.6" opacity=".6"/>${b}</svg>`;
}
function xmasPile(){
  const W=CW(),r=rng(3),st=36;let p=`M0 46 L0 ${20+r()*10}`,x=0,y;
  while(x<W){x+=st;y=10+r()*20;p+=` Q${x-st/2} ${f1(y-8)} ${x} ${f1(14+r()*14)}`}
  p+=` L${W} 46Z`;
  return `<svg viewBox="0 0 ${W} 46" preserveAspectRatio="none" width="${W}" height="46"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dbe8f6"/></linearGradient></defs><path d="${p}" fill="url(#pg)" stroke="#c4d6ea" stroke-width="1.2"/></svg>`;
}

/* ---------- Tết: các hình vẽ ---------- */
function leaf(x,y,ang,s,c){return `<path d="M0 0 Q${18*s} ${-7*s} ${44*s} ${3*s} Q${20*s} ${5*s} 0 0Z" fill="${c}" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})"/>`}
function bamboo(neu=true){
  const r=rng(5);
  let s=`<svg viewBox="0 0 270 462" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="bbg${neu?1:2}" x1="0" x2="1"><stop offset="0" stop-color="#9ccc58"/><stop offset=".5" stop-color="#5f9f37"/><stop offset="1" stop-color="#3a7428"/></linearGradient>
  <linearGradient id="bpg" x1="0" x2="1"><stop offset="0" stop-color="#b9c86a"/><stop offset=".5" stop-color="#8da83f"/><stop offset="1" stop-color="#5e7a2c"/></linearGradient></defs>
  <ellipse cx="120" cy="458" rx="110" ry="6" fill="#4a2c0a" opacity=".18"/>`;
  [{x:26,top:70,w:12,l:-3},{x:64,top:160,w:10,l:2},{x:102,top:22,w:13,l:4}].forEach((st,i)=>{
    const x0=st.x,y0=462,x1=st.x+st.l*6,y1=st.top;
    s+=`<g class="sway" style="animation-delay:${-i*1.3}s"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="url(#bbg${neu?1:2})" stroke-width="${st.w}" stroke-linecap="round"/>`;
    const n=Math.floor((y0-y1)/52);
    for(let k=1;k<=n;k++){const y=y0-k*52,x=x0+(x1-x0)*(y0-y)/(y0-y1);
      s+=`<rect x="${f1(x-st.w/2-1)}" y="${f1(y-2)}" width="${st.w+2}" height="5" rx="2" fill="#2d6420"/><rect x="${f1(x-st.w/2+1)}" y="${f1(y-2)}" width="2" height="5" fill="#cfe9a0" opacity=".6"/>`;
      if(y<y1+190){[1,-1].forEach(sd=>{const a=sd>0?-(10+r()*60):180+(10+r()*60);s+=leaf(x,y,a,.75+r()*.5,r()>.5?'#5fa04a':'#3f8a3a')})}}
    for(let k=0;k<7;k++){const a=k<4?-(8+k*22):180+(8+(k-4)*26);s+=leaf(x1,y1,a,1+r()*.5,k%2?'#56a043':'#3d8a37')}
    s+=`</g>`});
  if(!neu)return s+`<g transform="translate(150 436) rotate(-14)"><path d="M0 -50 L58 0 Q0 15 -58 0Z" fill="#efdca4" stroke="#b8985a" stroke-width="1.6"/><path d="M0 -50 L-40 4 M0 -50 L-20 8 M0 -50 L0 9 M0 -50 L20 8 M0 -50 L40 4 M-22 -20 Q0 -10 22 -20 M-38 -8 Q0 3 38 -8" stroke="#c9a96a" stroke-width="1.2" fill="none"/><path d="M-30 4 C-34 24 -22 30 -18 46" stroke="#c2185b" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></svg>`;
  s+=neuTree()+'</svg>';
  return s;
}
function mai(x,y,r,rot){
  let s='';for(let i=0;i<5;i++){const a=(rot+i*72)*PI/180;s+=`<circle cx="${f1(x+Math.cos(a)*r*.62)}" cy="${f1(y+Math.sin(a)*r*.62)}" r="${f1(r*.52)}" fill="#ffd21f" stroke="#e8a800" stroke-width=".6"/>`}
  s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r*.3)}" fill="#e8731a"/>`;
  for(let i=0;i<6;i++){const a=i*60*PI/180;s+=`<circle cx="${f1(x+Math.cos(a)*r*.2)}" cy="${f1(y+Math.sin(a)*r*.2)}" r="${f1(r*.07)}" fill="#fff3a6"/>`}
  return s;
}
function dao(x,y,r,rot){
  let s='';for(let i=0;i<5;i++)s+=`<ellipse cx="0" cy="${f1(-r*.55)}" rx="${f1(r*.46)}" ry="${f1(r*.62)}" fill="#ffc6d5" stroke="#ff8fab" stroke-width=".5" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot+i*72)})"/>`;
  s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r*.2)}" fill="#e63a77"/>`;
  for(let i=0;i<7;i++){const a=(rot+i*51)*PI/180;s+=`<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x+Math.cos(a)*r*.5)}" y2="${f1(y+Math.sin(a)*r*.5)}" stroke="#ff4f87" stroke-width=".6"/><circle cx="${f1(x+Math.cos(a)*r*.5)}" cy="${f1(y+Math.sin(a)*r*.5)}" r=".9" fill="#ffd1dd"/>`}
  return s;
}
function blossomBranch(kind,seed){
  const r=rng(seed),brown=kind==='mai'?'#5b3a29':'#4a2c2a',fl=kind==='mai'?mai:dao;
  const segs=[
    {p:[[-10,18],[70,26],[150,70],[210,140]],w:8,n:9},{p:[[210,140],[240,174],[262,196],[290,232]],w:5.6,n:5},
    {p:[[60,30],[84,66],[96,104],[90,152]],w:4.2,n:6},{p:[[120,52],[150,34],[188,34],[226,54]],w:3.8,n:6},
    {p:[[160,92],[204,84],[244,96],[276,130]],w:3.4,n:6},{p:[[200,128],[196,160],[206,186],[194,216]],w:3,n:4},
    {p:[[90,152],[86,172],[80,188],[70,200]],w:2.6,n:3}];
  let s=`<svg viewBox="0 0 300 240" xmlns="http://www.w3.org/2000/svg"><g>`,f='';
  segs.forEach(g=>{const d=`M${g.p[0]} C${g.p[1]} ${g.p[2]} ${g.p[3]}`;s+=`<path d="${d}" fill="none" stroke="${brown}" stroke-width="${g.w}" stroke-linecap="round"/>`;
    for(let i=0;i<g.n;i++){const t=(i+.4+r()*.5)/g.n,pt=cubic(g.p,Math.min(.98,t)),ox=(r()-.5)*18,oy=(r()-.5)*18,rr=6.5+r()*5.5;
      f+=fl(pt[0]+ox,pt[1]+oy,rr,r()*72);
      if(r()>.45)f+=`<circle cx="${f1(pt[0]+ox+9)}" cy="${f1(pt[1]+oy+7)}" r="3" fill="${kind==='mai'?'#d9b21a':'#ff5c8a'}"/>`;
      if(kind==='mai'&&r()>.6)f+=leaf(pt[0]+ox,pt[1]+oy,r()*360,.5,'#7bb661')}});
  return s+f+`</g></svg>`;
}
function lantern(txt,id){
  return `<svg viewBox="0 0 60 96" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lg${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ff6a55"/><stop offset=".6" stop-color="#d4202a"/><stop offset="1" stop-color="#8e0f17"/></radialGradient></defs>
  <rect x="20" y="0" width="20" height="7" rx="2" fill="#d4a017"/>
  <ellipse cx="30" cy="40" rx="26" ry="31" fill="url(#lg${id})"/>
  <path d="M30 10 C12 24 12 56 30 70 M30 10 C48 24 48 56 30 70 M30 10 V70" fill="none" stroke="#ffcf80" stroke-opacity=".5" stroke-width="1.2"/>
  <rect x="20" y="68" width="20" height="7" rx="2" fill="#d4a017"/>
  <path d="M26 75 V94 M30 75 V92 M34 75 V94" stroke="#f6c453" stroke-width="1.8" stroke-linecap="round"/>
  <text x="30" y="46" text-anchor="middle" font-size="14" font-weight="700" font-family="Georgia,serif" font-style="italic" fill="#ffd76a">${txt}</text></svg>`;
}
function tetLanterns(){
  const L=[[10,16,'Lộc'],[17,50,'Xuân'],[24,14,'Phúc'],[76,12,'Tài'],[83,48,'Lộc'],[90,18,'Phúc']];
  return L.map((l,i)=>`<div class="lan" style="left:${l[0]}%;animation-delay:${-i*.7}s"><i style="height:${l[1]}px"></i>${lantern(l[2],i)}</div>`).join('');
}
function neuTree(){
  const r=rng(31),px=196;
  let s=`<defs><linearGradient id="neg" x1="0" x2="1"><stop offset="0" stop-color="#c6d27a"/><stop offset=".5" stop-color="#8fa43f"/><stop offset="1" stop-color="#5b7628"/></linearGradient>
  <linearGradient id="khg" x1="0" x2="1"><stop offset="0" stop-color="#e48f50"/><stop offset="1" stop-color="#9a4b1b"/></linearGradient></defs>`;
  /* chân cây nêu: đất, vôi trắng vẽ vòng, cỏ */
  s+=`<ellipse cx="${px}" cy="459" rx="46" ry="7" fill="#6e5230" opacity=".5"/><ellipse cx="${px}" cy="457" rx="32" ry="5.4" fill="#f8f3e3"/><ellipse cx="${px}" cy="457" rx="21" ry="3.6" fill="none" stroke="#d3c69f" stroke-width="1"/><ellipse cx="${px}" cy="457" rx="10" ry="1.9" fill="none" stroke="#d3c69f" stroke-width="1"/>
  <path d="M${px-50} 461 q3 -12 7 0 M${px-44} 461 q2 -9 6 0 M${px+36} 461 q3 -13 8 0 M${px+42} 461 q2 -8 5 0" stroke="#5f9a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  s+=`<g class="sway" style="animation-duration:6.4s">`;
  /* thân tre thon dần */
  s+=`<path d="M${px-4.8} 460 L${px-2.4} 54 L${px+2.4} 54 L${px+4.8} 460Z" fill="url(#neg)"/>`;
  for(let y=430;y>86;y-=43){const hw=2.4+(y-54)/406*2.4;s+=`<rect x="${f1(px-hw-.9)}" y="${y-2}" width="${f1(2*hw+1.8)}" height="4.2" rx="1.6" fill="#51691e"/><rect x="${f1(px-hw+.4)}" y="${y-2}" width="1.6" height="4.2" fill="#e2ea9e" opacity=".6"/>`}
  /* ngọn tre còn nguyên lá */
  const br=(p0,p1,p2,n,sc)=>{
    s+=`<path d="M${p0} Q${p1} ${p2}" fill="none" stroke="#6b8a2c" stroke-width="1.7" stroke-linecap="round"/>`;
    for(let i=1;i<=n;i++){const t=i/n,u=1-t,x=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],y=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1],dx=2*u*(p1[0]-p0[0])+2*t*(p2[0]-p1[0]),dy=2*u*(p1[1]-p0[1])+2*t*(p2[1]-p1[1]),a=Math.atan2(dy,dx)*180/PI;
      [-1,1].forEach(sd=>{s+=leaf(x,y,a+sd*(30+r()*16),sc*(.8+r()*.4),r()>.5?'#4f9a3f':'#3a8336')})}
    s+=leaf(p2[0],p2[1],Math.atan2(p2[1]-p1[1],p2[0]-p1[0])*180/PI,sc*1.1,'#4f9a3f')};
  br([px,56],[px-20,38],[px-54,48],6,.82);br([px,56],[px+20,36],[px+56,44],6,.82);
  br([px,56],[px-8,30],[px-26,10],5,.76);br([px,56],[px+7,26],[px+24,4],5,.76);
  br([px,56],[px-32,52],[px-58,76],5,.7);br([px,56],[px+34,50],[px+60,74],5,.7);
  s+=leaf(px,54,-90,1.1,'#4f9a3f')+leaf(px,54,-70,.9,'#3a8336')+leaf(px,54,-110,.9,'#3a8336');
  /* dây buộc + thanh ngang */
  s+=`<rect x="${px-5.5}" y="88" width="11" height="5" rx="2" fill="#b3211c"/><line x1="${px-36}" y1="92" x2="${px+36}" y2="92" stroke="#8b6b3d" stroke-width="3.6" stroke-linecap="round"/><line x1="${px-36}" y1="91" x2="${px+36}" y2="91" stroke="#c9a36a" stroke-width="1" stroke-linecap="round"/>`;
  /* khánh đất nung (trái) */
  const khanh=(x,y,sc)=>`<g transform="translate(${x} ${y}) scale(${sc})"><circle cy="-3" r="2.2" fill="none" stroke="#6b4a22" stroke-width="1"/><path d="M0 0 C10 0 12 16 0 28 C-12 16 -10 0 0 0Z" fill="url(#khg)" stroke="#6e3412" stroke-width=".9"/><ellipse cx="0" cy="12" rx="2.4" ry="5.5" fill="#4a2208"/><path d="M-5 6 C-6 14 -4 20 0 24" stroke="#fff" stroke-opacity=".3" stroke-width="1.2" fill="none"/></g>`;
  s+=`<path d="M${px-33} 93 V111 M${px-19} 93 V101" stroke="#6b4a22" stroke-width="1.1"/>`+khanh(px-33,114,.95)+khanh(px-19,104,.75);
  /* túi gấm đỏ (phải) */
  s+=`<path d="M${px+31} 93 V108" stroke="#6b4a22" stroke-width="1.1"/><g transform="translate(${px+31} 108)"><path d="M-9 0 Q-13 15 0 22 Q13 15 9 0Z" fill="#d62828" stroke="#8e1218" stroke-width=".8"/><path d="M-9 0 Q0 5 9 0" stroke="#f6c453" stroke-width="1.6" fill="none"/><circle cy="9" r="3" fill="#f6c453"/><path d="M-3 22 V32 M0 23 V35 M3 22 V32" stroke="#f6c453" stroke-width="1.4" stroke-linecap="round"/></g>`;
  /* vàng mã (giữa) */
  s+=`<path d="M${px-8} 93 V99 M${px} 93 V99 M${px+8} 93 V99" stroke="#6b4a22" stroke-width="1"/><rect x="${px-11}" y="99" width="6" height="17" fill="#f6c453" stroke="#c9961f" stroke-width=".6"/><rect x="${px-3}" y="99" width="6" height="22" fill="#e53935" stroke="#8e1218" stroke-width=".6"/><rect x="${px+5}" y="99" width="6" height="15" fill="#f6c453" stroke="#c9961f" stroke-width=".6"/>`;
  /* dải cờ phướn đuôi nheo */
  s+=`<g class="flag"><path d="M${px+2} 62 C${px+22} 55 ${px+40} 69 ${px+66} 60 L${px+55} 69 L${px+66} 78 C${px+40} 86 ${px+22} 72 ${px+2} 78Z" fill="#d62828" stroke="#8e1218" stroke-width=".6"/><path d="M${px+4} 70 C${px+24} 64 ${px+42} 77 ${px+60} 69" stroke="#ffcd4a" stroke-width="2.2" fill="none"/></g>`;
  return s+`</g>`;
}
function banhBlock(x,y,w,t){
  const d=t*.9,h=w;
  let s=`<g><polygon points="${x+w},${y} ${x+w+d},${y-t} ${x+w+d},${y-t+h} ${x+w},${y+h}" fill="#1a5629"/>
  <polygon points="${x},${y} ${x+d},${y-t} ${x+w+d},${y-t} ${x+w},${y}" fill="#58b562"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="url(#bcf)"/>`;
  for(let i=1;i<8;i++)s+=`<line x1="${x+3}" y1="${f1(y+i*h/8)}" x2="${x+w-3}" y2="${f1(y+i*h/8)}" stroke="#c8f0b0" stroke-opacity=".16" stroke-width="1"/>`;
  for(let i=1;i<5;i++){const xx=x+i*w/5;s+=`<line x1="${f1(xx)}" y1="${y}" x2="${f1(xx+d)}" y2="${y-t}" stroke="#2e8240" stroke-opacity=".5" stroke-width="1"/>`}
  s+=`<line x1="${x+w*.5}" y1="${y}" x2="${f1(x+w*.5+d)}" y2="${y-t}" stroke="#d9f5c3" stroke-opacity=".5" stroke-width="1.2"/>`;
  const band=(x1,y1,x2,y2)=>`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#8f7a3c" stroke-width="4.6" stroke-linecap="round"/><line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#ecdba0" stroke-width="3" stroke-linecap="round"/>`;
  [1/3,2/3].forEach(c=>{s+=band(x+w*c,y-t*(c<.5?0:0)+0,x+w*c,y+h);s+=band(x+w*c,y,x+w*c+d,y-t)});
  [1/3,2/3].forEach(c=>{s+=band(x,y+h*c,x+w,y+h*c);s+=band(x+w,y+h*c,x+w+d,y-t+h*c)});
  s+=`<circle cx="${f1(x+w*2/3)}" cy="${f1(y+h/3)}" r="3" fill="#d8c27c" stroke="#8f7a3c" stroke-width=".8"/><path d="M${f1(x+w*2/3)} ${f1(y+h/3)} l-5 7 M${f1(x+w*2/3)} ${f1(y+h/3)} l5 6" stroke="#d8c27c" stroke-width="1.6" stroke-linecap="round"/>`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="none" stroke="#0e3d1c" stroke-opacity=".5" stroke-width=".8"/></g>`;
  return s;
}
function orange(cx,cy,r){
  const q=rng(Math.round(cx*7+cy));let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#org)"/>`;
  for(let i=0;i<9;i++){const a=q()*6.28,d=q()*r*.8;s+=`<circle cx="${f1(cx+Math.cos(a)*d)}" cy="${f1(cy+Math.sin(a)*d)}" r=".7" fill="#c9570c" opacity=".5"/>`}
  return s+`<ellipse cx="${f1(cx-r*.35)}" cy="${f1(cy-r*.4)}" rx="${f1(r*.28)}" ry="${f1(r*.18)}" fill="#fff" opacity=".35"/><circle cx="${cx}" cy="${f1(cy-r*.82)}" r="2" fill="#5a7a2a"/><ellipse cx="${f1(cx+r*.35)}" cy="${f1(cy-r*.92)}" rx="${f1(r*.38)}" ry="${f1(r*.17)}" fill="#4c8f2a" transform="rotate(-18 ${f1(cx+r*.35)} ${f1(cy-r*.92)})"/>`;
}
function mamNguQua(cx){
  const q=rng(8),py=168;let s='';
  /* chân đế + đĩa */
  s+=`<ellipse cx="${cx}" cy="197" rx="34" ry="5.5" fill="#9a6d14"/><path d="M${cx-13} 197 C${cx-8} 189 ${cx-12} 182 ${cx-21} 175 L${cx+21} 175 C${cx+12} 182 ${cx+8} 189 ${cx+13} 197Z" fill="url(#gdg)"/><ellipse cx="${cx}" cy="187" rx="11" ry="2.6" fill="#b8861b"/><ellipse cx="${cx}" cy="183" rx="7" ry="1.8" fill="#fbe08a" opacity=".7"/>`;
  s+=`<ellipse cx="${cx}" cy="${py+5}" rx="90" ry="15" fill="#8d5f10"/><ellipse cx="${cx}" cy="${py}" rx="90" ry="15.5" fill="url(#gdg)"/><ellipse cx="${cx}" cy="${py}" rx="80" ry="11.5" fill="#b71c1c"/><ellipse cx="${cx}" cy="${py+1}" rx="70" ry="8.5" fill="#d32f2f" opacity=".85"/>`;
  /* bưởi (sau) */
  s+=`<circle cx="${cx}" cy="124" r="34" fill="url(#pmg)"/><ellipse cx="${cx+6}" cy="${124+22}" rx="26" ry="11" fill="#7b8a17" opacity=".2"/><ellipse cx="${cx-12}" cy="109" rx="11" ry="7" fill="#fff" opacity=".28" transform="rotate(-30 ${cx-12} 109)"/>`;
  for(let i=0;i<14;i++){const a=q()*6.28,d=q()*26;s+=`<circle cx="${f1(cx+Math.cos(a)*d)}" cy="${f1(124+Math.sin(a)*d)}" r=".8" fill="#7d8a1c" opacity=".4"/>`}
  s+=`<ellipse cx="${cx}" cy="90.5" rx="4" ry="2.4" fill="#6b7a1c"/><ellipse cx="${cx+10}" cy="86" rx="11" ry="4.6" fill="#3f8a2e" transform="rotate(-28 ${cx+10} 86)"/><ellipse cx="${cx-8}" cy="86.5" rx="9" ry="3.8" fill="#4c9a37" transform="rotate(24 ${cx-8} 86.5)"/>`;
  /* chuối */
  const bx=cx-56;
  [-30,-14,2,18].forEach((a,i)=>{s+=`<path d="M0 0 C-11 -26 -4 -54 24 -70 C29 -64 27 -59 22 -55 C2 -41 2 -20 9 0Z" fill="url(#bng)" stroke="#b8860b" stroke-width=".9" transform="translate(${bx+i*3} ${py-6}) rotate(${a}) scale(.86)"/><path d="M0 0 C-11 -26 -4 -54 24 -70" stroke="#fff6a8" stroke-opacity=".5" stroke-width="1.4" fill="none" transform="translate(${bx+i*3} ${py-6}) rotate(${a}) scale(.86)"/><circle r="1.8" fill="#5b4510" transform="translate(${bx+i*3} ${py-6}) rotate(${a}) translate(22 -59.5)"/>`});
  s+=`<ellipse cx="${bx+4}" cy="${py-4}" rx="9" ry="6" fill="#6b8e23"/><rect x="${bx-1}" y="${py-14}" width="10" height="9" rx="2" fill="#6b8e23" transform="rotate(8 ${bx+4} ${py-10})"/>`;
  /* mãng cầu */
  const mx=cx+50,my=py-14;
  s+=`<circle cx="${mx}" cy="${my}" r="19" fill="url(#mcg)"/>`;
  for(let i=0;i<22;i++){const a=q()*6.28,d=Math.sqrt(q())*15;s+=`<path d="M${f1(mx+Math.cos(a)*d-3.4)} ${f1(my+Math.sin(a)*d)} q3.4 -3.6 6.8 0" fill="none" stroke="#3d7a1a" stroke-width="1"/>`}
  s+=`<ellipse cx="${mx-6}" cy="${my-8}" rx="5" ry="3" fill="#fff" opacity=".25"/><circle cx="${mx+1}" cy="${my-19}" r="2" fill="#5a7a2a"/>`;
  /* xoài */
  s+=`<g transform="translate(${cx-22} ${py-12}) rotate(-24)"><path d="M0 -19 C17 -21 27 -2 16 14 C6 26 -15 24 -21 8 C-25 -8 -13 -17 0 -19Z" fill="url(#mxg)" stroke="#c46a14" stroke-width=".6"/><ellipse cx="-8" cy="-8" rx="6" ry="3.2" fill="#fff" opacity=".3"/></g><ellipse cx="${cx-14}" cy="${py-32}" rx="7" ry="3" fill="#4c8f2a" transform="rotate(-34 ${cx-14} ${py-32})"/>`;
  /* cam */
  s+=orange(cx+26,py-4,13)+orange(cx+68,py-1,11.5)+orange(cx-4,py+1,12.5);
  /* mép đĩa phía trước che chân quả */
  s+=`<path d="M${cx-90} ${py} A90 15.5 0 0 0 ${cx+90} ${py}" fill="none" stroke="url(#gdg)" stroke-width="5"/><path d="M${cx-79} ${py+1} A79 11 0 0 0 ${cx+79} ${py+1} L${cx+79} ${py-2} A79 11 0 0 1 ${cx-79} ${py-2}Z" fill="#b71c1c"/>`;
  return s;
}
function banhFlat(x,y,w,t,rot){
  const d=t*.9,cx=x+w/2,cy=y+w/2,r=w*.31;
  const dm=(k)=>`${cx},${f1(cy-r*k)} ${f1(cx+r*k)},${cy} ${cx},${f1(cy+r*k)} ${f1(cx-r*k)},${cy}`;
  let s=`<g transform="rotate(${rot} ${f1(x+w/2)} ${y+w})">
  <polygon points="${x+w},${y} ${f1(x+w+d)},${f1(y-t)} ${f1(x+w+d)},${f1(y-t+w)} ${x+w},${y+w}" fill="#3f9a4a"/>
  <polygon points="${x},${y} ${f1(x+d)},${f1(y-t)} ${f1(x+w+d)},${f1(y-t)} ${x+w},${y}" fill="#a9e69c"/>
  <rect x="${x}" y="${y}" width="${w}" height="${w}" rx="3" fill="#72c66b"/>
  <rect x="${x}" y="${y}" width="${w}" height="${w*.34}" rx="3" fill="#86d47c" opacity=".55"/>`;
  for(let i=1;i<6;i++)s+=`<line x1="${x+3}" y1="${f1(y+i*w/6)}" x2="${x+w-3}" y2="${f1(y+i*w/6)}" stroke="#4fa955" stroke-opacity=".35" stroke-width=".9"/>`;
  s+=`<polygon points="${dm(1.18)}" fill="#d62828" stroke="#f6c453" stroke-width="1.7"/><polygon points="${dm(.82)}" fill="none" stroke="#f6c453" stroke-width=".8"/><polygon points="${dm(.46)}" fill="none" stroke="#f6c453" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="1.6" fill="#f6c453"/>`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="3" fill="none" stroke="#2f7d3a" stroke-opacity=".5" stroke-width=".8"/></g>`;
  return s;
}
function ingot(x,y,sc){
  return `<g transform="translate(${x} ${y}) scale(${sc})"><polygon points="-11,5 11,5 17,-6 -17,-6" fill="#e0a021"/><polygon points="-11,5 -4,5 -8,-6 -17,-6" fill="#f4bd3a" opacity=".7"/><ellipse cx="0" cy="-6" rx="17" ry="4.4" fill="#ffe27a"/><ellipse cx="0" cy="-6" rx="10" ry="2.4" fill="#f1b92e"/></g>`;
}
function coinStack(x,y,n){
  let s='';for(let i=0;i<n;i++){const cy=y-i*3.8,cx=x+(i%2?1.8:-1.4);s+=`<ellipse cx="${f1(cx)}" cy="${f1(cy+2.2)}" rx="11" ry="4.2" fill="#c68a12"/><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="11" ry="4.2" fill="#f4bf3b" stroke="#c68a12" stroke-width=".6"/>`}
  const cy=y-(n-1)*3.8;
  return s+`<ellipse cx="${x}" cy="${f1(cy)}" rx="8" ry="2.9" fill="none" stroke="#c68a12" stroke-width=".6"/><rect x="${x-2}" y="${f1(cy-1)}" width="4" height="2" fill="#a06f0c"/>`;
}
function flatCoin(x,y){
  return `<ellipse cx="${x}" cy="${y+1.8}" rx="10" ry="3.6" fill="#c68a12"/><ellipse cx="${x}" cy="${y}" rx="10" ry="3.6" fill="#f4bf3b" stroke="#c68a12" stroke-width=".6"/><rect x="${x-1.8}" y="${y-.9}" width="3.6" height="1.8" fill="#a06f0c"/>`;
}
function mandarin(cx,cy,r){
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f58220"/><ellipse cx="${cx}" cy="${f1(cy+r*.5)}" rx="${f1(r*.85)}" ry="${f1(r*.5)}" fill="#e2650e" opacity=".55"/><ellipse cx="${f1(cx-r*.35)}" cy="${f1(cy-r*.4)}" rx="${f1(r*.3)}" ry="${f1(r*.18)}" fill="#ffc27a" transform="rotate(-30 ${f1(cx-r*.35)} ${f1(cy-r*.4)})"/><ellipse cx="${f1(cx-r*.34)}" cy="${f1(cy-r*.78)}" rx="${f1(r*.34)}" ry="${f1(r*.16)}" fill="#3d9a38" transform="rotate(-22 ${f1(cx-r*.34)} ${f1(cy-r*.78)})"/><ellipse cx="${f1(cx+r*.34)}" cy="${f1(cy-r*.78)}" rx="${f1(r*.34)}" ry="${f1(r*.16)}" fill="#2f8a30" transform="rotate(22 ${f1(cx+r*.34)} ${f1(cy-r*.78)})"/><circle cx="${cx}" cy="${f1(cy-r*.74)}" r="1.7" fill="#2a7a2a"/>`;
}
function tetVase(){
  let s=`<path d="M302 122 h16 q2 8 -1 13 c13 9 17 32 11 54 q-3 6 -10 6 h-18 q-7 0 -10 -6 c-6 -22 -2 -45 11 -54 q-3 -5 -1 -13Z" fill="#d42a2a"/><path d="M297 142 c-6 14 -7 30 -4 44" stroke="#f06060" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/><rect x="301" y="121" width="18" height="3.4" rx="1.4" fill="#f6c453"/>`;
  for(let i=0;i<5;i++){s+=`<path d="M${296+i*4} 150 q2 -3 4 0" stroke="#f6c453" stroke-width=".9" fill="none"/>`}
  s+=`<circle cx="310" cy="166" r="10.5" fill="#d42a2a" stroke="#f6c453" stroke-width="1.4"/><text x="310" y="169.2" text-anchor="middle" font-size="9" font-weight="700" font-family="Georgia,serif" font-style="italic" fill="#f6c453">Tết</text>`;
  s+=`<path d="M296 186 q14 4 28 0" stroke="#f6c453" stroke-width="1.2" fill="none"/>`;
  /* cành mai */
  const br='#6b3a22';
  s+=`<g fill="none" stroke="${br}" stroke-linecap="round"><path d="M310 124 C306 100 313 72 306 36" stroke-width="2.6"/><path d="M308 102 C298 92 290 82 283 70" stroke-width="1.8"/><path d="M309 82 C321 72 327 60 332 46" stroke-width="1.8"/><path d="M306 62 C298 54 293 46 291 34" stroke-width="1.5"/><path d="M311 108 C320 104 326 100 332 92" stroke-width="1.4"/></g>`;
  [[306,38,6],[291,35,5.4],[333,46,5.6],[283,70,5.8],[307,66,6.2],[300,84,6],[322,72,5.6],[312,98,6.4],[326,98,5.4],[298,104,6],[309,118,6.2],[316,86,5.2],[294,56,5],[318,56,5.4]].forEach((f,i)=>{s+=mai(f[0],f[1],f[2],i*23)});
  [[302,28],[328,38],[286,56],[334,84]].forEach(b=>{s+=`<ellipse cx="${b[0]}" cy="${b[1]}" rx="2.2" ry="3" fill="#f2b81c"/>`});
  return s;
}
function mamFlat(cx){
  let s='';
  /* mâm tre đan */
  s+=`<ellipse cx="${cx}" cy="196" rx="88" ry="5" fill="#000" opacity=".22"/><ellipse cx="${cx}" cy="186" rx="84" ry="16" fill="#c59a52"/><ellipse cx="${cx}" cy="183" rx="84" ry="16" fill="#e8c47e"/><ellipse cx="${cx}" cy="182" rx="74" ry="11.5" fill="#f3d79a"/>`;
  for(let i=0;i<22;i++){const a=i*PI/11;s+=`<line x1="${f1(cx+Math.cos(a)*14)}" y1="${f1(182+Math.sin(a)*3.4)}" x2="${f1(cx+Math.cos(a)*74)}" y2="${f1(182+Math.sin(a)*11.5)}" stroke="#d7b268" stroke-width=".8" opacity=".7"/>`}
  /* dưa hấu */
  const wx=cx-30,wy=130;
  s+=`<circle cx="${wx}" cy="${wy}" r="30" fill="#3e9c4b"/>`;
  [-18,-8,3,13].forEach(o=>{s+=`<path d="M${wx+o*.5} ${wy-29} C${wx+o*1.9} ${wy-12} ${wx+o*1.9} ${wy+12} ${wx+o*.5} ${wy+29}" stroke="#2d7d3a" stroke-width="4" fill="none" opacity=".75"/>`});
  s+=`<path d="M${wx-28} ${wy-6} C${wx-30} ${wy+14} ${wx-24} ${wy+22} ${wx-18} ${wy+26} C${wx-15} ${wy+10} ${wx-15} ${wy-6} ${wx-18} ${wy-18}Z" fill="#e8f4c8"/><path d="M${wx-26} ${wy-4} C${wx-27} ${wy+12} ${wx-23} ${wy+19} ${wx-19} ${wy+22} C${wx-17} ${wy+9} ${wx-17} ${wy-4} ${wx-19} ${wy-14}Z" fill="#e53935"/>`;
  s+=`<path d="M${wx+2} ${wy-30} q-2 -8 4 -9" stroke="#6b5a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  /* bưởi */
  const px=cx+14,py=126;
  s+=`<circle cx="${px}" cy="${py}" r="27" fill="#f6cf45"/><path d="M${px-20} ${py+18} C${px} ${py+34} ${px+22} ${py+22} ${px+26} ${py+6} C${px+20} ${py+22} ${px} ${py+26} ${px-20} ${py+18}Z" fill="#e5b524" opacity=".85"/><ellipse cx="${px-10}" cy="${py-10}" rx="9" ry="5.5" fill="#fff0a0" opacity=".6" transform="rotate(-32 ${px-10} ${py-10})"/><path d="M${px} ${py-26} q0 -8 4 -10" stroke="#7a5a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="${px+11}" cy="${py-32}" rx="11" ry="4.6" fill="#4ca33a" transform="rotate(-18 ${px+11} ${py-32})"/>`;
  /* chuối xanh */
  [[0,178],[1,167],[2,156]].forEach(([i,yy])=>{const x=cx-82+i*5;
    s+=`<path d="M${x} ${yy} C${x+6} ${yy-13} ${x+30} ${yy-24} ${x+58} ${yy-22} L${x+62} ${yy-14} C${x+38} ${yy-11} ${x+16} ${yy-3} ${x+4} ${yy+8}Z" fill="#a8d44f" stroke="#86b83a" stroke-width=".8"/><path d="M${x+6} ${yy-4} C${x+18} ${yy-14} ${x+36} ${yy-19} ${x+54} ${yy-19}" stroke="#d6ef8e" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="${x+1}" cy="${yy+1}" r="1.7" fill="#5a4a14"/>`});
  s+=`<rect x="${cx-24}" y="132" width="10" height="26" rx="3" fill="#7d8f2c" transform="rotate(10 ${cx-19} 145)"/>`;
  /* thanh long (nguyên quả phía sau) */
  const dx=cx+62,dy=142;
  for(let a=-170;a<=-5;a+=26){const r1=a*PI/180,r2=(a-9)*PI/180,r3=(a+9)*PI/180;s+=`<polygon points="${f1(dx+Math.cos(r2)*17)},${f1(dy+Math.sin(r2)*21)} ${f1(dx+Math.cos(r1)*33)},${f1(dy+Math.sin(r1)*38)} ${f1(dx+Math.cos(r3)*17)},${f1(dy+Math.sin(r3)*21)}" fill="#7ac143"/>`}
  s+=`<ellipse cx="${dx}" cy="${dy}" rx="19" ry="23" fill="#e8337f" transform="rotate(14 ${dx} ${dy})"/><ellipse cx="${dx-6}" cy="${dy-8}" rx="5" ry="9" fill="#ff7bb0" opacity=".55" transform="rotate(14 ${dx-6} ${dy-8})"/>`;
  /* quýt */
  [[cx-6,158,12],[cx+16,160,12],[cx-26,170,13],[cx-2,172,13.5],[cx+24,172,13]].forEach(m=>{s+=mandarin(m[0],m[1],m[2])});
  /* thanh long cắt đôi */
  const hx=cx+58,hy=170;
  s+=`<ellipse cx="${hx}" cy="${hy}" rx="25" ry="16" fill="#fff" stroke="#e8337f" stroke-width="4.6" transform="rotate(-18 ${hx} ${hy})"/>`;
  const q=rng(5);for(let i=0;i<26;i++){const a=q()*6.28,d=Math.sqrt(q())*.85;s+=`<circle cx="${f1(hx+Math.cos(a)*d*19)}" cy="${f1(hy+Math.sin(a)*d*11)}" r=".8" fill="#222" transform="rotate(-18 ${hx} ${hy})"/>`}
  /* thành mâm phía trước */
  s+=`<path d="M${cx-84} 184 A84 16 0 0 0 ${cx+84} 184" fill="none" stroke="#c59a52" stroke-width="6"/><path d="M${cx-84} 182 A84 16 0 0 0 ${cx+84} 182" fill="none" stroke="#e8c47e" stroke-width="3.4"/>`;
  for(let i=0;i<12;i++){const a=(.08+i*.074)*PI,xx=cx-Math.cos(a)*80,yy=184+Math.sin(a)*15;s+=`<line x1="${f1(xx-1)}" y1="${f1(yy-2)}" x2="${f1(xx+1)}" y2="${f1(yy+3)}" stroke="#b58840" stroke-width=".9" opacity=".7"/>`}
  /* thẻ đỏ */
  s+=`<rect x="${cx-40}" y="184" width="30" height="17" rx="1.6" fill="#d62828" stroke="#f6c453" stroke-width="1.1"/><rect x="${cx-37}" y="187" width="24" height="11" rx="1" fill="none" stroke="#f6c453" stroke-width=".7" opacity=".8"/>`;
  /* bao lì xì */
  [[cx+60,198,20],[cx+76,201,28]].forEach(e=>{s+=`<g transform="translate(${e[0]} ${e[1]}) rotate(${e[2]})"><rect x="-20" y="-9" width="40" height="19" rx="1.6" fill="#d62828" stroke="#a81818" stroke-width=".7"/><circle cx="-10" cy="1" r="4.2" fill="#f6c453"/><circle cx="2" cy="1" r="4.2" fill="#f6c453"/><circle cx="14" cy="1" r="4.2" fill="#f6c453"/></g>`});
  /* cánh hoa rơi */
  [[cx-92,204,12],[cx-108,198,-20],[cx+92,200,30],[cx-62,208,8]].forEach(p=>{s+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="5" ry="2.6" fill="#ffd21f" stroke="#e8a800" stroke-width=".5" transform="rotate(${p[2]} ${p[0]} ${p[1]})"/>`});
  return s;
}
function tetRight(){return '<img src="tet-table.webp" alt="" style="width:100%;height:auto;display:block;filter:drop-shadow(0 6px 8px rgba(80,30,10,.28))">'}

/* ---------- Việt Nam: các hình vẽ ---------- */
/* ===== TRỐNG ĐỒNG (màu đồng, nhiều họa tiết Đông Sơn) ===== */
function drum(){return '<img src="vn-drum.svg" alt="" style="width:100%;height:auto;display:block">'}
/* ===== CÒ TRẮNG ===== */
function co(i){
  const d=-(i%4)*.16,SX=66,SY=40;
  const wing=(far)=>{
    let o='';const fill=far?'#dbe4ee':'#ffffff',st=far?'#9fb1c4':'#a9bacd';
    for(let k=0;k<9;k++){const bx=SX-20-k*2.4,by=SY-1+k*.35,an=(152+k*7)*PI/180,L=30+(4-Math.abs(k-4))*2.4,w=4.2,ca=Math.cos(an),sa=Math.sin(an);
      o+=`<path d="M${f1(bx)} ${f1(by)} Q${f1(bx+ca*L*.5-sa*w)} ${f1(by+sa*L*.5+ca*w)} ${f1(bx+ca*L)} ${f1(by+sa*L)} Q${f1(bx+ca*L*.5+sa*w)} ${f1(by+sa*L*.5-ca*w)} ${f1(bx)} ${f1(by)}Z" fill="${fill}" stroke="${st}" stroke-width=".7"/>`}
    for(let k=0;k<7;k++){const bx=SX-6-k*3.4,by=SY-3,an=(178+k*4)*PI/180,L=15,ca=Math.cos(an),sa=Math.sin(an),w=3.6;
      o+=`<path d="M${f1(bx)} ${f1(by)} Q${f1(bx+ca*L*.5-sa*w)} ${f1(by+sa*L*.5+ca*w)} ${f1(bx+ca*L)} ${f1(by+sa*L-1)} Q${f1(bx+ca*L*.5+sa*w)} ${f1(by+sa*L*.5-ca*w)} ${f1(bx)} ${f1(by)}Z" fill="${fill}" stroke="${st}" stroke-width=".6"/>`}
    o+=`<path d="M${SX} ${SY-4} C${SX-12} ${SY-12} ${SX-30} ${SY-11} ${SX-42} ${SY-4} C${SX-30} ${SY+3} ${SX-12} ${SY+6} ${SX} ${SY+4}Z" fill="${fill}" stroke="${st}" stroke-width=".8"/><path d="M${SX-4} ${SY-1} C${SX-16} ${SY-6} ${SX-28} ${SY-5} ${SX-38} ${SY-3}" stroke="${st}" stroke-width=".7" fill="none"/>`;
    return `<g class="wing" style="animation-delay:${far?d-.07:d}s">${o}</g>`;
  };
  return `<svg viewBox="-26 0 190 90" xmlns="http://www.w3.org/2000/svg">
  ${wing(true)}
  <path d="M46 49 L-8 60 M-8 60 l-7 -3 M-8 60 l-8 1 M-8 60 l-6 5" stroke="#3b3b3b" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M52 51 L4 66 M4 66 l-7 -2 M4 66 l-8 3 M4 66 l-4 6" stroke="#3b3b3b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M40 46 L18 44 M40 45 L16 49 M41 47 L20 54" stroke="#aebfd0" stroke-width="3.4" stroke-linecap="round"/><path d="M40 46 L18 44 M40 45 L16 49 M41 47 L20 54" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M62 36 C52 31 40 32 28 38 M64 38 C52 36 42 38 32 44" stroke="#c4d1de" stroke-width="1.1" fill="none"/>
  <path d="M36 46 C44 35 72 31 92 37 C103 41 101 50 90 52 C72 56 47 54 36 46Z" fill="#fff" stroke="#a9bacd" stroke-width="1"/><path d="M46 51 C62 56 82 56 92 51 C80 58 58 58 46 51Z" fill="#d5dfea"/>
  <path d="M90 39 C101 39 101 27 109 27 C117 27 117 21 126 21" stroke="#a9bacd" stroke-width="8.4" fill="none" stroke-linecap="round"/><path d="M90 39 C101 39 101 27 109 27 C117 27 117 21 126 21" stroke="#fff" stroke-width="6.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="128.5" cy="20" rx="6.8" ry="4.6" fill="#fff" stroke="#a9bacd" stroke-width="1"/><circle cx="130.4" cy="18.8" r="1.5" fill="#1b1b1b"/><circle cx="130.8" cy="18.4" r=".5" fill="#fff"/><path d="M134 19.2 L138 20" stroke="#6b6b2a" stroke-width="1"/>
  <path d="M134.6 18.2 L160 22.4 L134.6 23.6Z" fill="#f2b82f" stroke="#c98a12" stroke-width=".8" stroke-linejoin="round"/><path d="M134.6 20.6 L155 22.1" stroke="#c98a12" stroke-width=".6"/>
  ${wing(false)}</svg>`;
}
function vnFlocks(){
  return `<div class="flock" style="top:13vh;--d:52s;animation-delay:-14s"><div class="cb" style="left:0;top:0;width:150px"><img class="coimg" src="vn-co0.webp" alt=""></div><div class="cb" style="left:-120px;top:46px;width:96px;animation-delay:-.8s"><img class="coimg" src="vn-co2.webp" alt="" style="animation-delay:-.5s"></div></div>`;
}
function vnBunting(){
  const W=CW(),n=Math.max(4,Math.round(W/170)),sw=W/n,sag=20;
  let s=`<svg width="${W}" height="80" viewBox="0 0 ${W} 80" style="overflow:visible">`,w='M0 -2',b='';
  for(let i=0;i<n;i++){const x0=i*sw;w+=` Q${f1(x0+sw/2)} ${2*sag-2} ${f1(x0+sw)} -2`;
    for(let j=1;j<=6;j++){const t=j/7,x=x0+t*sw,y=4*sag*t*(1-t)-2,red=(i*6+j)%2===0;
      b+=`<g class="fl" style="animation-delay:${((i*6+j)%5)*.3}s"><polygon points="${f1(x-10)},${f1(y)} ${f1(x+10)},${f1(y)} ${f1(x)},${f1(y+26)}" fill="${red?'#da251d':'#ffcd00'}"/>${red?`<polygon points="${star5(f1(x),f1(y+9),5.4,2.2)}" fill="#ffcd00"/>`:''}</g>`}}
  return s+`<path d="${w}" fill="none" stroke="#5b4a2a" stroke-width="1.6" opacity=".7"/>${b}</svg>`;
}
function vnField(){
  const W=CW(),r=rng(17);
  let hill=(base,amp,st)=>{let p=`M0 50 L0 ${base}`,x=0;while(x<W){x+=st;p+=` Q${f1(x-st/2)} ${f1(base-amp*(.3+r()))} ${f1(x)} ${f1(base+(r()-.5)*6)}`}return p+` L${W} 50Z`};
  let s=`<svg viewBox="0 0 ${W} 50" preserveAspectRatio="none"><defs><linearGradient id="fgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccc4a"/><stop offset="1" stop-color="#6fa832"/></linearGradient><linearGradient id="fgf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b53a"/><stop offset="1" stop-color="#a8861c"/></linearGradient></defs>
  <path d="${hill(30,10,70)}" fill="url(#fgb)"/><path d="${hill(38,8,54)}" fill="url(#fgf)"/>`;
  for(let g=0;g<3;g++){s+=`<g class="rice" style="animation-delay:${-g*1.1}s">`;
    for(let x=g*3+2;x<W;x+=9){const h=12+r()*16,tx=x+(r()-.3)*6;s+=`<path d="M${f1(x)} 50 Q${f1(x+1)} ${f1(50-h*.6)} ${f1(tx)} ${f1(50-h)}" stroke="#a8861c" stroke-width="1.5" fill="none"/><ellipse cx="${f1(tx)}" cy="${f1(50-h-3)}" rx="1.8" ry="4.4" fill="#e6bd3a" transform="rotate(${f1((r()-.3)*30)} ${f1(tx)} ${f1(50-h)})"/>`}
    s+=`</g>`}
  return s+`</svg>`;
}
/* ===== TRE LÀNG (thật, nhiều, chi tiết) ===== */
function bambooVN(){
  const r=rng(77),W=480,H=580,gy=560;
  let s=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="bsA" x1="0" x2="1"><stop offset="0" stop-color="#6e9c4a"/><stop offset=".3" stop-color="#a9d474"/><stop offset=".65" stop-color="#5f9638"/><stop offset="1" stop-color="#34662a"/></linearGradient>
  <linearGradient id="bsB" x1="0" x2="1"><stop offset="0" stop-color="#8fb77a"/><stop offset=".3" stop-color="#bfe0a2"/><stop offset=".7" stop-color="#7aa86a"/><stop offset="1" stop-color="#4f7f4a"/></linearGradient>
  <linearGradient id="bsC" x1="0" x2="1"><stop offset="0" stop-color="#4f8a35"/><stop offset=".3" stop-color="#86c05a"/><stop offset=".65" stop-color="#3f7a2c"/><stop offset="1" stop-color="#27531f"/></linearGradient></defs>
  <ellipse cx="${W*.45}" cy="${gy+8}" rx="${W*.46}" ry="14" fill="#3a2a10" opacity=".28"/>
  <path d="M0 ${H} L0 ${gy-2} Q60 ${gy-16} 130 ${gy-6} Q220 ${gy-20} 300 ${gy-8} Q390 ${gy-18} ${W} ${gy-4} L${W} ${H}Z" fill="#6b4a22"/><path d="M0 ${gy-2} Q60 ${gy-16} 130 ${gy-6} Q220 ${gy-20} 300 ${gy-8} Q390 ${gy-18} ${W} ${gy-4}" fill="none" stroke="#4b3214" stroke-width="2"/>`;
  const leaf=(x,y,ang,L,w,c)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})"><path d="M0 0 Q${f1(L*.42)} ${f1(-w)} ${f1(L)} 0 Q${f1(L*.42)} ${f1(w*.75)} 0 0Z" fill="${c}"/><path d="M1 0 L${f1(L*.93)} 0" stroke="#e9f6c9" stroke-opacity=".55" stroke-width=".7"/></g>`;
  const spray=(x,y,ang,sc,pal)=>{let o='';const n=4+Math.floor(r()*3);for(let k=0;k<n;k++){const a=ang+(k-(n-1)/2)*(20+r()*6)+(r()-.5)*8;o+=leaf(x,y,a,(36+r()*18)*sc,(6.2+r()*2)*sc,pal[Math.floor(r()*pal.length)])}return o};
  const stalks=[
    {x:70,w:15,h:430,lean:-26,g:'bsB',pal:['#8fbf6a','#7aae58','#a3cf7a']},{x:210,w:14,h:460,lean:18,g:'bsB',pal:['#8fbf6a','#7aae58','#a3cf7a']},{x:330,w:13,h:410,lean:30,g:'bsB',pal:['#8fbf6a','#7aae58','#a3cf7a']},
    {x:36,w:20,h:520,lean:-18,g:'bsA',pal:['#4f9a3a','#66ad45','#3b8531']},{x:150,w:22,h:540,lean:14,g:'bsA',pal:['#4f9a3a','#66ad45','#3b8531']},{x:270,w:20,h:500,lean:-14,g:'bsA',pal:['#4f9a3a','#66ad45','#3b8531']},{x:400,w:18,h:470,lean:20,g:'bsA',pal:['#4f9a3a','#66ad45','#3b8531']},
    {x:100,w:26,h:480,lean:-30,g:'bsC',pal:['#2f7a2c','#3f8e35','#276a26']},{x:330,w:24,h:520,lean:22,g:'bsC',pal:['#2f7a2c','#3f8e35','#276a26']}];
  /* măng non ở gốc */
  const shoot=(x,h)=>`<path d="M${x-9} ${gy+2} Q${x-8} ${gy-h*.6} ${x} ${gy-h} Q${x+8} ${gy-h*.6} ${x+9} ${gy+2}Z" fill="#b59a5a" stroke="#6b5427" stroke-width="1"/><path d="M${x-9} ${gy-h*.3} Q${x} ${gy-h*.3+8} ${x+9} ${gy-h*.3} M${x-7} ${gy-h*.6} Q${x} ${gy-h*.6+7} ${x+7} ${gy-h*.6}" stroke="#7a6230" stroke-width="1" fill="none"/><path d="M${x} ${gy-h} L${x-3} ${gy-h-10} L${x+3} ${gy-h-9}Z" fill="#6f8f3a"/>`;
  stalks.forEach((st,si)=>{
    const dur=(5.4+r()*3.2).toFixed(1),dl=(-r()*5).toFixed(1);
    s+=`<g class="sway" style="animation-duration:${dur}s;animation-delay:${dl}s">`;
    const cx=y=>st.x+st.lean*Math.pow((gy-y)/st.h,2),wd=y=>st.w*(1-.38*(gy-y)/st.h);
    let L='',R='';for(let y=gy;y>=gy-st.h;y-=12){L+=`${f1(cx(y)-wd(y)/2)},${y} `;R=`${f1(cx(y)+wd(y)/2)},${y} `+R}
    s+=`<polygon points="${L}${R}" fill="url(#${st.g})" stroke="#254a1c" stroke-opacity=".55" stroke-width="1"/>`;
    /* sọc sáng + rãnh */
    let hl='',gv='';for(let y=gy;y>=gy-st.h;y-=12){hl+=(hl?'L':'M')+f1(cx(y)-wd(y)*.2)+' '+y;gv+=(gv?'L':'M')+f1(cx(y)+wd(y)*.2)+' '+y}
    s+=`<path d="${hl}" stroke="#fff" stroke-opacity=".32" stroke-width="${f1(st.w*.13)}" fill="none"/><path d="${gv}" stroke="#143a14" stroke-opacity=".28" stroke-width="1.3" fill="none"/>`;
    /* đốt tre */
    let y=gy-34-r()*14,k=0;
    while(y>gy-st.h+16){
      const xc=cx(y),w=wd(y),sp=44+r()*26;
      s+=`<path d="M${f1(xc-w/2-1.2)} ${f1(y)} Q${f1(xc)} ${f1(y+5.5)} ${f1(xc+w/2+1.2)} ${f1(y)} L${f1(xc+w/2+1.2)} ${f1(y+4.4)} Q${f1(xc)} ${f1(y+10)} ${f1(xc-w/2-1.2)} ${f1(y+4.4)}Z" fill="#2f5a22" fill-opacity=".85"/><path d="M${f1(xc-w/2)} ${f1(y-2)} Q${f1(xc)} ${f1(y+3)} ${f1(xc+w/2)} ${f1(y-2)}" stroke="#d6efa8" stroke-opacity=".55" stroke-width="1.1" fill="none"/>`;
      if(y>gy-st.h*.5&&r()>.45)s+=`<path d="M${f1(xc-w/2)} ${f1(y+1)} Q${f1(xc-w*.9)} ${f1(y-14)} ${f1(xc-w*.35)} ${f1(y-26)} Q${f1(xc-w*.1)} ${f1(y-12)} ${f1(xc+w*.1)} ${f1(y+2)}Z" fill="#c9b27a" stroke="#8a7440" stroke-width=".8" opacity=".9"/>`;
      /* cành + lá */
      if(y<gy-st.h*.38&&k%1===0){const side=k%2?1:-1,bl=40+r()*44,ang=-90+side*(46+r()*24),bx=xc+Math.cos(ang*PI/180)*bl,by=y+Math.sin(ang*PI/180)*bl;
        s+=`<path d="M${f1(xc)} ${f1(y)} Q${f1((xc+bx)/2+side*5)} ${f1((y+by)/2-8)} ${f1(bx)} ${f1(by)}" stroke="#4b7a2c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
        s+=spray(bx,by,ang+side*10,1,st.pal)+spray((xc+bx)/2,(y+by)/2-4,ang+side*34,.75,st.pal);
        if(r()>.4){const b2=bl*.7,a2=-90-side*(40+r()*20),x2=xc+Math.cos(a2*PI/180)*b2,y2=y+Math.sin(a2*PI/180)*b2;s+=`<path d="M${f1(xc)} ${f1(y)} L${f1(x2)} ${f1(y2)}" stroke="#4b7a2c" stroke-width="1.8" stroke-linecap="round"/>`+spray(x2,y2,a2,.85,st.pal)}}
      y-=sp;k++}
    /* ngọn */
    const tx=cx(gy-st.h),ty=gy-st.h;s+=spray(tx,ty,-90,1.15,st.pal)+spray(tx,ty+6,-60,.9,st.pal)+spray(tx,ty+6,-120,.9,st.pal);
    s+=`</g>`;
    if(si===4)s+=shoot(190,46)+shoot(232,30);
    if(si===6)s+=shoot(120,38);
  });
  /* cỏ + lá khô dưới gốc */
  for(let i=0;i<70;i++){const x=r()*W,h=10+r()*20,a=(r()-.5)*28;s+=`<path d="M${f1(x)} ${gy+4} q${f1(a*.3)} ${f1(-h*.6)} ${f1(a)} ${f1(-h)}" stroke="${['#5f9a36','#7cb243','#3f7a2a'][i%3]}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
  for(let i=0;i<26;i++){const x=r()*W,y=gy+r()*10;s+=`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="9" ry="2.2" fill="#a88a45" transform="rotate(${f1((r()-.5)*40)} ${f1(x)} ${f1(y)})" opacity=".85"/>`}
  return s+`</svg>`;
}

/* ===== TRÂU + CHÚ BÉ THỔI SÁO ===== */
function buffalo(){
  const leg=(x,y,cls,front)=>`<g class="${cls}"><path d="M${x} ${y} L${x+1} ${y+22} L${x-1.4} ${y+25} L${x+2} ${y+50} L${x+11} ${y+50} L${x+11.4} ${y+25} L${x+13} ${y+2}Z" fill="#454b54" stroke="#262a30" stroke-width="1.4" stroke-linejoin="round"/><path d="M${x+1} ${y+50} L${x+11} ${y+50} L${x+12.4} ${y+58} L${x-.4} ${y+58}Z" fill="#2a2420" stroke="#15110e" stroke-width="1.2"/><path d="M${x+3} ${y+6} Q${x+4} ${y+20} ${x+2.4} ${y+30}" stroke="#7a828c" stroke-opacity=".45" stroke-width="2" fill="none"/></g>`;
  return `<svg viewBox="0 -40 250 210" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="bfb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b626c"/><stop offset=".6" stop-color="#454b54"/><stop offset="1" stop-color="#2f343b"/></linearGradient>
  <linearGradient id="bfh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9e2cf"/><stop offset=".6" stop-color="#bdb396"/><stop offset="1" stop-color="#6d664f"/></linearGradient></defs>
  <ellipse cx="112" cy="166" rx="98" ry="6" fill="#2b3a14" opacity=".28"/>
  ${leg(52,96,'lgB')}${leg(130,96,'lgA')}
  <path d="M46 78 C34 84 30 104 34 128" stroke="#2f343b" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M34 126 q-5 8 -2 18 q5 -2 6 -8 q2 8 6 8 q1 -10 -3 -18Z" fill="#23272c"/>
  <path d="M42 70 C38 46 66 36 104 38 C136 36 158 42 168 56 C176 66 176 86 164 100 C156 108 140 108 120 108 L72 108 C54 106 44 90 42 70Z" fill="url(#bfb)" stroke="#262a30" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M60 100 C84 112 130 112 160 100 C150 110 130 114 104 114 C84 114 66 110 60 100Z" fill="#2c3036" opacity=".7"/>
  <path d="M54 56 C72 46 100 46 128 48 M60 72 C84 64 110 66 140 68 M86 90 q18 4 40 0 M60 52 q10 -4 22 -5" stroke="#7b838d" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M142 48 C170 40 190 52 200 72 C212 76 226 86 230 98 C232 108 222 114 212 110 C204 108 198 102 194 96 C178 90 160 84 150 72Z" fill="url(#bfb)" stroke="#262a30" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M214 92 C224 94 232 100 230 108 C226 116 214 114 208 108Z" fill="#6a6f78" stroke="#262a30" stroke-width="1.4"/><ellipse cx="224" cy="104" rx="2.4" ry="1.6" fill="#15171a"/><path d="M212 110 C216 114 222 114 226 112" stroke="#15171a" stroke-width="1.2" fill="none"/>
  <path d="M170 78 q10 4 20 0 M176 66 q8 3 16 0" stroke="#7b838d" stroke-opacity=".5" stroke-width="1.4" fill="none"/>
  <ellipse cx="200" cy="76" rx="3.4" ry="2.6" fill="#15171a"/><circle cx="201" cy="75.2" r=".9" fill="#fff"/><path d="M194 72 q6 -4 12 -1" stroke="#262a30" stroke-width="1.3" fill="none"/>
  <path d="M170 58 C160 50 148 54 142 62 C152 66 164 66 174 62Z" fill="#454b54" stroke="#262a30" stroke-width="1.4"/><path d="M164 58 C158 56 152 58 148 61" stroke="#c98f8f" stroke-width="1.6" fill="none"/>
  <path d="M184 56 C178 38 156 30 136 38 C150 38 166 44 176 56Z" fill="url(#bfh)" stroke="#6d664f" stroke-width="1.2"/><path d="M180 54 C174 42 160 36 146 38" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" fill="none"/>
  ${leg(60,96,'lgA')}${leg(140,96,'lgB')}
  <path d="M222 106 C214 118 200 122 190 118" stroke="#8a5a2d" stroke-width="1.6" fill="none"/>
  </svg>`;
}

/* ===== SEN ===== */
function lotusBloom(x,y,s,open,id){
  const petal=(a,L,W,g,op)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${f1(s)})" opacity="${op}"><path d="M0 0 C${f1(-W*.62)} ${f1(-L*.2)} ${f1(-W*.72)} ${f1(-L*.78)} 0 ${-L} C${f1(W*.72)} ${f1(-L*.78)} ${f1(W*.62)} ${f1(-L*.2)} 0 0Z" fill="url(#${g})" stroke="#d1507f" stroke-opacity=".6" stroke-width=".9"/><path d="M0 -4 Q${f1(-W*.1)} ${f1(-L*.5)} 0 ${f1(-L*.92)} M${f1(-W*.2)} -8 Q${f1(-W*.4)} ${f1(-L*.45)} ${f1(-W*.12)} ${f1(-L*.84)} M${f1(W*.2)} -8 Q${f1(W*.4)} ${f1(-L*.45)} ${f1(W*.12)} ${f1(-L*.84)}" stroke="#d96a97" stroke-opacity=".42" stroke-width=".8" fill="none"/></g>`;
  let o='';
  if(open){
    [-72,-42,-12,18,48,76].forEach(a=>o+=petal(a,50,22,'lpb',.96));
    [-58,-26,6,34,60].forEach(a=>o+=petal(a,55,24,'lpb',.98));
    [-44,-14,16,44].forEach(a=>o+=petal(a,54,25,'lpg',1));
    /* nhị vàng */
    for(let i=0;i<22;i++){const a=(-62+i*5.6)*PI/180,l=(20+(i%3)*3)*s,x0=x,y0=y-12*s;
      o+=`<path d="M${f1(x0)} ${f1(y0)} L${f1(x0+Math.sin(a)*l)} ${f1(y0-Math.cos(a)*l)}" stroke="#f5c332" stroke-width="${f1(1.2*s)}" stroke-linecap="round"/><circle cx="${f1(x0+Math.sin(a)*l)}" cy="${f1(y0-Math.cos(a)*l)}" r="${f1(1.5*s)}" fill="#fbe27a"/>`}
    /* gương sen */
    o+=`<path d="M${f1(x-9*s)} ${f1(y-14*s)} L${f1(x-7*s)} ${f1(y-26*s)} Q${x} ${f1(y-30*s)} ${f1(x+7*s)} ${f1(y-26*s)} L${f1(x+9*s)} ${f1(y-14*s)}Z" fill="#c9cf4a" stroke="#8a9422" stroke-width="${f1(.9*s)}"/><ellipse cx="${x}" cy="${f1(y-26*s)}" rx="${f1(7.4*s)}" ry="${f1(2.6*s)}" fill="#e4e86a" stroke="#8a9422" stroke-width=".7"/>`;
    [[-3.6,0],[0,0],[3.6,0],[-1.8,1.3],[1.8,1.3]].forEach(p=>o+=`<circle cx="${f1(x+p[0]*s)}" cy="${f1(y-26*s+p[1]*s)}" r="${f1(1*s)}" fill="#7a7a14"/>`);
    [-36,0,36].forEach(a=>o+=petal(a,60,27,'lpg',1));
  }else{
    o+=`<path d="M${f1(x-9*s)} ${y} Q${f1(x-14*s)} ${f1(y-26*s)} ${x} ${f1(y-50*s)} Q${f1(x+14*s)} ${f1(y-26*s)} ${f1(x+9*s)} ${y}Z" fill="url(#lpb)" stroke="#d1507f" stroke-opacity=".6" stroke-width=".9"/>`;
    [-12,12,0].forEach(a=>o+=petal(a,46,16,'lpg',1));
    o+=`<path d="M${x} ${f1(y-4*s)} Q${f1(x-3*s)} ${f1(y-26*s)} ${x} ${f1(y-46*s)}" stroke="#d96a97" stroke-opacity=".5" stroke-width=".8" fill="none"/>`;
  }
  return o;
}
function lotus(x,y,s,open,base=226){
  const sw=(-(x%7)*.4).toFixed(1);
  let o=`<g class="sway" style="animation-delay:${sw}s;animation-duration:${(5+(x%5)*.5).toFixed(1)}s"><path d="M${x} ${y} C${x+10} ${y+(base-y)*.35} ${x-10} ${y+(base-y)*.7} ${x+3} ${base}" stroke="#2d6a3a" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M${x} ${y} C${x+10} ${y+(base-y)*.35} ${x-10} ${y+(base-y)*.7} ${x+3} ${base}" stroke="#6fbf6a" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="26 5" stroke-opacity=".75"/>`;
  for(let i=1;i<9;i++){const yy=y+(base-y)*i/9.5;o+=`<circle cx="${f1(x+(i%2?-2.4:2.4)+ (i%3)*.8)}" cy="${f1(yy)}" r=".85" fill="#1f4a2a"/>`}
  o+=lotusBloom(x,y,s,open)+`</g>`;
  return o;
}
function pad(cx,cy,rx){
  const ry=rx*.27,N=56;let p='';
  for(let i=0;i<=N;i++){const a=i*2*PI/N,rr=1+.035*Math.sin(a*7+cx)+.02*Math.sin(a*13);p+=(i?'L':'M')+f1(cx+Math.cos(a)*rx*rr)+' '+f1(cy+Math.sin(a)*ry*rr)}
  let o=`<ellipse cx="${cx+3}" cy="${cy+4}" rx="${f1(rx*1.03)}" ry="${f1(ry*1.1)}" fill="#154a3c" opacity=".35"/><path d="${p}Z" fill="url(#pdg)" stroke="#276f43" stroke-width="1.2"/>`;
  for(let i=0;i<18;i++){const a=i*2*PI/18+.2;o+=`<path d="M${cx} ${cy} Q${f1(cx+Math.cos(a)*rx*.5)} ${f1(cy+Math.sin(a)*ry*.5+Math.sin(a)*2)} ${f1(cx+Math.cos(a)*rx*.96)} ${f1(cy+Math.sin(a)*ry*.96)}" stroke="#1f6b3c" stroke-opacity=".5" stroke-width=".9" fill="none"/><path d="M${f1(cx+Math.cos(a)*rx*.04)} ${f1(cy+Math.sin(a)*ry*.04-.6)} Q${f1(cx+Math.cos(a)*rx*.5)} ${f1(cy+Math.sin(a)*ry*.5-1)} ${f1(cx+Math.cos(a)*rx*.9)} ${f1(cy+Math.sin(a)*ry*.9-.8)}" stroke="#c7f0b4" stroke-opacity=".35" stroke-width=".7" fill="none"/>`}
  o+=`<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx*.07)}" ry="${f1(ry*.1)}" fill="#d6f2b0"/><ellipse cx="${f1(cx+rx*.3)}" cy="${f1(cy-ry*.15)}" rx="3.4" ry="1.7" fill="#fff" fill-opacity=".8"/><ellipse cx="${f1(cx-rx*.35)}" cy="${f1(cy+ry*.2)}" rx="2.4" ry="1.2" fill="#fff" fill-opacity=".7"/>`;
  return o;
}
function standLeaf(x,y,r,base){
  let o=`<path d="M${x} ${y+r*.7} C${x+8} ${y+(base-y)*.4} ${x-8} ${y+(base-y)*.75} ${x+2} ${base}" stroke="#2d6a3a" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  o+=`<path d="M${x-r} ${y} C${x-r} ${f1(y+r*.95)} ${x-5} ${f1(y+r*1.05)} ${x} ${f1(y+r*.78)} C${x+5} ${f1(y+r*1.05)} ${x+r} ${f1(y+r*.95)} ${x+r} ${y}Z" fill="#3b8a5c" stroke="#215a3a" stroke-width="1.2"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r*.3)}" fill="url(#pdg)" stroke="#276f43" stroke-width="1.2"/>`;
  for(let i=0;i<14;i++){const a=i*2*PI/14;o+=`<path d="M${x} ${f1(y+r*.05)} L${f1(x+Math.cos(a)*r*.95)} ${f1(y+Math.sin(a)*r*.28)}" stroke="#1f6b3c" stroke-opacity=".5" stroke-width=".8"/>`}
  return o+`<ellipse cx="${f1(x+r*.3)}" cy="${f1(y-r*.06)}" rx="2.6" ry="1.3" fill="#fff" fill-opacity=".8"/>`;
}
function dragonfly(x,y){
  return `<g class="sway" style="animation-duration:2.2s"><g transform="translate(${x} ${y}) rotate(-14)"><path d="M0 0 L26 0" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round"/><path d="M26 0 L40 1" stroke="#7a1f16" stroke-width="1.6" stroke-linecap="round"/><circle cx="-2" cy="0" r="2.6" fill="#a82a1e"/><circle cx="-3" cy="-1" r="1.1" fill="#1b1b1b"/>
  <ellipse cx="6" cy="-7" rx="10" ry="2.6" fill="#dff1f7" fill-opacity=".7" stroke="#8ab4c4" stroke-width=".6" transform="rotate(-14 6 -7)"/><ellipse cx="10" cy="-6" rx="10" ry="2.4" fill="#dff1f7" fill-opacity=".6" stroke="#8ab4c4" stroke-width=".6" transform="rotate(8 10 -6)"/><ellipse cx="6" cy="7" rx="10" ry="2.6" fill="#dff1f7" fill-opacity=".7" stroke="#8ab4c4" stroke-width=".6" transform="rotate(14 6 7)"/><ellipse cx="10" cy="6" rx="10" ry="2.4" fill="#dff1f7" fill-opacity=".6" stroke="#8ab4c4" stroke-width=".6" transform="rotate(-8 10 6)"/></g></g>`;
}
function vnRight(){
  const P=Math.PI,F=v=>v.toFixed(1);
  const petal=(L,W,a,g)=>{let v='';for(let k=-3;k<=3;k++){const t=k/3.4;v+=`M0 -2 Q${F(W*t*.75)} ${F(-L*.5)} ${F(W*t*.32)} ${F(-L*.93)} `}
    return `<g transform="rotate(${a})"><path d="M0 0 C${F(-W*.7)} ${F(-L*.2)} ${F(-W*.7)} ${F(-L*.72)} 0 ${-L} C${F(W*.7)} ${F(-L*.72)} ${F(W*.7)} ${F(-L*.2)} 0 0Z" fill="url(#${g})" stroke="#c42a55" stroke-opacity=".45" stroke-width=".7"/><path d="${v}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".45"/></g>`};
  const bloom=(x,y,s,sw)=>{let o=`<g class="sway" style="animation-duration:${(6+sw).toFixed(1)}s;animation-delay:${-sw}s"><g transform="translate(${x} ${y}) scale(${s})">`;
    [-78,-52,52,78].forEach(a=>o+=petal(44,20,a,'lpB'));
    [-60,-30,30,60].forEach(a=>o+=petal(50,23,a,'lpA'));
    o+=`<ellipse cx="0" cy="-14" rx="13" ry="6" fill="#ffd36b"/>`;
    for(let i=0;i<20;i++){const a=(-70+i*7.4)*P/180,l=13+(i%2)*3;o+=`<path d="M0 -12 L${F(Math.sin(a)*l)} ${F(-12-Math.cos(a)*l*.7)}" stroke="#f2b630" stroke-width=".9"/><circle cx="${F(Math.sin(a)*l)}" cy="${F(-12-Math.cos(a)*l*.7)}" r="1.2" fill="#ffe27a"/>`}
    o+=`<path d="M-8 -16 L-6 -24 Q0 -27 6 -24 L8 -16Z" fill="#c6d04a" stroke="#8a9422" stroke-width=".7"/><ellipse cx="0" cy="-24" rx="6.2" ry="2.2" fill="#e2e66e"/>`;
    [-18,0,18].forEach(a=>o+=petal(54,25,a,'lpA'));
    return o+`</g></g>`};
  const bud=(x,y,s,sw)=>`<g class="sway" style="animation-duration:${(5+sw).toFixed(1)}s;animation-delay:${-sw}s"><g transform="translate(${x} ${y}) scale(${s})">${petal(46,18,-14,'lpB')}${petal(46,18,14,'lpB')}${petal(50,20,0,'lpA')}</g></g>`;
  const stem=(x,y,b)=>`<path d="M${x} ${y} C${x+6} ${y+(b-y)*.4} ${x-6} ${y+(b-y)*.7} ${x+1} ${b}" stroke="#2f6b3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const leaf=(cx,cy,rx,ry,rot)=>{let o=`<g transform="translate(${cx} ${cy}) rotate(${rot})"><path d="`;const N=60;
    for(let i=0;i<=N;i++){const a=i*2*P/N,r=1+.05*Math.sin(a*9);o+=(i?'L':'M')+F(Math.cos(a)*rx*r)+' '+F(Math.sin(a)*ry*r)}
    o+=`Z" fill="url(#lfG)" stroke="#23703c" stroke-width="1"/>`;
    for(let i=0;i<16;i++){const a=i*2*P/16;o+=`<path d="M0 0 Q${F(Math.cos(a)*rx*.5)} ${F(Math.sin(a)*ry*.5+2)} ${F(Math.cos(a)*rx*.94)} ${F(Math.sin(a)*ry*.94)}" stroke="#d8f5b8" stroke-opacity=".6" stroke-width=".7" fill="none"/>`}
    return o+`<circle r="3" fill="#b5dd7a"/></g>`};
  let s=`<svg viewBox="0 0 360 260" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="lpA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3274d"/><stop offset=".35" stop-color="#f0588a"/><stop offset=".75" stop-color="#fba9c8"/><stop offset="1" stop-color="#ffd59b"/></linearGradient>
  <linearGradient id="lpB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d81f45"/><stop offset=".45" stop-color="#ea5687"/><stop offset="1" stop-color="#ffc1a0"/></linearGradient>
  <radialGradient id="lfG" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#2f8a45"/><stop offset=".6" stop-color="#55b061"/><stop offset="1" stop-color="#8fd27a"/></radialGradient>
  <linearGradient id="lwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8cf"/><stop offset="1" stop-color="#4a98a0"/></linearGradient></defs>
  <ellipse cx="180" cy="242" rx="178" ry="18" fill="url(#lwg)" opacity=".9"/><ellipse cx="180" cy="242" rx="130" ry="11" fill="none" stroke="#fff" stroke-opacity=".45"/>`;
  /* lá đứng phía sau (lắc lư chậm) */
  const sLeaf=(x,y,rx,ry,rot,d)=>`<g class="sway" style="animation-duration:${(6.5+d).toFixed(1)}s;animation-delay:${-d}s">${stem(x,y,240)}${leaf(x,y,rx,ry,rot)}</g>`;
  s+=sLeaf(20,176,26,9,-8,.4)+sLeaf(150,168,34,11,6,1.3)+sLeaf(212,176,30,10,-5,2.2)+sLeaf(338,172,26,9,7,.9)+sLeaf(88,188,30,10,4,3.1)+sLeaf(282,186,30,10,-6,1.8);
  /* hoa nở + nụ, mỗi bông có cuống riêng và lắc lư lệch nhịp */
  const B=[[42,116,.76,0],[112,92,.92,1.1],[190,70,1.04,2.3],[266,94,.92,.6],[318,118,.76,1.7]];
  const U=[[74,150,.66,.8],[152,132,.7,2.6],[230,138,.7,1.4],[300,154,.64,.3]];
  const grp=(x,y,inner,d)=>`<g class="sway" style="animation-duration:${(4.6+d).toFixed(1)}s;animation-delay:${-d}s">${stem(x,y,240)}${inner}</g>`;
  U.forEach(u=>s+=grp(u[0],u[1],bud(...u).replace(/class="sway"[^>]*>/,'>'),u[3]));
  B.forEach(b=>s+=grp(b[0],b[1],bloom(...b).replace(/class="sway"[^>]*>/,'>'),b[3]));
  /* lá nổi */
  s+=leaf(22,238,30,7,0)+leaf(92,242,38,8,0)+leaf(176,244,34,8,0)+leaf(254,242,38,8,0)+leaf(334,238,30,7,0);
  return s+`</svg>`;
}

function kite(c1,c2,id){
  return `<svg viewBox="0 0 80 240" xmlns="http://www.w3.org/2000/svg" style="overflow:visible"><path d="M40 0 L74 34 L40 96 L6 34Z" fill="${c1}"/><path d="M40 0 L74 34 L40 96Z" fill="${c2}"/><path d="M40 0V96M6 34H74" stroke="#7a5a2a" stroke-width="1.3"/><path d="M40 96 C28 120 52 140 38 162 C28 182 50 196 40 220" stroke="#7a5a2a" fill="none" stroke-width="1.3"/>
  <path d="M33 112 l7 -3 l1 7z M46 138 l-7 -3 l-1 8z M33 166 l7 -3 l1 7z M45 194 l-7 -3 l-1 8z" fill="${c1}"/></svg>`;
}
function vnKites(){
  return `<div class="kite" style="right:7%;top:92px;width:84px">${kite('#da251d','#ffcd00')}</div><div class="kite" style="left:11%;top:150px;width:62px;animation-delay:-2s">${kite('#2b8ccf','#fff3c4')}</div><div class="kite" style="right:24%;top:210px;width:44px;animation-delay:-3.4s">${kite('#ff8f00','#ffe082')}</div>`;
}


/* ===== khung trang trí + hiệu ứng rơi cho app ===== */
const CW=()=>{const r=document.getElementById('holf')||document.getElementById('hol');return r?Math.max(200,r.clientWidth||innerWidth):innerWidth};
let root=null,built=false,cv=null,g=null,W=0,H=0,DPR=1,theme='none',items=[],parts=[],last=0,running=false,wind=0,windT=0,bw=0;
const S={fx:true,dc:true,dn:1};
const WEAK=((navigator.hardwareConcurrency||8)<=4)||((navigator.deviceMemory||8)<=4);
const ASSET=(typeof QLHOL_BASE==='string'?QLHOL_BASE:'/');
function build(){
  if(built)return;built=true;
  /* lớp sau (nằm dưới nội dung): cành mai/đào, trống đồng, diều. Lớp trước (nổi trên nội dung như bản mẫu): dây đèn, cờ, góc trang trí, tuyết đọng, ruộng lúa */
  root=document.createElement('div');root.id='hol';root.className='holc';root.setAttribute('aria-hidden','true');
  root.innerHTML='<div class="dc tt tt-mai" id="ht-mai"></div><div class="dc tt tt-dao" id="ht-dao"></div>'+
   '<div class="dc vn vn-drum" id="hv-drum"></div><div class="dc vn vn-kite" id="hv-kites"></div>';
  const fr=document.createElement('div');fr.id='holf';fr.className='holc';
  fr.innerHTML='<div class="dc xm top-l" id="hx-garland"></div><div class="dc xm xm-l" id="hx-left"></div><div class="dc xm xm-r" id="hx-right"></div><div class="dc xm pile" id="hx-pile"></div>'+
   '<div class="dc tt top-l" id="ht-lanterns"></div><div class="dc tt tt-l" id="ht-left"></div><div class="dc tt tt-r" id="ht-right"></div>'+
   '<div class="dc vn vn-l" id="hv-left"></div><div class="dc vn vn-r" id="hv-right"></div><div class="dc vn top-l" id="hv-bunting"></div><div class="dc vn vn-field" id="hv-field"></div>';
  const ph=document.getElementById('ui-bgphoto');
  if(ph&&ph.parentNode===document.body)ph.after(root);else document.body.insertBefore(root,document.body.firstChild);
  document.body.appendChild(fr);
  const q=id=>document.getElementById(id);
  q('hx-left').innerHTML=xmasLeft();q('hx-right').innerHTML=xmasRight();
  q('ht-mai').innerHTML=blossomBranch('mai',21);q('ht-dao').innerHTML=blossomBranch('dao',9);
  q('ht-lanterns').innerHTML=tetLanterns();q('ht-left').innerHTML=bamboo();
  q('ht-right').innerHTML='<img src="'+ASSET+'tet-table.webp" alt="" loading="lazy" style="width:100%;height:auto;display:block;filter:drop-shadow(0 6px 8px rgba(80,30,10,.28))">';
  q('hv-drum').innerHTML='<img src="'+ASSET+'vn-drum.svg" alt="" loading="lazy">';
  q('hv-left').innerHTML=bambooVN();q('hv-right').innerHTML=vnRight();q('hv-kites').innerHTML=vnKites();
  widthDecor();
  cv=document.createElement('canvas');cv.id='holfx';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);g=cv.getContext('2d');size();
  let rz;addEventListener('resize',()=>{size();if(running)fill();clearTimeout(rz);rz=setTimeout(widthDecor,180)});
  addEventListener('pointermove',e=>{windT=(e.clientX/(W||1)-.5)*2*1.6},{passive:true});
  document.addEventListener('visibilitychange',syncFx);
  document.addEventListener('click',lixi);
  /* tương tác Giáng sinh: người tuyết cười, vẫy tay, nói; cây thông rung chuông (như bản mẫu) */
  (function(){
    const sm=q('hx-left'),tr=q('hx-right');
    const mkb=(el,top)=>{const b=document.createElement('div');b.className='bub';b.style.top=top;el.appendChild(b);return b};
    const bs=mkb(sm,'-16%'),bt=mkb(tr,'-8%');
    const say=(b,t)=>{b.textContent=t;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('on'),2600)};
    const hi=['Chúc mừng Giáng sinh! 🎄','Ho ho ho! 🎅','Giáng sinh an lành!','Lạnh quá… ôm tôi đi ☃️','Chào bạn! 👋'];
    const ti=['Ting ting! 🔔','Merry Christmas! ✨','Lấp lánh quá!','Nhớ gỡ quà nhé 🎁'];
    let hc=0,tc=0;
    sm.addEventListener('click',e=>{e.stopPropagation();once(sm,'wave',3200);once(sm,'smile',3000);say(bs,hi[hc++%hi.length])});
    sm.addEventListener('mouseenter',()=>{once(sm,'smile',1500)});
    tr.addEventListener('click',e=>{e.stopPropagation();once(tr,'shake',1400);say(bt,ti[tc++%ti.length])});
    setInterval(()=>{if(theme==='xmas'&&S.dc&&!document.hidden&&Math.random()<.6){once(sm,'wave',3200);once(sm,'smile',2800)}},9000);
  })();
}
function once(el,c,ms){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);clearTimeout(el['_'+c]);el['_'+c]=setTimeout(()=>el.classList.remove(c),ms)}
function widthDecor(){
  if(!built)return;const w=CW();if(w===bw)return;bw=w;
  const q=id=>document.getElementById(id);
  q('hx-garland').innerHTML=xmasGarland();q('hx-pile').innerHTML=xmasPile();q('hv-bunting').innerHTML=vnBunting();q('hv-field').innerHTML=vnField();
}
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
let SP=null;
function sprites(){if(SP)return;SP={};
SP.dot=mk(48,48,c=>{const gr=c.createRadialGradient(24,24,8,24,24,23);gr.addColorStop(0,'rgba(140,184,228,.5)');gr.addColorStop(1,'rgba(140,184,228,0)');c.fillStyle=gr;c.fillRect(0,0,48,48);c.beginPath();c.arc(24,24,12,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=1.6;c.strokeStyle='rgba(120,165,215,.75)';c.stroke()});
SP.crys=mk(56,56,c=>{c.translate(28,28);c.lineCap='round';[['#8fb6e0',4.2],['#fff',2.2]].forEach(([col,lw])=>{c.strokeStyle=col;c.lineWidth=lw;for(let i=0;i<6;i++){c.save();c.rotate(i*PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-22);c.moveTo(0,-13);c.lineTo(-6,-19);c.moveTo(0,-13);c.lineTo(6,-19);c.stroke();c.restore()}})});
SP.envF=mk(64,100,c=>{rr(c,3,3,58,94,8);const gr=c.createLinearGradient(0,0,64,100);gr.addColorStop(0,'#f2483a');gr.addColorStop(1,'#a8111b');c.fillStyle=gr;c.fill();c.lineWidth=2;c.strokeStyle='#f6c453';c.stroke();
  c.beginPath();c.moveTo(5,10);c.lineTo(32,40);c.lineTo(59,10);c.fillStyle='rgba(0,0,0,.14)';c.fill();c.lineWidth=1.4;c.stroke();
  c.beginPath();c.arc(32,64,15,0,7);c.fillStyle='#f6c453';c.fill();c.fillStyle='#b3121b';c.font='bold 13px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Lộc',32,65)});
SP.envB=mk(64,100,c=>{rr(c,3,3,58,94,8);const gr=c.createLinearGradient(0,0,64,100);gr.addColorStop(0,'#d92d2d');gr.addColorStop(1,'#8f0e18');c.fillStyle=gr;c.fill();c.lineWidth=2;c.strokeStyle='#f6c453';c.stroke();
  rr(c,10,10,44,80,5);c.lineWidth=1;c.strokeStyle='rgba(246,196,83,.6)';c.stroke();c.beginPath();c.arc(32,50,7,0,7);c.fillStyle='#f6c453';c.fill()});
SP.coin=mk(32,32,c=>{const gr=c.createRadialGradient(12,12,2,16,16,16);gr.addColorStop(0,'#fff0a8');gr.addColorStop(.6,'#f6c453');gr.addColorStop(1,'#b8861b');c.beginPath();c.arc(16,16,15,0,7);c.fillStyle=gr;c.fill();c.lineWidth=1.5;c.strokeStyle='#9a6d12';c.stroke();c.globalCompositeOperation='destination-out';c.fillRect(11,11,10,10)});
const petal=(a,b)=>mk(24,32,c=>{const gr=c.createLinearGradient(0,0,24,32);gr.addColorStop(0,a);gr.addColorStop(1,b);c.beginPath();c.moveTo(12,2);c.bezierCurveTo(26,8,22,26,12,30);c.bezierCurveTo(2,26,-2,8,12,2);c.fillStyle=gr;c.fill()});
SP.pk=petal('#ffe0e8','#ff8fab');SP.ye=petal('#fff0a0','#f2b705');SP.lot=petal('#fff0f5','#ff7fae');
SP.leaf=mk(40,14,c=>{const gr=c.createLinearGradient(0,0,40,0);gr.addColorStop(0,'#8bc34a');gr.addColorStop(1,'#33691e');c.beginPath();c.moveTo(1,7);c.quadraticCurveTo(20,-4,39,7);c.quadraticCurveTo(20,18,1,7);c.fillStyle=gr;c.fill();c.strokeStyle='rgba(230,255,200,.6)';c.lineWidth=1;c.beginPath();c.moveTo(3,7);c.lineTo(37,7);c.stroke()});
}
function size(){if(!cv)return;DPR=Math.min(devicePixelRatio||1,WEAK?1:2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(DPR,0,0,DPR,0,0)}
function target(){const small=W<700?.55:1,weak=WEAK?.6:1;return Math.min(theme==='xmas'?300:70,Math.round(W*H/(theme==='xmas'?7500:theme==='vn'?52000:42000)*S.dn*small*weak))}
function mkSnow(init){const big=Math.random()<.12,r=big?rand(4.5,7):rand(1.4,3.6);return{k:'s',x:Math.random()*W,y:init?Math.random()*H:rand(-30,-5),r,vy:(big?rand(30,50):20+r*16+rand(0,22)),ph:rand(0,6.3),sp:rand(.6,1.8),amp:rand(8,26),a:big?.5:rand(.65,1),c:!big&&Math.random()<.22}}
function mkTet(init){const k=Math.random(),type=k<.42?'env':k<.64?'coin':k<.82?'pk':'ye',it={k:type,x:Math.random()*W,y:init?Math.random()*H:rand(-60,-20),rot:rand(-.6,.6),vr:rand(-1.2,1.2),fp:rand(0,6.3),vf:rand(1.4,3.4),ph:rand(0,6.3),sw:rand(.6,1.5)};
  if(type==='env'){it.w=rand(22,40);it.vy=rand(70,125)}else if(type==='coin'){it.w=rand(12,20);it.vy=rand(95,160)}else{it.w=rand(11,17);it.vy=rand(45,85);it.vf=rand(1,2.3)}return it}
function mkVN(init){const k=Math.random(),type=k<.7?'lf':'lot',it={k:type,x:Math.random()*W,y:init?Math.random()*H:rand(-60,-20),rot:rand(0,6.3),vr:rand(-1.4,1.4),fp:rand(0,6.3),vf:rand(1.2,2.8),ph:rand(0,6.3),sw:rand(.7,1.6)};
  if(type==='lf'){it.w=rand(22,38);it.vy=rand(40,80)}else{it.w=rand(12,19);it.vy=rand(35,65)}return it}
function fn(){return theme==='xmas'?mkSnow:theme==='vn'?mkVN:mkTet}
function fill(){const n=target(),mkf=fn();while(items.length<n)items.push(mkf(true));if(items.length>n)items.length=n}
function frame(t){
  if(!running)return;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;g.clearRect(0,0,W,H);
  wind+=(windT-wind)*Math.min(1,dt*2);
  const mkf=fn();
  for(let i=0;i<items.length;i++){const p=items[i];
    p.ph+=dt*(p.sp||1.3);
    if(p.k==='s'){p.y+=p.vy*dt;p.x+=Math.sin(p.ph)*p.amp*dt+wind*(18+p.r*9)*dt}
    else{p.y+=p.vy*dt;p.x+=Math.sin(p.ph)*18*p.sw*dt+wind*30*dt;p.rot+=p.vr*dt;p.fp+=p.vf*dt}
    if(p.y>H+60||p.x<-60||p.x>W+60){items[i]=mkf(false);continue}
    if(p.k==='s'){g.globalAlpha=p.a;const sp=p.c?SP.crys:SP.dot,d=p.r*2*(p.c?3.6:2.9);g.drawImage(sp,p.x-d/2,p.y-d/2,d,d)}
    else{const sx=Math.cos(p.fp);g.save();g.translate(p.x,p.y);g.rotate(p.rot+Math.sin(p.ph)*.25);g.globalAlpha=1;
      if(p.k==='env'){const w=p.w*Math.max(.2,Math.abs(sx));g.drawImage(sx>=0?SP.envF:SP.envB,-w/2,-p.w*.78,w,p.w*1.56)}
      else if(p.k==='coin'){const w=p.w*Math.max(.15,Math.abs(sx));g.drawImage(SP.coin,-w/2,-p.w/2,w,p.w)}
      else if(p.k==='lf'){const tt=Math.max(.3,Math.abs(sx));g.drawImage(SP.leaf,-p.w/2,-p.w*.175*tt,p.w,p.w*.35*tt)}
      else{g.drawImage(SP[p.k],-p.w/2*Math.max(.3,Math.abs(sx)),-p.w*.67,p.w*Math.max(.3,Math.abs(sx)),p.w*1.33)}
      g.restore()}}
  g.globalAlpha=1;
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.vy+=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;q.rot+=dt*8;
    if(q.life<=0){parts.splice(i,1);continue}
    g.save();g.translate(q.x,q.y);g.rotate(q.rot);g.globalAlpha=Math.min(1,q.life*2);const w=q.s*Math.max(.2,Math.abs(Math.cos(q.rot*1.3)));g.drawImage(SP.coin,-w/2,-q.s/2,w,q.s);g.restore()}
  g.globalAlpha=1;
  requestAnimationFrame(frame);
}
function syncFx(){
  if(!cv)return;
  const on=S.fx&&theme!=='none'&&!document.hidden&&S.dn>0;
  if(on&&!running){sprites();running=true;last=performance.now();fill();requestAnimationFrame(frame)}
  else if(!on&&running){running=false;g.clearRect(0,0,W,H)}
  else if(on)fill();
}
const WISH=['Vạn sự như ý!','An khang thịnh vượng!','Phát tài phát lộc!','Doanh số tăng vọt!','Khách hàng đông vui!','Cả nhà bình an!','Công việc thuận lợi!','Sức khỏe dồi dào!'];
function lixi(e){
  if(theme!=='tet'||!running)return;
  for(let i=0;i<items.length;i++){const p=items[i];if(p.k!=='env')continue;
    const dx=e.clientX-p.x,dy=e.clientY-p.y,c=Math.cos(-p.rot),s=Math.sin(-p.rot),lx=dx*c-dy*s,ly=dx*s+dy*c;
    if(Math.abs(lx)<p.w*.6&&Math.abs(ly)<p.w*.85){
      for(let k=0;k<16;k++)parts.push({x:p.x,y:p.y,vx:rand(-220,220),vy:rand(-420,-120),s:rand(10,18),rot:rand(0,6),life:rand(.8,1.5)});
      const w=document.createElement('div');w.className='holwish';w.textContent=WISH[Math.floor(Math.random()*WISH.length)];w.style.left=p.x+'px';w.style.top=p.y+'px';document.body.appendChild(w);setTimeout(()=>w.remove(),1900);
      items[i]=mkTet(false);return}}
}
/* điểm vào: QLHOL.set({th,fx,dc,dn}) */
function set(o){
  o=o||{};const th=o.th||'none';
  if(th!=='none')build();
  if(th!==theme){theme=th;items=[];parts=[]}
  S.fx=o.fx!==false;S.dc=o.dc!==false;S.dn=typeof o.dn==='number'?o.dn:1;
  const b=document.body;
  if(th==='none'){b.removeAttribute('data-hol');b.classList.remove('hol-on','hol-nodc')}
  else{b.setAttribute('data-hol',th);b.classList.add('hol-on');b.classList.toggle('hol-nodc',!S.dc);widthDecor()}
  syncFx();
}
function logoDeco(){
  return '<svg class="hol-hat" viewBox="0 0 40 34" aria-hidden="true"><path d="M4 30 C6 12 18 2 32 6 C28 12 28 20 34 30Z" fill="#d62839"/><rect x="2" y="26" width="34" height="8" rx="4" fill="#fff"/><circle cx="33" cy="6" r="5" fill="#fff"/></svg>'+
   '<svg class="hol-bloom" viewBox="-12 -12 24 24" aria-hidden="true">'+mai(0,0,9,10)+'</svg>'+
   '<svg class="hol-non" viewBox="0 0 60 36" aria-hidden="true"><path d="M30 2 L58 26 Q30 34 2 26Z" fill="#efdca4" stroke="#b8985a" stroke-width="1.5"/><path d="M30 2 L14 28 M30 2 L22 30 M30 2 L30 31 M30 2 L38 30 M30 2 L46 28 M17 16 Q30 22 43 16 M10 22 Q30 29 50 22" stroke="#c9a96a" stroke-width="1" fill="none"/><path d="M12 27 C10 32 14 34 13 36 M48 27 C50 32 46 34 47 36" stroke="#c2185b" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
}
window.QLHOL={set:set,logoDeco:logoDeco,relayout:()=>{bw=0;widthDecor()}};

})();
