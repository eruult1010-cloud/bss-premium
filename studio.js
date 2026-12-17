'use strict';
const check=(k,t,v)=>`<label class="check"><input name="${k}" type="checkbox" ${v?'checked':''}>${t}</label>`
const upload=t=>`<label>${t}<input type=file accept="image/jpeg,image/png,image/webp" name="picture"></label>`
const number=(k,l,v,req=false,min=0)=>field(k,l,v,`min="${min}" max="99999999" ${req?'required':''}`,'number')
const required=(k,l,v)=>field(k,l,v,'required maxlength="120"')
const area=(k,l,s)=>`<label class="span">${l}<textarea name="${k}" maxlength="1000">${h(s)}</textarea></label>`
const submit='<div class="span"><button class="primary">Хадгалах</button></div>'
async function imageData(file,old){
 if(!file?.size)return old
 if(file.size>12e6||!['image/webp','image/jpeg','image/png'].includes(file.type))throw Error()
 const img=new Image(),url=URL.createObjectURL(file)
 try{
 img.src=url;await img.decode()
 let scale=Math.min(1,1250/Math.max(img.width,img.height)),canvas=document.createElement('canvas')
 canvas.width=Math.max(1,img.width*scale);canvas.height=Math.max(1,img.height*scale)
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 return canvas.toDataURL('image/webp',.82)
 }finally{URL.revokeObjectURL(url)}
}
const statusName=o=>stages[o.status]+(o.sent&&!o.paid?' · Шилжүүлэг мэдэгдсэн':'')
const orderList=os=>os.map(o=>`<a href="#studio/order/${o.id}" class="adminrow"><span><b>${o.id}</b><small>${h(o.customer)} · ${new Date(o.at).toLocaleDateString('mn-MN')}</small></span><span>${statusName(o)}</span><b>${fmt(o.total)}</b></a>`).join('')||empty('Захиалга алга.')
function overview(){
 const metrics=[['Нийт захиалга',orders.length],['Хүлээгдэж буй',orders.filter(o=>o.status<2).length],['Дууссан',orders.filter(o=>o.status===5).length],['Баталгаажсан орлого',fmt(orders.filter(o=>o.paid&&o.status!==6).reduce((a,b)=>a+b.total,0))],['Бүтээгдэхүүн',products.length],['Үлдэгдэл тодорхойгүй',products.filter(p=>p.stock===null).length],['Дууссан',products.filter(p=>!limit(p)).length],['Бүртгэсэн ширхэг',products.reduce((sum,p)=>sum+(p.stock||0),0)]]
 return `<div class="metrics">${metrics.map(([l,v])=>`<div><small>${l}</small><h3>${v}</h3></div>`).join('')}</div><h3>Сүүлийн захиалга</h3>${orderList(orders.slice(0,5))}`
}
function editProduct(p){
 return `<form class="editor" id="editProduct">
 ${required('name','Нэр',p.name)}${required('brand','Брэнд',p.brand)}
 ${field('category','Ангилал · Сонгох эсвэл шинээр бичих',p.category,'required list="categories"')}<datalist id="categories">${options(list('category'))}</datalist>
 ${required('flavor','Амт',p.flavor)}${required('weight','Жин / хэмжээ',p.weight)}${number('price','Үнэ ₮',p.price,true,1)}
 ${number('servings','Порц',p.servings,false,1)}${number('protein','Уураг / порц, г',p.protein)}${number('stock','Үлдэгдэл · Тодорхойгүй бол хоосон',p.stock)}
 ${select('status','Төлөв',['Тодруулах','Бэлэн','Захиалгаар','Дууссан'],p.status)}
 ${field('source','Эх сурвалж',p.source,'pattern="https://.*"','url') }${upload(p.img?'Зураг солих':'Зураг оруулах')}
 ${check('demo','Жишээ бүтээгдэхүүн',p.demo)}${check('featured','Онцлох',p.featured)}
 ${field('extra','Нэмэлт мэдээлэл',p.extra)}${p.img?`<img src="${p.img}" width="75" alt="">`:''}
 ${area('desc','Тайлбар',p.desc)}${submit}</form>`
}
function settings(){
 let c=config
 return `<form class="editor" id="settings">
 ${required('title','Нүүрний гарчиг',c.title)}${required('line','Хоёрдугаар мөр',c.line)}${required('subtitle','Дэд гарчиг',c.subtitle)}${required('promo','Сурталчилгааны мөр',c.promo)}
 ${upload('Нүүрний дэвсгэр зураг') }${check('reset','Анхны дэвсгэр ашиглах',false)}
 ${field('phone','Холбогдох утас',c.phone,'required pattern="[0-9]{8}"') }${field('ig','Instagram нэр',c.ig,'required pattern="[a-zA-Z0-9._]+"')}
 ${number('fee','Хүргэлтийн үнэ · Хоосон бол нийтэд тооцохгүй',c.fee)}${check('pickup','Өөрөө авах сонголт',c.pickup)}
 ${area('delivery','Хүргэлтийн мэдээлэл',c.delivery)}
 <div class="span notice">Банкны жишээ мэдээлэл · Бодит данс бүү ашиглаарай.</div>
 ${required('bank','Банк',c.bank)}${required('holder','Хүлээн авагч',c.holder)}${field('account','Дансны загвар · X тэмдэг оруулна уу',c.account,'required pattern=".*[xX].*"')}
 ${area('instructions','Шилжүүлгийн заавар',c.instructions)}${submit}</form>`
}
function orderInfo(o){
 return `<a class="under" href="#studio/orders">Захиалгууд</a><div class="paper"><h3>${o.id}</h3><p>${new Date(o.at).toLocaleString('mn-MN')}</p>
 ${row('Нэр',h(o.customer))}${row('Утас',h(o.phone))}${row(h(o.method||'Хүргэлт'),h([o.area,o.address].filter(Boolean).join(', ')))}${row('Тэмдэглэл',h(o.notes))}
 ${o.lines.map(l=>row(h(l.name+' · '+l.weight+' · '+l.flavor+' × '+l.n),fmt(l.n*l.price))).join('')}
 ${row('Хүргэлт',fmt(o.fee))}${row('Нийт',fmt(o.total))}${row('Явц',statusName(o))}${row('Төлбөр',o.paid?'Гараар баталгаажсан':'Баталгаажаагүй')}
 ${!o.paid&&o.status!==6?btn('verify','Төлбөрийг шалгаж батлах','primary',o.id):''}
 <form id="status" class="stack">${select('status','Төлөв солих',stages.filter((s,i)=>i===6||(o.paid?i>=2:i<2)),stages[o.status])}${submit}</form></div>`
}
function studio(k,id){
 const tabs={overview:'Тойм',orders:'Захиалга',products:'Бараа',settings:'Тохиргоо'}
 const o=orders.find(x=>x.id===id)
 let p=get(id)||{demo:true}
 let body=k==='settings'?settings():k==='order'&&o?orderInfo(o):k==='orders'?`<div class="line"><input id="orderSearch" type="search" placeholder="Дугаар, нэр, утас" aria-label="Захиалга хайх">${btn('export','CSV татах','primary')}</div><div id="orderList">${orderList(orders)}</div>`:
 k==='edit'?editProduct(p):k==='products'?`<a class="primary" href="#studio/edit">Бараа нэмэх</a>${products.map(x=>`<div class="adminrow"><a href="#studio/edit/${x.id}"><img src="${x.img}" alt=""><b>${h(x.name)}<small>${h(x.brand+' · '+x.weight)} · ${fmt(x.price)}</small></b></a><span>${x.featured?'★ ':''}${h(x.status)} · ${x.stock??'—'}</span><div><a class="under" href="#studio/edit/${x.id}">Засах</a>${btn('delete','Устгах','danger',x.id)}</div></div>`).join('')}`:overview()
 main.innerHTML=`<section class="wrap space"><h2>Админ · Демо</h2><p class="notice">Туршилтын орчин. Бүх тоо, өөрчлөлт, захиалга зөвхөн энэ хөтөч дээр хадгалагдана. Бодит мэдээлэл бүү оруулна уу.</p>
 <div class="tabs">${Object.entries(tabs).map(([n,v])=>`<a class="${n===k?'chosen':''}" href="#studio/${n}">${v}</a>`).join('')}</div>${body}</section>`
 if($('#orderSearch'))$('#orderSearch').oninput=e=>$('#orderList').innerHTML=orderList(orders.filter(x=>(x.id+' '+x.customer+' '+x.phone).toLowerCase().includes(e.target.value.toLowerCase())))
 if($('#status'))$('#status').onsubmit=e=>{e.preventDefault();let n=stages.indexOf(e.target.elements.status.value);if(n>=2&&n<=5&&!o.paid)return;o.status=n;if(save('orders',orders)){render();toast('Төлөв шинэчлэгдлээ')}}
 let form=$('.editor')
 if(form)form.onsubmit=async e=>{
 e.preventDefault()
 let data=Object.fromEntries(new FormData(form)),{picture,...x}=data
 try{
 if(k==='settings'){
 x.pickup=!!x.pickup;x.banner=x.reset?'':await imageData(picture,config.banner);delete x.reset
 if(save('config',x)){config=x;render(true);toast('Тохиргоо хадгалагдлаа')}
 }else{
 x.img=await imageData(picture,p.img)
 if(!x.img)return toast('Бүтээгдэхүүний зураг оруулна уу.')
 if(picture.size){x.alt=null;x.labelImage=null}
 for(let n of ['stock','price','servings','protein'])x[n]=x[n]===''?null:Number(x[n])
 x.featured=!!x.featured;x.demo=!!x.demo
 if(x.stock===0)x.status='Дууссан'
 if(x.status==='Дууссан')x.stock=0
 if(x.status==='Бэлэн'&&x.stock===null)return toast('Бэлэн барааны тоог оруулна уу.')
 if(!x.category.trim()||!x.name.trim())return toast('Нэр, ангилал оруулна уу.')
 let next=p.id?products.map(y=>y===p?{...p,...x}:y):[...products,{...x,id:'b'+Date.now()}]
 if(save('products',next)){products=next;location.hash='studio/products';toast('Хадгаллаа')}
 }
 }catch{toast('Зураг уншиж чадсангүй. JPG, PNG, WebP · 12 МБ хүртэл.')}
 }
}
function adminAction(act,id){
 if(act==='delete'||act==='verify'){
 openPanel('Баталгаажуулах',`<p>${act==='delete'?h(get(id).name)+' барааг устгах уу?':'Демо шилжүүлгийн дүн, утгыг шалгасан уу?'}</p>${btn(act+'Now','Батлах','primary',id)}${btn('close','Болих','under')}`)
 }else if(act==='deleteNow'){
 let next=products.filter(x=>x.id!==id)
 if(save('products',next)){
 products=next;fav=fav.filter(x=>x!==id);comp=comp.filter(x=>x!==id);delete cart[id]
 save('cart',cart);save('fav',fav);save('comp',comp);render(true)
 }
 }else if(act==='verifyNow'){
 let o=orders.find(x=>x.id===id)
 if(!o||o.status===6)return
 o.status=2;o.paid=true
 if(save('orders',orders))render()
 }else if(act==='export'){
 const cell=v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 const rows=[['Дугаар','Огноо','Нэр','Утас','Бүс','Хаяг','Тэмдэглэл','Бараа','Хүргэлт','Нийт','Төлөв','Төлбөр шалгасан'],...orders.map(o=>[o.id,o.at,o.customer,o.phone,o.area,o.address,o.notes,o.lines.map(l=>l.name+' '+l.weight+' '+l.flavor+' x'+l.n).join(' / '),o.fee,o.total,stages[o.status],o.paid?'Тийм':'Үгүй'])]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='BSS-orders.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
