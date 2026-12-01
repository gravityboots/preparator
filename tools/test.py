r"""Headless check of built pages: python3 tools/test.py dist/os/u1.html … [--shot "<js that sets data-shot>" out.png]
Opens every <details>, exercises widgets, and on pages with TeX reports rendered formulas, KaTeX errors and raw \( \[ left in text;
sw / sw390 = page scroll width at 1280 and 390 px (anything above the viewport width is horizontal overflow).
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
            pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)  # ERR_FAILED = the aborted font requests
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
              const raw=[],tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
              for(let n;n=tw.nextNode();){const e=n.parentElement;if(e.closest('script,style,textarea,.katex'))continue;const B=String.fromCharCode(92);if(n.data.includes(B+'(')||n.data.includes(B+'['))raw.push(n.data.trim().slice(0,60))}
              const tex={katex:document.querySelectorAll('.katex').length,scroll:[...document.querySelectorAll('.katex-display')].filter(k=>k.clientWidth&&k.scrollWidth>k.clientWidth&&getComputedStyle(k).overflowX!='hidden').length,errors:[...document.querySelectorAll('.katex-error')].map(e=>e.title.slice(0,80)),raw:raw.slice(0,5)};
              return {...(tex.katex||raw.length?{tex}:{}),tot,ini,fail,empty,clicks,cards:document.querySelectorAll('details.tk').length,mcq:document.querySelectorAll('.mcq').length,
                unknown:[...document.querySelectorAll('.viz[data-v]')].filter(v=>!V.r[v.dataset.v]).map(v=>v.dataset.v),
                sw:document.documentElement.scrollWidth}
            }''')
            await pg.set_viewport_size({'width':390,'height':900}); await pg.wait_for_timeout(400)
            r['sw390']=await pg.evaluate('document.documentElement.scrollWidth')
            if 'tex' in r: r['tex']['scroll390']=await pg.evaluate("[...document.querySelectorAll('.katex-display')].filter(k=>k.clientWidth&&k.scrollWidth>k.clientWidth&&getComputedStyle(k).overflowX!='hidden').length")
            await pg.set_viewport_size({'width':1280,'height':900})
            print('/'.join(f.split('/')[-2:]), json.dumps(r), 'ERRORS:',errs[:8])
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
