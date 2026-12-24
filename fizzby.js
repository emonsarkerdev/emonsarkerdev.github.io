'use strict'
;(function(){
const flavours=[
 ['Blood Orange','#ffbd62','#602216','#f64a1d','A bright citrus hit with a mellow, bittersweet finish. A little tartness cuts through the bubbles.',62,12],
 ['Key Lime','#caf06a','#123e31','#47871c','Fresh lime juice and zest, with a clean sparkle that pairs beautifully with a salty snack.',48,9],
 ['Pink Grapefruit','#ffb6d1','#681639','#fa4975','Pink grapefruit and a touch of orange. Soft at first, with a sharp, fragrant finish.',55,10]
]
let index=0,mix=read('mix',[2,2,2]),bag=read('bag',[]),t=0
const dot=i=>`<i class="citrus" style="--c:${flavours[i][3]}"></i>`
function render(){
 const [,bg,fg,,desc,cal,sugar]=flavours[index]
 document.body.style.setProperty('--bg',bg)
 document.body.style.setProperty('--ink',fg)
 document.body.style.setProperty('--accent',fg)
 text('#number',pad(index+1));text('#taste',flavours[index][0]);text('#desc',desc)
 html('#stats',`<div><strong>${cal}</strong>kcal</div><div><strong>${sugar}g</strong>sugars</div><div><strong>330</strong>ml</div>`)
 paint(()=>Art.soda(index,t))
}
choice('#pick',flavours.map(([name],i)=>dot(i)+name),0,i=>{
 index=i;render();if(!reduce)$('#art').animate([{transform:'rotate(-9deg) scale(.83)'},{transform:'none'}],{duration:520,easing:'cubic-bezier(.1,.8,.1,1)'})
})
function builder(){
 let left=6-mix.reduce((a,b)=>a+b,0)
 html('#six',mix.map((n,i)=>`<i style="background:${flavours[i][3]}">f</i>`.repeat(n)).join('')+'<i style="background:#eadfbd"></i>'.repeat(left))
 text('#left',left?`${left} more to complete your pack`:'Your pack is full')
 $('#add').disabled=left>0
 mix.forEach((n,i)=>{text('#qty'+i,n);$('#minus'+i).disabled=!n;$('#plus'+i).disabled=!left})
 text('#count',bag.reduce((a,b)=>a+b.units,0))
 store('mix',mix);store('bag',bag)
}
html('#mix',flavours.map(([n],i)=>`<div class="adjust">${dot(i)}<strong>${n}</strong><button aria-label="Remove ${n}" id="minus${i}">−</button><output id="qty${i}"></output><button aria-label="Add ${n}" id="plus${i}">+</button></div>`).join(''))
flavours.forEach((_,i)=>{on('#minus'+i,()=>{mix[i]--;builder()});on('#plus'+i,()=>{mix[i]++;builder()})})
on('#even',()=>{mix=[2,2,2];builder()})
function cart(){
 const total=bag.reduce((a,b)=>a+b.units*14,0)
 dialog('Your bag',bag.length?bag.map((b,i)=>`<div class="adjust"><strong>Six-pack<br><small>${b.mix.map((v,j)=>v?v+' × '+flavours[j][0]:'').filter(Boolean).join(', ')}</small></strong><button aria-label="Remove pack" data-i="${i}" data-d="-1">−</button>${b.units}<button aria-label="Add pack" data-i="${i}" data-d="1">+</button></div>`).join('')+`<h3>Subtotal · ${fmt(total)}</h3><button class="btn" id="receipt">Download bag summary ↓</button><small>Concept storefront. No payments or orders are collected.</small>`:`<p>Your bag is empty. Mix six cans to start.</p><a class="btn" id="shop" href="#pack">Build a pack →</a>`)
 on('#shop',closeSheet)
 on('[data-d]',el=>{const i=+el.dataset.i;bag[i].units+=Number(el.dataset.d);if(!bag[i].units)bag.splice(i,1);builder();cart()})
 on('#receipt',()=>download('fizzby-bag.txt','Fizzby • Bag summary\n'+bag.map(b=>`${b.units} pack(s) of ${b.mix.map((v,i)=>v+' '+flavours[i][0]).join(', ')}`).join('\n')+'\nSubtotal '+fmt(total)+'\nNo payment taken.'))
}
on('.bag',cart);on('#add',()=>{const match=bag.find(b=>String(b.mix)===String(mix));if(match)match.units++;else bag.push({mix:[...mix],units:1});builder();cart()})
builder()
Promise.all(['Fo8','D7','D9'].map(font=>document.fonts.load('22px '+font))).then(()=>{render();if(!reduce&&!preview)loop(s=>{t=s;paint(()=>Art.soda(index,t))})})
})()

