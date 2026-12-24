'use strict'
;(function(){
const original={x:132,y:15,material:0},canvas=$('#art')
let pos=read('layout',original),history=[],tilt=1,rotation=0,cancel,grab
function remember(){history.push({...pos});if(history.length>60)history.shift()}
function draw(){
 paint(()=>Art.roomWorld(tilt,rotation,Art.prFabric[pos.material],(pos.x-132)/100,(pos.y-15)/100))
 for(const k of ['x','y']){$('#'+k).value=pos[k];text('#'+k+'val',pos[k]+' cm')}
 text('#fabric',Art.prNames[pos.material]);act('#colors button',pos.material)
 $('#undo').disabled=!history.length;$('#restore').disabled=!read('layout',null)
 $('#left').disabled=tilt!==1||rotation<-.49;$('#right').disabled=tilt!==1||rotation>.49
}
choice('#views',['2D','3D'],1,i=>{cancel?.();let old=tilt;cancel=tween(.58,t=>{tilt=old+(i-old)*t;draw()})})
html('#colors',Art.prFabric.map((c,i)=>`<button aria-label="${Art.prNames[i]}" title="${Art.prNames[i]}" style="--shade:${c}"></button>`).join(''))
$$('#colors button').forEach((b,i)=>b.onclick=()=>{remember();pos={...pos,material:i};draw()})
on('#x,#y',el=>{remember();pos={...pos,[el.id]:+el.value};draw()},'input')
on('#home',()=>{cancel?.();tilt=1;rotation=0;act('#views button',1);draw()})
on('#right,#left',el=>{rotation+=(el.id==='left'?-1:1)*Math.PI/12;draw()})
on('#undo',()=>{if(history.length)pos=history.pop();draw()})
on('#snapshot',()=>{store('layout',pos);draw();if(read('layout',null))note('Layout saved on this device')})
on('#restore,#reset',el=>{remember();pos=el.id==='reset'?original:read('layout',original);draw()})
on('#export',()=>png('#art','planroom-'+(tilt?'3d':'plan')))
canvas.onpointerdown=e=>{
 const r=canvas.getBoundingClientRect();canvas.setPointerCapture(e.pointerId)
 remember();grab={x:e.clientX,y:e.clientY,old:{...pos},ratio:1/Math.min(r.width/1070,r.height/1000)}
}
canvas.onpointermove=e=>{
 if(!grab)return
 const a=(.66+rotation)*tilt, k=grab.ratio*100/(148-24*tilt),dx=(e.clientX-grab.x)*k,dy=(e.clientY-grab.y)*k/Math.cos(.99*tilt)
 pos={...pos,x:Math.round(Math.max(130,Math.min(303,grab.old.x+dx*Math.cos(a)+dy*Math.sin(a)))),y:Math.round(Math.max(10,Math.min(58,grab.old.y-dx*Math.sin(a)+dy*Math.cos(a))))};draw()
}
canvas.onlostpointercapture=()=>grab=null
document.fonts.load('18px Mono').then(draw)
})()

