# בונה את catalog.pdf מתוך index.html. הרצה: python3 tools/build_catalog.py <תיקיית תמונות התוספות> <תיקיית גופן Heebo>
import sys,re,io,base64,json,os,pathlib
from PIL import Image
from bs4 import BeautifulSoup
import segno
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent;OPT,FONT=map(pathlib.Path,sys.argv[1:3])
src=(R/'index.html').read_text('utf8');doc=BeautifulSoup(src,'html.parser')
DEF=json.loads(re.search(r'const DEF=(\{.*?\});',src)[1])
ver=doc.select_one('#ver').text
def uri(im,q=86):
    b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q,optimize=True);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def shot(g):
    i=g.select_one('.shot');m=Image.open(R/i['src'].split('?')[0]).convert('RGBA')
    if i.get('data-g'):
        b=Image.new('RGBA',m.size,DEF[i['data-g']]);b.alpha_composite(m);m=b
    return m
def photo(n,s=520):return uri(Image.open(R/'img'/n).convert('RGB').resize((s,s),Image.LANCZOS))
logo='data:image/webp;base64,'+base64.b64encode((R/'img/logo.webp').read_bytes()).decode()
font=''.join(f"@font-face{{font-family:H;font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode((FONT/f'heebo-{s}-{w}-normal.woff2').read_bytes()).decode()});unicode-range:{u}}}" for w in(400,500,700,800) for s,u in(('hebrew','U+0590-05FF,U+20AA,U+FB1D-FB4F'),('latin','U+0000-024F,U+2000-206F')))
CAT=[('long','#616d2d',['long-s.jpg','long-a.jpg','long-t.jpg'],[3,2,3],1),('square','#3f7383',['sq-a.jpg','sq-k.jpg','sq-t.jpg','sq-b.jpg'],[2,2,1],2),('round','#a85a2c',['r-a.jpg','r-c.jpg','r-o.jpg'],[2,1],1),('trap','#454b50',['tb.jpg','tt.jpg'],[1],0)]
pages=[];toc=[];num=3
def page(body,cls='',tab=None,n=None,anchor=''):
    t=f'<div class="tab" style="background:{tab[1]};top:{tab[2]}mm"><span>{tab[0]}</span></div>' if tab else ''
    f=f'<div class="foot"><span>רופטון אדניות בע״מ</span><span class="pn"{f""" style="background:{tab[1]}" """ if tab else ""}>{n}</span><span dir="ltr">052-6440846</span></div>' if n else ''
    pages.append(f'<section class="p {cls}" {f"id={anchor}" if anchor else ""}>{body}{t}{f}</section>')
def block(g,col,big):
    b=g.select('.c button');k=len(b);fr=g.select_one('.c')['style'].split('grid-template-columns:')[1];cells=''
    for x in b:
        parts=[q.strip() for q in x['aria-label'].split(',')];d=[q for q in parts if re.search(r'\d',q)]
        cells+='<div class="cell">'+''.join(f'<div><span>{re.sub(r" [0-9]+$","",q)}</span><b>{q.split()[-1]}</b></div>' for q in d)+'</div>'
    h=g.select_one('h3 span').text;stone='st' in g['class'];im=shot(g)
    if stone:im=im.crop((0,90,im.width,90+300))
    cols=fr if k>1 else '1fr';rm=g.select_one('.rim p');rim=f'<div class="rim" style="grid-template-columns:{cols}"><p style="{rm["style"]}">שפה רחבה, שונה מהשאר</p></div>' if rm else ''
    return f'<article class="g{" big" if big else ""}"><header style="border-color:{col}"><h3>{h}</h3><span style="color:{col}">{str(k)+" גדלים" if k>1 else "גודל אחד"}</span></header>{rim}<img src="{uri(im)}"><div class="cells" style="grid-template-columns:{cols};--c:{col}">{cells}</div></article>'
total=0;body_pages=[]
for ci,(cid,col,ph,split,rp) in enumerate(CAT):
    s=doc.select_one('section#'+cid);gs=[g for g in s.select('.g')];name=s.h2.text;desc=s.select_one('h2+p').text;cnt=sum(len(g.select('.c button')) for g in gs);total+=cnt
    print(cid,len(gs),cnt);assert sum(split)==len(gs),(cid,len(gs))
    toc.append((name,desc,cnt,num,col,cid,ph[0]));i=0;tab=(name,col,40+ci*52)
    for j,n in enumerate(split):
        top=f'<div class="ch" style="background:{col}"><div><h2>{name}</h2><p>{desc} <br>לא נבחר צבע? הצבע יהיה צבע הבסיס, אוף־וייט. כל צבע אחר בתוספת 10%.</p></div><b>{ci+1}</b></div>' if j==0 else f'<div class="cs" style="border-color:{col}"><b style="color:{col}">{name}</b><span>המשך</span></div>'
        inner=''.join(block(g,col,cid in('round','trap')) for g in gs[i:i+n]);i+=n
        if j==rp:
            inner+=f'<div class="real r{len(ph)}"><h4>מהייצור שלנו</h4><div>{"".join(f"""<img src="{photo(x,760)}">""" for x in ph)}</div></div>'
        body_pages.append((top+f'<div class="in c-{cid} s{j}">{inner}</div>',tab,num,cid if j==0 else ''));num+=1
opt=num;order=num+1
def o(n,cut):
    m=Image.open(OPT/(n+'.png')).convert('RGB');w,h=m.size;x0,y0,x1,y1=cut;return uri(m.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))),88)
# שער
hero=Image.open(R/'img/hero.jpg')
page(f'<img class="hero" src="{uri(hero.crop((0,0,1376,768)),92)}"><div class="cv"><img class="lg" src="{logo}"><div class="ttl"><h1>קטלוג מוצרים</h1><p>אדניות וכדים קומפוזיטיים בעבודת יד</p></div></div><div class="cstrip">{"".join(f"""<div style="background:{c[4]}"><b>{c[0]}</b><span>{c[2]} גדלים</span></div>""" for c in toc)}</div><div class="cend"><span>2026</span><span>{total} גדלים. כל גוון ממניפת RAL.</span><span dir="ltr">052-6440846</span></div>','cover')
# תוכן
rows=''.join(f'<a href="#{c[5]}" class="tr"><img src="{photo(c[6],300)}"><div><h3 style="color:{c[4]}">{c[0]}</h3><p>{c[1]} {c[2]} גדלים.</p></div><b style="background:{c[4]}">{c[3]}</b></a>' for c in toc)
rows+=''.join(f'<a href="#{i}" class="tr sm"><div><h3>{t}</h3></div><b>{n}</b></a>' for i,t,n in(('opt','רגליות וניקוז',opt),('order','טופס הזמנה',order)))
facts=[('עבודת יד','חומר קומפוזיטי בקווים נקיים.'),('לשימוש בחוץ','מים, לחות ושמש ישירה.'),('כל גוון','לא נבחר צבע? הצבע יהיה צבע הבסיס, אוף־וייט. כל צבע אחר בתוספת 10%.'),('תוספות','רגליות בגובה 4 ס״מ וחיבור לניקוז.')]
page(f'<div class="pt"><h2>מה בקטלוג</h2></div><div class="toc">{rows}</div><div class="facts">{"".join(f"<div><h4>{a}</h4><p>{b}</p></div>" for a,b in facts)}</div><div class="sp"><h4>יש גם מידות מיוחדות</h4><p>אדנית בקווים ישרים, מלבן או ריבוע, באורך עד 240 ס״מ, לפי הזמנה.</p></div><p class="nt">כל המידות בס״מ. תמונת השער ותמונות הגדלים הן הדמיה. תמונות "מהייצור שלנו" הן של מוצרים אמיתיים.</p>',n=2)
for b,t,n,a in body_pages:page(b,tab=t,n=n,anchor=a)
dk='#2f373b'
fig=lambda n,cut,cap:f'<figure><img src="{o(n,cut)}"><figcaption>{cap}</figcaption></figure>'
L=(.16,.05,.84,.78);S=(.2,.0,.8,.92)
page(f'<div class="ch" style="background:{dk}"><div><h2>רגליות וניקוז</h2><p>תוספות לכל דגם, לפי בחירה.</p></div></div><div class="in op"><div class="two"><div><h3>רגליות בגובה 4 ס״מ</h3><p>מרימות את האדנית מהרצפה.</p></div>{fig("feet",(.2,.06,.8,.86),"דגם 50×50, גובה 60, עם רגליות")}</div><h3>חיבור לניקוז</h3><p>חיבור למערכת ניקוז מרכזית במחברי טכנורם, בלבן או בשחור. בוחרים מיקום: ימין, אמצע או שמאל. אפשר להוסיף ניקוזים בכל הצדדים, בתוספת תשלום. ימין ושמאל הם כשעומדים מול הפאה עם הניקוז.</p><h4>מרובעות וטרפז</h4><div class="f2">{fig("dR",(.22,.0,.78,.9),"צד ימין, ניקוז לבן")}{fig("dL",(.22,.0,.78,.9),"צד שמאל, ניקוז שחור")}</div><h4>מלבניות</h4><div class="f4">{fig("lR",L,"פאה גדולה, ימין")}{fig("lL",L,"פאה גדולה, שמאל")}{fig("lSR",L,"פאה קטנה, ימין")}{fig("lSL",L,"פאה קטנה, שמאל")}</div><p class="nt">איורים להמחשה. בכדים עגולים אין בחירת צד.</p></div>',n=opt,anchor='opt')
qr=lambda t:segno.make(t,error='m').svg_data_uri(scale=4,border=0,dark=dk)
page(f'<div class="ch" style="background:#616d2d"><div><h2>טופס הזמנה</h2><p>ממלאים, מצלמים ושולחים בוואטסאפ. אפשר גם להתקשר.<br>לא נרשם צבע? הצבע יהיה צבע הבסיס, אוף־וייט.</p></div></div><div class="in"><div class="fl"><div>שם</div><div>טלפון</div><div>מיקום</div><div>תאריך</div></div><table><tr><th>דגם</th><th>מידות</th><th>צבע</th><th>רגליות</th><th>ניקוז ומיקום</th><th>כמות</th></tr>{"<tr>"+"<td></td>"*6+"</tr>" if 0 else ("<tr>"+"<td></td>"*6+"</tr>")*14}</table><div class="fl one"><div>הערות</div></div><div class="ct"><img class="lg" src="{logo}"><div><h3>להצעת מחיר</h3><b dir="ltr">052-6440846</b><p>טלפון ווואטסאפ</p></div><figure><img src="{qr("https://wa.me/972526440846")}"><figcaption>וואטסאפ</figcaption></figure><figure><img src="{qr("https://sesnikbro-code.github.io/roofton/")}"><figcaption>קטלוג באתר</figcaption></figure></div></div>',n=order,anchor='order')
css=font+'''
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:400 10.5pt/1.45 H;color:#2f373b;-webkit-print-color-adjust:exact}h1,h2,h3,h4{font-weight:700;line-height:1.15}a{color:inherit;text-decoration:none}
.p{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;background:#fff}.p:last-child{break-after:auto}
.foot{position:absolute;bottom:0;inset-inline:15mm;height:14mm;display:flex;align-items:center;justify-content:space-between;border-top:.3mm solid #d9dcd6;font-size:9pt;color:#69716f}.foot span{flex:1}.foot span:last-child{text-align:left}.foot .pn{flex:none;background:#2f373b;color:#fff;font-weight:700;font-size:11pt;width:14mm;text-align:center;align-self:stretch;display:grid;place-items:center}
.tab{position:absolute;left:0;width:8mm;height:48mm;display:grid;place-items:center;color:#fff;font-weight:500;font-size:9pt;border-radius:0 2mm 2mm 0}.tab span{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}
.ch{height:34mm;padding:0 15mm 0 20mm;color:#fff;display:flex;align-items:center;justify-content:space-between}.ch h2{font-size:30pt;font-weight:800}.ch p{font-size:12pt;margin-top:1.5mm}.ch>b{font-size:72pt;font-weight:800;opacity:.35;line-height:1}
.cs{margin:11mm 15mm 0;padding-bottom:2mm;border-bottom:.7mm solid;display:flex;gap:3mm;align-items:baseline;font-size:10.5pt;color:#69716f}.cs b{font-size:15pt}
.in{padding:8mm 15mm 0}.g{margin-bottom:7mm}.g header{display:flex;justify-content:space-between;align-items:baseline;border-inline-start:2mm solid;padding-inline-start:3mm;margin-bottom:2.5mm}.g h3{font-size:14pt}.g header span{font-weight:500;font-size:10.5pt}.g>img{display:block;width:100%}
.cells{display:grid;border-top:1mm solid var(--c)}.cell{padding:1.6mm 2mm;background:#f3f4f0;border-inline-start:.4mm solid #fff;font-size:9.2pt}.cell:first-child{border:0}.cell div{display:flex;justify-content:center;gap:1.6mm;align-items:baseline;line-height:1.35}.cell span{color:#59615f;white-space:nowrap}.cell b{font-weight:700;font-size:11pt}
.c-long.s0 .g>img{max-height:51mm;object-fit:cover}.c-long .g{margin-bottom:6mm}
.real h4{font-size:12pt;margin-bottom:2mm}.real>div{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.real img{width:100%;display:block}.c-long .real img{height:41mm;object-fit:cover}.real.r2>div,.real.r4>div{grid-template-columns:1fr 1fr}.real.r4 img{height:73mm;object-fit:cover}
.cover .hero{position:absolute;inset:0 0 auto;width:210mm;height:150mm;object-fit:cover;object-position:30% 50%}.cv{position:absolute;top:150mm;inset-inline:0;height:88mm;display:flex;align-items:center;justify-content:space-between;padding:0 18mm;background:#fff}.cv .lg{width:66mm}.ttl h1{font-size:47pt;font-weight:800;line-height:1.02;width:90mm}.ttl p{font-size:14pt;margin-top:4mm;color:#59615f;width:80mm}.cv .ttl{order:-1}
.cstrip{position:absolute;top:238mm;inset-inline:0;height:37mm;display:grid;grid-template-columns:repeat(4,1fr);color:#fff}.cstrip div{display:flex;flex-direction:column;justify-content:center;padding:0 7mm}.cstrip b{font-size:14pt;line-height:1.2}.cstrip span{font-size:10.5pt;margin-top:1mm}
.cend{position:absolute;bottom:0;inset-inline:0;height:22mm;padding:0 18mm;background:#2f373b;color:#fff;display:flex;align-items:center;justify-content:space-between;font-size:12pt;font-weight:500}
.pt{padding:18mm 15mm 0}.pt h2{font-size:33pt;font-weight:800}.toc{padding:7mm 15mm 0}.tr{display:flex;align-items:center;gap:6mm;border-bottom:.3mm solid #d9dcd6;padding:2.5mm 0}.tr img{width:29mm;height:29mm;object-fit:cover}.tr>div{flex:1}.tr h3{font-size:17pt}.tr p{font-size:11.5pt;margin-top:1mm}.tr>b{width:13mm;height:13mm;display:grid;place-items:center;background:#2f373b;color:#fff;font-size:14pt}.tr.sm h3{font-size:13.5pt}.tr.sm>b{height:9mm;font-size:12pt}
.facts{margin:9mm 15mm 0;display:grid;grid-template-columns:repeat(4,1fr);gap:5mm}.facts div{border-top:1mm solid #616d2d;padding-top:2.5mm}.facts h4{font-size:12pt;margin-bottom:1mm}.facts p{font-size:10pt}.nt{font-size:9pt;color:#69716f;margin-top:4mm}.pt~.nt{margin:7mm 15mm 0}
.sp{margin:7mm 15mm 0;background:#616d2d;color:#fff;padding:4.5mm 6mm}.sp h4{font-size:16pt}.sp p{font-size:11.5pt;margin-top:1mm}.sp+.nt{margin:5mm 15mm 0}
.op h3{font-size:16pt}.op h4{font-size:11.5pt;margin:4mm 0 2mm}.op p{font-size:10.5pt;margin-top:1mm}.two{display:grid;grid-template-columns:1fr 78mm;align-items:center;margin-bottom:6mm}figure{display:block}figure img{display:block;width:100%}figcaption{font-size:9.5pt;font-weight:500;text-align:center;background:#f3f4f0;padding:1.2mm}.f2{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.f2 img{height:56mm;object-fit:cover;object-position:50% 100%}.f4{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}
.rim{display:grid}.rim p{justify-self:center;position:relative;margin:0 0 3mm;padding:1mm 3mm;border-radius:2mm;background:#f3d79a;font-size:9.5pt;font-weight:500}.rim p:after{content:'';position:absolute;top:100%;left:50%;margin-left:-2mm;border:2mm solid transparent;border-top-color:#f3d79a;border-bottom:0}
.fl{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm;margin-bottom:6mm}.fl div{border-bottom:.3mm solid #2f373b;height:11mm;display:flex;align-items:flex-end;font-weight:500;padding-bottom:1mm}.fl.one{grid-template-columns:1fr;margin-top:1mm}table{width:100%;border-collapse:collapse;table-layout:fixed}th{background:#2f373b;color:#fff;font-weight:500;height:9mm;font-size:10pt}td{border:.3mm solid #a9afa8;height:9.6mm}th:nth-child(4){width:18mm}th:last-child{width:17mm}
.ct{display:flex;align-items:center;gap:8mm;background:#f3f4f0;padding:5mm 7mm;margin-top:2mm}.ct .lg{width:31mm;mix-blend-mode:multiply}.ct>div{flex:1}.ct h3{font-size:13pt}.ct b{font-size:22pt;font-weight:800;line-height:1.2}.ct figure{width:21mm}.ct figcaption{background:none;font-size:8.5pt;white-space:nowrap;padding:1mm 0 0}
'''
html=f'<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>קטלוג רופטון אדניות</title><style>{css}</style></head><body>{"".join(pages)}</body></html>'
pathlib.Path('/tmp/catalog.html').write_text(html,'utf8')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page();g.goto('file:///tmp/catalog.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(800)
    print('overflow',g.evaluate("[...document.querySelectorAll('.p')].map((p,i)=>{const f=p.querySelector('.foot');if(!f)return 0;const t=f.getBoundingClientRect().top;return Math.round(Math.max(...[...p.querySelectorAll('.in>*,.nt')].map(e=>e.getBoundingClientRect().bottom),0)-t)})"))
    g.pdf(path=str(R/'catalog.pdf'),prefer_css_page_size=True,print_background=True,outline=True,tagged=True)
print(os.path.getsize(R/'catalog.pdf'),len(pages))
