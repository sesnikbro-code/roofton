from playwright.sync_api import sync_playwright as P
N='/tmp/n/node_modules/three/'
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':900,'height':1000},device_scale_factor=1.4);g.emulate_media(reduced_motion='reduce')
    def rt(r):
        u=r.request.url
        if u.startswith('http://localhost'): return r.continue_()
        if 'OrbitControls' in u: return r.fulfill(path=N+'examples/js/controls/OrbitControls.js',content_type='text/javascript')
        if 'three.min' in u: return r.fulfill(path=N+'build/three.min.js',content_type='text/javascript')
        r.abort()
    g.route('**/*',rt);g.goto('http://localhost:8130/index.html',wait_until='domcontentloaded');g.wait_for_function('!!RF.pdf')
    def s(name,k,ral,f,d,zoom=2,n='w'):
        g.evaluate("([k,r,f,n])=>{const c=RAL.find(x=>x[0]===r);RF.paint(k,{n:`RAL ${c[0]} ${c[1]}`,h:c[3]});RF.setExt(k,{f,d:'',n})}",[k,ral,f,n])
        g.evaluate(f"RF.show('{k}')");g.wait_for_function("document.getElementById('v-w').hidden");g.wait_for_timeout(1500)
        if d:
            g.click('#v-d')
            if d[0]=='S':g.click('[data-b=S]')
            g.click(f'[data-r={d[-1]}]') if g.locator('[data-r=R]').is_visible() else 0
        bb=g.locator('#cv').bounding_box();g.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
        for _ in range(zoom):g.mouse.wheel(0,-200);g.wait_for_timeout(120)
        g.wait_for_timeout(1800);g.locator('#cv').screenshot(path=f'/tmp/cat/opt/{name}.png');g.click('#v-x')
    s('feet','sq3-1','7016',1,'');s('dR','sq1-4','7016',0,'R');s('dL','sq1-4','1013',0,'L',n='b')
    s('nw','sq1-0','5024',0,'R',zoom=9);s('nb','sq1-0','5024',0,'R',zoom=9,n='b')
    for d in('R','L','SR','SL'):s('l'+d,'long3-0','5024',0,d)
