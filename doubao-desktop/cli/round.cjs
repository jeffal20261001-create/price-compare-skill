// 该函数在 Ego-Lite 的独立任务空间运行。query 仅用作搜索词。
async function round({name,query,mode},readPrices){
 const urls={
  淘宝:'https://s.taobao.com/search?q=',
  京东:'https://search.jd.com/Search?enc=utf-8&keyword=',
  拼多多:'https://mobile.yangkeduo.com/search_result.html?search_key=',
  闲鱼:'https://www.goofish.com/search?q='
 }
 const entry=(await listTaskSpaces()).find(s=>s.name===name)
 if(mode==="finish"){
   if(entry?.ownership==="agent")await (await useTaskSpace(name)).finish({keep:[]})
   return
 }
 if(mode==="resume"&&entry?.ownership!=="agentDelegatedToUser")throw Error("NO_HANDOFF")
 if(mode==="search"&&entry)throw Error("SPACE_BUSY")
 const t=mode==="resume"?await takeOverTaskSpace(name):await createTaskSpace(name)
 const tabs=mode==="resume"?await t.tabs():null
 const pages=mode==="resume"?[1,2,3,4].map(i=>tabs.find(p=>p.label==="p"+i)?.page):[t.page("p1"),await t.newPage(),await t.newPage(),await t.newPage()]
 const results=await Promise.all(Object.entries(urls).map(async ([site,base],i)=>{
   const page=pages[i]
   if(!page)return {site,status:"原标签已关闭",offers:[]}
   try{
     if(mode==="resume"&&!(await page.url()).startsWith(base.split("?")[0]))return {site,status:"请在原标签返回搜索结果页",offers:[]}
     if(mode==="search")await page.goto(base+encodeURIComponent(query),{timeout:22000})
     await page.waitForFunction(term=>/安全验证|滑块验证|请完成验证|扫码登录|手机登录|请先登录|暂无相关商品/.test(document.body?.innerText||"")||
       ((location.hostname==='mobile.yangkeduo.com'||document.querySelectorAll('a[href*="item.htm"],[data-sku],a[href*="item.jd.com/"],a[href*="goods_id="],a[href*="/item?"]').length>=2)&&
       (location.hostname!=='www.goofish.com'||[...document.querySelectorAll('a[href*="/item?"]')].some(e=>e.innerText.toLowerCase().includes(term)))&&/[¥￥]\s*\d/.test(document.body.innerText)),query.toLowerCase().split(" ")[0],{timeout:10500}).catch(()=>{})
     const loc=new URL(await page.url())
     if(loc.protocol!=="https:"||loc.host!==new URL(base).host){
       return {site,status:/login|passport/.test(loc.host)?"需要登录":"页面已跳转，请本人核对",offers:[]}
     }
     return await page.evaluate(readPrices,{site,query})
   }catch(err){return {site,status:/timeout|timed out/i.test(err.message)?"页面超时":"页面读取失败",offers:[]}}
 }))
 const handoff=results.some(r=>/登录|验证|本人核对/.test(r.status))
 if(handoff)await t.handOff()
 const id=Math.random().toString(36).slice(2,10),checkedAt=new Date().toISOString()
 try{
   const fs=await import("node:fs"),os=await import("node:os")
   const dir=os.homedir()+"/Documents/Codex/price-compare-ego/receipts"
   fs.mkdirSync(dir,{recursive:true,mode:448})
   fs.writeFileSync(dir+"/"+id+".json",JSON.stringify({id,checkedAt,mode,handoff,counts:results.map(r=>[r.site,r.status,r.offers.length])}),{mode:384,flag:"wx"})
 }catch{}
 console.log("PRICE_JSON="+JSON.stringify({id,checkedAt,query,source:"Ego-Lite 可见列表，非结算价",results,handoff}))
}
module.exports=round
