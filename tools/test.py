"""Headless check of built books: python3 tools/test.py dist/books/os12.html … [--shot "<js that sets data-shot>" out.png]
Browser: $CHROME if set, else the first of google-chrome / chromium / brave found, else Playwright's own Chromium."""
import sys, os, shutil, asyncio, json
CHROME = os.environ.get('CHROME') or next((p for p in map(shutil.which, ('google-chrome', 'chromium', 'chromium-browser', 'brave')) if p), None)
from playwright.async_api import async_playwright
async def main(files, shot=None):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        for f in files:
            pg=await b.new_page(viewport={'width':1280,'height':900})
            errs=[]
            pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
            pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
            await pg.route('**/*',lambda r: r.abort() if 'fonts.g' in r.request.url else r.continue_())
            await pg.goto('file://'+os.path.abspath(f))
            await pg.wait_for_timeout(300)
            r=await pg.evaluate('''async()=>{
              document.querySelectorAll('details').forEach(d=>d.open=true);
              await new Promise(r=>setTimeout(r,400));
              if(window.V)V.init(document);
              let tot=0,ini=0,fail=[],empty=[];
              document.querySelectorAll('.viz[data-v]').forEach(v=>{tot++;if(v._v)ini++;if(/Visual failed/.test(v.textContent))fail.push(v.dataset.v);if(v._v&&v.children.length==0)empty.push(v.dataset.v)});
              let clicks=0;
              for(const b of document.querySelectorAll('.viz button')){ if(/Play/.test(b.textContent))continue; try{b.click();clicks++}catch(e){} }
              for(const i of document.querySelectorAll('.viz select')){ for(const o of i.options){ i.value=o.value; i.dispatchEvent(new Event('change',{bubbles:true})) } }
              await new Promise(r=>setTimeout(r,300));
              return {tot,ini,fail,empty,clicks,cards:document.querySelectorAll('details.tk').length,mcq:document.querySelectorAll('.mcq').length,
                unknown:[...document.querySelectorAll('.viz[data-v]')].filter(v=>!V.r[v.dataset.v]).map(v=>v.dataset.v),
                sw:document.documentElement.scrollWidth}
            }''')
            print(f.split('/')[-1], json.dumps(r), 'ERRORS:',errs[:8])
            if shot:
                await pg.evaluate("document.querySelectorAll('details').forEach((d,i)=>d.open=false)")
                await pg.evaluate(shot[0])
                await pg.wait_for_timeout(500)
                el=await pg.query_selector('[data-shot]')
                await (el.screenshot(path=shot[1]) if el else pg.screenshot(path=shot[1]))
            await pg.close()
        await b.close()
if __name__=='__main__':
    args=sys.argv[1:]; shot=None
    if '--shot' in args:
        i=args.index('--shot'); shot=(args[i+1],args[i+2]); args=args[:i]
    asyncio.run(main(args,shot))
