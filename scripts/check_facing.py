"""Sample a 360px-wide browser rendering for four occupied-tile directions."""
from check_handoff import sync_playwright, which, URL, move, press, finish, SOUTH, expect
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page(viewport={"width":360, "height":740})
    page.goto(URL+"/#wr2~hold~1.Tide.rings")
    page.wait_for_selector("#app[data-room-id='threshold-1']")
    move(page,"sDDWW")
    # Compare the pointer core against the board ink after all overlays.
    def ink(x,y,dx,dy):
        return page.locator("canvas").evaluate("""(canvas,[x,y,dx,dy])=>{
          const context=canvas.getContext("2d");
          const xx=2*(72*x+36+27*dx), yy=2*(72*y+36+27*dy);
          const data=context.getImageData(xx-4,yy-4,8,8).data;
          let count=0;
          for(let i=0;i<data.length;i+=4)
            if(data[i]===18&&data[i+1]===60&&data[i+2]===61)count++;
          return count;
        }""",[x,y,dx,dy])
    def pointer(x,y,dx,dy):
        assert ink(x,y,dx,dy)>=58, (x,y,dx,dy)
        # A bright outline separates the pointer from a dark ring or badge.
        assert page.locator("canvas").evaluate("""(canvas,[x,y,dx,dy])=>{
           const ctx=canvas.getContext("2d");
           for(let i=3;i<=9;i+=.5){
             const px=ctx.getImageData(2*(72*x+36+27*dx+i*dy),2*(72*y+36+27*dy+i*dx),1,1).data;
             if(px[0]>225 && px[1]>210 && px[2]>175) return true;
           }
           return false;
        }""",[x,y,dx,dy]), "Pointer edge lost against ring"
    for seq,dx,dy in [("",0,-1),("A",-1,0),("D",1,0),("WFWS",0,1)]:
        move(page,seq)
        pointer(5,2,dx,dy)
    for seq,dx,dy in [("ws",0,1),("sw",0,-1),("da",-1,0),("ad",1,0)]:
        move(page,seq)
        pointer(1,4,dx,dy)
    move(page,"r")
    finish(page,SOUTH)
    def default_allowed():
        return page.evaluate("""() => window.dispatchEvent(new KeyboardEvent("keydown",
                {key:"ArrowDown",cancelable:true,bubbles:true}))""")
    assert default_allowed(), "Completed room intercepted a browser key"
    press(page,"Remix a room")
    assert default_allowed(), "Editor intercepted a browser key"
    print("PASS: occupied gate and plate pointers, free navigation at 360px")
    browser.close()
