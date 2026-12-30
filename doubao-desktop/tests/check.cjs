const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{spawnSync}=require('node:child_process')
const read=require('../cli/reader.cjs'), round=require('../cli/round.cjs')
const query='iPhone 18 Pro 256GB'
const elem=(title,price,url)=>({innerText:title+'\n¥'+price,href:url,dataset:{},getClientRects:()=>[1],closest:()=>null,querySelector:()=>null,querySelectorAll:()=>[]})
function scan(site,cards,body=''){
 const document={body:{innerText:body},querySelectorAll:s=>cards}
 return vm.runInNewContext('('+read.toString()+')({site,query})',{document,site,query,location:{href:''},URL})
}
test('只保留真实商品链接，丢弃拼错的平台和追踪信息',()=>{
 const r=scan('淘宝',[elem(query,8888,'https://item.taobao.com/item.htm?id=123&x=3'),elem(query,7777,'https://wrong.invalid/item.htm?id=1')])
 assert.equal(r.offers.length,1);assert.equal(r.offers[0].url,'https://item.taobao.com/item.htm?id=123')
})
test('去除旧型号、无关推荐、手机壳及 Pro Max',()=>{
 const cards=['iPhone 17 Pro 256GB','88VIP 18.8权益','iPhone 18 Pro Max 256GB',query+'手机壳','iPhone 18 Pro 256G'].map((s,i)=>elem(s,999,'https://www.goofish.com/item?id='+i))
 const r=scan('闲鱼',cards);assert.equal(r.offers.length,1);assert.ok(r.offers[0].matchAll)
})
test('京东保留优惠条件，运费未知',()=>{
 const r=scan('京东',[elem(query+' 激活补贴',9199,'https://item.jd.com/55.html')])
 assert.equal(r.offers[0].conditional,true);assert.equal(r.offers[0].shipping,null)
})
test('无链接的拼多多卡片仅作为参考',()=>{
 const card={innerText:'需当面签收激活苹果 iPhone18 Pro全网通5G 双卡\n券后\n¥\n8599'}
 const symbol={textContent:'¥',childElementCount:0,parentElement:card,getClientRects:()=>[1],dataset:{},closest:()=>null,querySelector:()=>null}
 const r=scan('拼多多',[symbol]);assert.equal(r.offers[0].price,8599);assert.equal(r.offers[0].url,null);assert.equal(r.offers[0].matchAll,false)
})
test('登录验证状态不返回虚构价格',()=>{
 for(const s of ['扫码登录','请先登录','安全验证']){const r=scan('淘宝',[],s);assert.equal(r.offers.length,0);assert.match(r.status,/登录|验证/)}
})
test('拒绝不安全参数和 URL',()=>{
 for(const input of ['','$(echo hello)','iPhone;echo','https://example.com','a'.repeat(81)])assert.equal(spawnSync(path.resolve(__dirname,'../cli/price-compare-ego'),['search',input]).status,2)
})
test('仅使用四个官方搜索地址，不在查询完成前关闭',async()=>{
 const pages=[],urls=[]
 const page=()=>{const p={goto:async url=>urls.push(url),url:async()=>urls[pages.indexOf(p)],evaluate:async(f,{site})=>({site,offers:[],status:'无匹配候选'}),waitForFunction:async()=>true}; pages.push(p);return p}
 const t={page,newPage:page}
 const fn=vm.runInNewContext('('+round.toString()+')',{listTaskSpaces:async()=>[],createTaskSpace:async()=>t,URL,console:{log:()=>{}}})
 await fn({name:'test',query,mode:'search'},read)
 assert.deepEqual(urls.map(u=>new URL(u).hostname),['s.taobao.com','search.jd.com','mobile.yangkeduo.com','www.goofish.com'])
})
test('存在登录限制时只交给本人，确认恢复后不重复导航',async()=>{
 const urls=['https://s.taobao.com/search?q=t','https://search.jd.com/Search?enc=utf-8&keyword=t','https://mobile.yangkeduo.com/search_result.html?search_key=t','https://www.goofish.com/search?q=t']
 let handoffCount=0
 const t={tabs:async()=>urls.map((url,i)=>({label:'p'+(i+1),page:{url:async()=>url,waitForFunction:async()=>{},evaluate:async(f,{site})=>({site,offers:[],status:i===1?'需要登录':'无匹配候选'})}})),handOff:async()=>{handoffCount++}}
 let result
 const fn=vm.runInNewContext('('+round.toString()+')',{listTaskSpaces:async()=>[{name:'test',ownership:'agentDelegatedToUser'}],takeOverTaskSpace:async()=>t,URL,console:{log:s=>{result=JSON.parse(s.slice(11))}}})
 await fn({name:'test',query:'t',mode:'resume'},read)
 assert.equal(handoffCount,1);assert.ok(result.handoff);assert.equal(result.results.length,4);assert.equal(result.results[1].status,'需要登录')
})
test('插件包不绑定个人资源，CLI 启动和技能路径一致',()=>{
 const base=path.resolve(__dirname,'../plugin')
 const cli=require(base+'/com.doubao/cli.json').connectors['price-compare-ego']
 const skill=fs.readFileSync(base+'/skills/ego-price-compare/SKILL.md','utf8')
 assert.ok(skill.includes(cli.versionCheck.default[0].split(' ')[0]+' search'))
 assert.equal(require(base+'/project.json').resourceId,undefined)
 assert.equal(require(base+'/project.json').publicationType,'PERSONAL')
 assert.doesNotMatch(skill,/\/Users\//);assert.ok(skill.includes(cli.install.darwin[0]))
})
test('闲鱼空结果并提示未登录时报告需要登录',()=>{
 assert.match(scan('闲鱼',[],'登录后可以更懂你，立即登录').status,/未登录/)
})
