from __future__ import annotations

from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".impeccable" / "mocks" / "decision"
OUT.mkdir(parents=True, exist_ok=True)

BASE = """*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden}body{font-family:"Microsoft YaHei","PingFang SC",sans-serif}button,input{font:inherit}"""


def write(name: str, title: str, bg: str, css: str, body: str) -> None:
    html = f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1440,initial-scale=1">
<title>{title}</title><style>{BASE}
body{{background:{bg};{css}}}</style></head><body>{body}</body></html>"""
    (OUT / name).write_text(html, encoding="utf-8")


write(
    "assigned.html",
    "食堂灯箱菜单",
    "#0a213e",
    """
body{color:#f7f0df;padding:24px 34px;background-image:radial-gradient(circle at 78% 15%,rgba(77,154,173,.22),transparent 28%),linear-gradient(135deg,#07172b,#0e3157)}
.top{height:68px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #2c5579}
.brand{font-size:24px;font-weight:900;letter-spacing:.08em}.nav{display:flex;gap:30px;font-size:14px}.nav b{border-bottom:3px solid #e45853;padding-bottom:8px}.tools{font-size:13px;color:#bdd1df}
.grid{display:grid;grid-template-columns:1.2fr .8fr;gap:20px;margin-top:24px;height:575px}.main{background:#f2e7d4;color:#0c294b;padding:48px 52px;position:relative;box-shadow:inset 0 0 0 8px #d7c6ab;clip-path:polygon(0 0,100% 0,97% 100%,0 100%)}.main:before{content:"燕园窗口 · 今日供应";font-size:13px;font-weight:800;color:#ad3441;letter-spacing:.18em}.main h1{font-size:104px;line-height:.98;margin:24px 0 18px;letter-spacing:-.06em}.main p{font-size:18px;line-height:1.7;max-width:610px;color:#314a62}.search{margin-top:32px;height:64px;background:#fffaf0;border:3px solid #0c294b;display:flex;align-items:center;padding:0 8px 0 22px;font-size:17px}.search button{margin-left:auto;background:#ae3544;color:white;border:0;padding:15px 28px;font-weight:800}.stats{display:flex;gap:34px;margin-top:22px;font-size:13px}.stats b{font-size:22px;color:#ae3544;margin-right:5px}
.side{display:grid;grid-template-rows:.72fr 1.28fr;gap:20px}.status{background:#3f806d;padding:26px;display:flex;flex-direction:column;justify-content:space-between}.status .dot{width:12px;height:12px;background:#ffe58b;border-radius:50%;display:inline-block;margin-right:8px}.status strong{font-size:42px;line-height:1}.status small{font-size:13px;color:#d9eee2}.menu{background:#ae3544;padding:24px 26px}.menu-head{display:flex;justify-content:space-between;font-size:14px;margin-bottom:18px}.dish{display:grid;grid-template-columns:44px 1fr auto;gap:14px;align-items:center;padding:14px 0;border-top:1px solid rgba(255,255,255,.28)}.dish b{font-size:26px}.dish span{font-size:12px;opacity:.78}.dish em{font-style:normal;background:#f2e7d4;color:#8e2937;padding:7px 10px;font-weight:900}
.strip{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:22px;height:100px}.panel{padding:18px 22px;background:#153b66;border-top:4px solid #e7d8bd}.panel:nth-child(2){background:#4b7e91}.panel:nth-child(3){background:#7f2b42}.panel small{font-size:11px;color:#c7d7e2}.panel strong{display:block;font-size:20px;margin-top:8px}
""",
    """
<header class="top"><div class="brand">燕食乡</div><nav class="nav"><b>首页</b><span>食堂一览</span><span>今日推荐</span><span>社区</span><span>我的</span></nav><div class="tools">搜索　消息 3　收藏 2</div></header>
<main><div class="grid"><section class="main"><h1>今天<br>去哪吃</h1><p>先看食堂与窗口，再比较今天真正供应的菜。56 道实拍、价位、口味和时段都写在这面菜单墙上。</p><div class="search">输入菜名、食堂或口味<button>搜索菜品</button></div><div class="stats"><span><b>56</b>道菜</span><span><b>8</b>个食堂有菜单</span><span><b>2</b>个食堂整理中</span></div></section>
<aside class="side"><div class="status"><div><span class="dot"></span><small>当前供餐状态</small><strong>午餐窗口<br>正在供应</strong></div><small>11:00–13:00 · 下一轮晚餐 17:00 开始</small></div><div class="menu"><div class="menu-head"><b>今日推荐 / 食堂灯箱</b><span>按评分</span></div><div class="dish"><small>01</small><div><b>半只鸡米线</b><br><span>家园食堂 · 二层 · 咸鲜</span></div><em>¥18</em></div><div class="dish"><small>02</small><div><b>水煮牛柳盖饭</b><br><span>艺园食堂 · 一层 · 麻辣</span></div><em>¥18</em></div><div class="dish"><small>03</small><div><b>黑椒牛肉烩意面</b><br><span>学五食堂 · 一层 · 椒香</span></div><em>¥16</em></div></div></aside></div>
<section class="strip"><div class="panel"><small>按地点</small><strong>8 个食堂窗口</strong></div><div class="panel"><small>按口味</small><strong>咸鲜 / 香辣 / 酱香</strong></div><div class="panel"><small>选择困难</small><strong>摇一份燕鸟饭签</strong></div></section></main>
""",
)

write(
    "model-pick.html",
    "未名湖航标图",
    "#dce8e8",
    """
body{color:#113657;background-image:linear-gradient(rgba(23,60,99,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(23,60,99,.08) 1px,transparent 1px);background-size:48px 48px;position:relative}
.top{height:76px;margin:0 46px;border-bottom:1px solid #7fa1a5;display:flex;align-items:center;gap:44px}.brand{font-size:25px;font-weight:900}.top nav{display:flex;gap:26px;font-size:13px}.top .pill{margin-left:auto;border:1px solid #173c63;padding:9px 18px;border-radius:99px}
.hero{display:grid;grid-template-columns:.8fr 1.2fr;gap:24px;padding:38px 46px 0;position:relative}.copy h1{font-size:118px;line-height:.89;letter-spacing:-.065em;margin:16px 0 20px}.copy p{font-size:17px;line-height:1.75;color:#365b71;max-width:520px}.search{margin-top:26px;height:60px;background:#f7f3e9;border:2px solid #173c63;display:flex;align-items:center;padding:0 8px 0 20px}.search button{margin-left:auto;background:#be3b43;color:#fff;border:0;padding:13px 24px;font-weight:800}.legend{display:flex;gap:20px;margin-top:18px;font-size:11px}.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#be3b43;margin-right:5px}
.chart{position:relative;height:680px;border-left:1px solid #7fa1a5;overflow:hidden}.lake{position:absolute;left:-60px;right:-20px;top:180px;height:240px;border:2px solid rgba(23,60,99,.25);border-radius:50%;transform:rotate(-6deg)}.lake:after{content:"";position:absolute;inset:34px;border:1px solid rgba(23,60,99,.2);border-radius:50%}.node{position:absolute;background:#173c63;color:white;border-radius:50%;padding:12px;text-align:center;font-size:11px;box-shadow:0 0 0 6px rgba(23,60,99,.09)}.node b{display:block;font-size:20px}.node.small{background:#37678b}.node.red{background:#be3b43}.label{position:absolute;font-size:12px;font-weight:800}.dish-card{position:absolute;right:22px;top:52px;width:260px;background:#f7f3e9;border:2px solid #173c63;padding:22px;box-shadow:12px 12px 0 rgba(23,60,99,.12)}.dish-card small{font-size:10px;letter-spacing:.18em}.dish-card h3{font-size:34px;margin:12px 0 5px;line-height:1}.dish-card p{font-size:12px;color:#526e80}.dish-card strong{font-size:28px;color:#be3b43}.dish-card button{display:block;width:100%;margin-top:14px;background:#173c63;color:#fff;border:0;padding:12px}
.bottom{position:absolute;left:46px;right:46px;bottom:24px;height:78px;background:#173c63;color:#f7f3e9;display:grid;grid-template-columns:repeat(4,1fr);align-items:center;padding:0 26px;font-size:12px}.bottom b{display:block;font-size:18px;margin-top:4px}
""",
    """
<header class="top"><div class="brand">燕食乡</div><nav><b>首页</b><span>今日推荐</span><span>社区</span><span>我的</span></nav><div class="pill">未名湖航标 · 示意</div></header>
<main class="hero"><section class="copy"><h1>今天<br>去哪吃</h1><p>把燕园食堂摊开成一张食事航标图：先看地点，再看口味与供餐时段，最后把今天那一碗定下来。</p><div class="search">菜名、拼音、食堂或口味<button>开始导航</button></div><div class="legend"><span><i></i>面积 = 菜品数量</span><span><i style="background:#173c63"></i>已收录食堂</span><span>示意图 · 不按真实比例</span></div></section>
<section class="chart"><div class="lake"></div><div class="dish-card"><small>今日航标菜 / NO. 02</small><h3>半只鸡<br>米线</h3><p>家园食堂 · 二层 · 闽南风味窗口<br>咸鲜 · 午餐 / 晚餐</p><strong>¥18</strong><button>查看供应时段</button></div><div class="node red" style="left:36px;top:88px"><b>4</b>畅春园</div><div class="node" style="left:160px;top:56px"><b>10</b>农园</div><div class="node red" style="left:306px;top:86px"><b>13</b>艺园</div><div class="node" style="left:408px;top:150px"><b>12</b>学五</div><div class="node small" style="left:346px;top:308px"><b>8</b>家园</div><div class="node small" style="left:208px;top:276px"><b>6</b>燕南</div><div class="node small" style="left:92px;top:270px"><b>2</b>学一</div><div class="node small" style="left:72px;top:410px"><b>1</b>佟园</div><span class="label" style="left:230px;top:205px;color:#37678b">未名湖水纹</span><span class="label" style="left:435px;top:60px;color:#6f7f82">博雅塔轴</span></section></main>
<footer class="bottom"><span>今日供应<b>午餐 / 晚餐 11:00–19:00</b></span><span>找食堂<b>8 个有菜单 · 2 个整理中</b></span><span>按口味<b>咸鲜 / 香辣 / 酱香</b></span><span>没有想法<b>打开燕鸟饭签</b></span></footer>
""",
)

write(
    "challenger-catalog-sleeve.html",
    "色码菜单目录",
    "#111316",
    """
body{color:#f4f2eb;padding:28px 38px}.top{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#cfd0cb}.brand{font-size:22px;color:#fff;font-weight:800}.code-strip{display:flex;height:20px;margin-top:22px}.code-strip span{flex:1}.code-strip span:nth-child(5n+1){background:#e3493c}.code-strip span:nth-child(5n+2){background:#efc64b}.code-strip span:nth-child(5n+3){background:#4e8fc7}.code-strip span:nth-child(5n+4){background:#3a8b72}.code-strip span:nth-child(5n){background:#eee9de}
.hero{display:grid;grid-template-columns:180px 1fr 430px;height:640px;margin-top:36px;border-top:1px solid #444a4e;border-bottom:1px solid #444a4e}.index{padding:22px 0;border-right:1px solid #444a4e;font-size:12px;color:#aeb2b4}.index b{display:block;color:#fff;font-size:22px;margin:0 0 38px}.index span{display:block;margin-bottom:22px}.field{padding:42px 48px;position:relative;overflow:hidden}.field h1{font-size:128px;line-height:.86;margin:0;letter-spacing:-.075em}.field p{font-size:16px;color:#b8b9b7;max-width:500px;line-height:1.7}.search{height:58px;margin-top:34px;max-width:560px;border:1px solid #777b7d;display:flex;align-items:center;padding:0 18px;color:#c9c9c4}.search button{margin-left:auto;background:#efc64b;color:#111;border:0;padding:12px 24px;font-weight:900}.bars{position:absolute;left:48px;bottom:36px;display:flex;gap:5px;align-items:flex-end}.bars i{display:block;width:7px;background:#eee9de}.bars i:nth-child(4n){background:#e3493c}.bars i:nth-child(4n+2){background:#4e8fc7}
.active{background:#eee9de;color:#111;padding:30px;display:flex;flex-direction:column}.active .fac{font-size:56px;font-weight:900;line-height:1}.active small{margin-top:auto;color:#60615f;font-size:11px;letter-spacing:.15em}.active h2{font-size:54px;line-height:.95;margin:10px 0}.active p{font-size:13px;color:#555}.active .price{font-size:32px;color:#c33135;font-weight:900}.active .colors{display:flex;gap:6px;margin-top:16px}.active .colors span{height:9px;flex:1;background:#e3493c}.active .colors span:nth-child(2){background:#efc64b}.active .colors span:nth-child(3){background:#4e8fc7}.active button{margin-top:20px;border:0;background:#111;color:#fff;padding:14px;font-weight:800}
.footer{display:flex;gap:40px;padding-top:18px;font-size:11px;color:#9b9e9f}.footer b{color:#fff}
""",
    """
<header class="top"><div class="brand">燕食乡 / 菜单色码目录</div><span>56 道菜　08 个食堂　NO. 2026.12</span></header><div class="code-strip"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
<main class="hero"><aside class="index"><b>目录</b><span>01 首页</span><span>02 食堂</span><span>03 推荐</span><span>04 社区</span><span>05 我的</span></aside><section class="field"><h1>今天<br>去哪吃</h1><p>每条记录都由颜色、菜名与价位组成。搜索或选择一条菜单记录，其余条目退回细线数据场。</p><div class="search">输入菜名 / 食堂 / 口味<button>解码菜单</button></div><div class="bars"><i style="height:38px"></i><i style="height:72px"></i><i style="height:104px"></i><i style="height:58px"></i><i style="height:134px"></i><i style="height:90px"></i><i style="height:150px"></i><i style="height:112px"></i><i style="height:64px"></i><i style="height:144px"></i><i style="height:86px"></i><i style="height:126px"></i><i style="height:166px"></i><i style="height:100px"></i><i style="height:72px"></i><i style="height:122px"></i></div></section><aside class="active"><div class="fac">02 / 56</div><small>当前解码记录 · 今日推荐</small><h2>半只鸡<br>米线</h2><p>家园食堂 · 二层 · 闽南风味<br>咸鲜 / 午餐・晚餐</p><div class="price">¥18</div><div class="colors"><span></span><span></span><span></span></div><button>打开菜品记录</button></aside></main>
<footer class="footer"><span><b>红</b> 价位</span><span><b>黄</b> 口味</span><span><b>蓝</b> 供餐时段</span><span><b>绿</b> 供应状态</span></footer>
""",
)

write(
    "challenger-gate-board.html",
    "供餐时刻板",
    "#f4f1e8",
    """
body{color:#1c2a32;padding:0 48px}.top{height:78px;display:grid;grid-template-columns:220px 1fr auto;align-items:center;border-bottom:2px solid #1c2a32}.brand{font-size:24px;font-weight:900}.top nav{display:flex;gap:28px;font-size:13px}.clock{text-align:right}.clock b{font-size:26px;font-variant-numeric:tabular-nums}.clock span{display:block;color:#647273;font-size:11px}
.intro{display:flex;align-items:flex-end;justify-content:space-between;padding:28px 0 20px}.intro h1{font-size:66px;letter-spacing:-.04em;margin:0}.intro p{margin:8px 0 0;color:#5e6e70;font-size:14px}.search{width:430px;height:52px;background:white;border:1px solid #aeb8b4;display:flex;align-items:center;padding:0 16px;font-size:13px}.search button{margin-left:auto;border:0;background:#2e6b62;color:white;padding:10px 18px}
.board{display:grid;grid-template-columns:1.48fr .72fr;gap:18px;height:610px}.table{background:#fffdf8;border:1px solid #c8cec7}.thead{display:grid;grid-template-columns:112px 1fr 150px 80px 78px;padding:12px 18px;background:#1c2a32;color:#e9eee8;font-size:11px}.row{display:grid;grid-template-columns:112px 1fr 150px 80px 78px;align-items:center;min-height:64px;padding:0 18px;border-bottom:1px solid #dce0dc;font-size:13px}.row b{font-size:16px}.row .tag{justify-self:start;background:#e7efea;color:#2e6b62;padding:5px 9px;font-size:10px;font-weight:800}.row .warn{background:#f8e5bd;color:#87570d}.row strong{font-variant-numeric:tabular-nums}.row:hover{background:#f5f7f2}
.ticket{background:#2e6b62;color:#fff;padding:30px;position:relative}.ticket:before,.ticket:after{content:"";position:absolute;left:-10px;width:20px;height:20px;border-radius:50%;background:#f4f1e8}.ticket:before{top:180px}.ticket:after{top:340px}.ticket small{font-size:10px;letter-spacing:.16em;color:#cfe1d7}.ticket h2{font-size:50px;line-height:.96;margin:18px 0}.ticket dl{display:grid;grid-template-columns:82px 1fr;gap:12px;font-size:12px;border-top:1px dashed rgba(255,255,255,.4);padding-top:20px}.ticket dt{color:#cfe1d7}.ticket dd{margin:0}.ticket .price{font-size:38px;font-weight:900;color:#ffd88a;margin-top:24px}.ticket button{position:absolute;left:30px;right:30px;bottom:28px;border:0;background:#f4f1e8;color:#1c2a32;padding:14px;font-weight:900}
.foot{display:flex;justify-content:space-between;padding-top:16px;color:#657375;font-size:11px}
""",
    """
<header class="top"><div class="brand">燕食乡</div><nav><b>首页</b><span>今日推荐</span><span>社区</span><span>我的</span></nav><div class="clock"><b>12:06</b><span>当前餐次 · 午餐</span></div></header>
<section class="intro"><div><h1>今天去哪吃</h1><p>按供餐时段、食堂和窗口找饭，当前可供应状态会一直亮着。</p></div><div class="search">搜索菜名、拼音、窗口<button>查找</button></div></section>
<main class="board"><section class="table"><div class="thead"><span>状态</span><span>菜品</span><span>食堂 / 窗口</span><span>口味</span><span>售价</span></div><div class="row"><span class="tag">供应中</span><b>半只鸡米线</b><span>家园 · 二层 · 闽南风味</span><span>咸鲜</span><strong>¥18</strong></div><div class="row"><span class="tag">供应中</span><b>水煮牛柳盖饭</b><span>艺园 · 一层 · 小炒套餐</span><span>麻辣</span><strong>¥18</strong></div><div class="row"><span class="tag">供应中</span><b>黑椒牛肉烩意面</b><span>学五 · 一层 · 西式快餐</span><span>椒香</span><strong>¥16</strong></div><div class="row"><span class="tag warn">13:00 收档</span><b>海南鸡饭</b><span>畅春园 · 一层 · 海南鸡饭</span><span>咸鲜</span><strong>¥15</strong></div><div class="row"><span class="tag">供应中</span><b>香菇肉酱拌饭</b><span>燕南 · 一层 · 特色炒菜</span><span>酱香</span><strong>¥12</strong></div><div class="row"><span class="tag warn">17:00 开档</span><b>荔枝排骨汤</b><span>农园 · 二层 · 特色米粉</span><span>清甜</span><strong>¥7</strong></div><div class="row"><span class="tag">供应中</span><b>鸡腿肉盖饭</b><span>艺园 · 一层 · 小炒套餐</span><span>微辣</span><strong>¥16</strong></div></section>
<aside class="ticket"><small>当前选中 / 今日推荐</small><h2>半只鸡<br>米线</h2><dl><dt>食堂</dt><dd>家园食堂</dd><dt>窗口</dt><dd>二层 · 闽南风味</dd><dt>时段</dt><dd>11:00–13:30 / 17:00–19:00</dd><dt>评分</dt><dd>4.77 · 18 条评价</dd></dl><div class="price">¥18</div><button>查看菜品与位置</button></aside></main>
<footer class="foot"><span>8 个食堂有菜单 · 2 个整理中</span><span>时间与状态来自当前菜单记录，现场调整以窗口为准</span></footer>
""",
)

write(
    "canon.html",
    "清爽卡片式美食目录",
    "#f6f4f1",
    """
body{color:#262629;padding:32px 80px;background:radial-gradient(circle at 85% 8%,#f2e1df,transparent 24rem)}.top{display:flex;align-items:center;justify-content:space-between;height:58px}.brand{font-size:22px;font-weight:850}.top nav{display:flex;gap:30px;font-size:14px}.top button{border:0;background:#8a2737;color:#fff;padding:11px 20px;border-radius:99px;font-weight:700}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center;height:420px}.kicker{font-size:12px;color:#8a2737;font-weight:800;letter-spacing:.12em}.hero h1{font-size:82px;line-height:.98;letter-spacing:-.05em;margin:16px 0}.hero p{font-size:17px;color:#655e59;line-height:1.7;max-width:560px}.search{height:58px;margin-top:26px;background:#fff;border:1px solid #ddd5ce;border-radius:16px;display:flex;align-items:center;padding:0 7px 0 18px;color:#8b837d}.search button{margin-left:auto;border:0;border-radius:12px;background:#8a2737;color:white;padding:13px 22px;font-weight:800}.photos{height:330px;position:relative}.photo{position:absolute;border:6px solid rgba(255,255,255,.88);border-radius:22px;overflow:hidden;box-shadow:0 18px 40px rgba(50,35,25,.18)}.photo.a{width:280px;height:310px;left:70px;top:10px;transform:rotate(-4deg);background:linear-gradient(145deg,#e8cba3,#b66c45)}.photo.b{width:200px;height:160px;right:12px;top:0;transform:rotate(5deg);background:linear-gradient(145deg,#dcb573,#7f4f35)}.photo.c{width:240px;height:160px;right:38px;bottom:0;transform:rotate(3deg);background:linear-gradient(145deg,#c8d3ca,#6e8e7d)}.photo span{position:absolute;left:16px;bottom:12px;color:#fff;font-weight:800;text-shadow:0 2px 5px rgba(0,0,0,.35)}
.cats{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:6px}.cat{background:#fff;border:1px solid #e6dfd8;padding:14px 16px;border-radius:14px;font-size:13px}.cat b{display:block;font-size:16px}.cat small{color:#807873}.rec{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:22px}.card img,.card .img{height:130px;border-radius:14px;background:linear-gradient(145deg,#e6c28e,#b35e40);display:block}.card h3{font-size:16px;margin:10px 0 4px}.card p{margin:0;color:#746c66;font-size:12px}.card strong{float:right;color:#8a2737;font-size:15px}.section-title{display:flex;justify-content:space-between;align-items:end;margin-top:24px}.section-title h2{font-size:26px;margin:0}.section-title span{color:#8a2737;font-size:12px;font-weight:700}
""",
    """
<header class="top"><div class="brand">燕食乡</div><nav><b>首页</b><span>今日推荐</span><span>社区</span><span>我的</span></nav><button>摇一摇今天吃什么</button></header>
<main><section class="hero"><div><div class="kicker">北大食堂 · 每日决策指南</div><h1>今天去哪吃</h1><p>先选食堂，再挑一道菜。56 道实拍、真实售价、窗口位置和供应时段，把“吃什么”变成一次清楚的比较。</p><div class="search">输入菜名、食堂或口味<button>搜索</button></div></div><div class="photos"><div class="photo a"><span>今日主推 · 半只鸡米线</span></div><div class="photo b"><span>热汤</span></div><div class="photo c"><span>盖饭</span></div></div></section>
<section class="cats"><div class="cat"><b>家园食堂</b><small>8 道 · 广东 / 闽南</small></div><div class="cat"><b>学五食堂</b><small>12 道 · 全天供应</small></div><div class="cat"><b>农园食堂</b><small>10 道 · 川渝 / 东南亚</small></div><div class="cat"><b>艺园食堂</b><small>13 道 · 小炒盖饭</small></div><div class="cat"><b>全部食堂</b><small>8 个有菜单</small></div></section>
<div class="section-title"><h2>今日推荐</h2><span>查看全部</span></div><section class="rec"><article class="card"><span class="img"></span><h3>半只鸡米线<strong>¥18</strong></h3><p>家园食堂 · 咸鲜 · 4.77</p></article><article class="card"><span class="img" style="background:linear-gradient(145deg,#e6bb77,#b55f43)"></span><h3>水煮牛柳盖饭<strong>¥18</strong></h3><p>艺园食堂 · 麻辣 · 4.78</p></article><article class="card"><span class="img" style="background:linear-gradient(145deg,#d6c69d,#768965)"></span><h3>黑椒牛肉烩意面<strong>¥16</strong></h3><p>学五食堂 · 椒香 · 4.76</p></article><article class="card"><span class="img" style="background:linear-gradient(145deg,#d6c7ac,#85705a)"></span><h3>香菇肉酱拌饭<strong>¥12</strong></h3><p>燕南食堂 · 酱香 · 4.75</p></article></section></main>
""",
)

print("generated", len(list(OUT.glob("*.html"))), "decision sketches")
