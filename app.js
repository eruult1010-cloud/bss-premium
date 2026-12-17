'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s))
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const fmt=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2})+' ₮'
const unknown='Мэдээлэл баталгаажаагүй', per=p=>p.servings?fmt(p.price/p.servings):unknown
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('bss2.'+k))??d}catch{return d}}
let nt
function toast(t){$('#note').textContent=t;$('#note').classList.add('show');clearTimeout(nt);nt=setTimeout(()=>$('#note').classList.remove('show'),2500)}
function save(k,data){try{localStorage.setItem('bss2.'+k,JSON.stringify(data));return true}catch{toast('Хадгалж чадсангүй. Хөтчийн сул зайг шалгана уу.');return false}}
let products=read('products',catalog), config=read('config',defaultSettings), cart=read('cart',{}),fav=read('fav',[]),comp=read('comp',[]), orders=read('orders',[])
const get=id=>products.find(x=>x.id===id), list=k=>[...new Set(products.map(p=>p[k]).filter(Boolean))],totalQty=()=>Object.values(cart).reduce((a,b)=>a+b,0)
const main=$('main'),dialog=$('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const paths={search:'M20.5 20.5l-5-5 M17.5 10a7.5 7.5 0 1 0-15 0a7.5 7.5 0 1 0 15 0',heart:'M12 21 3.8 13C-2 6.6 6 0 12 6.7 18 0 26 6.6 20.2 13Z',bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',menu:'M2 6h20M2 12h20M2 18h20',close:'M5 5l14 14M5 19 19 5',compare:'M2 8h19l-4-4M22 16H3l4 4',plus:'M4 12h16M12 4v16',minus:'M4 12h16',pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',zoom:'M20.5 20.5l-5-5 M17.5 10a7.5 7.5 0 1 0-15 0a7.5 7.5 0 1 0 15 0M6 10h8M10 6v8',filter:'M2 7h6m4 0h10M2 17h11m4 0h5M8 4v6m9 4v6',copy:'M9 8h11v13H9zM5 16H3V3h11v2'}
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${n==='pause'?3:1.75}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`
const btn=(act,inner,cls='',id='',a='')=>`<button type="button" class="${cls}" data-act="${act}" data-id="${h(id)}" ${a}>${inner}</button>`
const ib=(act,i,title,id='',cls='')=>btn(act,icon(i),'ib '+cls,id,`aria-label="${h(title)}" title="${h(title)}"`)
const logo=`<a href="#home" class="logo" aria-label="BSS нүүр"><img src="assets/white.png" alt="">BSS</a>`
const links=[['home','Нүүр'],['shop','Бүтээгдэхүүн'],['categories','Ангилал'],['brands','Брэндүүд'],['about','Бидний тухай'],['contact','Холбоо барих']]
const nav=()=>links.map(([k,t])=>`<a href="#${k}">${t}</a>`).join('')
const tagline='<i class="stripes" aria-hidden="true"></i>'
const heading=(s,action='')=>`<div class="heading"><h2>${tagline}${s}</h2>${action}</div>`
const fold=(title,body,open=false)=>`<details ${open?'open':''}><summary>${title}</summary><div>${body}</div></details>`
function chrome(){
 $('header').innerHTML=`<div class="wrap bar">${ib('menu','menu','Цэс','','mobile')}${logo}<nav>${nav()}</nav><div class="actions">${ib('search','search','Хайх')}${ib('favorites','heart','Хадгалсан бараа')}${btn('cart',icon('bag')+'<b id="count"></b>','ib bag','','aria-label="Сагс"')}</div></div>`
 $('footer').innerHTML=`<section id="contact" class="wrap"><div>${logo}<p>Best Selling Store</p><a href="tel:${h(config.phone)}">${h(config.phone)}</a><a href="https://www.instagram.com/${encodeURIComponent(config.ig)}/" target="_blank" rel="noopener">Instagram · @${h(config.ig)}</a></div><div><h3>Дэлгүүр</h3>${nav()}</div><div><h3>Түгээмэл асуулт</h3>${fold('Хүргэлт хэрхэн хийгдэх вэ?',h(config.delivery)+(config.fee!==''?' · '+fmt(config.fee):''))}${fold('Төлбөрөө яаж төлөх вэ?','Демо хувилбарт банкны шилжүүлгийг загварчилсан. Мөнгө бүү шилжүүлээрэй.')}${fold('Барааны үлдэгдлийг хэрхэн мэдэх вэ?',h(config.phone)+' дугаараар амт, хэмжээ, үлдэгдлийг лавлана уу.')}${fold('Буцаалтын нөхцөл','Дэлгүүр буцаалтын хугацаа, нөхцөлийг баталгаажуулсны дараа нийтэлнэ.')}${fold('Нууцлал','Демо захиалгыг зөвхөн энэ хөтөч дээр хадгална. Бодит мэдээлэл бүү оруулна уу. Албан журмыг дэлгүүр батална.')}</div></section><div class="wrap legal"><span>© BSS · Танилцуулгын хувилбар</span><a target="_blank" href="assets/credits.html">Зургийн эх сурвалж</a><a href="#studio">Админ демо</a></div>`
 update()
}
function update(){
 $('#count').textContent=totalQty()
 $('header [data-act=favorites]').classList.toggle('active',!!fav.length)
 for(const [key,ids] of [['fav',fav],['compare',comp]]) $$('[data-act='+key+']').forEach(el=>{let on=ids.includes(el.dataset.id);el.classList.toggle('active',on);el.setAttribute('aria-pressed',on)})
 $('#tray').innerHTML=comp.length&&!location.hash.startsWith('#studio')&&!location.hash.startsWith('#checkout')?btn('comparison',icon('compare')+' Харьцуулах · '+comp.length,'primary')+ib('uncompare','close','Харьцуулалтыг цэвэрлэх'):''
}
const label=p=>p.demo?'Жишээ бүтээгдэхүүн':'BSS · Зарласан үнэ'
const price=p=>`<strong class="price">${fmt(p.price)}</strong>${p.demo?'<small>Жишээ үнэ</small>':''}`
const limit=p=>p.status==='Дууссан'?0:p.stock??999
const addBtn=(p,full=false)=>btn('add',limit(p)?icon('bag')+(full?' Сагслах':''):(full?'Дууссан':icon('minus')),full?'primary':'quick',p.id,`aria-label="${limit(p)?'Сагслах':'Дууссан'} · ${h(p.name)}" ${!limit(p)?'disabled':''}`)
const linkP=p=>'#p/'+p.id
function card(p){
 return `<article class="card"><div class="photo ${p.alt?'macro':''}"><a href="${linkP(p)}"><img loading="lazy" ${['gold','tech','crea'].includes(p.id)&&p.img.startsWith('assets/')?'srcset="assets/'+p.id+'-sm.webp '+(p.id==='gold'?196:230)+'w, '+p.img+' '+({gold:392,tech:460,crea:384})[p.id]+'w" sizes="(max-width:760px) 65vw, 30vw"':''} src="${h(p.img)}" alt="${h(p.name)}"></a><span class="tag">${label(p)}</span>${ib('fav','heart','Хадгалах',p.id)}${ib('compare','compare','Харьцуулах',p.id)}</div><div class="info"><small>${h(p.brand)}</small><a href="${linkP(p)}"><h3>${h(p.name)}</h3></a><div class="sub">${!limit(p)?'Дууссан · ':''}${h(p.weight)} · ${h(p.flavor)}</div><div class="line"><div>${price(p)}</div>${addBtn(p)}</div></div></article>`
}
const cards=ps=>ps.map(card).join('')
const empty=(t,a='')=>`<div class="empty">${t}${a}</div>`
const sectionLink='<a class="under" href="#shop">Бүгдийг үзэх</a>'
function hero(){
 let ps=['gold','tech','crea'].map(get)
 return `<section class="hero"><picture><source media="(max-width:760px)" srcset="assets/portrait.webp"><img class="athlete" fetchpriority="high" src="${config.banner||'assets/athlete.webp'}" alt=""></picture>
 <video muted playsinline loop preload="none" aria-hidden="true"></video>
 <div class="heroShade"></div><div class="wrap heroInner"><div class="copy"><div class="kicker">${tagline}${h(config.promo)}</div>
 <h1><span><b>${h(config.title)}</b></span><span><b>${h(config.line)}</b></span></h1>
 <p>${h(config.subtitle)}</p><div class="ctas"><a class="primary" href="#shop">${icon('bag')}Бүтээгдэхүүн үзэх</a><a class="outline" href="#featured">Онцлох бүтээгдэхүүн</a></div></div></div>
 <div class="lineup">${ps.map((p,i)=>p?`<a class="pack pack${i}" href="${linkP(p)}"><img src="${h(p.img)}" alt="${h(p.name)}" fetchpriority="high"></a>`:'').join('')}</div>
 <div class="player">${ib('film','pause','Хөдөлгөөн түр зогсоох')}<div><i></i></div></div>
 </section>`
}
const catimg=k=>'assets/'+(['cat3','cat1','cat2','cat0','bar'][cats.indexOf(k)]||'chalk')+'.webp'
function story(p){
 return `<section id="story"><div class="pin"><img class="flavor" src="assets/cat0.webp" loading="lazy" alt=""><div class="wrap scene"><div><div class="kicker">${tagline}OPTIMUM NUTRITION</div><h2>GOLD STANDARD<br><em>100% WHEY</em></h2><p>${h(p.flavor)}</p><div class="stat"><div>${p.protein||'—'} г<span>Уураг / порц</span></div><div>${p.servings||'—'}<span>Порц</span></div><div>${h(p.weight)}<span>Савлагаа</span></div></div><small>Зарт дурдсан хэмжээ · Савлагааг нягтална уу</small><div class="orderRow">${price(p)}${addBtn(p,true)}</div></div><a href="${linkP(p)}"><img src="${p.img}" loading="lazy" alt="${h(p.name)}"></a></div><div class="progress"></div></div></section>`
}
let f={}
function home(){
 main.innerHTML=hero()+`<section class="wrap space" id="featured">${heading('Онцлох бүтээгдэхүүн',sectionLink)}<div class="grid featured">${cards(products.filter(p=>p.featured))||empty('Онцлох бүтээгдэхүүн сонгоогүй байна.',sectionLink)}</div></section>
 <section class="wrap space" id="categories">${heading('Ангиллаар үзэх')}<div class="cats">${list('category').map(c=>btn('category',`<img src="${catimg(c)}" loading="lazy" alt=""><span>${h(c)}</span>`,'cat',c)).join('')}</div></section>
 ${get('gold')?story(get('gold')):''}
 <section class="wrap space" id="brands">${heading('Брэндүүд')}<div class="brands">${list('brand').map(b=>btn('brand',h(b),'',b)).join('')}</div></section>
 <section class="wrap space" id="shop">${heading('Бүх бүтээгдэхүүн',btn('comparison',icon('compare')+' Харьцуулах','under'))}<div id="fields"></div><div class="line result"><span id="hits"></span>${btn('clear','Цэвэрлэх','under')}</div><div id="results" class="grid"></div></section>
 <section class="learn"><div class="wrap"><div><div class="kicker">${tagline} BSS GUIDE</div><h2>Сонголтоо хийхээс өмнө</h2></div><div>
 ${fold('Whey protein гэж юу вэ?','Сүүний уургийн нэг төрөл. Бяслаг хийхэд ялгардаг шар сүүг шүүж, хатаан нунтагладаг. Сүүний харшилтай бол шошго дээрх харшил үүсгэгчийг шалгаарай.',true)}
 ${fold('Креатин гэж юу вэ?','Креатин нь бие махбодод, ялангуяа булчинд байдаг нэгдэл. Булчингийн энергийн солилцоонд оролцдог. Креатин моногидрат нь нэмэлт бүтээгдэхүүний нэг хэлбэр юм.')}
 ${fold('Шошгыг хэрхэн унших вэ?','Serving size нь нэг порцын хэмжээ, servings per container нь нийт порцын тоо. Нэг порцод ногдох уургийн хэмжээг 100 граммд ногдох хэмжээтэй андуурч болохгүй. Найрлага, харшил үүсгэгч болон зааврыг савлагаанаас шалгаарай.')}
 ${fold('Нэг порцын үнийг яаж тооцох вэ?','Савлагааны үнийг нийт порцын тоонд хуваана. Жишээ нь 399,000 ₮ ÷ 80 = 4,987.50 ₮. Өөр өөр хэмжээтэй порцыг харьцуулахдаа нэг порцын жин, уургийн хэмжээг давхар хараарай.')}
 </div></div></section>
 <section id="about"><div class="wrap"><h2>Бидний тухай</h2><p>BSS буюу Best Selling Store нь спортын нэмэлт тэжээлийн дэлгүүр. Та бүтээгдэхүүний амт, хэмжээ, нэг порцын үнийг харьцуулан сонгож, дэлгүүртэй шууд холбогдон үлдэгдлийг лавлаарай.</p><a href="tel:${h(config.phone)}" class="primary">${h(config.phone)}</a></div></section>`
 fields();startMotion()
}
const options=(arr,k)=>arr.map(o=>`<option ${o===k?'selected':''} value="${h(o)}">${h(o)}</option>`).join('')
const field=(k,l,v='',attr='',type='text')=>`<label>${l}<input name="${k}" type="${type}" value="${h(v)}" ${attr}></label>`
const select=(k,l,arr,v='',all=false)=>`<label>${l}<select name="${k}">${all?'<option value="">Бүгд</option>':''}${options(arr,v)}</select></label>`
const sorts=['Үндсэн','Үнэ өсөх','Үнэ буурах','Нэрээр']
function fields(){
 $('#fields').innerHTML=`<form id="filters"><div class="search">${icon('search')}<input name="q" type="search" aria-label="Бүтээгдэхүүн хайх" value="${h(f.q)}" placeholder="Бүтээгдэхүүн хайх"></div>
 ${btn('filters',icon('filter')+' Шүүлтүүр','filterToggle mobile')}
 <div class="filters">${select('category','Ангилал',list('category'),f.category,true)}${select('brand','Брэнд',list('brand'),f.brand,true)}${select('flavor','Амт',list('flavor'),f.flavor,true)}${field('min','Доод үнэ',f.min,'min="0" placeholder="₮"','number')}${field('max','Дээд үнэ',f.max,'min="0" placeholder="₮"','number')}${select('sort','Эрэмбэлэх',sorts,f.sort)}</div></form>`
 $('#filters').oninput=e=>{f=Object.fromEntries(new FormData(e.currentTarget));results()}
 $('#filters').onsubmit=e=>e.preventDefault()
 results()
}
const matches=(p,q)=>[p.brand,p.name,p.flavor,p.weight,p.category].join(' ').toLowerCase().includes((q||'').toLowerCase().trim())
function results(){
 let ps=products.filter(p=>matches(p,f.q)&&['brand','flavor','category'].every(k=>!f[k]||p[k]===f[k])&&p.price>=Number(f.min||0)&&(!f.max||p.price<=Number(f.max)))
 if(f.sort===sorts[1])ps.sort((a,b)=>a.price-b.price)
 if(f.sort===sorts[2])ps.sort((a,b)=>b.price-a.price)
 if(f.sort===sorts[3])ps.sort((a,b)=>a.name.localeCompare(b.name))
 $('#hits').textContent=ps.length+' бүтээгдэхүүн'
 $('#results').innerHTML=cards(ps)||empty('Тохирох бүтээгдэхүүн олдсонгүй.',btn('clear','Шүүлтүүр арилгах','primary'))
 update()
}
function openPanel(title,body,kind=''){
 dialog.className=kind;dialog.setAttribute('aria-label',title)
 dialog.innerHTML=`<div class="panel"><div class="line top"><h3>${h(title)}</h3>${ib('close','close','Хаах')}</div>${body}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const row=(a,b)=>`<div class="line row"><span>${a}</span><b>${b}</b></div>`
const qty=(num,id,max)=>`<div class="qty">${ib('minus','minus','Хасах',id)}<span>${num}</span>${ib('plus','plus','Нэмэх',id)}</div>`
const tiny=(p,extra='')=>`<div class="tiny"><a href="${linkP(p)}"><img src="${p.img}" alt=""></a><div><a href="${linkP(p)}"><b>${h(p.name)}</b></a><small>${h(p.weight)} · ${p.demo?'Жишээ үнэ ':''}${fmt(p.price)}</small>${extra}</div></div>`
function favorites(){openPanel('Хадгалсан бараа',fav.map(get).filter(Boolean).map(p=>tiny(p,addBtn(p,true)+ib('fav','close','Хасах',p.id))).join('')||empty('Хадгалсан бараа алга.',sectionLink),'favorites')}
function search(){
 openPanel('Хайх','<input autofocus id="q" aria-label="Хайх" type="search" placeholder="Нэр, брэнд, амт"><div id="matches"></div>')
 $('#q').oninput=()=>$('#matches').innerHTML=products.filter(p=>matches(p,$('#q').value)).map(p=>tiny(p)).join('')||empty('Илэрц алга.')
 $('#q').oninput();$('#q').focus()
}
function toggle(k,id){
 let ar=k==='fav'?fav:comp,i=ar.indexOf(id)
 if(i===-1&&ar===comp&&ar.length>=3){comparison();return}
 if(i<0)ar.push(id);else ar.splice(i,1)
 save(k==='fav'?'fav':'comp',ar);update()
 if(dialog.open&&dialog.matches('.favorites'))favorites()
 else if(dialog.open&&dialog.matches('.comparison'))comparison()
 else toast(i<0?(k==='fav'?'Хадгаллаа':'Харьцуулах жагсаалтад нэмлээ'):'Жагсаалтаас хаслаа')
}
function facts(p){return {'Брэнд':h(p.brand),'Үнэ':price(p),'Жин':h(p.weight),'Порц':p.servings,'Уураг / порц':p.protein?p.protein+' г'+(p.id==='tech'?' (зар)':''):null,'Амт':h(p.flavor),'Үнэ / порц':per(p),'Төрөл':h(p.category),'Нэмэлт мэдээлэл':h(p.extra)}}
function comparison(){
 const ps=comp.map(get).filter(Boolean)
 openPanel('Харьцуулах',`<p>2–3 бүтээгдэхүүн сонгоно уу. BSS-ийн үнийг зарын порцын тоонд хувааж тооцов.</p>
 ${ps.length<3?select('pick','Бүтээгдэхүүн нэмэх',products.filter(p=>!comp.includes(p.id)).map(p=>p.brand+' · '+p.name+' · '+p.weight),'',true):''}
 ${ps.length?`<div class="table"><table><thead><tr><th>Бараа</th>${ps.map(p=>`<th>${ib('compare','close','Хасах',p.id)}<img src="${p.img}" alt="">${h(p.name)}<small>${label(p)}</small></th>`).join('')}</tr></thead><tbody>${Object.keys(facts(ps[0])).map(k=>`<tr><th>${k}</th>${ps.map(p=>`<td>${facts(p)[k]||unknown}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}`,'comparison')
 let sel=$('[name=pick]',dialog)
 if(sel){let arr=products.filter(p=>!comp.includes(p.id));sel.options[0].text='Сонгох';sel.onchange=()=>{if(sel.selectedIndex)toggle('compare',arr[sel.selectedIndex-1].id)}}
}
let q=1,photos=[],pi=0
function detail(p){
 q=1;pi=0;photos=[p.alt||p.img,p.img];if(p.labelImage)photos.push(p.labelImage);else if(!p.alt)photos.push(catimg(p.category))
 main.innerHTML=`<section class="wrap space detail">${btn('back','Буцах','under')}<div class="split"><div><button class="big" data-act="zoom"><img id="product" src="${photos[0]}" alt="${h(p.name)}">${icon('zoom')}</button><div class="thumbs">${photos.map((url,i)=>btn('photo',`<img src="${url}" alt="${i===0?'Савлагаа':i===1?'Ойроос':p.labelImage?'Шошго':'Ангиллын зураг'}">`,i===0?'chosen':'',i)).join('')}</div><small id="caption">Савлагаа</small></div>
 <div><div class="line"><small>${label(p)} · ${h(p.brand)}</small>${ib('fav','heart','Хадгалах',p.id)}</div><h2>${h(p.name)}</h2>${price(p)}<p>${h(p.desc)}</p>
 ${row('Хэмжээ',h(p.weight))}${row('Амт',h(p.flavor))}${row('Үлдэгдэл',p.demo?'Жишээ · '+h(p.status):h(p.status))}
 <div class="line controls"><div id="quantity">${qty(1,'',limit(p))}</div>${btn('compare',icon('compare')+' Харьцуулах','under',p.id)}</div>
 <div class="purchase">${addBtn(p,true)}${btn('buy','Шууд авах','primary dark',p.id,!limit(p)?'disabled':'')}</div>
 ${fold('Шим тэжээлийн мэдээлэл',['Порц','Уураг / порц','Үнэ / порц','Нэмэлт мэдээлэл'].map(k=>row(k,facts(p)[k]||unknown)).join(''),true)}
 ${fold('Хэрэглэх заавар ба эх сурвалж',`<p>${p.id==='gold'?'Үйлдвэрлэгчийн ерөнхий зааварт хүйтэн ус эсвэл сүүнд хийж бүрэн уустал хутгах буюу сэгсрэхийг заасан. ':p.id==='crea'?'Үйлдвэрлэгчийн зааварт хүйтэн усанд хийж уустал нь хутгана гэжээ. ':''}Тухайн савлагаан дээрх заавар, найрлага, анхааруулгыг шалгана уу.</p>${p.source?`<a class="under" target="_blank" rel="noopener" href="${h(p.source)}">${p.alt?'Савлагааны эх сурвалж':'Үйлдвэрлэгчийн мэдээлэл'}</a>`:''}`)}
 </div></div></section>
 <section class="wrap space">${heading('Төстэй бүтээгдэхүүн')}<div class="grid featured">${cards(products.filter(x=>x!==p).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,3))}</div></section>`
}
const lines=()=>Object.entries(cart).filter(([id])=>get(id)).map(([id,n])=>{let {name,weight,price,flavor,demo,brand}=get(id);return {id,n,name,weight,price,flavor,demo,brand}})
const subtotal=()=>lines().reduce((a,p)=>a+p.n*p.price,0)
function setQty(id,n){
 if(n>limit(get(id))&&n>=(cart[id]||0)){toast('Тоо хэмжээ хэтэрсэн');return false}
 if(n>0)cart[id]=n;else delete cart[id]
 save('cart',cart);update();return true
}
function cartPanel(){
 openPanel('Сагс ('+totalQty()+')',lines().length?lines().map(x=>tiny(get(x.id),`<div class="line">${qty(x.n,x.id)}${ib('remove','close','Устгах',x.id)}</div>`)).join('')+`<div class="summary">${row('Барааны дүн',fmt(subtotal()))}${config.fee!==''?row('Хүргэлт',fmt(config.fee)):''}${row('Нийт',fmt(subtotal()+Number(config.fee)))}<a class="primary" href="#checkout">Захиалах</a>${btn('close','Үргэлжлүүлэн үзэх','under')}</div>`:empty('Сагс хоосон байна.',sectionLink),'cart')
}
function checkout(){
 if(!lines().length){main.innerHTML=empty('Сагс хоосон байна.',sectionLink);return}
 main.innerHTML=`<section class="wrap space">${heading('Захиалга')}<p class="notice">Демо горим · Туршилтын мэдээлэл оруулна уу. Бодит төлбөр авахгүй.</p><form class="split" id="checkout" autocomplete="off"><div class="stack">
 ${field('customer','Нэр','','required maxlength=80 pattern=".*[^ ].*"') }${field('phone','Утасны дугаар','','required inputmode="numeric" pattern="[0-9]{8}" maxlength=8 placeholder="8 оронтой"','tel')}
 ${config.pickup?select('method','Захиалга авах хэлбэр',['Хүргэлт','Өөрөө авах']):''}
 <div class="stack" id="address">${field('area','Дүүрэг / бүс','','required maxlength=100') }${field('address','Хүргэх хаяг','','required maxlength=240')}</div>
 <label>Нэмэлт тэмдэглэл<textarea name="notes" maxlength="400"></textarea></label></div>
 <div class="paper"><h3>Банкны шилжүүлэг</h3>${lines().map(x=>tiny(get(x.id),'× '+x.n+' · '+fmt(x.price*x.n))).join('')}<p>${h(config.delivery)}</p><div id="amount"></div>
 ${btn('cart','Сагс засах','under')}<button class="primary">Демо захиалга үүсгэх</button></div></form></section>`
 let form=$('#checkout'),pickup=()=>form.elements.method?.selectedIndex===1,fee=()=>pickup()?0:Number(config.fee)
 form.onchange=()=>{ $('#address').hidden=pickup();$$('input',$('#address')).forEach(el=>el.disabled=pickup());$('#amount').innerHTML=row('Барааны дүн',fmt(subtotal()))+(config.fee!==''&&!pickup()?row('Хүргэлт',fmt(fee())):'')+row('Нийт',fmt(subtotal()+fee()))}
 form.onchange()
 form.onsubmit=e=>{
 e.preventDefault()
 if(!lines().length||lines().some(x=>x.n>limit(get(x.id))))return toast('Сагсны тоо хэмжээг шалгана уу.')
 let data=Object.fromEntries(new FormData(form));if(Object.entries(data).some(([k,v])=>k!=='notes'&&!v.trim()))return toast('Мэдээллээ бүрэн оруулна уу.')
 let id='BSS-'+Date.now().toString(36).toUpperCase()+'-'+crypto.getRandomValues(new Uint16Array(1))[0]
 let o={...data,id,at:new Date().toISOString(),lines:lines(),fee:fee(),total:subtotal()+fee(),status:1,paid:false}
 if(!save('orders',[o,...orders]))return
 orders.unshift(o);cart={};save('cart',cart);location.replace('#order/'+id)
 }
}
function receipt(o){
 const copy=(title,v)=>row(title,h(v)+ib('copy','copy','Хуулах',v))
 main.innerHTML=`<section class="wrap space receipt"><h2>Захиалга бүртгэгдлээ</h2><p class="notice">Зөвхөн демо · Мөнгө бүү шилжүүлээрэй.</p><div class="paper"><h3>${stages[o.status]}</h3>${row('Нийт дүн',fmt(o.total))}${row('Банк',h(config.bank))}${copy('Демо данс',config.account)}${row('Хүлээн авагч',h(config.holder))}${copy('Гүйлгээний утга',o.id)}<p>${h(config.instructions)}</p><p>Төлбөрийг ажилтан гараар шалгаж баталгаажуулна.</p>${o.status===1?btn('transfer',o.sent?'Мэдэгдэл бүртгэгдсэн':'Демо шилжүүлэг мэдэгдэх','primary',o.id,o.sent?'disabled':''):''}</div><a class="under" href="#shop">Дэлгүүрт буцах</a></section>`
}
let observer,watch,frame,paused=false
function film(stop){
 const v=$('video'),b=$('[data-act=film]')
 paused=stop
 $('.hero').classList.toggle('paused',stop)
 b.innerHTML=icon(stop?'play':'pause')
 b.title=stop?'Хөдөлгөөн тоглуулах':'Хөдөлгөөн түр зогсоох';b.setAttribute('aria-label',b.title)
 if(stop){v.pause();return}
 if(!v.src){v.src=innerWidth<=760?'assets/training-m.mp4':'assets/training.mp4';v.muted=true}
 v.play().catch(()=>v.classList.remove('playing'))
}
function startMotion(){
 const v=$('video')
 v.onplaying=()=>v.classList.add('playing')
 v.onerror=()=>{v.classList.remove('playing');$('.player')?.setAttribute('hidden','')}
 v.ontimeupdate=()=>{if(v.duration){$('.player i')?.style.setProperty('width',(v.currentTime/v.duration*100)+'%')}}
 if(config.banner){$('picture source').srcset=config.banner}
 film(paused||motion.matches)
 if('IntersectionObserver' in window){
 observer=new IntersectionObserver(entries=>{for(let en of entries)if(en.isIntersecting){en.target.classList.add('visible');observer.unobserve(en.target)}})
 $$('.cats,.brands,.learn,.featured').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
 watch=new IntersectionObserver(([en])=>{if(!en.isIntersecting)v.pause();else if(!paused)v.play().catch(()=>{})})
 watch.observe(v)
 }
 scrollFx()
}
function scrollFx(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
 frame=0
 let s=$('#story'),hero=$('.hero')
 if(!hero)return
 if(!motion.matches){
 if(scrollY<hero.offsetHeight)hero.style.setProperty('--y',Math.min(scrollY*.115,90)+'px')
 if(s){let {top,height}=s.getBoundingClientRect(),t=Math.min(1,Math.max(0,(-top+$('header').offsetHeight)/(height-$('.pin').offsetHeight)))
 s.style.setProperty('--t',t);s.style.setProperty('--zoom',1+.24*Math.sin(t*Math.PI));s.style.setProperty('--reveal',Math.min(1,.22+t*1.6))}
 }
 let key=['contact','about','shop','brands','categories'].find(id=>$('#'+id)?.getBoundingClientRect().top<130)||'home'
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)key='contact'
 $$('header nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+key))
 })
}
addEventListener('scroll',scrollFx,{passive:true})
addEventListener('resize',scrollFx)
let oldY=0,origin='',here='',isHome=false
history.scrollRestoration='manual'
function render(force=false){
 dialog.close()
 const hash=location.hash.slice(1)||'home',[k,id]=hash.split('/')
 const landing=links.some(([l])=>l===k)||k==='featured'||k==='story'
 let restoring=here==='p'&&landing&&hash===origin
 if(isHome&&k==='p'){oldY=scrollY;origin=hereHash}
 let skip=landing&&isHome&&!force
 isHome=landing;here=k;hereHash=hash
 if(!skip){
 observer?.disconnect();watch?.disconnect();chrome()
 document.body.classList.toggle('admin',k==='studio')
 document.body.classList.toggle('productView',k==='p')
 if(landing)home()
 else if(k==='p'&&get(id))detail(get(id))
 else if(k==='checkout')checkout()
 else if(k==='order'&&orders.some(o=>o.id===id))receipt(orders.find(o=>o.id===id))
 else if(k==='studio')studio(id||'overview',hash.split('/')[2])
 else main.innerHTML=empty('Хуудас олдсонгүй.',sectionLink)
 update()
 }
 if(restoring)window.scrollTo(0,oldY)
 else if(landing&&k!=='home'&&$('#'+k))$('#'+k).scrollIntoView({behavior:skip&&!motion.matches?'smooth':'instant'})
 else window.scrollTo({top:0,behavior:skip&&!motion.matches?'smooth':'instant'})
 scrollFx()
}
let hereHash=''
function goShop(key,id){
 f={[key]:id}
 if(isHome)fields()
 if(location.hash==='#shop')render()
 else location.hash='shop'
}
addEventListener('hashchange',()=>render())
document.addEventListener('click',async e=>{
 let a=e.target.closest('a')
 if(a?.hash&&a.getAttribute('href').startsWith('#')){
 dialog.close()
 if(a.hash===location.hash){e.preventDefault();render()}
 return
 }
 let el=e.target.closest('[data-act]');if(!el)return
 let {act,id}=el.dataset,p=get(id)
 switch(act){
 case 'menu':openPanel('Цэс','<nav>'+nav()+'</nav>');break
 case 'back':if(origin)history.back();else location.hash='shop';break
 case 'photo':pi=+id;$('#product').src=photos[pi];$('#product').classList.toggle('crop',pi===1&&!get(hereHash.split('/')[1]).alt);$$('.thumbs button').forEach((x,i)=>x.classList.toggle('chosen',i===pi));$('#caption').textContent=['Савлагаа','Ойроос',get(hereHash.split('/')[1]).labelImage?'Шошго · Open Food Facts':'Ангиллын зураг'][pi];break
 case 'zoom':openPanel('Томруулж харах',`<button data-act="magnify" class="magnify"><img src="${photos[pi]}" alt="Сонгосон зураг"></button>`,'zoom');break
 case 'magnify':el.classList.toggle('enlarge');break
 case 'close':dialog.close();break
 case 'search':search();break
 case 'favorites':favorites();break
 case 'uncompare':comp=[];save('comp',comp);update();break
 case 'comparison':comparison();break
 case 'compare':case 'fav':toggle(act,id);break
 case 'film':film(!paused);break
 case 'category':case 'brand':goShop(act,id);break
 case 'clear':f={};fields();break
 case 'filters':$('.filters').classList.toggle('show');break
 case 'add':case 'buy':{
 let n=el.closest('.purchase')?q:1
 if(setQty(id,(cart[id]||0)+n)){
 if(act==='buy')location.hash='checkout'
 else {el.classList.add('added');setTimeout(()=>el.classList.remove('added'),500);toast('Сагсанд нэмлээ · '+totalQty()+' ширхэг')}
 }
 break}
 case 'cart':cartPanel();break
 case 'plus':case 'minus':case 'remove':{
 let d=act==='plus'?1:-1
 if(!id){q=Math.max(1,Math.min(limit(get(hereHash.split('/')[1])),q+d));$('#quantity').innerHTML=qty(q,'');return}
 let top=dialog.scrollTop
 if(setQty(id,act==='remove'?0:cart[id]+d)){cartPanel();dialog.scrollTop=top;if(here==='checkout'){let form=$("#checkout"),draft=form?Object.fromEntries(new FormData(form)):{};checkout();let next=$("#checkout");if(next){for(let [key,v] of Object.entries(draft))next.elements[key].value=v;next.onchange()}}}
 break}
 case 'copy':try{await navigator.clipboard.writeText(id);toast('Хууллаа')}catch{openPanel('Сонгоод хуулна уу',`<input readonly value="${h(id)}">`);$('input',dialog).select()}break
 case 'transfer':{let o=orders.find(x=>x.id===id);o.sent=true;save('orders',orders);receipt(o);break}
 default:if(here==='studio')adminAction(act,id)
 }
})
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&!e.target.dataset.failed){e.target.dataset.failed=1;e.target.removeAttribute('srcset');if(e.target.closest('picture'))$('picture source').remove();e.target.src='assets/favicon.png'}},true)
addEventListener('storage',e=>{if(e.key?.startsWith('bss2.')){orders=read('orders',[]);cart=read('cart',{});products=read('products',catalog);config=read('config',defaultSettings);fav=read('fav',[]);comp=read('comp',[]);update()}})
$('#opening').addEventListener('animationend',e=>{
 if(e.animationName==='out')document.documentElement.classList.remove('intro')
})
addEventListener('DOMContentLoaded',()=>render())
