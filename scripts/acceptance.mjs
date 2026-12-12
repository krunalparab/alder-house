import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1280,height:800}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
const click=async s=>p.getByTitle(s,{exact:true}).click()
const button=async s=>p.getByRole('button',{name:s,exact:true}).first().click()
const room=async n=>{await click('Rooms');await button(n)}
const ready=async()=>{await p.waitForSelector('.bar');await p.locator('.loading').waitFor({state:'detached',timeout:120000});await p.waitForTimeout(500)}
const state=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem('alder-v1')))
const item=async id=>(await state()).all.find(o=>o.id===id)
const choose=async id=>{await p.locator('.picker').selectOption(id);await p.waitForSelector('.inspector')}
const close=()=>button('Close inspector')
await p.goto('http://127.0.0.1:4173/')
await p.screenshot({path:'docs/views/Welcome.jpg'})
const loadStart=Date.now()
await button('Explore Exterior');await ready()
console.log('Ready after',Date.now()-loadStart,'ms',await p.evaluate(()=>{
 const gl=document.querySelector('canvas').getContext('webgl2')
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'Renderer private'
}))
await room('Front steps')
await p.waitForTimeout(400)
await p.keyboard.press('e')
assert((await item('front-door-1')).on)
await p.waitForTimeout(700)
await p.keyboard.down('w');await p.waitForFunction(()=>document.querySelector('.loc strong').innerText==='Foyer',null,{timeout:20000});await p.keyboard.up('w')
assert.equal(await p.locator('.loc strong').innerText(),'Foyer')
console.log('Front door and WASD passed')
await room('Staircase')
await p.keyboard.down('w')
await p.waitForFunction(()=>document.querySelector('.loc strong').innerText==='Landing',null,{timeout:14000})
await p.keyboard.up('w')
console.log('Upper floor reached')
await room('Living room');await p.waitForTimeout(1000)
await p.mouse.click(728,434)
await p.waitForSelector('.inspector')
console.log('Picked',await p.locator('.inspector h2').innerText())
assert.equal(await p.locator('.inspector h2').innerText(),'Como sofa')
await close()
await click('Edit')
await p.mouse.move(728,434)
await p.mouse.down()
await p.mouse.move(705,434,{steps:4})
await p.mouse.up()
await p.waitForSelector('.inspector')
const dragged=await item('como-sofa-1')
console.log(await p.locator('[role=status]').allTextContents())
assert(dragged.x!==3.04||dragged.z!==3.23,'sofa drag')
console.log('Dragged sofa',dragged.x,dragged.z)
await click('Undo')
await choose('como-sofa-1')
await button('Left');assert.equal((await item('como-sofa-1')).x,2.94)
await button('#ae5940')
await close()
await click('Undo');assert(!((await item('como-sofa-1')).color))
await click('Redo');assert.equal((await item('como-sofa-1')).color,'#ae5940')
await click('Save');await p.reload();await button('Enter House');await ready()
assert.equal((await item('como-sofa-1')).color,'#ae5940')
assert.equal((await item('como-sofa-1')).x,2.94)
console.log('Sofa, colour, undo, redo, save, reload passed')
await room('Dining room');await click('Edit');await choose('dune-chair-1');await button('Rotate');assert((await item('dune-chair-1')).r>.2);await close()
for(const [name,kinds] of [['Kitchen',['panel','drawer','basin','pendant']],['Living room',['window','fan','curtain']],['Guest bedroom',['door']]]){
 await room(name);await click('Edit')
 for(const k of kinds){
 const ids=await p.locator('.picker option').evaluateAll(opts=>opts.map(a=>a.value))
 const o=(await state()).all.find(a=>a.k===k&&ids.includes(a.id))
 if(!o)throw Error('Missing '+k)
 await choose(o.id);await p.locator('.inspector .dark').first().click()
 assert.notEqual((await item(o.id)).on,o.on)
 await p.waitForTimeout(300)
 await p.locator('.inspector .dark').first().click();assert.equal((await item(o.id)).on,o.on)
 await close();console.log('Toggled',o.id)
 }
}
await room('Living room');await click('Structure')
for(const name of ['Wall','Living floor']){
 const ids=await p.locator('.picker option').evaluateAll(opts=>opts.map(a=>a.value))
 const o=(await state()).all.find(a=>a.name===name&&ids.includes(a.id))
 await choose(o.id);await p.locator('.inspector select').first().selectOption('stone')
 assert.equal((await item(o.id)).m,'stone');await close()
}
await click('Lighting');await button('Night');assert.equal((await state()).sun,4);await click('Lighting')
await p.waitForTimeout(650);await p.screenshot({path:'docs/views/Night.jpg'})
await click('Settings');await button('Open saved house');assert.equal((await state()).sun,1)
await p.waitForTimeout(2700)
for(const key of ['Plan','Orbit']){
 await click(key);await p.waitForTimeout(650);await p.screenshot({path:'docs/views/'+key+'.jpg',quality:85})
}
await click('Rooms');await button('Start Guided Tour')
await p.waitForFunction(()=>document.querySelector('.loc strong').innerText==='Front steps',null,{timeout:30000})
await button('Stop tour')
await p.setViewportSize({width:390,height:844})
await room('Living room');await p.waitForTimeout(450);await p.screenshot({path:'docs/views/MobileViewer.jpg'})
await click('Settings')
for(const tier of ['Balanced','Performance','High']){
 await p.locator('label').filter({hasText:'Graphics quality'}).locator('select').selectOption(tier)
 await p.waitForTimeout(1000)
 const sample=await p.evaluate(async()=>{
 const canvas=document.querySelector('canvas'),start=performance.now()
 for(let i=0;i<15;i++)await new Promise(requestAnimationFrame)
 return {width:canvas.width,height:canvas.height,frameMs:Math.round((performance.now()-start)/15)}
 })
 console.log(tier,sample)
 await p.screenshot({path:'docs/views/'+tier+'.jpg',quality:86})
 assert.equal(await p.evaluate(()=>localStorage.getItem('quality')),tier)
}
console.log('Wall, floor, time, saved version, views, tour and mobile passed',errors)
assert.deepEqual(errors,[])
}finally{await b.close()}
