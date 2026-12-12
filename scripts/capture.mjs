import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {rooms} from '../src/plan.ts'
mkdirSync('docs/views',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1100,height:700}})
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto('http://127.0.0.1:4173')
const shot=async name=>{await p.screenshot({path:'docs/views/'+name+'.jpg',quality:86,timeout:60000});console.log(name)}
await shot('Welcome')
await p.getByText('Explore Exterior').click()
await p.locator('.loading').waitFor({state:'detached',timeout:80000})
console.log(await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
for(const [i,[name]] of rooms.entries()){
 if(process.argv.length>2&&!process.argv.slice(2).includes(String(i)))continue
 if(i){await p.getByTitle('Rooms',{exact:true}).click();await p.locator('.room').getByText(name,{exact:true}).or(p.locator('.room').filter({hasText:new RegExp('^'+name+'$')})).first().click()}
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))))
 await p.waitForTimeout(550)
 await shot(name)
}
await p.getByTitle('Settings').click()
await p.getByText('Return to cover').click()
await p.setViewportSize({width:390,height:844})
await shot('Mobile')
}finally{await browser.close()}
