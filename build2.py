import re
dash=open('dashboard-hieu-suat.html',encoding='utf-8').read()
login=open('dang-nhap.html',encoding='utf-8').read()
js=open('app2.js',encoding='utf-8').read()

head=dash[dash.index('<head>')+6:dash.index('</head>')]
head=head.replace('<title>Tổng quan hiệu suất</title>','<title>Hệ thống quản lý công ty</title>')
head=head.replace('<meta name="viewport" content="width=device-width, initial-scale=1">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
head=head.replace('</title>','</title>\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-light-32.png" media="(prefers-color-scheme: light)"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" media="(prefers-color-scheme: dark)"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#18506f"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Quản lý CT"><meta name="apple-mobile-web-app-status-bar-style" content="default">',1)
extra='''
[hidden]{display:none!important}
.stack{display:flex;flex-direction:column;gap:20px}
.m{font-size:12.5px;color:var(--muted)}
.mark{width:34px;height:34px;border-radius:10px;overflow:hidden;background:var(--accent);color:var(--surface);display:grid;place-items:center;font-weight:700;font-size:14px;flex:none}
.ava2{width:36px;height:36px;border-radius:50%;background:var(--accent);color:var(--surface);display:grid;place-items:center;font-weight:700;flex:none}
.pill.doing{color:var(--doing)}
.c-acc{background:var(--accent)}.c-mut{background:var(--muted)}
.bar span.c-acc,.bar span.c-mut{color:var(--surface)}
.top .actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.bul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px}
.empty{color:var(--muted);font-size:13.5px;padding:10px 4px}
.qchip{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;border:1px solid var(--line);border-radius:999px;padding:2px 4px 2px 12px}
.qchip button{font:inherit;font-size:12px;border:0;background:none;color:var(--muted);cursor:pointer;padding:2px 8px}
.prio{display:inline-block;font-size:11.5px;font-weight:600;color:var(--late);border:1px solid currentColor;border-radius:999px;padding:0 8px}
'''
head=head.replace('</style>',extra+'</style>',1)

app_css='''<style>
.app{display:flex;min-height:100vh}
.sb{width:248px;flex:none;background:var(--surface);border-right:1px solid var(--line);display:flex;flex-direction:column;position:sticky;top:0;height:100vh;transition:width .15s}
.app.collapsed .sb{width:68px}
.sb-brand{display:flex;align-items:center;gap:10px;padding:16px 17px 10px;font-weight:700;font-size:15px;white-space:nowrap}
.sb-nav{flex:1;overflow-y:auto;padding:2px 10px 12px}
.sb-group{margin-top:12px}
.sb-group:first-child{margin-top:4px}
.sb-label{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;padding:4px 10px}
.nav{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:8px;font:inherit;font-size:14px;color:var(--ink);background:none;border:0;cursor:pointer;text-align:left}
.nav:hover{background:var(--bg)}
.nav[aria-current="page"]{background:var(--accent);color:var(--surface)}
.nav svg{width:18px;height:18px;flex:none}
.nav .t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nav .tag{font-size:10.5px;color:var(--muted);flex:none}
.nav[aria-current="page"] .tag{color:inherit;opacity:.8}
.badge{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--late);color:#fff;font-size:11.5px;font-weight:600;display:grid;place-items:center;flex:none}
.sb-user{border-top:1px solid var(--line);padding:12px 14px;display:flex;align-items:center;gap:10px}
.sb-user b{display:block;font-size:14px;line-height:1.25}
.sb-user .r{font-size:12.5px;color:var(--muted)}
.sb-user .info{min-width:0}
.app.collapsed .nav .t,.app.collapsed .nav .tag,.app.collapsed .sb-label,.app.collapsed .bn,.app.collapsed .sb-user .info{display:none}
.app.collapsed .nav{justify-content:center;position:relative}
.app.collapsed .badge{position:absolute;top:2px;right:4px;min-width:16px;height:16px;font-size:10px;padding:0 4px}
.app.collapsed .sb-user{justify-content:center}
.main-col{flex:1;min-width:0;display:flex;flex-direction:column}
.topbar{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;padding:10px 16px}
.icon-btn{position:relative;width:36px;height:36px;display:grid;place-items:center;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;cursor:pointer;flex:none}
.icon-btn svg{width:18px;height:18px}
.icon-btn:hover{border-color:var(--accent)}
.dot{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--late);color:#fff;font-size:11px;font-weight:600;display:grid;place-items:center}
.search{position:relative;flex:1;max-width:480px}
.search #search-ico{position:absolute;left:10px;top:9px;width:16px;height:16px;color:var(--muted);pointer-events:none;display:block}
.search #search-ico svg{width:16px;height:16px}
.search input{width:100%;font:inherit;font-size:14px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 12px 8px 34px}
.search input:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}
.pop{position:absolute;top:44px;left:0;right:0;background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.14);max-height:360px;overflow:auto;z-index:20;padding:6px}
.pop .pt{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;padding:6px 8px 2px}
.sr{display:flex;flex-direction:column;width:100%;text-align:left;font:inherit;font-size:14px;color:var(--ink);background:none;border:0;border-radius:8px;padding:7px 8px;cursor:pointer}
.sr:hover{background:var(--bg)}
.bellwrap{position:relative;margin-left:auto}
.bellpop{left:auto;right:0;width:min(340px,86vw)}
.nt{padding:8px;border-radius:8px;font-size:13.5px}
.nt.u{background:var(--bg)}
.out{font:inherit;font-size:13px;font-weight:500;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 14px;cursor:pointer;flex:none}
.out:hover{border-color:var(--accent)}
.sb-scrim{display:none}
.menu-btn{display:none}
@media (max-width:820px){
  .sb{position:fixed;left:0;top:0;z-index:30;transform:translateX(-100%);transition:transform .2s;width:260px}
  .app.open .sb{transform:none}
  .app.open .sb-scrim{display:block;position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:25}
  .menu-btn{display:grid}
  .collapse-btn{display:none}
  .app.collapsed .sb{width:260px}
  .app.collapsed .nav .t,.app.collapsed .nav .tag,.app.collapsed .sb-label,.app.collapsed .bn,.app.collapsed .sb-user .info{display:revert}
}
.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;align-items:start}
.bcol{background:var(--bg);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:8px;min-width:0}
.bcol h3{font-size:13px;font-weight:600;display:flex;justify-content:space-between}
.bcol h3 span{color:var(--muted);font-weight:500}
.tcard{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;border-left:3px solid var(--line)}
.tcard.late{border-left-color:var(--late)}
.tcard .tt{font-size:13.5px;font-weight:500}
.tcard .tm{font-size:12.5px;color:var(--muted)}
.tcard .tf{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px}
.due{color:var(--muted)}.due.bad{color:var(--late);font-weight:600}.due.warn{color:var(--review);font-weight:600}
.formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}
.formgrid .full{grid-column:1/-1}
.inp select,.inp textarea{flex:1;min-width:0;font:inherit;color:var(--ink);background:none;border:0;outline:0;padding:11px 12px}
.inp textarea{resize:vertical;min-height:64px}
.field label{font-size:13px;font-weight:500}
.formacts{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.go.sm{padding:8px 16px;font-size:13.5px}
.btn{font:inherit;font-size:13px;font-weight:600;padding:6px 12px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;white-space:nowrap}
.btn:hover{border-color:var(--accent)}
.btn.pri{background:var(--accent);color:var(--surface);border-color:var(--accent)}
.fsel{font:inherit;font-size:13px;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:6px 10px}
.filters{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.req{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.req:last-child{border-bottom:0}
.req .t{font-weight:500;font-size:14px}
.req .m{margin-top:2px}
.req .acts{display:flex;gap:8px}
.cdlist{list-style:none;margin:0;padding:0}
@media (max-width:560px){.req{grid-template-columns:1fr}}
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--ink);color:var(--surface);padding:10px 16px;border-radius:10px;font-size:13.5px;z-index:50;max-width:min(92vw,520px);box-shadow:0 8px 24px rgba(0,0,0,.25)}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px}
.tile{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:22px 12px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;font:inherit;color:var(--ink);cursor:pointer}
.tile:hover{border-color:var(--accent);box-shadow:0 2px 10px rgba(0,0,0,.07)}
.tile.soon{border-style:dashed}
.tico{position:relative;width:60px;height:60px;border-radius:16px;display:grid;place-items:center;background:var(--bg);background:color-mix(in srgb,var(--accent) 12%,var(--surface));color:var(--accent);margin-bottom:4px}
.tile.soon .tico{background:var(--bg);color:var(--muted)}
.tico svg{width:28px;height:28px}
.tbadge{position:absolute;top:-7px;right:-7px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--late);color:#fff;font-size:12px;font-weight:600;display:grid;place-items:center}
.tl{font-weight:600;font-size:14.5px}
.ts{font-size:12.5px;color:var(--muted)}
.tg{font-size:11px;font-weight:600;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:0 8px;margin-top:2px}
.crumb{display:flex;align-items:center;gap:8px;font-size:13.5px}
.crumb .back{font:inherit;font-size:13px;font-weight:500;color:var(--accent);background:none;border:0;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:3px}
.cal{min-width:720px}
.calgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-left:1px solid var(--line);border-top:1px solid var(--line)}
.calgrid .dh{padding:6px 8px;font-size:12px;font-weight:600;color:var(--muted);border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--bg)}
.calgrid .day{min-height:108px;padding:4px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:3px;min-width:0}
.calgrid .day.out{background:var(--bg)}
.day .dn{font-size:12px;color:var(--muted);padding:1px 4px}
.day.today .dn{color:var(--surface);background:var(--accent);border-radius:999px;align-self:flex-start;padding:1px 8px;font-weight:600}
.chip{display:block;width:100%;text-align:left;font:inherit;font-size:11.5px;padding:2px 6px;border-radius:5px;border:0;border-left:3px solid var(--doing);background:var(--bg);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button.chip{cursor:pointer}
.chip.late{border-left-color:var(--late)}.chip.review{border-left-color:var(--review)}.chip.done{border-left-color:var(--done)}
.chip.ev{border-left-color:var(--accent);font-weight:600;background:var(--surface);outline:1px solid var(--line)}
.more{font-size:11.5px;color:var(--muted);padding:0 6px}
.calnav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.drawer-scrim{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:35}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(760px,100%);background:var(--surface);border-left:1px solid var(--line);z-index:40;display:flex;flex-direction:column;box-shadow:-8px 0 24px rgba(0,0,0,.15)}
.dr-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:16px 18px;border-bottom:1px solid var(--line)}
.dr-head h2{font-size:16px;font-weight:600}
.dr-body{padding:16px 18px;overflow:auto;display:flex;flex-direction:column;gap:14px}
.dr-body h3{font-size:13px;font-weight:600;margin:6px 0 0}
.meta{display:grid;grid-template-columns:96px 1fr;gap:6px 12px;margin:0;font-size:13.5px}
.meta dt{color:var(--muted)}.meta dd{margin:0}
.cms,.hist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.cm{background:var(--bg);border-radius:10px;padding:10px 12px;font-size:13.5px;display:flex;flex-direction:column;gap:4px}
.att{font-size:12.5px;color:var(--accent)}
.cmform{display:flex;flex-direction:column;gap:8px}
.cmform textarea{font:inherit;font-size:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px;resize:vertical;width:100%}
.cmrow{display:flex;gap:10px;align-items:center}
.cmrow .pri{margin-left:auto}
.hist li{display:flex;justify-content:space-between;gap:12px;font-size:13px;border-bottom:1px solid var(--line);padding-bottom:6px}
[data-open]{cursor:pointer}
[data-open]:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
tr[data-open]:hover td{background:var(--bg)}
.posts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.post{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
.pbar{display:flex;align-items:center;gap:12px}
.pcm{display:flex;gap:8px}
.pcm input,#hn-form input{font:inherit;font-size:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px 10px;flex:1;min-width:0}
.meals{display:flex;gap:8px;flex-wrap:wrap}
.av{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:var(--accent);color:var(--surface);font-size:12px;font-weight:600;flex:none}
.pwho{display:inline-flex;align-items:center;gap:6px;margin-right:6px;white-space:nowrap}
.tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.tools input,.fld input,.fld select,.fld textarea,.askform input{font:inherit;font-size:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px 10px;min-width:0}
.tools input{flex:1;min-width:160px}
.fld{display:flex;flex-direction:column;gap:4px}.fld label{font-size:13px;font-weight:500}.fld.full{grid-column:1/-1}
.sw{position:relative;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}
.sw b{display:block;font-weight:500;font-size:14px}.sw input{position:absolute;opacity:0}
.sw i{width:38px;height:22px;border-radius:999px;background:var(--line);position:relative;flex:none;transition:background .15s}
.sw i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--surface);transition:left .15s}
.sw input:checked+i{background:var(--done)}.sw input:checked+i::after{left:19px}
.sw input:focus-visible+i{outline:2px solid var(--accent);outline-offset:2px}
.cb{width:16px;height:16px;accent-color:var(--accent)}
.chips2{display:flex;gap:8px;flex-wrap:wrap}
.chip2{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:13px;padding:5px 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);cursor:pointer}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;min-width:0}
.phbox{background:var(--bg);border:1px dashed var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:12.5px;flex:1}
.photos{display:flex;gap:8px;flex-wrap:wrap}.photos .phbox{min-width:110px}
.sign{border:1px dashed var(--line);border-radius:8px;height:80px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px}
.thread{display:flex;flex-direction:column;gap:10px}
.bub{max-width:88%;padding:10px 12px;border-radius:12px;font-size:14px;display:flex;flex-direction:column;gap:3px}
.bub.in{background:var(--bg);align-self:flex-start}.bub.out{background:var(--surface);border:1px solid var(--accent);align-self:flex-end}
.convs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.convs li{padding:10px 12px;border-radius:8px;display:flex;flex-direction:column;gap:2px;font-size:14px}.convs li.on{background:var(--bg)}
.tline{list-style:none;margin:0;padding:0 0 0 12px;border-left:2px solid var(--line);display:flex;flex-direction:column;gap:10px;font-size:13.5px}
.tline li{display:flex;flex-direction:column}.tline b{font-size:12.5px;color:var(--muted);font-weight:600}
.paper{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:20px 24px;display:flex;flex-direction:column;gap:10px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.paper h3{font-size:15px}.pt{width:100%;border-collapse:collapse}.pt td{padding:6px 4px;border-bottom:1px solid var(--line)}.pt td:last-child{text-align:right}
.steps{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:10px;font-size:14px}.steps li span{display:block;color:var(--muted);font-size:13px}
.chk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:14px}
.funnel{display:flex;flex-direction:column;gap:6px}
.fn{background:var(--accent);color:var(--surface);border-radius:6px;padding:8px 12px;display:flex;justify-content:space-between;font-size:13.5px;min-width:150px}
.drop{border:2px dashed var(--line);border-radius:12px;padding:28px;text-align:center;color:var(--muted)}
.tree{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;font-size:14px}.tree li{padding:7px 10px;border-radius:8px}.tree li.on{background:var(--bg);font-weight:600}
.phone{border:2px solid var(--line);border-radius:20px;padding:14px;max-width:340px;background:var(--bg)}
.phone.big{min-height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.appicon{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}.appicon i{width:56px;height:56px;border-radius:14px;background:var(--accent)}
.cols{display:flex;gap:14px;align-items:flex-end;height:120px}.col2{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;justify-content:flex-end}.colbar{width:100%;background:var(--accent);border-radius:6px 6px 0 0}
.askform{display:flex;gap:8px;margin-bottom:10px}.askform input{flex:1}
.answer{background:var(--bg);border-radius:10px;padding:12px 14px;margin-top:10px;display:flex;flex-direction:column;gap:6px}.answer p{margin:0}
.lnk{color:var(--accent)}.bad{color:var(--late);font-weight:600}
details.more summary{cursor:pointer;font-weight:600;font-size:14px}
.wrap{width:100%}
.panel h3,.paper h3,.card h3{font-size:14px;font-weight:600;margin:6px 0 0}
.paper{min-width:0;overflow:hidden}.paper .pt{min-width:0!important;width:100%;table-layout:fixed}.paper .pt td:first-child{width:62%}.paper p{margin:0}
.okmsg{border-color:var(--done)}
.x{border:0;background:none;cursor:pointer;color:var(--muted);font-size:12px;padding:0 0 0 4px}
.chip2 input{margin:0}
td select,td input[type=text],.fld input[type=number],.fld input[type=date],.fld input[type=time]{font:inherit;font-size:13px;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);min-width:0}
</style>'''

# login body
lb=login[login.index('<body>')+6:login.index('<script>')]
lb=lb.replace('<div class="shell">','<div class="shell" id="login-view">')
lb=lb.replace('main{display:grid','#login-view main{display:grid')
lb=lb.replace('.chips','.acc-chips').replace('class="chips" id="accts"','class="acc-chips" id="accts"')
lb=re.sub(r'\s*<section class="done".*?</section>','',lb,flags=re.S)
lb=re.sub(r'\s*<section class="demo".*?</section>','',lb,flags=re.S)

# dashboard page from dash body
db=dash[dash.index('<body>')+6:dash.index('<script>')]
marker='<main class="wrap" id="app">\n  <header class="top">'
assert marker in db
db=db.replace(marker,'<div class="page stack" id="p-dashboard">\n  <header class="top">',1)
head_main,sep,tail=db.rpartition('</main>')
dash_page=head_main+'<div id="d-extra"></div></div>'

giaoviec='''
<div class="page stack" id="p-giaoviec" hidden>
  <header class="top">
    <div><h1>Giao việc</h1><p>Tạo việc, chọn người nhận và hạn. Người nhận thấy việc ngay trên trang của họ.</p></div>
    <div class="actions">
      <div class="seg" role="group" aria-label="Kiểu xem">
        <button type="button" data-gview="board" aria-pressed="true">Bảng</button>
        <button type="button" data-gview="list" aria-pressed="false">Danh sách</button>
      </div>
      <button type="button" class="go sm" id="gv-new">+ Giao việc mới</button>
    </div>
  </header>
  <section class="panel" id="gv-form" hidden aria-labelledby="h-gvnew">
    <h2 id="h-gvnew">Giao việc mới</h2>
    <form id="gv-form-el" novalidate>
      <div class="formgrid">
        <div class="field full"><label for="gv-tpl">Dùng mẫu việc (không bắt buộc)</label><div class="inp"><select id="gv-tpl"></select></div></div>
        <div class="field full" id="gv-relbox"><label class="chk"><input type="checkbox" id="gv-rel"> Việc này liên quan đến mảng kinh doanh</label><div class="chkrow" id="gv-relpick" hidden><label class="chk"><input type="radio" name="gv-line" value="Cân điện tử" checked> Cân điện tử</label><label class="chk"><input type="radio" name="gv-line" value="Xe điện vận chuyển"> Xe điện vận chuyển</label></div><p class="m">Không tích thì việc được xếp vào "Việc khác" và không tính vào hai mảng trên.</p></div>
        <div class="field full"><label for="gv-title">Tên việc</label><div class="inp"><input id="gv-title" type="text" placeholder="Ví dụ: Lắp cân sàn cho khách B" autocomplete="off"></div></div>
        <div class="field"><label for="gv-who">Người nhận</label><div class="inp"><select id="gv-who"></select></div></div>
        <div class="field"><label for="gv-due">Hạn hoàn thành</label><div class="inp"><input id="gv-due" type="date"></div></div>
        <div class="field full"><p class="m" id="gv-prio-hint"></p></div>
        <div class="field full"><label for="gv-note">Ghi chú (không bắt buộc)</label><div class="inp"><textarea id="gv-note" placeholder="Yêu cầu chi tiết, link tài liệu..."></textarea></div></div>
      </div>
      <div class="msg err" id="gv-err" role="alert" hidden style="margin-top:12px"></div>
      <div class="formacts" style="margin-top:14px"><button type="submit" class="go sm">Giao việc</button><button type="button" class="btn" id="gv-cancel">Hủy</button></div>
    </form>
  </section>
  <section class="panel" aria-label="Danh sách việc">
    <div class="filters">
      <label class="m" for="gv-who-f">Người nhận</label><select id="gv-who-f" class="fsel"></select>
      <span id="gv-q"></span>
    </div>
    <p class="m" style="margin:0">Việc bạn giao mới nằm ở cột “Mới”.</p>
    <div id="gv-body"></div>
  </section>
</div>

<div class="page stack" id="p-choduyet" hidden>
  <header class="top"><div><h1>Chờ duyệt</h1><p>Việc nhân viên đã làm xong và nội dung AI soạn nháp. Chỉ có hiệu lực sau khi bạn duyệt.</p></div></header>
  <section class="panel" aria-labelledby="h-cd1">
    <h2 id="h-cd1">Việc nhân viên gửi duyệt (<span id="cd-count">0</span>)</h2>
    <ul class="cdlist" id="cd-tasks"></ul>
  </section>
  <section class="panel" aria-labelledby="h-cd2">
    <h2 id="h-cd2">AI soạn nháp (<span id="cd-dcount">0</span>)</h2>
    <ul class="cdlist" id="cd-drafts"></ul>
  </section>
</div>

<div class="page stack" id="p-mytasks" hidden>
  <header class="top"><div><h1>Dashboard của tôi</h1><p id="e-sub"></p></div></header>
  <section class="kpis" id="e-kpis" aria-label="Chỉ số của tôi"></section>
  <section class="panel" aria-labelledby="h-etasks">
    <h2 id="h-etasks">Danh sách việc</h2>
    <div class="tw">
      <table>
        <thead><tr><th>Việc</th><th>Hạn</th><th>Trạng thái</th><th></th></tr></thead>
        <tbody id="e-tasks"></tbody>
      </table>
    </div>
  </section>
  <div class="grid2">
    <section class="panel" aria-labelledby="h-etrend">
      <h2 id="h-etrend">Tỷ lệ hoàn thành đúng hạn của tôi</h2>
      <p class="sub" id="e-trend-sub"></p>
      <svg class="trend" id="e-trend" viewBox="0 0 520 230" role="img" aria-label="Biểu đồ đường tỷ lệ đúng hạn của tôi theo tuần"></svg>
    </section>
    <section class="panel" aria-labelledby="h-eai">
      <h2 id="h-eai">AI nhắc tôi hôm nay</h2>
      <p class="sub">AI chỉ nhắc, không tự đổi trạng thái việc của bạn</p>
      <ul class="log" id="e-ai"></ul>
    </section>
  </div>
  <div id="e-extra"></div>
</div>

<div class="page stack" id="p-stub" hidden></div>
<div class="page stack" id="p-group" hidden></div>
<div class="page stack" id="p-nhanvien" hidden></div>
<div class="page stack" id="p-taikhoan" hidden></div>
<div class="page stack" id="p-phanquyen" hidden></div>
<div class="page stack" id="p-nhatkyhd" hidden></div>
<div class="page stack" id="p-caidat" hidden></div>
<div class="page stack" id="p-uyquyen" hidden></div>
<div class="page stack" id="p-ungdung" hidden></div>
<div class="page stack" id="p-bathongbao" hidden></div>
<div class="page stack" id="p-tinnhan" hidden></div>
<div class="page stack" id="p-saoluu" hidden></div>
<div class="page stack" id="p-trangchu" hidden></div>
<div class="page stack" id="p-taiquan" hidden></div>
<div class="page stack" id="p-avatar" hidden></div>
<div class="page stack" id="p-giaodien" hidden></div>
<div class="page stack" id="p-datlai" hidden></div>
<div class="page stack" id="p-quytrinh" hidden></div>
<div class="page stack" id="p-bangtin" hidden></div>
<div class="page stack" id="p-serial" hidden></div>
<div class="page stack" id="p-hientruong" hidden></div>
<div class="page stack" id="p-baogia" hidden></div>


<div class="page stack" id="p-homnay" hidden>
  <header class="top"><div><h1>Hôm nay</h1><p id="hn-sub"></p></div></header>
  <div class="hnwrap">
    <div class="hnside">
      <section class="hnclock" aria-label="Đồng hồ"><div class="hnc-hello" id="hnc-hello"></div><div class="hnc-time"><span id="hnc-hm">--:--</span><small id="hnc-s">00</small></div><div class="hnc-date" id="hnc-date"></div><div class="hnc-lunar" id="hnc-lunar"></div><div class="hnc-hol" id="hnc-hol"></div></section>
      <section class="hncal" aria-label="Lịch">
        <div class="hncal-top"><button type="button" class="icon-btn" data-hn="prev" aria-label="Tháng trước">&#8249;</button><b id="hn-ctitle"></b><button type="button" class="icon-btn" data-hn="next" aria-label="Tháng sau">&#8250;</button><button type="button" class="btn" data-hn="today">Hôm nay</button></div>
        <div class="hncal-grid" id="hn-cal"></div>
        <div class="hnlegend"><span><b class="dp"></b>Lịch làm việc</span><span><b class="dt"></b>Việc được giao</span><span><b class="dd"></b>Đến hạn</span><span><b class="hdot"></b>Ngày lễ</span></div>
        <div class="hnhol" id="hn-hol"></div>
      </section>
    </div>
    <div class="hnmain">
      <section class="panel hnnotes"><div class="hnhead"><div><h2>Ghi chú nhanh</h2><p class="sub">Viết ý chính, nhiều việc liền nhau cũng được. AI sẽ cắt ý, đoán việc và gợi ý giờ để bạn chỉnh rồi mới thêm vào lịch. Ghi chú được lưu lại, chỉ mất khi bạn bấm làm mới.</p></div><span class="m" id="hn-nc"></span></div>
        <form id="hn-form" class="hnform"><input type="text" id="hn-text" placeholder="Viết ý chính, liền nhau. Ví dụ: Báo giá NKCH, gọi khách, lắp xe điện TNV" aria-label="Ghi chú nhanh" maxlength="200"><button type="submit" class="btn pri">Thêm</button></form>
        <div class="hnbtns"><button type="button" class="btn pri hnai" data-hn="ai">AI tạo lịch làm việc</button><button type="button" class="btn" data-hn="reset">Làm mới ghi chú</button></div>
        <p class="m hnmsg" id="hn-msg" role="status"></p>
        <div class="hndraft" id="hn-draft" hidden></div>
        <ul class="hnnl" id="hn-notes"></ul></section>
      <section class="panel hnday"><div class="hnhead"><h2 id="hn-dtitle">Lịch</h2></div>
        <ul class="hnpl" id="hn-day"></ul>
        <div class="hnadd"><input type="text" id="hn-pt" placeholder="Thêm việc vào lịch ngày này" aria-label="Tên việc thêm vào lịch" maxlength="120"><input type="time" id="hn-ps" value="09:00" aria-label="Giờ bắt đầu"><input type="time" id="hn-pe" aria-label="Giờ kết thúc"><button type="button" class="btn" data-hn="addplan">Thêm</button></div></section>
      <section class="panel"><h2>Việc cần làm hôm nay</h2><ul class="cdlist" id="hn-list"></ul></section>
    </div>
  </div>
</div>

<div class="page stack" id="p-bantin" hidden>
  <header class="top"><div><h1>Bảng tin chung</h1><p>Đăng ảnh, video, bài viết cho cả công ty. Ai cũng đăng, thả tim, bình luận được. Ảnh, video tự lưu vào Tài liệu, thư mục Nội bộ công ty.</p></div></header>
  <div class="fdtabs"><button type="button" class="btn pri" data-fdt="posts" aria-pressed="true">Bài đăng</button><button type="button" class="btn" data-fdt="albums" aria-pressed="false">Album sự kiện</button></div>
  <section class="panel fdcomp" id="fd-comp"><form id="fd-form" class="cmform"><div class="fdtop"><span id="fd-me"></span><textarea id="fd-text" rows="2" placeholder="Hôm nay bạn đang nghĩ gì? Hãy chia sẻ nhé..." aria-label="Nội dung bài đăng"></textarea></div>
    <div id="fd-tags" class="fdtags"></div><div class="m" id="fd-fname"></div>
    <div class="fdbar"><label class="fdtool" for="fd-file">🖼 Ảnh, video</label><input type="file" id="fd-file" accept="image/*,video/*" multiple hidden>
      <select id="fd-tagsel" class="fdtool" aria-label="Gắn tên người liên quan"><option value="">🏷 Gắn tên</option></select>
      <select id="fd-album" class="fdtool" aria-label="Thêm vào album sự kiện"><option value="">📷 Album sự kiện</option></select>
      <input type="text" id="fd-anew" maxlength="80" placeholder="Tên sự kiện mới" aria-label="Tên album mới" hidden>
      <button type="submit" class="btn pri fdgo" id="fd-send">Đăng</button></div></form></section>
  <ul class="posts" id="fd-list"></ul>
  <div id="fd-albums" class="stack" hidden></div>
</div>

<div class="page stack" id="p-anuong" hidden>
  <header class="top"><div><h1>Đặt lịch ăn trưa</h1><p>Mỗi ngày chọn ăn trưa công ty hoặc tự ăn, cho cả tuần này (thứ 2 đến thứ 7). Sang tuần mới lịch tự làm mới.</p></div></header>
  <div class="stack" id="ln-list"></div>
</div>

<div class="page stack" id="p-lich" hidden>
  <header class="top">
    <div><h1>Lịch chung</h1><p>Hạn việc, lịch hẹn và lịch lắp đặt trên một lịch. Bấm một việc để xem trao đổi.</p></div>
    <div class="calnav"><button type="button" class="btn" id="cal-prev">← Tháng trước</button><b id="cal-title"></b><button type="button" class="btn" id="cal-next">Tháng sau →</button></div>
  </header>
  <section class="panel" id="lich-add" aria-label="Thêm lịch hẹn" hidden></section>
  <section class="panel" aria-label="Lịch tháng">
    <div class="tw"><div class="cal" id="cal"></div></div>
    <div class="legend"><span><i class="c-doing"></i>Đang làm</span><span><i class="c-late"></i>Trễ hạn</span><span><i class="c-review"></i>Chờ duyệt</span><span><i class="c-done"></i>Hoàn thành</span><span><i style="background:var(--accent)"></i>Lịch hẹn</span></div>
  </section>
</div>
'''

shell='''<div id="dash-view" class="app" hidden>
  <aside class="sb" id="sb">
    <div class="sb-brand"><span class="markw" id="markw"><span class="mark ql" id="mark">QL</span></span><span class="bn">Quản lý công ty</span></div>
    <nav class="sb-nav" id="nav" aria-label="Menu chính"></nav>
    <div class="sb-user"><span class="ava2" id="u-ava"></span><div class="info"><b id="u-name"></b><span class="r" id="u-role"></span></div></div>
  </aside>
  <div class="sb-scrim" id="scrim"></div>
  <div class="main-col">
    <header class="topbar">
      <button type="button" class="icon-btn menu-btn" id="menu-btn" aria-label="Mở menu"></button>
      <button type="button" class="icon-btn collapse-btn" id="collapse-btn" aria-label="Thu gọn menu" aria-pressed="false"></button>
      <div class="search"><span id="search-ico"></span><input id="q" type="search" placeholder="Tìm việc, nhân viên, tính năng" autocomplete="off" aria-label="Tìm kiếm"><div class="pop" id="search-pop" hidden></div></div>
      <div class="bellwrap"><button type="button" class="icon-btn" id="bell" aria-label="Thông báo" aria-expanded="false"></button><div class="pop bellpop" id="bell-pop" hidden></div></div>
      <button type="button" class="out" id="logout">Đăng xuất</button>
      <button type="button" class="icon-btn" id="help-btn" aria-label="Hướng dẫn thao tác" title="Hướng dẫn thao tác"></button>
    </header>
    <main class="wrap" id="page">
      <div class="crumb" id="crumb" hidden></div>
'''+dash_page+giaoviec+'''
    </main>
  </div>
  <nav class="tabbar" id="tabbar" aria-label="Điều hướng nhanh"></nav>
</div>
<div class="toast" id="toast" role="status" hidden></div>
<div class="drawer-scrim" id="dr-scrim" hidden></div>
<aside class="drawer" id="drawer" hidden role="dialog" aria-modal="true" aria-labelledby="dr-title">
  <div class="dr-head"><h2 id="dr-title"></h2><button type="button" class="icon-btn" id="dr-close" aria-label="Đóng"></button></div>
  <div class="dr-body" id="dr-body"></div>
</aside>
'''

html='<!DOCTYPE html>\n<html lang="vi">\n<head>'+head+'</head>\n<body>\n'+app_css+'\n'+open('polish.css',encoding='utf-8').read()+'\n'+open('hol.css',encoding='utf-8').read()+'\n'+lb+'\n'+shell+'\n<script>\n'+open('hol.js',encoding='utf-8').read()+'</script>\n<script>\n'+js+'</script>\n</body>\n</html>\n'
open('app2.html','w',encoding='utf-8').write(html)
print(len(html))
