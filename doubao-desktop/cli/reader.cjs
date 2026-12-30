// 复用四平台扩展的可见卡片提取器。此函数在页面内独立执行，不读会话或账号。
function readPrices({site,query}){
function scan(site){
 const rows=[], seen=new Set()
 const selectors={
 淘宝:'a[href*="item.htm"],a[href*="click.simba"],[class*="CardWrapper"]',
 京东:'li[data-sku],[data-sku],a[href*="item.jd.com/"]',
 拼多多:'a[href*="goods_id="],[data-goods-id]',
 闲鱼:'a[href*="/item?id="],a[href*="/item?"]'
 }
 for(const el of document.querySelectorAll(selectors[site])){
  if(!el.getClientRects().length)continue
  let url=el.href||el.querySelector('a[href]')?.href
  if(site==='京东' && /^\d+$/.test(el.dataset.sku))url='https://item.jd.com/'+el.dataset.sku+'.html'
  if(site==='拼多多' && /^\d+$/.test(el.dataset.goodsId))url='https://mobile.yangkeduo.com/goods.html?goods_id='+el.dataset.goodsId
  if(!url||seen.has(url))continue
  let box=el.closest('.gl-item,[class*="cardWrapper"],[class*="CardWrapper"],[class*="feeds-item-wrap"]')||el
  for(let depth=0;depth<4 && box;depth++,box=box.parentElement){
   const t=box.innerText?.trim()
   if(!t)continue; if(t.length>520)break
   const anchors=new Set([...box.querySelectorAll('a[href]')].filter(a=>/item\.htm|item\.jd\.com|goods_id=|\/item\?/.test(a.href)).map(a=>a.href))
   if(anchors.size>1)break
   const p=box.querySelector('.p-price i,[class*="priceWrap"],[class*="price-wrap"],[class*="priceWrapper"],[class*="price--"],[class*="price_"]')
   const raw=(p?.innerText||t).replace(/[,，]/g,'').replace(/\s*\.\s*/g,'.')
   const m=raw.match(/[¥￥]\s*(\d+(?:\.\d{1,2})?)/)||p&&raw.match(/^\s*(\d+(?:\.\d{1,2})?)/)
   if(!m||+m[1]<=0)continue
   const title=box.querySelector('.p-name em,[class*="title--"],[class*="title_"],[class*="Title--"],[class*="mainTitle"]')?.innerText||box.querySelector('img[alt]')?.alt||t.split('\n').filter(l=>!/[¥￥]/.test(l)).sort((a,b)=>b.length-a.length)[0]
   if(!title?.trim())continue
   rows.push({title:title.trim(),price:+m[1],url,shipping:/包邮|免运费/.test(t)&&!/不包邮|不免运费|满.{0,8}包邮/.test(t)?0:null,
    conditional:/定金|首付|月供|每期|分期价|[\d.]\s*起|[¥￥]\s*[\d.]+\s*[-~至]|租金/.test(t)})
   seen.add(url);break
  }
  if(rows.length>=60)break
 }
 const body=document.body?.innerText||''
 const status=/risk_handler|captcha/.test(location.href)||/非法访问|安全验证|滑块验证|请完成验证|访问受限|验证码验证/.test(body)?'需要验证或访问受限':
 /login|passport/.test(location.href)||/登录后查看|请先登录|扫码登录|手机登录/.test(body)?'需要登录':
 site==='闲鱼'&&/立即登录/.test(body)?'闲鱼未登录，未读到相关商品':/没有找到你想要的宝贝|暂无相关商品/.test(body)?'没有搜索结果':'未识别到带链接的报价'
 return {rows,status}
}
function product(site,link){
 try{
 const u=new URL(link)
 if(u.protocol!=='https:'||u.username||u.password||u.port)return
 const id=u.searchParams.get(site==='拼多多'?'goods_id':'id')
 const h=u.hostname
 if(site==='京东'&&h==='item.jd.com'&&/^\/\d+\.html$/.test(u.pathname))return u.origin+u.pathname
 if(!/^\d+$/.test(id))return
 if(site==='淘宝'&&['item.taobao.com','detail.tmall.com','detail.tmall.hk'].includes(h)&&u.pathname==='/item.htm')return u.origin+'/item.htm?id='+id
 if(site==='闲鱼'&&['www.goofish.com','goofish.com'].includes(h)&&u.pathname==='/item')return 'https://www.goofish.com/item?id='+id
 if(site==='拼多多'&&h==='mobile.yangkeduo.com'&&/^\/goods\d*\.html$/.test(u.pathname))return u.origin+'/goods.html?goods_id='+id
 }catch{}
}
const {rows,status}=scan(site)
// 拼多多移动网页经常没有可复制的商品链接。只保留可见卡片，显式降级为列表参考。
if(site==="拼多多"&&!rows.length){
 const seen=new Set()
 for(const symbol of document.querySelectorAll('span,div,b,em,i')){
  if(symbol.childElementCount||!/^\s*[¥￥]\s*(?:\d+(?:\.\d+)?)?\s*$/.test(symbol.textContent)||!symbol.getClientRects().length)continue
  let box=symbol.parentElement
  for(let i=0;box&&i<8;i++,box=box.parentElement){
   const text=box.innerText?.trim()||""
   if(text.length>370||(text.match(/[¥￥]/g)||[]).length>1)break
   const m=text.replace(/[,，]/g,'').match(/[¥￥]\s*(\d+(?:\.\d{1,2})?)/)
   const title=text.split(/[¥￥]/)[0].replace(/[\uE000-\uF8FF]/g,'').trim()
   if(!query.split(/ +/).some(term=>title.toLowerCase().includes(term.toLowerCase()))||!m||title.length<7||!/[\p{L}]/u.test(title))continue
   if(!seen.has(box))rows.push({title,price:Number(m[1]),url:null,shipping:null,conditional:true,listOnly:true})
   seen.add(box);break
  }
 }
}
const normalize=s=>s.normalize("NFKC").toLowerCase().replace(/(\d)gb/g,'$1g').replace(/苹果/g,'iphone').replace(/[\s-]/g,'')
const tokens=query.split(/\s+/).map(normalize).filter(Boolean)
const found=new Map()
const skip=/分期月供|首付|回收|租赁|出租|求购|空盒|仅包装|模型机|展示模型|机模|定金|订金/
const extras=['手机壳','保护套','贴膜','屏幕总成','镜头膜','钢化膜','保护膜']
for(const r of rows){
  const url=product(site,r.url), title=r.title.replace(/\s+/g," ").replace(/1[3-9]\d{9}/g,"[已隐去]").slice(0,130)
  const key=url||(r.listOnly?title+"|"+r.price:null)
  if(!key||found.has(key)||skip.test(title)||extras.some(w=>title.includes(w)&&!query.includes(w))||!Number.isFinite(r.price)||r.price<=0)continue
  const s=normalize(title)
  const matched=tokens.filter(k=>s.includes(k)).length
  if(!tokens.length||matched<Math.max(1,Math.ceil(tokens.length*0.6)))continue
  if(tokens.some(k=>/^\d+$/.test(k)&&!new RegExp("(^|[^0-9])"+k+"(?![0-9])").test(s)))continue
  if(/iphone/.test(normalize(query))&&/iphone/.test(s)&&/iphone\d+/.test(normalize(query))&&!s.includes(normalize(query).match(/iphone\d+/)[0]))continue
  if(tokens.includes('pro')&&!tokens.includes('max')&&s.includes('promax'))continue
  found.set(key,{title,url:url||null,price:r.price,shipping:r.shipping,conditional:r.conditional||/补贴|激活|券后|会员|拼团/.test(title),matched,matchAll:matched===tokens.length})
}
const offers=[...found.values()].sort((a,b)=>b.matched-a.matched).slice(0,6)
return {site,status:offers.length?(offers.some(r=>r.url)?"列表候选":"列表参考，无详情链接"):/登录|验证/.test(status)?status:rows.length?"无匹配候选":status,offers}
}
module.exports=readPrices
