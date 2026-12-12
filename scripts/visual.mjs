import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {rooms} from '../src/plan.ts'
const target='docs/'+(process.argv[2]||'after')
mkdirSync(target,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',e=>{console.log(e.message);process.exitCode=1})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,480));process.exitCode=1}})
await p.addInitScript(()=>localStorage.setItem('quality','High'))
await p.goto('http://127.0.0.1:4173')
await p.getByText('Explore Exterior').click()
await p.locator('.loading').waitFor({state:'detached',timeout:120000})
await p.addStyleTag({content:'.bar,.bottom,.aim,.touch,.picker{opacity:0!important}'})
async function shot(name){
 await p.waitForTimeout(750)
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 await p.screenshot({path:target+'/'+name+'.jpg',quality:92,timeout:60000})
 console.log(name)
}
for(const [i,[name]] of rooms.entries()){
 if(process.argv.length>3&&!process.argv.slice(3).includes(String(i)))continue
 if(i){await p.getByTitle('Rooms',{exact:true}).click();await p.locator('.room').filter({hasText:new RegExp('^'+name+'$')}).first().click()}
 await shot(name)
 if([3,4,5,7,12].includes(i)){
 await p.mouse.move(640,400);await p.mouse.down()
 await p.mouse.move(i===3?663:631,465,{steps:5});await p.mouse.up()
 await p.keyboard.down('w');await p.waitForTimeout(i===3?350:670);await p.keyboard.up('w')
 await shot(name+' detail')
 }
 if(i===3||i===0){
 if(i===3){await p.getByTitle('Rooms',{exact:true}).click();await p.locator('.room').filter({hasText:/^Living room$/}).first().click()}
 for(const t of ['Evening','Night','Afternoon']){
 await p.getByTitle('Lighting').click();await p.getByRole('button',{name:t,exact:true}).click();await p.getByTitle('Lighting').click()
 if(t!=='Afternoon')await shot(name+' '+t)
 }
 }
}
}finally{await browser.close()}
