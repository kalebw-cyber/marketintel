import { useState, useEffect, useCallback, useRef } from "react";

/* ══════════════════════ DATA ═══════════════════════════════════════════ */
let ASSETS = [
  {symbol:"SPY", name:"SPDR S&P 500 ETF",      price:578.42, change: 0.84, category:"ETF"  },
  {symbol:"QQQ", name:"Invesco Nasdaq-100 ETF", price:487.15, change: 1.23, category:"ETF"  },
  {symbol:"AAPL",name:"Apple Inc.",              price:213.67, change:-0.31, category:"Stock"},
  {symbol:"TSLA",name:"Tesla Inc.",              price:247.89, change: 2.14, category:"Stock"},
  {symbol:"NVDA",name:"Nvidia Corp.",            price:883.50, change: 3.21, category:"Stock"},
  {symbol:"MSFT",name:"Microsoft Corp.",         price:415.20, change: 0.62, category:"Stock"},
  {symbol:"TLT", name:"iShares 20Y Treasury",   price: 91.34, change:-0.45, category:"Bond" },
  {symbol:"IEF", name:"iShares 7-10Y Treasury", price: 96.78, change:-0.22, category:"Bond" },
];
const ASSET_KEYWORDS = {
  SPY:  ["s&p 500","s&p500","spdr","broad market","wall street","dow jones","stock market","stocks rise","stocks fall","us stocks","equities","market rally"],
  QQQ:  ["nasdaq","qqq","tech stocks","tech rally","tech sector","nasdaq 100","growth stocks","technology index","big tech"],
  AAPL: ["apple","aapl","iphone","tim cook","app store","macbook","apple earnings","apple revenue","services revenue","apple inc","ios","vision pro"],
  TSLA: ["tesla","tsla","elon musk","electric vehicle"," ev ","byd","tesla earnings","tesla delivery","model y","model 3","cybertruck","gigafactory"],
  NVDA: ["nvidia","nvda","gpu","ai chip","data center","jensen huang","h100","blackwell","hopper","nvidia earnings","nvidia revenue","cuda","geforce","semiconductor"],
  MSFT: ["microsoft","msft","azure","copilot","satya nadella","windows","office 365","teams","cloud computing","microsoft earnings","openai"],
  TLT:  ["20-year treasury","long-term bond","tlt","treasury bond","long bond","20yr","long duration","ishares 20"],
  IEF:  ["10-year treasury","10-year yield","10yr yield","treasury note","ief","7-year","ishares 7"],
};
const MOCK_NEWS = [
  {title:"Federal Reserve signals potential rate cuts amid cooling inflation data",link:"https://finance.yahoo.com",snippet:"Fed officials indicated they may begin reducing interest rates as inflation shows signs of moderating toward the 2% target, boosting investor confidence across equity markets.",pubDate:new Date().toISOString(),source:"Yahoo Finance"},
  {title:"Apple reports record quarterly earnings, beats Wall Street expectations",link:"https://finance.yahoo.com",snippet:"Apple Inc. posted strong Q2 results driven by iPhone 16 sales and services revenue. EPS came in at $2.18, beating the $2.05 estimate with record quarterly profit.",pubDate:new Date().toISOString(),source:"Yahoo Finance"},
  {title:"Tesla faces headwinds as EV competition intensifies globally",link:"https://finance.yahoo.com",snippet:"Tesla's market share comes under pressure as Chinese automakers like BYD and European manufacturers ramp up EV production with aggressive pricing strategies.",pubDate:new Date().toISOString(),source:"Reuters"},
  {title:"GDP growth beats expectations, unemployment remains near historic lows",link:"https://finance.yahoo.com",snippet:"U.S. economic data surprised to the upside with GDP expanding at 3.1% annually while the labor market continues to show remarkable resilience.",pubDate:new Date().toISOString(),source:"Bloomberg"},
  {title:"Trump administration announces new tariffs on semiconductor imports",link:"https://finance.yahoo.com",snippet:"The White House unveiled sweeping trade measures targeting chip imports from Asia, raising concerns about tech sector supply chains and escalating global trade tensions.",pubDate:new Date().toISOString(),source:"Reuters"},
  {title:"Nvidia reports record data center revenue driven by AI chip demand",link:"https://finance.yahoo.com",snippet:"Nvidia posted another quarter of record sales as hyperscale cloud providers continue scaling AI infrastructure. H100 and Blackwell GPU demand remains robust.",pubDate:new Date().toISOString(),source:"CNBC"},
];
const EARNINGS_CAL=[{asset:"TSLA",name:"Tesla Inc.",date:"May 9",daysUntil:4,vol:"High"},{asset:"NVDA",name:"Nvidia Corp.",date:"May 15",daysUntil:10,vol:"High"},{asset:"AAPL",name:"Apple Inc.",date:"May 20",daysUntil:15,vol:"Medium"},{asset:"MSFT",name:"Microsoft Corp.",date:"May 22",daysUntil:17,vol:"Medium"}];
const SECTOR_DATA=[{name:"Technology",change:1.82,icon:"💻"},{name:"Consumer",change:1.24,icon:"🛒"},{name:"Broad Mkt",change:0.84,icon:"📊"},{name:"Healthcare",change:0.31,icon:"⚕️"},{name:"Energy",change:-0.18,icon:"⚡"},{name:"Fixed Income",change:-0.28,icon:"🏛️"}];
const MKT_EVENTS=[{date:"May 9",type:"earnings",title:"TSLA Q1 Earnings",impact:"High"},{date:"May 12",type:"macro",title:"CPI Inflation Data",impact:"High"},{date:"May 14",type:"fed",title:"FOMC Minutes",impact:"High"},{date:"May 15",type:"earnings",title:"NVDA Q1 Earnings",impact:"High"},{date:"May 21",type:"macro",title:"FOMC Rate Decision",impact:"High"}];
const TOPIC_TAGS=[{id:"fed",label:"FED",kw:["federal reserve","fed","fomc","powell","rate cut","rate hike"],color:"#EF4444"},{id:"trump",label:"TRUMP",kw:["trump","white house","tariff","administration"],color:"#F59E0B"},{id:"rates",label:"RATES",kw:["interest rate","yield","treasury","bond yield"],color:"#F97316"},{id:"macro",label:"MACRO",kw:["gdp","inflation","cpi","unemployment","jobs"],color:"#60A5FA"},{id:"tech",label:"TECH",kw:["ai","semiconductor","chip","nvidia","apple","cloud"],color:"#A78BFA"},{id:"trade",label:"TRADE",kw:["tariff","trade war","import","export","sanctions"],color:"#34D399"}];

/* ══════════════════════ STYLE CONSTANTS ═══════════════════════════════ */
const HI_KW =["trump","federal reserve","fed","interest rate","inflation","rate cut","rate hike","recession","gdp","unemployment","tariff","sanctions","war","default","crisis","collapse"];
const ERN_KW=["earnings","revenue","eps","guidance","quarter results","profit","quarterly"];
const MOVE_T={SPY:1.0,QQQ:1.2,AAPL:2.0,TSLA:2.0,NVDA:3.0,MSFT:2.0,TLT:1.0,IEF:0.8};
const SC={Bullish:{bg:"rgba(16,185,129,0.12)",border:"#10B981",text:"#10B981"},Bearish:{bg:"rgba(239,68,68,0.12)",border:"#EF4444",text:"#EF4444"},Neutral:{bg:"rgba(107,114,128,0.12)",border:"#6B7280",text:"#9CA3AF"}};
const AC={BUY:{bg:"rgba(16,185,129,0.15)",border:"#10B981",text:"#10B981"},SELL:{bg:"rgba(239,68,68,0.15)",border:"#EF4444",text:"#EF4444"},HOLD:{bg:"rgba(245,158,11,0.15)",border:"#F59E0B",text:"#F59E0B"}};
const RC={Low:{bg:"rgba(16,185,129,0.1)",border:"#10B981",text:"#10B981"},Medium:{bg:"rgba(245,158,11,0.1)",border:"#F59E0B",text:"#F59E0B"},High:{bg:"rgba(239,68,68,0.1)",border:"#EF4444",text:"#EF4444"}};
const VC={High:{bg:"rgba(239,68,68,0.1)",border:"rgba(239,68,68,0.25)",text:"#EF4444"},Medium:{bg:"rgba(245,158,11,0.1)",border:"rgba(245,158,11,0.25)",text:"#F59E0B"},Low:{bg:"rgba(16,185,129,0.1)",border:"rgba(16,185,129,0.25)",text:"#10B981"}};
const EVC={earnings:{c:"#F59E0B",bg:"rgba(245,158,11,0.1)"},macro:{c:"#60A5FA",bg:"rgba(96,165,250,0.1)"},fed:{c:"#EF4444",bg:"rgba(239,68,68,0.1)"}};
const CONF_C={High:{text:"#10B981"},Medium:{text:"#F59E0B"},Low:{text:"#EF4444"}};

/* ══ API KEYS ══════════════════════════════════════════════════════════ */
const FINNHUB_KEY = "d7tgc39r01qugn0ah0l0d7tgc39r01qugn0ah0lg";
// Finnhub endpoints (CORS-enabled, browser-safe)
// General news  → GET /api/v1/news?category=general&token=KEY
// Company news  → GET /api/v1/company-news?symbol=X&from=YYYY-MM-DD&to=YYYY-MM-DD&token=KEY
// NewsAPI (server-only, use via your Next.js route.ts proxy)

/* ══════════════════════ LIVE NEWS HELPERS ══════════════════════════════ */
function extractSource(url){try{const h=new URL(url).hostname.replace("www.","");if(h.includes("yahoo"))return"Yahoo Finance";if(h.includes("reuters"))return"Reuters";if(h.includes("bloomberg"))return"Bloomberg";if(h.includes("cnbc"))return"CNBC";if(h.includes("wsj"))return"WSJ";if(h.includes("marketwatch"))return"MarketWatch";if(h.includes("ft.com"))return"FT";const p=h.split(".");return p[p.length-2]||"News";}catch{return"Yahoo Finance";}}
function getAssetNews(symbol,newsItems){
  const kws=ASSET_KEYWORDS[symbol]||[symbol.toLowerCase()];
  const isBroad=["SPY","QQQ","TLT","IEF"].includes(symbol);
  const macroKws=["federal reserve","fed","interest rate","inflation","tariff","gdp","recession","rate cut","rate hike","bond","yield"];
  return newsItems.filter(n=>{const t=((n.title||"")+" "+(n.snippet||"")).toLowerCase();if(kws.some(kw=>t.includes(kw)))return true;if(isBroad&&macroKws.some(kw=>t.includes(kw)))return true;return false;});
}

/* ══════════════════════ AI SERVICE ════════════════════════════════════ */
function detectEarnings(item){const t=((item.title||"")+" "+(item.snippet||"")).toLowerCase();return ERN_KW.some(kw=>t.includes(kw));}
function detectMarketMovement(asset){return Math.abs(asset.change)>=(MOVE_T[asset.symbol]||2.0);}
function detectTopics(item){const t=((item.title||"")+" "+(item.snippet||"")).toLowerCase();return TOPIC_TAGS.filter(tag=>tag.kw.some(kw=>t.includes(kw)));}
function generateEarningsInsight(item){
  const t=((item.title||"")+" "+(item.snippet||"")).toLowerCase();
  let company="Unknown",symbol="";
  for(const a of ASSETS){if(t.includes(a.symbol.toLowerCase())||t.includes(a.name.split(" ")[0].toLowerCase())){company=a.name;symbol=a.symbol;break;}}
  const pos=["beat","exceeds","strong","record","surge","growth","above","topped","raised","profit"].filter(w=>t.includes(w)).length;
  const neg=["miss","weak","decline","below","disappoint","concern","headwind","pressure","cut","warned"].filter(w=>t.includes(w)).length;
  if(pos>neg)return{company,symbol,riskLevel:"Low",earningsResult:"Beat expectations — revenue and EPS exceeded estimates",marketReaction:"Bullish — short-term rally expected",shortTermImpact:"Momentum buyers likely; watch for gap-up at open",longTermImpact:"May trigger analyst upgrades and raised price targets"};
  if(neg>pos)return{company,symbol,riskLevel:"High",earningsResult:"Missed expectations — results fell short of consensus",marketReaction:"Bearish — potential selloff anticipated",shortTermImpact:"Investors re-pricing risk; downward pressure near-term",longTermImpact:"Could trigger analyst downgrades or guidance cuts"};
  return{company,symbol,riskLevel:"Medium",earningsResult:"Mixed — some metrics beat, others disappointed",marketReaction:"Neutral to volatile — market awaiting guidance",shortTermImpact:"Choppy price action as market digests mixed signals",longTermImpact:"Outcome depends on management's forward guidance"};
}
function explainMarketMovement(asset,newsItems){
  const dir=asset.change>=0?"up":"down";const rel=getAssetNews(asset.symbol,newsItems);
  const macro=newsItems.find(n=>{const t=((n.title||"")+" "+(n.snippet||"")).toLowerCase();return["federal reserve","fed","interest rate","gdp","inflation","tariff"].some(kw=>t.includes(kw));});
  let reason,sectors=[],confidence,headline=null,source=null,link=null;
  if(rel.length>0){headline=rel[0].title;source=rel[0].source;link=rel[0].link;const rt=((rel[0].title||"")+" "+(rel[0].snippet||"")).toLowerCase();const p=["beat","strong","record","surge","growth","profit"].filter(w=>rt.includes(w)).length;const n2=["headwind","pressure","competition","concern","miss","decline"].filter(w=>rt.includes(w)).length;reason=p>n2?`${asset.name} surged on positive developments — favorable news flow attracted buyers.`:n2>p?`${asset.name} sold off as negative headlines weighed on sentiment.`:`${asset.name} moved ${dir} on mixed signals — market repricing expectations.`;confidence="High";sectors=asset.category==="ETF"?["Broad Market","Equities"]:asset.category==="Bond"?["Fixed Income","Treasuries"]:["Technology","Equities"];}
  else if(macro){headline=macro.title;source=macro.source;link=macro.link;const mt=((macro.title||"")+" "+(macro.snippet||"")).toLowerCase();reason=mt.includes("tariff")?`${asset.name} impacted by trade policy shifts.`:mt.includes("rate")?`${asset.name} moved ${dir} as Fed signals shifted rate expectations.`:`${asset.name} reacted to macro data that changed market risk appetite.`;confidence="Medium";sectors=["Macro","Rates","Equities"];}
  else{const G={SPY:`Broad market ${dir==="up"?"rallied on risk-on flows":"declined on macro uncertainty"}`,QQQ:`Tech index ${dir==="up"?"surged on AI optimism":"fell as rate concerns hit growth stocks"}`,TLT:`Long bonds ${dir==="up"?"rose on safe-haven demand":"fell on higher-for-longer narrative"}`,IEF:`Medium bonds ${dir==="up"?"gained on safety flows":"fell on rate pressure"}`,NVDA:`Nvidia ${dir==="up"?"rallied on AI demand":"fell on profit-taking"}`,TSLA:`Tesla ${dir==="up"?"surged on delivery signals":"fell on competition pressure"}`};reason=G[asset.symbol]||`${asset.name} moved ${dir} on general market flows`;confidence="Low";sectors=["General Market"];}
  return{asset:asset.symbol,movement:asset.change,reason,sectors,confidence,headline,source,link};
}
function getMarketSentiment(assets){const r=assets.filter(a=>a.change>0).length/assets.length;if(r>=0.65)return{label:"Bullish",color:"#10B981",icon:"📈",sub:"Risk-on"};if(r<=0.35)return{label:"Bearish",color:"#EF4444",icon:"📉",sub:"Risk-off"};return{label:"Mixed",color:"#F59E0B",icon:"⚖️",sub:"Uncertain"};}
function getFearGreed(assets){const avg=assets.reduce((s,a)=>s+a.change,0)/assets.length;const score=Math.min(95,Math.max(5,Math.round(50+avg*8)));const label=score>=70?"Greed":score>=55?"Mild Greed":score>=45?"Neutral":score>=30?"Mild Fear":"Fear";const color=score>=70?"#10B981":score>=55?"#34D399":score>=45?"#F59E0B":score>=30?"#F97316":"#EF4444";return{score,label,color};}
function generateNarrative(assets,news){const sent=getMarketSentiment(assets);const movers=assets.filter(detectMarketMovement).sort((a,b)=>Math.abs(b.change)-Math.abs(a.change));const macro=news.find(n=>{const t=((n.title||"")+" "+(n.snippet||"")).toLowerCase();return["fed","federal reserve","inflation","tariff","rate","gdp"].some(kw=>t.includes(kw));});let txt=`Markets are trading ${sent.label.toLowerCase()} today (${sent.sub.toLowerCase()}). `;if(movers.length>0){const top=movers[0];txt+=`${top.symbol} is the standout mover at ${top.change>0?"+":""}${top.change.toFixed(2)}%. `;}if(macro)txt+=`Key driver: "${macro.title.slice(0,65)}". `;txt+=`Investors should remain ${sent.label==="Bullish"?"opportunistic but disciplined":sent.label==="Bearish"?"defensive and selective":"patient"} into the close.`;return txt;}
function enhanceOpportunity(opp){const asset=ASSETS.find(a=>a.symbol===opp.symbol);const isMover=asset?detectMarketMovement(asset):false;const isPos=opp.action==="BUY",isNeg=opp.action==="SELL";return{...opp,category:asset?.category||"Stock",price:asset?.price,shortTermOutlook:isPos?"Bullish momentum expected over 1–5 sessions. Watch for continuation above current levels.":isNeg?"Near-term selling pressure likely. Avoid new long entries.":"Sideways consolidation expected. Wait for a directional catalyst.",longTermOutlook:isPos?"Structural tailwinds support medium-term upside if macro holds.":isNeg?"Fundamental challenges may persist; trim on relief rallies.":"Long-term thesis neutral — tied to upcoming earnings and macro data.",riskLevel:isMover?(isPos?"Medium":"High"):"Low",isMover,catalyst:(opp.newsTitle?.slice(0,65)||"Market analysis")+(opp.newsTitle?.length>65?"…":"")};};
function computeAssetRisk(asset,dominant,isMover){if(isMover&&dominant==="Bearish")return"High";if(isMover)return"Medium";if(dominant==="Bearish")return"Medium";return"Low";}
function generateAssetWhyMatters(asset,dominant,isMover,news){const dir=asset.change>=0?"gaining":"declining";const rel=getAssetNews(asset.symbol,news);const macro=news.find(n=>{const t=((n.title||"")+" "+(n.snippet||"")).toLowerCase();return["fed","inflation","tariff","rate","gdp"].some(kw=>t.includes(kw));});if(rel.length>0)return`${asset.name} is ${dir} ${Math.abs(asset.change).toFixed(2)}% today with direct news coverage driving the move. ${dominant?`AI analysis indicates ${dominant.toLowerCase()} sentiment.`:""} ${isMover?"The move exceeds typical volatility thresholds — elevated attention warranted.":"Movement is within normal range — monitor for follow-through."}`;if(macro)return`${asset.name} is being influenced by macro conditions: "${macro.title.slice(0,65)}". ${dominant?`AI sentiment suggests a ${dominant.toLowerCase()} outlook`:"Current positioning"} based on macro news flow.`;return`${asset.name} is ${dir} ${Math.abs(asset.change).toFixed(2)}% today on general market flows. ${isMover?"This move exceeds our volatility threshold — it warrants close monitoring for continuation or reversal signals.":"Price action is within normal daily ranges."}`;}
function generateAssetShortTerm(asset,dominant,isMover){if(dominant==="Bullish")return`Positive momentum expected over next 1–5 sessions. ${isMover?"Today's strong move suggests continued buyer interest.":"Watch for volume confirmation before adding exposure."}`;if(dominant==="Bearish")return`Selling pressure likely to persist near term. ${isMover?"Today's move indicates elevated risk — defensive positioning warranted.":"Caution advised; avoid new long entries until sentiment stabilizes."}`;return`Mixed signals suggest sideways action near-term. Wait for a clear catalyst before committing capital.`;}
function generateAssetLongTerm(asset,dominant){const cat=asset.category;if(dominant==="Bullish")return cat==="Bond"?"Rising bond prices signal defensive rotation — favorable for risk-off portfolios.":"Structural tailwinds support medium-term appreciation if macro remains supportive. Analyst upgrades could follow.";if(dominant==="Bearish")return cat==="Bond"?"Declining bond prices reflect rate pressure — monitor Fed policy trajectory closely.":"Fundamental challenges may weigh on price over coming quarter. Watch for guidance revisions.";return`Long-term thesis requires catalysts. Next earnings report and macro releases will be pivotal.`;}
function generateOppWhyExists(opp,news){const asset=ASSETS.find(a=>a.symbol===opp.symbol);const isPos=opp.action==="BUY",isNeg=opp.action==="SELL";const rel=getAssetNews(opp.symbol,news);const macro=news.find(n=>{const t=((n.title||"")+" "+(n.snippet||"")).toLowerCase();return["fed","inflation","tariff","rate","gdp","trade"].some(kw=>t.includes(kw));});const ctx=isPos?"a positive catalyst has emerged":"negative developments are impacting";if(rel.length>0)return`This ${opp.action} signal was detected because ${ctx} ${opp.symbol} based on live news coverage. AI analysis indicates ${opp.sentiment?.toLowerCase()||"neutral"} sentiment, suggesting ${isPos?"potential upside momentum":"downside risk"} in the near term.`;if(macro)return`This ${opp.action} signal for ${opp.symbol} is driven by macro conditions: "${macro.title.slice(0,72)}". This creates a ripple effect on ${asset?.category||"market"} assets.`;return`This ${opp.action} signal emerged from AI pattern analysis of current news flow and ${opp.symbol}'s price action. ${opp.reason}`;}

/* ══════════════════════ HELPERS ════════════════════════════════════════ */
function isHighImpact(a){const t=((a.title||"")+" "+(a.snippet||"")).toLowerCase();return HI_KW.some(kw=>t.includes(kw));}
function timeAgo(d){const m=Math.floor((Date.now()-new Date(d))/60000);return m<1?"just now":m<60?`${m}m ago`:`${Math.floor(m/60)}h ago`;}
function fmtCD(s){return`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;}

/* ══════════════════════ UI ATOMS ═══════════════════════════════════════ */
function Spinner(){return <span style={{display:"inline-block",width:14,height:14,border:"2px solid #F59E0B33",borderTopColor:"#F59E0B",borderRadius:"50%",animation:"spin 0.7s linear infinite",verticalAlign:"middle"}}/>;}
function PulsingDot({color="#10B981"}){return(<span style={{position:"relative",display:"inline-block",width:8,height:8,flexShrink:0}}><span style={{position:"absolute",inset:0,borderRadius:"50%",background:color,animation:"ping 1.4s ease-in-out infinite",opacity:0.5}}/><span style={{position:"absolute",inset:0,borderRadius:"50%",background:color}}/></span>);}
function Pill({label,color,bg,border}){return <span style={{fontSize:9,fontWeight:700,letterSpacing:1.5,color,background:bg||`${color}18`,border:`1px solid ${border||color+"40"}`,borderRadius:4,padding:"2px 6px",textTransform:"uppercase",whiteSpace:"nowrap"}}>{label}</span>;}
function SectionLabel({children}){return <div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:10,display:"flex",alignItems:"center",gap:6}}>{children}</div>;}
function OutlookBox({icon,label,text}){return(<div style={{background:"#080810",border:"1px solid #1F2937",borderRadius:6,padding:"11px 14px"}}><SectionLabel>{icon} {label}</SectionLabel><div style={{color:"#9CA3AF",fontSize:11,lineHeight:1.7}}>{text}</div></div>);}
function SourceBadge({source,link}){if(!source)return null;return(<a href={link||"#"} target="_blank" rel="noopener noreferrer" style={{fontSize:9,color:"#4B5563",background:"#0D1117",border:"1px solid #111827",borderRadius:3,padding:"2px 7px",textDecoration:"none",letterSpacing:0.5,whiteSpace:"nowrap",transition:"all 0.15s"}} onMouseEnter={e=>{e.currentTarget.style.color="#F59E0B";e.currentTarget.style.borderColor="rgba(245,158,11,0.3)";}} onMouseLeave={e=>{e.currentTarget.style.color="#4B5563";e.currentTarget.style.borderColor="#111827";}}>{source} ↗</a>);}
function NewsCardSkeleton(){return(<div style={{background:"#0A0A0F",border:"1px solid #111827",borderRadius:8,padding:18,height:200,display:"flex",flexDirection:"column",gap:10}}><div style={{display:"flex",gap:8}}>{[80,60,50].map(w=>(<div key={w} style={{height:18,width:w,background:"#111827",borderRadius:4,animation:"shimmer 1.5s ease-in-out infinite"}}/>))}</div><div style={{height:16,background:"#111827",borderRadius:4,animation:"shimmer 1.5s 0.1s ease-in-out infinite"}}/><div style={{height:16,background:"#111827",borderRadius:4,width:"88%",animation:"shimmer 1.5s 0.15s ease-in-out infinite"}}/><div style={{height:11,background:"#0D1117",borderRadius:4,animation:"shimmer 1.5s 0.2s ease-in-out infinite"}}/><div style={{height:11,background:"#0D1117",borderRadius:4,width:"70%",animation:"shimmer 1.5s 0.25s ease-in-out infinite"}}/></div>);}
function Toast({notifications,onRemove}){const BS={alert:{bg:"rgba(239,68,68,0.15)",b:"#EF4444"},success:{bg:"rgba(16,185,129,0.15)",b:"#10B981"},earnings:{bg:"rgba(245,158,11,0.15)",b:"#F59E0B"},info:{bg:"rgba(245,158,11,0.1)",b:"rgba(245,158,11,0.35)"}};return(<div style={{position:"fixed",top:72,right:20,zIndex:9999,display:"flex",flexDirection:"column",gap:8,maxWidth:360,pointerEvents:"none"}}>{notifications.map(n=>{const s=BS[n.type]||BS.info;return(<div key={n.id} onClick={()=>onRemove(n.id)} style={{background:s.bg,border:`1px solid ${s.b}`,borderRadius:6,padding:"10px 14px",cursor:"pointer",fontSize:12,color:"#E5E7EB",animation:"slideIn 0.25s ease",backdropFilter:"blur(12px)",pointerEvents:"all"}}>{n.message}</div>);})}</div>);}
function HighImpactModal({article,onClose}){if(!article)return null;return(<div style={{position:"fixed",inset:0,zIndex:9998,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.88)",backdropFilter:"blur(8px)"}} onClick={onClose}><div onClick={e=>e.stopPropagation()} style={{background:"#0D0D0D",border:"1px solid #EF4444",borderRadius:10,maxWidth:540,width:"92%",padding:28,boxShadow:"0 0 60px rgba(239,68,68,0.25)",animation:"fadeIn 0.2s ease"}}><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}><PulsingDot color="#EF4444"/><span style={{color:"#EF4444",fontSize:11,fontWeight:700,letterSpacing:3,textTransform:"uppercase"}}>High-Impact Alert</span>{article.source&&<SourceBadge source={article.source} link={article.link}/>}</div><div style={{color:"#F1F5F9",fontSize:15,fontWeight:700,lineHeight:1.5,marginBottom:12}}>{article.title}</div><div style={{color:"#9CA3AF",fontSize:12,lineHeight:1.7,marginBottom:20}}>{article.snippet}</div><div style={{display:"flex",gap:10}}><a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{flex:1,textAlign:"center",padding:"8px 0",background:"rgba(239,68,68,0.15)",border:"1px solid #EF4444",borderRadius:6,color:"#EF4444",fontSize:12,textDecoration:"none"}}>Read Full Article ↗</a><button onClick={onClose} style={{flex:1,padding:"8px 0",background:"transparent",border:"1px solid #374151",borderRadius:6,color:"#9CA3AF",fontSize:12,cursor:"pointer"}}>Dismiss</button></div></div></div>);}

/* ══════════════════════ ASSET DETAIL MODAL (UNIFIED) ═══════════════════
   Reusable across Market, Watchlist, Search, and Opportunities
══════════════════════════════════════════════════════════════════════════ */
function AssetDetailModal({symbol, news, analyses, watchlist, onToggleWatch, onAnalyze, analyzing, onClose}) {
  useEffect(()=>{
    if(!symbol)return;
    const h=e=>{if(e.key==="Escape")onClose();};
    document.addEventListener("keydown",h);
    document.body.style.overflow="hidden";
    return()=>{document.removeEventListener("keydown",h);document.body.style.overflow="";};
  },[symbol,onClose]);

  if(!symbol)return null;
  const asset=ASSETS.find(a=>a.symbol===symbol);
  if(!asset)return null;

  const inWL=watchlist.includes(symbol);
  const isMover=detectMarketMovement(asset);
  const allRelated=getAssetNews(symbol,news);
  const hiAlerts=allRelated.filter(isHighImpact);
  const earningsArticle=allRelated.find(n=>detectEarnings(n));
  const earningsInsight=earningsArticle?generateEarningsInsight(earningsArticle):null;
  const movement=isMover?explainMarketMovement(asset,news):null;

  // Build analysis state for each related article
  const relatedWithStatus=allRelated.map(article=>{
    const idx=news.indexOf(article);
    const analysis=idx>=0?analyses[idx]:null;
    return{article,index:idx,analysis,isAnalyzed:!!(analysis?.affectedAssets?.includes(symbol))};
  });

  const analyzedRelated=relatedWithStatus.filter(r=>r.isAnalyzed);
  const sCounts=analyzedRelated.reduce((acc,{analysis})=>{if(analysis?.sentiment)acc[analysis.sentiment]=(acc[analysis.sentiment]||0)+1;return acc;},{});
  const dominant=Object.entries(sCounts).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const action=dominant==="Bullish"?"BUY":dominant==="Bearish"?"SELL":dominant?"HOLD":null;
  const sc2=dominant?SC[dominant]:null;const ac2=action?AC[action]:null;
  const riskLevel=computeAssetRisk(asset,dominant,isMover);const rc2=RC[riskLevel];

  return(
    <div style={{position:"fixed",inset:0,zIndex:9994,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.88)",backdropFilter:"blur(8px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#070B14",border:"1px solid #1F2937",borderRadius:12,maxWidth:700,width:"94%",maxHeight:"92vh",display:"flex",flexDirection:"column",overflow:"hidden",animation:"fadeIn 0.2s ease",boxShadow:"0 0 80px rgba(0,0,0,0.7)"}}>

        {/* ── STICKY HEADER ─────────────────────────────────── */}
        <div style={{padding:"16px 22px",borderBottom:"1px solid #111827",background:"linear-gradient(90deg,rgba(245,158,11,0.06),transparent 60%)",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12}}>
            <div style={{display:"flex",alignItems:"center",gap:14}}>
              <div style={{background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.2)",borderRadius:8,padding:"8px 16px",flexShrink:0}}>
                <div style={{fontSize:22,fontWeight:700,color:"#F59E0B",letterSpacing:1}}>{symbol}</div>
              </div>
              <div>
                <div style={{color:"#F1F5F9",fontWeight:700,fontSize:14,marginBottom:6}}>{asset.name}</div>
                <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
                  <span style={{fontSize:16,fontWeight:700,color:"#F1F5F9"}}>${asset.price.toFixed(2)}</span>
                  <span style={{fontSize:12,fontWeight:700,color:asset.change>=0?"#10B981":"#EF4444"}}>{asset.change>=0?"▲":"▼"} {Math.abs(asset.change).toFixed(2)}%</span>
                  <Pill label={asset.category} color="#4B5563"/>
                  {isMover&&<Pill label="⚡ MOVER" color="#EF4444"/>}
                  {earningsInsight&&<Pill label="📊 EARNINGS" color="#F59E0B"/>}
                  {hiAlerts.length>0&&<span style={{fontSize:9,color:"#EF4444",background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.25)",borderRadius:4,padding:"2px 7px",fontWeight:700,letterSpacing:1}}>⚡ {hiAlerts.length} HIGH IMPACT</span>}
                  {allRelated.length>0&&<span style={{fontSize:9,color:"#60A5FA",background:"rgba(96,165,250,0.08)",border:"1px solid rgba(96,165,250,0.2)",borderRadius:4,padding:"2px 7px"}}>{allRelated.length} live article{allRelated.length!==1?"s":""}</span>}
                </div>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
              <button onClick={()=>onToggleWatch(symbol)} style={{padding:"6px 14px",background:inWL?"rgba(245,158,11,0.15)":"rgba(245,158,11,0.07)",border:`1px solid ${inWL?"rgba(245,158,11,0.4)":"rgba(245,158,11,0.2)"}`,borderRadius:6,color:"#F59E0B",cursor:"pointer",fontSize:11,display:"flex",alignItems:"center",gap:6,fontFamily:"inherit",transition:"all 0.15s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(245,158,11,0.22)"} onMouseLeave={e=>e.currentTarget.style.background=inWL?"rgba(245,158,11,0.15)":"rgba(245,158,11,0.07)"}>
                {inWL?"★ In Watchlist":"☆ Add to Watchlist"}
              </button>
              {action&&<span style={{fontSize:13,fontWeight:700,letterSpacing:2,color:ac2.text,background:ac2.bg,border:`1px solid ${ac2.border}50`,borderRadius:6,padding:"5px 12px"}}>{action}</span>}
              <button onClick={onClose} style={{background:"transparent",border:"1px solid #1F2937",borderRadius:6,color:"#6B7280",fontSize:16,cursor:"pointer",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center"}} onMouseEnter={e=>e.currentTarget.style.color="#9CA3AF"} onMouseLeave={e=>e.currentTarget.style.color="#6B7280"}>✕</button>
            </div>
          </div>
        </div>

        {/* ── SCROLLABLE CONTENT ────────────────────────────── */}
        <div style={{flex:1,overflowY:"auto",padding:"18px 22px",display:"flex",flexDirection:"column",gap:14}}>

          {/* Key Metrics */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
            {[{label:"Risk Level",val:riskLevel,color:rc2.text,bg:rc2.bg},{label:"AI Sentiment",val:dominant||"Unanalyzed",color:sc2?.text||"#4B5563",bg:sc2?.bg||"transparent"},{label:"Today's Move",val:`${asset.change>0?"+":""}${asset.change}%`,color:asset.change>=0?"#10B981":"#EF4444",bg:asset.change>=0?"rgba(16,185,129,0.08)":"rgba(239,68,68,0.08)"}].map(m=>(
              <div key={m.label} style={{background:m.bg||"#0A0A0F",border:"1px solid #1F2937",borderRadius:6,padding:"10px 14px"}}>
                <div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>{m.label}</div>
                <div style={{fontSize:14,fontWeight:700,color:m.color}}>{m.val}</div>
              </div>
            ))}
          </div>

          {/* Why This Matters */}
          <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:14}}>
            <SectionLabel>💡 Why This Matters</SectionLabel>
            <div style={{color:"#D1D5DB",fontSize:12,lineHeight:1.8}}>{generateAssetWhyMatters(asset,dominant,isMover,news)}</div>
          </div>

          {/* Outlook */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <OutlookBox icon="⚡" label="Short-Term Outlook" text={generateAssetShortTerm(asset,dominant,isMover)}/>
            <OutlookBox icon="🔭" label="Long-Term Outlook" text={generateAssetLongTerm(asset,dominant)}/>
          </div>

          {/* High-Impact Alerts */}
          {hiAlerts.length>0&&(
            <div style={{background:"rgba(239,68,68,0.05)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:8,padding:14}}>
              <SectionLabel>⚡ Recent High-Impact Alerts · {hiAlerts.length} article{hiAlerts.length>1?"s":""}</SectionLabel>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {hiAlerts.map((article,i)=>(
                  <div key={i} style={{background:"#0A0A0F",border:"1px solid rgba(239,68,68,0.15)",borderRadius:6,padding:12}}>
                    <div style={{display:"flex",gap:6,marginBottom:7,alignItems:"center",flexWrap:"wrap"}}>
                      {detectTopics(article).slice(0,2).map(t=><Pill key={t.id} label={t.label} color={t.color}/>)}
                      <div style={{marginLeft:"auto",display:"flex",gap:6,alignItems:"center"}}>
                        {article.source&&<SourceBadge source={article.source} link={article.link}/>}
                        <span style={{fontSize:10,color:"#374151"}}>{timeAgo(article.pubDate)}</span>
                      </div>
                    </div>
                    <a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{color:"#F1F5F9",fontSize:12,fontWeight:700,textDecoration:"none",lineHeight:1.45,display:"block",marginBottom:5}} onMouseEnter={e=>e.target.style.color="#F59E0B"} onMouseLeave={e=>e.target.style.color="#F1F5F9"}>{article.title}</a>
                    <div style={{color:"#5A6578",fontSize:11,lineHeight:1.6}}>{article.snippet.slice(0,140)}…</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Market Movement */}
          {movement&&(
            <div style={{background:"#0A0A0F",border:`1px solid ${asset.change>=0?"rgba(16,185,129,0.18)":"rgba(239,68,68,0.18)"}`,borderLeft:`3px solid ${asset.change>=0?"#10B981":"#EF4444"}`,borderRadius:8,padding:14}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <SectionLabel>⚡ Market Movement · Confidence: <span style={{color:CONF_C[movement.confidence]?.text||"#9CA3AF"}}>{movement.confidence}</span></SectionLabel>
                {movement.source&&<SourceBadge source={movement.source} link={movement.link}/>}
              </div>
              <div style={{color:"#D1D5DB",fontSize:12,lineHeight:1.7,marginBottom:10}}>{movement.reason}</div>
              {movement.sectors?.length>0&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:movement.headline?10:0}}>{movement.sectors.map(s=><span key={s} style={{fontSize:10,color:"#60A5FA",background:"rgba(96,165,250,0.08)",border:"1px solid rgba(96,165,250,0.18)",borderRadius:4,padding:"2px 7px"}}>{s}</span>)}</div>}
              {movement.headline&&<div style={{fontSize:10,color:"#6B7280",background:"#080810",borderRadius:5,padding:"6px 10px",borderLeft:"2px solid #1F2937"}}><span style={{color:"#4B5563"}}>News driver: </span>{movement.headline.slice(0,90)}…</div>}
            </div>
          )}

          {/* Earnings Insight */}
          {earningsInsight&&(
            <div style={{background:"rgba(245,158,11,0.04)",border:"1px solid rgba(245,158,11,0.16)",borderRadius:8,padding:14}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <SectionLabel>📊 Earnings Intelligence · {earningsInsight.riskLevel} Risk</SectionLabel>
                {earningsArticle?.source&&<SourceBadge source={earningsArticle.source} link={earningsArticle.link}/>}
              </div>
              <div style={{color:"#D1D5DB",fontSize:12,fontWeight:600,marginBottom:10,padding:"8px 12px",background:"#0A0A0F",borderRadius:6,border:"1px solid #1F2937",borderLeft:`2px solid ${RC[earningsInsight.riskLevel].border}`}}>{earningsInsight.earningsResult}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[{icon:"📈",l:"Market Reaction",v:earningsInsight.marketReaction},{icon:"🔭",l:"Long-Term",v:earningsInsight.longTermImpact}].map(r=>(
                  <div key={r.l} style={{background:"#0A0A0F",borderRadius:6,padding:"8px 12px",border:"1px solid #1F2937"}}>
                    <div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:3}}>{r.icon} {r.l}</div>
                    <div style={{color:"#9CA3AF",fontSize:11,lineHeight:1.6}}>{r.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Catalysts */}
          <div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <SectionLabel>📰 Related Catalysts & News</SectionLabel>
              {allRelated.length>0&&<span style={{fontSize:10,color:"#374151"}}>{allRelated.length} article{allRelated.length!==1?"s":""} · {analyzedRelated.length} analyzed</span>}
            </div>
            {allRelated.length===0?(
              <div style={{background:"#0A0A0F",border:"1px dashed #1F2937",borderRadius:8,padding:"24px 0",textAlign:"center"}}>
                <div style={{fontSize:22,marginBottom:8}}>🔍</div>
                <div style={{fontSize:13,color:"#4B5563",marginBottom:3}}>No related articles found for {symbol}</div>
                <div style={{fontSize:11,color:"#374151"}}>Refresh news feed or check back later</div>
              </div>
            ):(
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {relatedWithStatus.map(({article,index,analysis,isAnalyzed},i)=>{
                  const s=isAnalyzed?analysis.sentiment:null;const c=s?SC[s]:null;
                  const isEarns=detectEarnings(article);const isHiImp=isHighImpact(article);
                  return(
                    <div key={i} style={{background:"#0A0A0F",border:`1px solid ${isHiImp?"rgba(239,68,68,0.2)":isAnalyzed&&c?`${c.border}18`:"#1F2937"}`,borderRadius:8,padding:14,borderLeft:isHiImp?"3px solid #EF4444":isAnalyzed&&c?`3px solid ${c.border}`:"3px solid #1F2937"}}>
                      <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap",alignItems:"center"}}>
                        {isHiImp&&<Pill label="⚡ HIGH IMPACT" color="#EF4444"/>}
                        {isEarns&&<Pill label="📊 EARNINGS" color="#F59E0B"/>}
                        {s&&<Pill label={s} color={c.text} bg={c.bg} border={`${c.border}30`}/>}
                        {detectTopics(article).slice(0,1).map(t=><Pill key={t.id} label={t.label} color={t.color}/>)}
                        <div style={{marginLeft:"auto",display:"flex",gap:6,alignItems:"center"}}>
                          {article.source&&<SourceBadge source={article.source} link={article.link}/>}
                          <span style={{fontSize:10,color:"#374151"}}>{timeAgo(article.pubDate)}</span>
                        </div>
                      </div>
                      <a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{color:"#E5E7EB",fontSize:13,fontWeight:700,textDecoration:"none",lineHeight:1.4,display:"block",marginBottom:7}} onMouseEnter={e=>e.target.style.color="#F59E0B"} onMouseLeave={e=>e.target.style.color="#E5E7EB"}>{article.title}</a>
                      {isAnalyzed&&analysis?(
                        <div>
                          <div style={{color:"#9CA3AF",fontSize:12,lineHeight:1.7,marginBottom:7}}>{analysis.summary}</div>
                          <div style={{fontSize:11,color:"#5A6578",background:"#080810",borderRadius:5,padding:"6px 10px",borderLeft:"2px solid #1F2937",marginBottom:8}}><span style={{color:"#374151"}}>AI Reasoning: </span>{analysis.reasoning}</div>
                          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:8,borderTop:"1px solid #1F2937"}}>
                            <span style={{fontSize:10,color:"#374151"}}>{article.source}</span>
                            <a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{fontSize:10,color:"#60A5FA",background:"rgba(96,165,250,0.08)",border:"1px solid rgba(96,165,250,0.2)",borderRadius:4,padding:"3px 9px",textDecoration:"none"}}>Read Full Article ↗</a>
                          </div>
                        </div>
                      ):(
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
                          <div style={{color:"#5A6578",fontSize:11,lineHeight:1.6}}>{article.snippet.slice(0,120)}…</div>
                          <button onClick={()=>onAnalyze(index)} disabled={!!analyzing[index]} style={{padding:"5px 12px",background:"rgba(245,158,11,0.1)",border:"1px solid rgba(245,158,11,0.25)",borderRadius:5,color:"#F59E0B",fontSize:11,cursor:"pointer",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:6,fontFamily:"inherit",flexShrink:0}}>{analyzing[index]?<><Spinner/>Analyzing</>:"▶ Analyze"}</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI Trading Signal */}
          {action&&(
            <div style={{background:ac2.bg,border:`1px solid ${ac2.border}40`,borderRadius:8,padding:"14px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>AI Trading Signal · {symbol}</div>
                <div style={{color:"#9CA3AF",fontSize:11}}>{analyzedRelated.length} article{analyzedRelated.length!==1?"s":""} · <span style={{color:sc2.text}}>{dominant}</span> sentiment dominates</div>
              </div>
              <div style={{fontSize:22,fontWeight:700,color:ac2.text,letterSpacing:3}}>{action}</div>
            </div>
          )}

          <div style={{fontSize:9,color:"#1F2937",textAlign:"center",paddingTop:4}}>⚠ Informational purposes only — not financial advice · Press Esc to close</div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════ AI CHAT ════════════════════════════════════════ */
function AIChatWidget({news,assets,watchlist}){
  const [open,setOpen]=useState(false);const [msgs,setMsgs]=useState([{role:"assistant",content:"Hi! I'm your MARKETINTEL AI — ask me about current conditions, specific stocks, live news analysis, or your watchlist."}]);const [input,setInput]=useState("");const [typing,setTyping]=useState(false);const bottomRef=useRef(null);const inputRef=useRef(null);const sent=getMarketSentiment(assets);const movers=assets.filter(detectMarketMovement).map(a=>a.symbol);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[msgs,typing]);
  useEffect(()=>{if(open)setTimeout(()=>inputRef.current?.focus(),200);},[open]);
  const sysPrompt=`You are MARKETINTEL, a sharp financial AI with live market data.\nAssets: ${assets.map(a=>`${a.symbol} $${a.price} (${a.change>0?"+":""}${a.change}%)`).join(", ")}\nSentiment: ${sent.label} | Movers: ${movers.join(",")||"None"} | Watchlist: ${watchlist.join(",")||"Empty"}\nLive Headlines: ${news.slice(0,5).map(n=>n.title).join(" | ")}\nBe concise (2–4 sentences). Reference real prices. Note informational purpose.`;
  const send=async()=>{if(!input.trim()||typing)return;const content=input.trim();setInput("");const updated=[...msgs,{role:"user",content}];setMsgs(updated);setTyping(true);try{const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:400,system:sysPrompt,messages:updated.slice(1).map(m=>({role:m.role,content:m.content}))})});const data=await res.json();setMsgs(p=>[...p,{role:"assistant",content:data.content?.find(b=>b.type==="text")?.text||"Connection issue."}]);}catch{setMsgs(p=>[...p,{role:"assistant",content:"Connection issue — please try again."}]);}finally{setTyping(false);};};
  const QUICK=["Today's market summary","Top movers explained","My watchlist outlook","Biggest risks right now"];
  return(<div style={{position:"fixed",bottom:24,right:24,zIndex:9990,display:"flex",flexDirection:"column",alignItems:"flex-end",gap:12}}>
    {open&&(<div style={{width:360,height:520,background:"#070B14",border:"1px solid rgba(245,158,11,0.28)",borderRadius:12,display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 0 60px rgba(245,158,11,0.1)",animation:"slideUp 0.2s ease"}}>
      <div style={{padding:"13px 16px",borderBottom:"1px solid #111827",display:"flex",alignItems:"center",gap:10,background:"linear-gradient(90deg,rgba(245,158,11,0.07),transparent)"}}>
        <div style={{width:30,height:30,borderRadius:7,background:"linear-gradient(135deg,#F59E0B,#EF4444)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0}}>🤖</div>
        <div style={{flex:1}}><div style={{fontSize:11,fontWeight:700,color:"#F1F5F9"}}>MARKETINTEL AI</div><div style={{display:"flex",alignItems:"center",gap:5,fontSize:10,color:"#4B5563"}}><PulsingDot color="#10B981"/>Live data · {sent.label} market</div></div>
        <button onClick={()=>setMsgs([{role:"assistant",content:"Chat cleared! Ask me anything."}])} style={{background:"transparent",border:"none",color:"#374151",cursor:"pointer",fontSize:13}} title="Clear">↺</button>
        <button onClick={()=>setOpen(false)} style={{background:"transparent",border:"none",color:"#374151",cursor:"pointer",fontSize:17}} onMouseEnter={e=>e.currentTarget.style.color="#9CA3AF"} onMouseLeave={e=>e.currentTarget.style.color="#374151"}>✕</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"12px",display:"flex",flexDirection:"column",gap:10}}>
        {msgs.map((m,i)=>(<div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}><div style={{maxWidth:"86%",fontSize:12,lineHeight:1.7,padding:"9px 13px",borderRadius:10,background:m.role==="user"?"rgba(245,158,11,0.15)":"#111827",border:m.role==="user"?"1px solid rgba(245,158,11,0.3)":"1px solid #1F2937",color:m.role==="user"?"#F9C74F":"#D1D5DB",borderBottomRightRadius:m.role==="user"?2:10,borderBottomLeftRadius:m.role==="assistant"?2:10}}>{m.content}</div></div>))}
        {typing&&<div style={{display:"flex"}}><div style={{background:"#111827",border:"1px solid #1F2937",borderRadius:10,borderBottomLeftRadius:2,padding:"10px 14px",display:"flex",gap:5,alignItems:"center"}}>{[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:"#374151",display:"inline-block",animation:`bounce 1s ease ${i*0.18}s infinite`}}/>)}</div></div>}
        <div ref={bottomRef}/>
      </div>
      {msgs.length<=2&&<div style={{padding:"0 12px 10px",display:"flex",gap:6,flexWrap:"wrap"}}>{QUICK.map(q=>(<button key={q} onClick={()=>{setInput(q);setTimeout(()=>send(),50);}} style={{fontSize:10,padding:"4px 9px",background:"rgba(245,158,11,0.07)",border:"1px solid rgba(245,158,11,0.18)",borderRadius:20,color:"#F59E0B70",cursor:"pointer",fontFamily:"inherit"}} onMouseEnter={e=>{e.currentTarget.style.color="#F59E0B";e.currentTarget.style.borderColor="rgba(245,158,11,0.35)";}} onMouseLeave={e=>{e.currentTarget.style.color="#F59E0B70";e.currentTarget.style.borderColor="rgba(245,158,11,0.18)"}}>{q}</button>))}</div>}
      <div style={{padding:"10px 12px",borderTop:"1px solid #111827",display:"flex",gap:8}}>
        <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask about markets, stocks, live news…" style={{flex:1,background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:"9px 12px",color:"#E5E7EB",fontSize:12,outline:"none",fontFamily:"'Space Mono',monospace"}} onFocus={e=>e.target.style.borderColor="rgba(245,158,11,0.4)"} onBlur={e=>e.target.style.borderColor="#1F2937"}/>
        <button onClick={send} disabled={!input.trim()||typing} style={{width:34,height:34,background:input.trim()&&!typing?"rgba(245,158,11,0.18)":"transparent",border:`1px solid ${input.trim()&&!typing?"rgba(245,158,11,0.35)":"#1F2937"}`,borderRadius:8,color:input.trim()&&!typing?"#F59E0B":"#374151",cursor:input.trim()&&!typing?"pointer":"default",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s",flexShrink:0}}>{typing?<Spinner/>:"↑"}</button>
      </div>
    </div>)}
    <button onClick={()=>setOpen(p=>!p)} style={{width:50,height:50,borderRadius:"50%",background:open?"#0A0A0F":"linear-gradient(135deg,#F59E0B,#D97706)",border:open?"1px solid rgba(245,158,11,0.35)":"none",cursor:"pointer",fontSize:22,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:open?"none":"0 0 28px rgba(245,158,11,0.35)",transition:"all 0.2s",color:"white"}}>{open?"✕":"💬"}</button>
  </div>);
}

/* ══════════════════════ WATCHLIST ──── click card → Asset Detail ═══════ */
function WatchlistSection({watchlist,onRemove,analyses,news,onOpenDetail}){
  const getS=sym=>{const r=Object.values(analyses).filter(a=>a?.affectedAssets?.includes(sym));if(!r.length)return null;const c=r.reduce((acc,a)=>{if(a.sentiment)acc[a.sentiment]=(acc[a.sentiment]||0)+1;return acc;},{});return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0];};
  if(!watchlist.length)return(<div style={{background:"#0A0A0F",border:"1px dashed #1F2937",borderRadius:8,padding:"20px 0",textAlign:"center",marginBottom:18}}><div style={{fontSize:22,marginBottom:6}}>☆</div><div style={{fontSize:12,color:"#4B5563"}}>Watchlist empty — search above or click ☆ in the table</div></div>);
  const items=watchlist.map(sym=>ASSETS.find(a=>a.symbol===sym)).filter(Boolean);
  return(<div style={{marginBottom:20}}>
    <div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:10,display:"flex",alignItems:"center",gap:6}}><span style={{color:"#F59E0B"}}>★</span>Watchlist · {items.length} asset{items.length!==1?"s":""} <span style={{color:"#2D3748"}}>· click any card to open details</span></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:10}}>
      {items.map(a=>{
        const isMover=detectMarketMovement(a);const ds=getS(a.symbol);const sc2=ds?SC[ds]:null;
        const latestArticle=getAssetNews(a.symbol,news)[0]||null;
        return(<div key={a.symbol} onClick={()=>onOpenDetail(a.symbol)} style={{background:"#0A0A0F",border:`1px solid ${isMover?"rgba(245,158,11,0.22)":"#1F2937"}`,borderRadius:8,padding:"12px 13px",position:"relative",cursor:"pointer",transition:"all 0.15s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=isMover?"rgba(245,158,11,0.5)":"#374151";e.currentTarget.style.background="#0D1117";}} onMouseLeave={e=>{e.currentTarget.style.borderColor=isMover?"rgba(245,158,11,0.22)":"#1F2937";e.currentTarget.style.background="#0A0A0F";}}>
          <button onClick={e=>{e.stopPropagation();onRemove(a.symbol);}} style={{position:"absolute",top:7,right:8,background:"transparent",border:"none",color:"#2D3748",cursor:"pointer",fontSize:11}} onMouseEnter={e=>e.currentTarget.style.color="#EF4444"} onMouseLeave={e=>e.currentTarget.style.color="#2D3748"} title="Remove">✕</button>
          <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:4}}>
            <span style={{fontSize:13,fontWeight:700,color:"#F59E0B",letterSpacing:1}}>{a.symbol}</span>
            {isMover&&<span style={{fontSize:8,color:"#EF4444",fontWeight:700}}>⚡</span>}
            <span style={{marginLeft:"auto",fontSize:8,color:"#374151",paddingRight:16}}>{a.category}</span>
          </div>
          <div style={{fontSize:10,color:"#4B5563",marginBottom:8}}>{a.name.split(" ").slice(0,3).join(" ")}</div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:ds?7:0}}>
            <span style={{fontSize:13,fontWeight:700,color:"#F1F5F9"}}>${a.price.toFixed(2)}</span>
            <span style={{fontSize:11,fontWeight:700,color:a.change>=0?"#10B981":"#EF4444"}}>{a.change>=0?"▲":"▼"}{Math.abs(a.change).toFixed(2)}%</span>
          </div>
          {ds&&<div style={{fontSize:10,color:sc2.text,background:sc2.bg,border:`1px solid ${sc2.border}28`,borderRadius:4,padding:"2px 8px",marginBottom:latestArticle?7:0}}>AI: {ds}</div>}
          {latestArticle&&(<div style={{borderTop:"1px solid #111827",paddingTop:7,marginTop:7}}><a href={latestArticle.link||"#"} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{fontSize:10,color:"#4B5563",textDecoration:"none",lineHeight:1.45,display:"block"}} onMouseEnter={e=>e.currentTarget.style.color="#F59E0B"} onMouseLeave={e=>e.currentTarget.style.color="#4B5563"}>📰 {latestArticle.title.slice(0,58)}{latestArticle.title.length>58?"…":""}</a>{latestArticle.source&&<div style={{fontSize:9,color:"#374151",marginTop:3}}>{latestArticle.source} · {timeAgo(latestArticle.pubDate)}</div>}</div>)}
          <div style={{position:"absolute",bottom:8,right:10,fontSize:9,color:"#2D3748"}}>tap for details →</div>
        </div>);
      })}
    </div>
  </div>);
}

/* ══════════════════════ SUMMARY TAB ════════════════════════════════════ */
function SummaryTab({assets,news}){
  const sent=getMarketSentiment(assets);const fg=getFearGreed(assets);const narrative=generateNarrative(assets,news);const topM=[...assets].sort((a,b)=>Math.abs(b.change)-Math.abs(a.change)).slice(0,4);
  return(<div style={{display:"flex",flexDirection:"column",gap:14}}>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14}}>
      <div style={{background:"#0A0A0F",border:`1px solid ${sent.color}22`,borderRadius:8,padding:18}}><SectionLabel>Market Sentiment</SectionLabel><div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}><span style={{fontSize:30}}>{sent.icon}</span><div><div style={{fontSize:20,fontWeight:700,color:sent.color,fontFamily:"'Syne',sans-serif"}}>{sent.label}</div><div style={{fontSize:10,color:"#4B5563"}}>{sent.sub}</div></div></div><div style={{display:"flex",gap:3}}>{assets.map(a=>(<div key={a.symbol} title={`${a.symbol} ${a.change>0?"+":""}${a.change}%`} style={{flex:1,height:4,borderRadius:2,background:a.change>0?"#10B981":a.change<0?"#EF4444":"#374151"}}/>))}</div></div>
      <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:18}}><SectionLabel>Fear & Greed Index</SectionLabel><div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}><div style={{fontSize:26,fontWeight:700,color:fg.color,fontFamily:"'Syne',sans-serif",minWidth:44}}>{fg.score}</div><div><div style={{fontSize:13,fontWeight:700,color:fg.color}}>{fg.label}</div><div style={{fontSize:10,color:"#4B5563"}}>0 = Fear · 100 = Greed</div></div></div><div style={{background:"#080810",borderRadius:20,height:6,overflow:"hidden",border:"1px solid #1F2937",marginBottom:5}}><div style={{width:`${fg.score}%`,height:"100%",background:"linear-gradient(90deg,#EF4444 0%,#F59E0B 50%,#10B981 100%)"}}/></div><div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#374151"}}><span>Fear</span><span>Neutral</span><span>Greed</span></div></div>
      <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:18}}><SectionLabel>Top Movers</SectionLabel><div style={{display:"flex",flexDirection:"column",gap:9}}>{topM.map(a=>(<div key={a.symbol} style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:11,fontWeight:700,color:"#F59E0B",minWidth:40}}>{a.symbol}</span><div style={{flex:1,background:"#080810",borderRadius:3,height:3}}><div style={{width:`${Math.min(100,Math.abs(a.change)*20)}%`,height:"100%",background:a.change>=0?"#10B981":"#EF4444",borderRadius:3}}/></div><span style={{fontSize:11,fontWeight:700,color:a.change>=0?"#10B981":"#EF4444",minWidth:52,textAlign:"right"}}>{a.change>=0?"▲":"▼"}{Math.abs(a.change).toFixed(2)}%</span></div>))}</div></div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
      <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:18}}><SectionLabel>Sector Performance</SectionLabel><div style={{display:"flex",flexDirection:"column",gap:9}}>{SECTOR_DATA.map(s=>(<div key={s.name} style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:13}}>{s.icon}</span><span style={{fontSize:11,color:"#6B7280",minWidth:100}}>{s.name}</span><div style={{flex:1,background:"#080810",borderRadius:3,height:5,overflow:"hidden"}}><div style={{width:`${Math.min(100,Math.abs(s.change)*26)}%`,height:"100%",background:s.change>=0?"#10B981":"#EF4444",borderRadius:3}}/></div><span style={{fontSize:11,fontWeight:700,color:s.change>=0?"#10B981":"#EF4444",minWidth:50,textAlign:"right"}}>{s.change>=0?"+":""}{s.change}%</span></div>))}</div></div>
      <div style={{display:"flex",flexDirection:"column",gap:14}}><div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:18,flex:1}}><SectionLabel>📝 AI Daily Narrative</SectionLabel><div style={{color:"#D1D5DB",fontSize:12,lineHeight:1.85}}>{narrative}</div></div><div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:16}}><SectionLabel>📅 Key Events</SectionLabel>{MKT_EVENTS.slice(0,5).map((ev,i)=>{const ec=EVC[ev.type]||{c:"#9CA3AF",bg:"rgba(107,114,128,0.1)"};return(<div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"5px 0",borderBottom:"1px solid #0D1117"}}><span style={{fontSize:10,fontWeight:700,color:ec.c,background:ec.bg,borderRadius:4,padding:"1px 7px",whiteSpace:"nowrap"}}>{ev.date}</span><span style={{fontSize:11,color:"#9CA3AF",flex:1}}>{ev.title}</span><span style={{fontSize:9,fontWeight:700,color:ev.impact==="High"?"#EF4444":"#F59E0B"}}>{ev.impact}</span></div>);})}</div></div>
    </div>
  </div>);
}

/* ══════════════════════ INTELLIGENCE TAB ═══════════════════════════════ */
function IntelligenceTab({assets,news}){
  const movers=assets.filter(detectMarketMovement).map(a=>explainMarketMovement(a,news));
  const earningsNews=news.map((article,i)=>({article,index:i})).filter(({article})=>detectEarnings(article));
  return(<div style={{display:"flex",flexDirection:"column",gap:28}}>
    <section><div style={{marginBottom:14}}><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><span>⚡</span><span style={{fontSize:14,fontWeight:700,color:"#F1F5F9"}}>Why Markets Moved Today</span>{movers.length>0&&<Pill label={`${movers.length} ALERT${movers.length>1?"S":""}`} color="#EF4444"/>}<span style={{marginLeft:"auto",fontSize:10,color:"#374151"}}>Sourced from live news</span></div><div style={{fontSize:11,color:"#4B5563"}}>AI matches significant price movements to live news causing them</div></div>
    {movers.length===0?<div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:"32px 0",textAlign:"center"}}><div style={{fontSize:24,marginBottom:10}}>📊</div><div style={{fontSize:13,color:"#4B5563"}}>No significant moves detected today</div></div>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:14}}>{movers.map(exp=>{const up=exp.movement>=0;const mc=up?"#10B981":"#EF4444";const cc=CONF_C[exp.confidence]||{text:"#9CA3AF"};return(<div key={exp.asset} style={{background:"#0A0A0F",border:`1px solid ${mc}18`,borderLeft:`3px solid ${mc}`,borderRadius:8,padding:16,transition:"box-shadow 0.2s"}} onMouseEnter={e=>e.currentTarget.style.boxShadow=`0 0 20px ${mc}12`} onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}><div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}><div><div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>{up?"▲ Rise":"▼ Drop"}</div><div style={{display:"flex",alignItems:"baseline",gap:8}}><span style={{fontSize:20,fontWeight:700,color:"#F59E0B"}}>{exp.asset}</span><span style={{fontSize:16,fontWeight:700,color:mc}}>{up?"▲":"▼"}{Math.abs(exp.movement).toFixed(2)}%</span></div></div><div style={{textAlign:"right"}}><div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:3}}>Confidence</div><div style={{fontSize:11,fontWeight:700,color:cc.text}}>{exp.confidence}</div></div></div><div style={{color:"#D1D5DB",fontSize:12,lineHeight:1.7,marginBottom:10}}>{exp.reason}</div>{exp.sectors?.length>0&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:exp.headline?10:0}}>{exp.sectors.map(s=><span key={s} style={{fontSize:10,color:"#60A5FA",background:"rgba(96,165,250,0.08)",border:"1px solid rgba(96,165,250,0.18)",borderRadius:4,padding:"2px 6px"}}>{s}</span>)}</div>}{exp.headline&&<div style={{fontSize:10,color:"#6B7280",background:"#080810",borderRadius:5,padding:"7px 10px",borderLeft:"2px solid #1F2937",marginBottom:exp.source?6:0}}><span style={{color:"#4B5563"}}>News driver: </span>{exp.headline.slice(0,85)}…</div>}{exp.source&&<div style={{marginTop:4}}><SourceBadge source={exp.source} link={exp.link}/></div>}</div>);})}  </div>}
    </section>
    <div style={{height:1,background:"#111827"}}/>
    <section><div style={{marginBottom:14}}><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><span>📊</span><span style={{fontSize:14,fontWeight:700,color:"#F1F5F9"}}>Earnings Intelligence</span>{earningsNews.length>0&&<Pill label={`${earningsNews.length} DETECTED`} color="#F59E0B"/>}<span style={{marginLeft:"auto",fontSize:10,color:"#374151"}}>Live earnings news</span></div><div style={{fontSize:11,color:"#4B5563"}}>Auto-detected earnings articles from live feed with AI market impact analysis</div></div>
    <div style={{display:"flex",flexWrap:"wrap",gap:18,alignItems:"flex-start"}}>
      <div style={{flex:"1 1 300px",minWidth:0,display:"flex",flexDirection:"column",gap:14}}>
        {earningsNews.length===0?<div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:"28px 0",textAlign:"center"}}><div style={{fontSize:24,marginBottom:8}}>📋</div><div style={{fontSize:13,color:"#4B5563"}}>No earnings articles in live feed</div></div>:earningsNews.map(({article,index})=>{const insight=generateEarningsInsight(article);const rc2=RC[insight.riskLevel]||RC.Medium;return(<div key={index} style={{background:"#0A0A0F",border:"1px solid rgba(245,158,11,0.14)",borderRadius:8,padding:16}}><div style={{display:"flex",gap:7,alignItems:"center",marginBottom:9,flexWrap:"wrap"}}><Pill label="📊 EARNINGS" color="#F59E0B"/>{insight.symbol&&<Pill label={insight.symbol} color="#6B7280"/>}<span style={{fontSize:10,color:"#374151"}}>{timeAgo(article.pubDate)}</span>{article.source&&<SourceBadge source={article.source} link={article.link}/>}</div><a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{color:"#F1F5F9",fontSize:13,fontWeight:700,lineHeight:1.5,marginBottom:7,display:"block",textDecoration:"none"}} onMouseEnter={e=>e.target.style.color="#F59E0B"} onMouseLeave={e=>e.target.style.color="#F1F5F9"}>{article.title}</a><div style={{color:"#5A6578",fontSize:12,lineHeight:1.7,borderLeft:"2px solid #1F2937",paddingLeft:10,marginBottom:12}}>{article.snippet}</div><div style={{background:"rgba(245,158,11,0.04)",border:"1px solid rgba(245,158,11,0.14)",borderRadius:7,padding:12}}><div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}><span style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase"}}>AI Earnings Analysis</span><div style={{marginLeft:"auto",fontSize:10,fontWeight:700,color:rc2.text,background:rc2.bg,border:`1px solid ${rc2.border}40`,borderRadius:4,padding:"1px 7px"}}>{insight.riskLevel} Risk</div></div><div style={{color:"#D1D5DB",fontSize:12,fontWeight:600,marginBottom:10,padding:"7px 10px",background:"#0A0A0F",borderRadius:5,border:"1px solid #1F2937",borderLeft:`2px solid ${rc2.border}`}}>{insight.earningsResult}</div><div style={{display:"flex",flexDirection:"column",gap:7}}>{[{icon:"📈",l:"Market Reaction",v:insight.marketReaction},{icon:"⚡",l:"Short-Term",v:insight.shortTermImpact},{icon:"🔭",l:"Long-Term",v:insight.longTermImpact}].map(r=>(<div key={r.l} style={{background:"#0A0A0F",borderRadius:5,padding:"7px 10px",border:"1px solid #1F2937",display:"flex",gap:9}}><span style={{fontSize:13,flexShrink:0}}>{r.icon}</span><div><div style={{fontSize:9,color:"#4B5563",letterSpacing:2,textTransform:"uppercase",marginBottom:2}}>{r.l}</div><div style={{color:"#9CA3AF",fontSize:11,lineHeight:1.6}}>{r.v}</div></div></div>))}</div></div></div>);})}
      </div>
      <div style={{width:285,flexShrink:0,position:"sticky",top:72}}><div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:16}}><SectionLabel>📅 Upcoming Earnings</SectionLabel><div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:14}}>{EARNINGS_CAL.map(item=>{const vc2=VC[item.vol]||VC.Medium;const near=item.daysUntil<=5;return(<div key={item.asset} style={{background:near?"rgba(239,68,68,0.04)":"#0D1117",border:`1px solid ${near?"rgba(239,68,68,0.2)":"#111827"}`,borderRadius:7,padding:"9px 11px",display:"flex",alignItems:"center",gap:9}}>{near?<PulsingDot color="#EF4444"/>:<span style={{width:8,display:"inline-block"}}/>}<span style={{fontSize:12,fontWeight:700,color:"#F59E0B",minWidth:40}}>{item.asset}</span><span style={{flex:1,fontSize:10,color:"#6B7280"}}>{item.name.split(" ")[0]}</span><div style={{textAlign:"right",marginRight:5}}><div style={{fontSize:11,fontWeight:700,color:"#D1D5DB"}}>{item.date}</div><div style={{fontSize:9,color:"#4B5563"}}>{item.daysUntil}d</div></div><span style={{fontSize:9,fontWeight:700,color:vc2.text,background:vc2.bg,border:`1px solid ${vc2.border}`,borderRadius:4,padding:"2px 5px"}}>{item.vol.toUpperCase()}</span></div>);})} </div>{EARNINGS_CAL.filter(e=>e.daysUntil<=5).length>0&&(<div style={{borderTop:"1px solid #111827",paddingTop:10}}><div style={{fontSize:9,color:"#EF4444",letterSpacing:2,textTransform:"uppercase",marginBottom:7}}>⚠ Pre-Earnings Alerts</div>{EARNINGS_CAL.filter(e=>e.daysUntil<=5).map(e=>(<div key={e.asset} style={{display:"flex",alignItems:"center",gap:7,padding:"4px 0",fontSize:11,borderBottom:"1px solid #0D1117"}}><PulsingDot color="#EF4444"/><span style={{color:"#EF4444",fontWeight:700}}>{e.asset}</span><span style={{color:"#6B7280"}}>in {e.daysUntil} days</span><span style={{marginLeft:"auto",fontSize:9,color:VC[e.vol].text}}>{e.vol}</span></div>))}</div>)}</div></div>
    </div>
    </section>
  </div>);
}

/* ══════════════════════ ASSET SEARCH ─── results open Asset Detail ══════ */
function AssetSearchBar({watchlist,onToggleWatch,onOpenDetail}){
  const [q,setQ]=useState("");const [show,setShow]=useState(false);const ref=useRef(null);
  const [extResults,setExtResults]=useState([]);const [searching,setSearching]=useState(false);const debounceRef=useRef(null);
  const localResults=q.trim().length>0?ASSETS.filter(a=>a.symbol.toLowerCase().includes(q.toLowerCase())||a.name.toLowerCase().includes(q.toLowerCase())||a.category.toLowerCase().includes(q.toLowerCase())):[];

  // Finnhub symbol lookup for unlisted tickers
  useEffect(()=>{
    if(debounceRef.current)clearTimeout(debounceRef.current);
    const trimmed=q.trim().toUpperCase();
    if(trimmed.length<1||localResults.length>0){setExtResults([]);return;}
    debounceRef.current=setTimeout(async()=>{
      setSearching(true);
      try{
        // Try direct quote first — fastest path for exact symbols
        const quoteRes=await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(trimmed)}&token=${FINNHUB_KEY}`);
        const quoteData=await quoteRes.json();
        if(quoteData&&quoteData.c>0){
          // Fetch profile for company name
          let name=trimmed;
          try{
            const profRes=await fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${encodeURIComponent(trimmed)}&token=${FINNHUB_KEY}`);
            const prof=await profRes.json();
            if(prof?.name)name=prof.name;
          }catch{}
          setExtResults([{symbol:trimmed,name,price:quoteData.c,change:quoteData.pc>0?+((quoteData.c-quoteData.pc)/quoteData.pc*100).toFixed(2):0,category:"Stock",isExternal:true}]);
        }else{
          // Fallback: symbol search
          const searchRes=await fetch(`https://finnhub.io/api/v1/search?q=${encodeURIComponent(trimmed)}&token=${FINNHUB_KEY}`);
          const searchData=await searchRes.json();
          const hits=(searchData.result||[]).filter(r=>r.type==="Common Stock"||r.type==="ETP"||r.type==="ETF").slice(0,5);
          if(hits.length>0){
            const withQuotes=await Promise.allSettled(hits.map(async h=>{
              const qr=await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(h.symbol)}&token=${FINNHUB_KEY}`);
              const qd=await qr.json();
              return{symbol:h.symbol,name:h.description||h.symbol,price:qd?.c||0,change:qd?.pc>0?+((qd.c-qd.pc)/qd.pc*100).toFixed(2):0,category:h.type==="ETF"||h.type==="ETP"?"ETF":"Stock",isExternal:true};
            }));
            setExtResults(withQuotes.filter(r=>r.status==="fulfilled"&&r.value.price>0).map(r=>r.value));
          }else setExtResults([]);
        }
      }catch(e){console.error("Search error:",e);setExtResults([]);}
      finally{setSearching(false);}
    },500);
    return()=>{if(debounceRef.current)clearTimeout(debounceRef.current);};
  },[q]);

  const allResults=[...localResults,...extResults.filter(e=>!ASSETS.find(a=>a.symbol===e.symbol))];

  const handleSelect=(a)=>{
    // If external asset, inject into ASSETS so detail modal can find it
    if(a.isExternal&&!ASSETS.find(x=>x.symbol===a.symbol)){
      ASSETS.push({symbol:a.symbol,name:a.name,price:a.price,change:a.change,category:a.category});
      // Also add keywords for news matching
      ASSET_KEYWORDS[a.symbol]=[a.symbol.toLowerCase(),a.name.toLowerCase().split(" ")[0]];
    }
    onOpenDetail(a.symbol);setQ("");setShow(false);
  };

  useEffect(()=>{const h=e=>{if(ref.current&&!ref.current.contains(e.target))setShow(false);};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);},[]);
  return(<div ref={ref} style={{position:"relative",marginBottom:16}}>
    <div style={{position:"relative"}}>
      <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:14,color:"#374151",pointerEvents:"none"}}>🔍</span>
      <input value={q} onChange={e=>{setQ(e.target.value);setShow(true);}} onFocus={()=>{if(q.trim())setShow(true);}} placeholder="Search any ticker — NVDA, AMZN, GOOG, BTC… Finnhub lookup for unlisted" style={{width:"100%",background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:"10px 36px",color:"#E5E7EB",fontSize:12,outline:"none",fontFamily:"'Space Mono',monospace",transition:"border-color 0.15s"}} onFocus={e=>e.target.style.borderColor="rgba(245,158,11,0.4)"} onBlur={e=>e.target.style.borderColor="#1F2937"}/>
      {q&&<button onClick={()=>{setQ("");setShow(false);setExtResults([]);}} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",color:"#374151",cursor:"pointer",fontSize:14}} onMouseEnter={e=>e.currentTarget.style.color="#9CA3AF"} onMouseLeave={e=>e.currentTarget.style.color="#374151"}>✕</button>}
    </div>
    {show&&(allResults.length>0||searching)&&(<div style={{position:"absolute",top:"calc(100% + 6px)",left:0,right:0,background:"#0D1117",border:"1px solid rgba(245,158,11,0.2)",borderRadius:8,zIndex:200,overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,0.6)",maxHeight:360,overflowY:"auto"}}>
      {localResults.length>0&&<div style={{fontSize:9,color:"#374151",letterSpacing:2,padding:"8px 14px 6px",textTransform:"uppercase"}}>Tracked Assets</div>}
      {localResults.map((a)=>{const inWL=watchlist.includes(a.symbol);const isMover=detectMarketMovement(a);return(<div key={a.symbol} onClick={()=>handleSelect(a)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 14px",cursor:"pointer",borderTop:"1px solid #111827",transition:"background 0.12s"}} onMouseEnter={e=>e.currentTarget.style.background="#111827"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><div style={{minWidth:50}}><div style={{fontSize:13,fontWeight:700,color:"#F59E0B",letterSpacing:1}}>{a.symbol}</div>{isMover&&<div style={{fontSize:8,color:"#EF4444",fontWeight:700}}>⚡ MOVER</div>}</div><div style={{flex:1}}><div style={{fontSize:12,color:"#D1D5DB"}}>{a.name}</div><div style={{fontSize:10,color:"#4B5563"}}>{a.category} · ${a.price.toFixed(2)}</div></div><div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:11,fontWeight:700,color:a.change>=0?"#10B981":"#EF4444"}}>{a.change>=0?"▲":"▼"}{Math.abs(a.change).toFixed(2)}%</span><button onClick={e=>{e.stopPropagation();onToggleWatch(a.symbol);}} style={{background:inWL?"rgba(245,158,11,0.1)":"transparent",border:`1px solid ${inWL?"rgba(245,158,11,0.3)":"#2D3748"}`,borderRadius:5,padding:"4px 10px",color:inWL?"#F59E0B":"#4B5563",cursor:"pointer",fontSize:11,fontFamily:"inherit",whiteSpace:"nowrap"}} title={inWL?"Remove from watchlist":"Add to watchlist"}>{inWL?"★ Watching":"☆ Watch"}</button></div></div>);})}
      {extResults.length>0&&<div style={{fontSize:9,color:"#60A5FA",letterSpacing:2,padding:"10px 14px 6px",textTransform:"uppercase",borderTop:localResults.length>0?"1px solid #1F2937":"none",display:"flex",alignItems:"center",gap:6}}>🌐 Finnhub Lookup<span style={{color:"#374151",fontWeight:400,letterSpacing:0.5,textTransform:"none"}}>— live data</span></div>}
      {extResults.filter(e=>!ASSETS.find(a=>a.symbol===e.symbol)||e.isExternal).map((a)=>{const inWL=watchlist.includes(a.symbol);return(<div key={a.symbol} onClick={()=>handleSelect(a)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 14px",cursor:"pointer",borderTop:"1px solid #111827",transition:"background 0.12s",background:"rgba(96,165,250,0.03)"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(96,165,250,0.07)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(96,165,250,0.03)"}><div style={{minWidth:50}}><div style={{fontSize:13,fontWeight:700,color:"#60A5FA",letterSpacing:1}}>{a.symbol}</div><div style={{fontSize:8,color:"#60A5FA70",fontWeight:700}}>FINNHUB</div></div><div style={{flex:1}}><div style={{fontSize:12,color:"#D1D5DB"}}>{a.name}</div><div style={{fontSize:10,color:"#4B5563"}}>{a.category} · ${a.price.toFixed(2)}</div></div><div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:11,fontWeight:700,color:a.change>=0?"#10B981":"#EF4444"}}>{a.change>=0?"▲":"▼"}{Math.abs(a.change).toFixed(2)}%</span><button onClick={e=>{e.stopPropagation();if(!ASSETS.find(x=>x.symbol===a.symbol)){ASSETS.push({symbol:a.symbol,name:a.name,price:a.price,change:a.change,category:a.category});ASSET_KEYWORDS[a.symbol]=[a.symbol.toLowerCase(),a.name.toLowerCase().split(" ")[0]];}onToggleWatch(a.symbol);}} style={{background:inWL?"rgba(245,158,11,0.1)":"transparent",border:`1px solid ${inWL?"rgba(245,158,11,0.3)":"#2D3748"}`,borderRadius:5,padding:"4px 10px",color:inWL?"#F59E0B":"#4B5563",cursor:"pointer",fontSize:11,fontFamily:"inherit",whiteSpace:"nowrap"}} title={inWL?"Remove from watchlist":"Add to watchlist"}>{inWL?"★ Watching":"☆ Watch"}</button></div></div>);})}
      {searching&&<div style={{padding:"14px",display:"flex",alignItems:"center",gap:8,borderTop:"1px solid #111827"}}><Spinner/><span style={{fontSize:11,color:"#4B5563"}}>Searching Finnhub for "{q.trim().toUpperCase()}"…</span></div>}
    </div>)}
    {show&&q.trim().length>0&&allResults.length===0&&!searching&&(<div style={{position:"absolute",top:"calc(100% + 6px)",left:0,right:0,background:"#0D1117",border:"1px solid #1F2937",borderRadius:8,padding:"14px",color:"#4B5563",fontSize:12}}>No assets found for "{q}" — try an exact ticker like GOOG, AMZN, META</div>)}
  </div>);
}

/* ══════════════════════ MARKET TABLE ─── rows open Asset Detail ════════ */
function MarketTable({assets,filter,setFilter,sortBy,onSort,detailSym,onOpenDetail,news,analyses,watchlist,onToggle}){
  const cats=["All","ETF","Stock","Bond"];
  return(<div>
    <AssetSearchBar watchlist={watchlist} onToggleWatch={onToggle} onOpenDetail={onOpenDetail}/>
    <WatchlistSection watchlist={watchlist} onRemove={onToggle} analyses={analyses} news={news} onOpenDetail={onOpenDetail}/>
    <div style={{display:"flex",gap:8,marginBottom:16,alignItems:"center"}}>{cats.map(cat=>(<button key={cat} onClick={()=>setFilter(cat)} style={{padding:"5px 14px",borderRadius:5,fontSize:10,fontWeight:700,letterSpacing:1,cursor:"pointer",textTransform:"uppercase",fontFamily:"inherit",background:filter===cat?"rgba(245,158,11,0.15)":"transparent",border:`1px solid ${filter===cat?"#F59E0B":"#1F2937"}`,color:filter===cat?"#F59E0B":"#4B5563"}}>{cat}</button>))}<div style={{marginLeft:"auto",fontSize:11,color:"#4B5563",display:"flex",alignItems:"center",gap:5}}><PulsingDot color="#10B981"/>LIVE PRICES</div></div>
    <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
        <thead><tr style={{borderBottom:"1px solid #1F2937",background:"#0D1117"}}>{[{c:"symbol",l:"SYMBOL"},{c:"name",l:"NAME"},{c:"cat",l:"TYPE"},{c:"price",l:"PRICE"},{c:"change",l:"CHANGE %"},{c:"",l:"WATCH"},{c:"",l:""}].map(({c,l},i)=>(<th key={i} onClick={()=>c&&onSort(c)} style={{padding:"10px 14px",textAlign:"left",color:"#4B5563",letterSpacing:2,fontWeight:700,cursor:c?"pointer":"default",userSelect:"none",whiteSpace:"nowrap",fontSize:9}} onMouseEnter={e=>{if(c)e.currentTarget.style.color="#9CA3AF";}} onMouseLeave={e=>e.currentTarget.style.color="#4B5563"}>{l}{sortBy.col===c?(sortBy.dir==="asc"?" ↑":" ↓"):""}</th>))}</tr></thead>
        <tbody>{assets.map((a,i)=>{const isSel=detailSym===a.symbol;const isMover=detectMarketMovement(a);const inWL=watchlist.includes(a.symbol);return(<tr key={a.symbol} onClick={()=>onOpenDetail(a.symbol)} style={{borderBottom:i<assets.length-1?"1px solid #111827":"none",cursor:"pointer",transition:"background 0.12s",background:isSel?"rgba(245,158,11,0.07)":"transparent",borderLeft:isSel?"2px solid #F59E0B":"2px solid transparent"}} onMouseEnter={e=>{if(!isSel)e.currentTarget.style.background="#0D1117";}} onMouseLeave={e=>{if(!isSel)e.currentTarget.style.background=isSel?"rgba(245,158,11,0.07)":"transparent";}}>
          <td style={{padding:"12px 14px"}}><div style={{display:"flex",alignItems:"center",gap:5}}><span style={{color:"#F59E0B",fontWeight:700,letterSpacing:1}}>{a.symbol}</span>{isMover&&<span style={{fontSize:8,color:"#EF4444",fontWeight:700}}>⚡</span>}</div></td>
          <td style={{padding:"12px 14px",color:"#D1D5DB"}}>{a.name}</td>
          <td style={{padding:"12px 14px"}}><span style={{fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",borderRadius:4,padding:"2px 7px",color:a.category==="ETF"?"#60A5FA":a.category==="Stock"?"#A78BFA":"#34D399",background:a.category==="ETF"?"rgba(96,165,250,0.1)":a.category==="Stock"?"rgba(167,139,250,0.1)":"rgba(52,211,153,0.1)",border:`1px solid ${a.category==="ETF"?"rgba(96,165,250,0.22)":a.category==="Stock"?"rgba(167,139,250,0.22)":"rgba(52,211,153,0.22)"}`}}>{a.category}</span></td>
          <td style={{padding:"12px 14px",color:"#F1F5F9",fontWeight:700}}>${a.price.toFixed(2)}</td>
          <td style={{padding:"12px 14px",fontWeight:700,color:a.change>=0?"#10B981":"#EF4444"}}>{a.change>=0?"▲":"▼"} {Math.abs(a.change).toFixed(2)}%</td>
          <td style={{padding:"12px 14px"}}><button onClick={e=>{e.stopPropagation();onToggle(a.symbol);}} style={{background:"transparent",border:"none",cursor:"pointer",fontSize:16,color:inWL?"#F59E0B":"#2D3748",transition:"color 0.15s"}} onMouseEnter={e=>e.currentTarget.style.color=inWL?"#EF4444":"#F59E0B"} onMouseLeave={e=>e.currentTarget.style.color=inWL?"#F59E0B":"#2D3748"} title={inWL?"Remove from watchlist":"Add to watchlist"}>{inWL?"★":"☆"}</button></td>
          <td style={{padding:"12px 14px"}}><span style={{fontSize:10,color:isSel?"#F59E0B":"#2D3748"}}>→ details</span></td>
        </tr>);})} </tbody>
      </table>
    </div>
  </div>);
}

/* ══════════════════════ NEWS CARD ══════════════════════════════════════ */
function NewsCard({article,index,analysis,isAnalyzing,onAnalyze}){
  const hi=isHighImpact(article);const isErn=detectEarnings(article);const topics=detectTopics(article);const s=analysis?.sentiment;const sc2=s?SC[s]:null;
  return(<div style={{background:"#0A0A0F",border:`1px solid ${hi?"#EF444435":isErn?"rgba(245,158,11,0.18)":"#1F2937"}`,borderRadius:8,padding:18,display:"flex",flexDirection:"column",gap:11,transition:"border-color 0.2s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=hi?"#EF4444":isErn?"rgba(245,158,11,0.35)":"#374151"} onMouseLeave={e=>e.currentTarget.style.borderColor=hi?"#EF444435":isErn?"rgba(245,158,11,0.18)":"#1F2937"}>
    <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>{hi&&<Pill label="⚡ HIGH IMPACT" color="#EF4444"/>}{isErn&&<Pill label="📊 EARNINGS" color="#F59E0B"/>}{topics.slice(0,2).map(t=><Pill key={t.id} label={t.label} color={t.color}/>)}{s&&<Pill label={s} color={sc2.text} bg={sc2.bg} border={`${sc2.border}35`}/>}<div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:7}}>{article.source&&<SourceBadge source={article.source} link={article.link}/>}<span style={{fontSize:10,color:"#374151"}}>{timeAgo(article.pubDate)}</span></div></div>
    <a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{color:"#F1F5F9",fontSize:14,fontWeight:700,lineHeight:1.5,textDecoration:"none"}} onMouseEnter={e=>e.target.style.color="#F59E0B"} onMouseLeave={e=>e.target.style.color="#F1F5F9"}>{article.title}</a>
    <div style={{color:"#5A6578",fontSize:12,lineHeight:1.7,borderLeft:"2px solid #1A2030",paddingLeft:12}}>{article.snippet}</div>
    {analysis?(<div style={{background:sc2?.bg,border:`1px solid ${sc2?.border}28`,borderRadius:6,padding:12}}><SectionLabel>AI Summary · Linked to live article</SectionLabel><div style={{color:"#D1D5DB",fontSize:12,lineHeight:1.7,marginBottom:10}}>{analysis.summary}</div><div style={{color:"#5A6578",fontSize:11,lineHeight:1.6,borderTop:"1px solid #1F2937",paddingTop:8,marginBottom:10}}><span style={{color:"#4B5563"}}>Reasoning: </span>{analysis.reasoning}</div>{analysis.affectedAssets?.length>0&&<div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>{analysis.affectedAssets.map(sym=>(<span key={sym} style={{fontSize:10,color:"#F59E0B",background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.22)",borderRadius:4,padding:"2px 7px"}}>{sym}</span>))}</div>}<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:8,borderTop:"1px solid #1F2937"}}><div style={{fontSize:10,color:"#374151"}}>{article.source||"Yahoo Finance"}</div><a href={article.link||"#"} target="_blank" rel="noopener noreferrer" style={{fontSize:10,color:"#60A5FA",background:"rgba(96,165,250,0.08)",border:"1px solid rgba(96,165,250,0.2)",borderRadius:4,padding:"3px 9px",textDecoration:"none"}}>Read Full Article ↗</a></div></div>):(<button onClick={()=>onAnalyze(index)} disabled={isAnalyzing} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"9px 16px",background:isAnalyzing?"rgba(245,158,11,0.04)":"rgba(245,158,11,0.07)",border:"1px solid rgba(245,158,11,0.22)",borderRadius:6,color:"#F59E0B",fontSize:12,cursor:isAnalyzing?"not-allowed":"pointer",width:"100%",fontFamily:"inherit"}} onMouseEnter={e=>{if(!isAnalyzing)e.currentTarget.style.background="rgba(245,158,11,0.14)";}} onMouseLeave={e=>e.currentTarget.style.background=isAnalyzing?"rgba(245,158,11,0.04)":"rgba(245,158,11,0.07)"}>{isAnalyzing?<><Spinner/> Analyzing…</>:"▶ Analyze with AI"}</button>)}
  </div>);
}

/* ══════════════════════ OPPORTUNITIES ─── "View Asset" opens Detail ════ */
function OppFilters({catF,setCatF,actF,setActF,riskF,setRiskF,shown,total}){const FG=({opts,sel,onSel,colors})=>(<div style={{display:"flex",gap:5}}>{opts.map(o=>{const c=colors?.[o]||"#6B7280";const active=sel===o;return(<button key={o} onClick={()=>onSel(active?"All":o)} style={{padding:"5px 11px",borderRadius:5,fontSize:10,fontWeight:700,letterSpacing:1,cursor:"pointer",textTransform:"uppercase",fontFamily:"inherit",background:active?`${c}18`:"transparent",border:`1px solid ${active?c:"#1F2937"}`,color:active?c:"#4B5563",transition:"all 0.15s"}}>{o}</button>);})}</div>);return(<div style={{display:"flex",flexWrap:"wrap",gap:14,alignItems:"center",marginBottom:18,paddingBottom:16,borderBottom:"1px solid #111827"}}><div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:9,color:"#374151",letterSpacing:2,textTransform:"uppercase"}}>TYPE</span><FG opts={["All","Stock","ETF","Bond","Penny Stock"]} sel={catF} onSel={setCatF}/></div><div style={{width:1,height:16,background:"#1F2937",flexShrink:0}}/><div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:9,color:"#374151",letterSpacing:2,textTransform:"uppercase"}}>ACTION</span><FG opts={["All","BUY","SELL","HOLD"]} sel={actF} onSel={setActF} colors={{BUY:"#10B981",SELL:"#EF4444",HOLD:"#F59E0B"}}/></div><div style={{width:1,height:16,background:"#1F2937",flexShrink:0}}/><div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:9,color:"#374151",letterSpacing:2,textTransform:"uppercase"}}>RISK</span><FG opts={["All","Low","Medium","High"]} sel={riskF} onSel={setRiskF} colors={{Low:"#10B981",Medium:"#F59E0B",High:"#EF4444"}}/></div><div style={{marginLeft:"auto",fontSize:11,color:"#4B5563"}}>{shown}<span style={{color:"#374151"}}> / {total} signals</span></div></div>);}

function OppDetailModal({opp,news,onClose,onOpenDetail}){
  if(!opp)return null;const eOpp=enhanceOpportunity(opp);const ac2=AC[eOpp.action];const rc2=RC[eOpp.riskLevel]||RC.Medium;
  const whyExists=generateOppWhyExists(opp,news);const relNews=getAssetNews(opp.symbol,news);const catalystArticle=relNews[0]||null;
  const riskExplain=eOpp.riskLevel==="High"?"Elevated volatility — conservative position sizing with defined stop-loss is strongly recommended.":eOpp.riskLevel==="Medium"?"Moderate risk — standard position sizing with defined parameters is advised.":"Risk relatively contained — all investments still carry inherent risk.";
  return(<div style={{position:"fixed",inset:0,zIndex:9995,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.88)",backdropFilter:"blur(8px)"}} onClick={onClose}><div onClick={e=>e.stopPropagation()} style={{background:"#070B14",border:`1px solid ${ac2.border}30`,borderRadius:10,maxWidth:620,width:"92%",maxHeight:"88vh",overflowY:"auto",animation:"fadeIn 0.2s ease",boxShadow:`0 0 60px ${ac2.border}15`}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"18px 22px",borderBottom:"1px solid #111827",background:`linear-gradient(90deg,${ac2.bg},transparent 60%)`}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div><div style={{fontSize:24,fontWeight:700,color:"#F59E0B",letterSpacing:1,marginBottom:4}}>{eOpp.symbol}</div><div style={{fontSize:12,color:"#6B7280"}}>{eOpp.name}</div></div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><span style={{fontSize:15,fontWeight:700,color:ac2.text,background:ac2.bg,border:`1px solid ${ac2.border}50`,borderRadius:6,padding:"5px 14px",letterSpacing:2}}>{eOpp.action}</span><Pill label={`${eOpp.riskLevel} Risk`} color={rc2.text} bg={rc2.bg} border={`${rc2.border}40`}/><Pill label={eOpp.category} color={eOpp.category==="Stock"?"#A78BFA":eOpp.category==="ETF"?"#60A5FA":"#34D399"}/>{eOpp.isMover&&<Pill label="⚡ MOVER" color="#EF4444"/>}</div>
      </div>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        <button onClick={()=>{onClose();onOpenDetail(eOpp.symbol);}} style={{padding:"6px 12px",background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.2)",borderRadius:6,color:"#F59E0B80",cursor:"pointer",fontSize:10,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,transition:"all 0.15s"}} onMouseEnter={e=>{e.currentTarget.style.color="#F59E0B";e.currentTarget.style.borderColor="rgba(245,158,11,0.4)";}} onMouseLeave={e=>{e.currentTarget.style.color="#F59E0B80";e.currentTarget.style.borderColor="rgba(245,158,11,0.2)";}}>View Asset ↗</button>
        <button onClick={onClose} style={{background:"transparent",border:"1px solid #1F2937",borderRadius:6,color:"#6B7280",fontSize:16,cursor:"pointer",width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center"}} onMouseEnter={e=>e.currentTarget.style.color="#9CA3AF"} onMouseLeave={e=>e.currentTarget.style.color="#6B7280"}>✕</button>
      </div>
    </div>
    <div style={{padding:20,display:"flex",flexDirection:"column",gap:14}}>
      <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:14}}><SectionLabel>💡 Why This Opportunity Exists</SectionLabel><div style={{color:"#D1D5DB",fontSize:12,lineHeight:1.8}}>{whyExists}</div></div>
      <div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:14}}><SectionLabel>🤖 AI Analysis</SectionLabel><div style={{color:"#9CA3AF",fontSize:12,lineHeight:1.8}}>{eOpp.reason}</div></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><OutlookBox icon="⚡" label="Short-Term Outlook" text={eOpp.shortTermOutlook}/><OutlookBox icon="🔭" label="Long-Term Outlook" text={eOpp.longTermOutlook}/></div>
      {catalystArticle&&(<div style={{background:"#0A0A0F",border:"1px solid #1F2937",borderRadius:8,padding:14}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}><SectionLabel>⚡ Live Market Catalyst</SectionLabel>{catalystArticle.source&&<SourceBadge source={catalystArticle.source} link={catalystArticle.link}/>}</div><a href={catalystArticle.link||"#"} target="_blank" rel="noopener noreferrer" style={{color:"#F1F5F9",fontSize:13,fontWeight:700,textDecoration:"none",lineHeight:1.5,display:"block",marginBottom:8}} onMouseEnter={e=>e.target.style.color="#F59E0B"} onMouseLeave={e=>e.target.style.color="#F1F5F9"}>{catalystArticle.title}</a><div style={{color:"#5A6578",fontSize:11,lineHeight:1.7,borderLeft:"2px solid #1F2937",paddingLeft:10}}>{catalystArticle.snippet}</div></div>)}
      {relNews.length>0&&(<div><SectionLabel>📰 Live Related News · {relNews.length} article{relNews.length>1?"s":""}</SectionLabel><div style={{display:"flex",flexDirection:"column",gap:8}}>{relNews.slice(0,4).map((n,i)=>(<div key={i} style={{background:"#0A0A0F",border:"1px solid #111827",borderRadius:7,padding:"11px 14px",display:"flex",gap:12,alignItems:"flex-start"}}><div style={{flex:1}}><a href={n.link||"#"} target="_blank" rel="noopener noreferrer" style={{color:"#D1D5DB",fontSize:12,fontWeight:700,textDecoration:"none",display:"block",marginBottom:3,lineHeight:1.4}} onMouseEnter={e=>e.target.style.color="#F59E0B"} onMouseLeave={e=>e.target.style.color="#D1D5DB"}>{n.title}</a><div style={{fontSize:9,color:"#374151"}}>{n.source&&`${n.source} · `}{timeAgo(n.pubDate)}</div></div><a href={n.link||"#"} target="_blank" rel="noopener noreferrer" style={{fontSize:10,color:"#4B5563",background:"#111827",border:"1px solid #1F2937",borderRadius:4,padding:"3px 8px",textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>↗ Source</a></div>))}</div></div>)}
      <div style={{background:rc2.bg,border:`1px solid ${rc2.border}35`,borderRadius:8,padding:14}}><SectionLabel>🛡️ Risk Assessment — <span style={{color:rc2.text}}>{eOpp.riskLevel} Risk</span></SectionLabel><div style={{color:"#9CA3AF",fontSize:12,lineHeight:1.7}}>{riskExplain}</div></div>
      <div style={{fontSize:10,color:"#1F2937",textAlign:"center"}}>⚠ Informational only — not financial advice</div>
    </div>
  </div></div>);
}

function OpportunityCard({opp,onOpen}){
  const eOpp=enhanceOpportunity(opp);const ac2=AC[eOpp.action];const rc2=RC[eOpp.riskLevel]||RC.Medium;
  return(<div onClick={()=>onOpen(opp)} style={{background:"#0A0A0F",border:`1px solid ${ac2.border}28`,borderRadius:8,padding:16,display:"flex",flexDirection:"column",gap:11,transition:"all 0.15s",cursor:"pointer"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=`${ac2.border}60`;e.currentTarget.style.boxShadow=`0 0 18px ${ac2.border}10`;e.currentTarget.style.transform="translateY(-1px)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor=`${ac2.border}28`;e.currentTarget.style.boxShadow="none";e.currentTarget.style.transform="translateY(0)";}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div><div style={{color:"#F59E0B",fontWeight:700,fontSize:16,letterSpacing:1,marginBottom:2}}>{eOpp.symbol}</div><div style={{display:"flex",gap:5,alignItems:"center"}}><span style={{color:"#4B5563",fontSize:11}}>{eOpp.name}</span><Pill label={eOpp.category} color={eOpp.category==="Stock"?"#A78BFA":eOpp.category==="ETF"?"#60A5FA":"#34D399"}/></div></div>
      <div style={{display:"flex",gap:7,alignItems:"center",flexShrink:0}}><Pill label={`${eOpp.riskLevel} Risk`} color={rc2.text} bg={rc2.bg} border={`${rc2.border}40`}/><span style={{fontSize:12,fontWeight:700,letterSpacing:2,color:ac2.text,background:ac2.bg,border:`1px solid ${ac2.border}50`,borderRadius:6,padding:"4px 11px"}}>{eOpp.action}</span></div>
    </div>
    {eOpp.isMover&&<div style={{fontSize:10,color:"#EF4444",background:"rgba(239,68,68,0.07)",border:"1px solid rgba(239,68,68,0.18)",borderRadius:4,padding:"3px 9px"}}>⚡ High volatility detected today</div>}
    <div style={{color:"#9CA3AF",fontSize:12,lineHeight:1.65}}>{eOpp.reason}</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
      <div style={{background:"#080810",border:"1px solid #1F2937",borderRadius:5,padding:"8px 10px"}}><div style={{fontSize:9,color:"#374151",letterSpacing:2,textTransform:"uppercase",marginBottom:3}}>⚡ Short-Term</div><div style={{color:"#6B7280",fontSize:11,lineHeight:1.6}}>{eOpp.shortTermOutlook.slice(0,72)}…</div></div>
      <div style={{background:"#080810",border:"1px solid #1F2937",borderRadius:5,padding:"8px 10px"}}><div style={{fontSize:9,color:"#374151",letterSpacing:2,textTransform:"uppercase",marginBottom:3}}>🔭 Long-Term</div><div style={{color:"#6B7280",fontSize:11,lineHeight:1.6}}>{eOpp.longTermOutlook.slice(0,72)}…</div></div>
    </div>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <div style={{fontSize:10,color:"#2D3748"}}><span style={{color:"#374151"}}>Catalyst: </span>{eOpp.catalyst}</div>
      <span style={{fontSize:10,color:ac2.text,background:ac2.bg,border:`1px solid ${ac2.border}35`,borderRadius:4,padding:"2px 8px"}}>View Details →</span>
    </div>
  </div>);
}

/* ══════════════════════ MAIN APP ═══════════════════════════════════════ */
export default function MarketAnalyzer(){
  const [news,setNews]           = useState(MOCK_NEWS);
  const [analyses,setAnalyses]   = useState({});
  const [analyzing,setAnalyzing] = useState({});
  const [tab,setTab]             = useState("news");
  const [catF,setCatF]           = useState("All");
  const [sortBy,setSortBy]       = useState({col:"symbol",dir:"asc"});
  const [notifs,setNotifs]       = useState([]);
  const [hiModal,setHiModal]     = useState(null);
  const [fetching,setFetching]   = useState(false);
  const [analyzingAll,setAnAll]  = useState(false);
  const [lastUpd,setLastUpd]     = useState(new Date());
  const [watchlist,setWatchlist] = useState(["NVDA","TSLA"]);
  const [autoRef,setAutoRef]     = useState(false);
  const [refMins,setRefMins]     = useState(15);
  const [countdown,setCountdown] = useState(0);
  const [oppCatF,setOppCatF]     = useState("All");
  const [oppActF,setOppActF]     = useState("All");
  const [oppRiskF,setOppRiskF]   = useState("All");
  const [selOpp,setSelOpp]       = useState(null);
  const [liveStatus,setLiveStatus] = useState("demo");
  const [pricesVersion,setPricesVersion] = useState(0);

  // ── Live market prices via Finnhub Quote API ────────────────────────
  const fetchQuotes = useCallback(async () => {
    try {
      const symbols = ASSETS.map(a => a.symbol);
      const results = await Promise.allSettled(
        symbols.map(sym =>
          fetch(`https://finnhub.io/api/v1/quote?symbol=${sym}&token=${FINNHUB_KEY}`)
            .then(r => r.json())
            .then(data => ({ sym, data }))
        )
      );
      let updated = 0;
      results.forEach(r => {
        if (r.status === "fulfilled" && r.value.data && r.value.data.c > 0) {
          const { sym, data } = r.value;
          const asset = ASSETS.find(a => a.symbol === sym);
          if (asset) {
            asset.price = data.c;                               // current price
            asset.change = data.pc > 0                          // % change from prev close
              ? +((data.c - data.pc) / data.pc * 100).toFixed(2)
              : asset.change;
            updated++;
          }
        }
      });
      if (updated > 0) setPricesVersion(v => v + 1);           // force re-render
    } catch (e) {
      console.error("Quote fetch error:", e);
    }
  }, []);

  // ── Unified Asset Detail state ──────────────────────────────────────
  const [detailSym,setDetailSym] = useState(null);
  const openDetail  = useCallback(sym=>setDetailSym(sym),[]);
  const closeDetail = useCallback(()=>setDetailSym(null),[]);

  useEffect(()=>{
    const el=document.createElement("style");
    el.textContent=`@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}html,body{overflow:auto!important;height:auto!important}body{background:#030712!important}
    ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#0A0A0F}::-webkit-scrollbar-thumb{background:#1F2937;border-radius:3px}
    @keyframes spin{to{transform:rotate(360deg)}}@keyframes ping{0%,100%{transform:scale(1);opacity:.75}50%{transform:scale(1.8);opacity:0}}
    @keyframes slideIn{from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}
    @keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
    @keyframes fadeIn{from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)}}
    @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
    @keyframes shimmer{0%,100%{opacity:0.4}50%{opacity:0.9}}`;
    document.head.appendChild(el);return()=>document.head.removeChild(el);
  },[]);

  const addNotif=useCallback((msg,type="info")=>{const id=Date.now()+Math.random();setNotifs(p=>[...p,{id,message:msg,type}]);setTimeout(()=>setNotifs(p=>p.filter(n=>n.id!==id)),5500);},[]);
  const removeNotif=useCallback(id=>setNotifs(p=>p.filter(n=>n.id!==id)),[]);

  const fetchNews=useCallback(async()=>{
    setFetching(true);setLiveStatus("loading");
    try{
      // Dynamic date window — last 7 days
      const today=new Date();
      const weekAgo=new Date(today);weekAgo.setDate(weekAgo.getDate()-7);
      const toStr=today.toISOString().split("T")[0];
      const fromStr=weekAgo.toISOString().split("T")[0];

      // Finnhub: general market news + per-asset company news
      const ENDPOINTS=[
        `https://finnhub.io/api/v1/news?category=general&token=${FINNHUB_KEY}`,
        `https://finnhub.io/api/v1/company-news?symbol=NVDA&from=${fromStr}&to=${toStr}&token=${FINNHUB_KEY}`,
        `https://finnhub.io/api/v1/company-news?symbol=AAPL&from=${fromStr}&to=${toStr}&token=${FINNHUB_KEY}`,
        `https://finnhub.io/api/v1/company-news?symbol=TSLA&from=${fromStr}&to=${toStr}&token=${FINNHUB_KEY}`,
        `https://finnhub.io/api/v1/company-news?symbol=MSFT&from=${fromStr}&to=${toStr}&token=${FINNHUB_KEY}`,
        `https://finnhub.io/api/v1/company-news?symbol=SPY&from=${fromStr}&to=${toStr}&token=${FINNHUB_KEY}`,
      ];
      const results=await Promise.allSettled(ENDPOINTS.map(url=>fetch(url).then(r=>r.json())));
      const allItems=results.flatMap(r=>r.status==="fulfilled"&&Array.isArray(r.value)?r.value:[]);

      if(allItems.length>0){
        // Deduplicate by headline prefix, sort newest-first, cap at 18
        const seen=new Set();
        const formatted=allItems
          .filter(item=>{
            const key=(item.headline||item.title||"").slice(0,55).toLowerCase().trim();
            if(!key||seen.has(key))return false;
            seen.add(key);return true;
          })
          .sort((a,b)=>(b.datetime||0)-(a.datetime||0))
          .slice(0,18)
          .map(item=>({
            title:  item.headline||item.title||"",
            link:   item.url||"#",
            snippet:(item.summary||item.description||"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").slice(0,230).trim(),
            pubDate:item.datetime?new Date(item.datetime*1000).toISOString():new Date().toISOString(),
            source: item.source||"Finnhub",
          }));

        setNews(formatted);setAnalyses({});setLiveStatus("live");
        addNotif(`✓ ${formatted.length} live articles via Finnhub`,"success");
        const hiCount=formatted.filter(isHighImpact).length;
        const ernCount=formatted.filter(detectEarnings).length;
        if(hiCount>0)setTimeout(()=>addNotif(`⚡ ${hiCount} high-impact article${hiCount>1?"s":""} detected`,"alert"),900);
        if(ernCount>0)setTimeout(()=>addNotif(`📊 ${ernCount} earnings article${ernCount>1?"s":""} detected`,"earnings"),1800);
      }else throw new Error("No articles returned");
    }catch(e){
      console.error("Finnhub fetch error:",e);
      setNews(MOCK_NEWS);setLiveStatus("demo");
      addNotif("Finnhub unavailable — showing demo data","info");
    }
    finally{setFetching(false);setLastUpd(new Date());}
  },[addNotif]);

  useEffect(()=>{fetchNews();fetchQuotes();},[fetchNews,fetchQuotes]);
  useEffect(()=>{if(!autoRef){setCountdown(0);return()=>{};}let s=refMins*60;setCountdown(s);const t=setInterval(()=>{s--;setCountdown(s);if(s<=0){fetchNews();fetchQuotes();s=refMins*60;}},1000);return()=>clearInterval(t);},[autoRef,refMins,fetchNews,fetchQuotes]);
  useEffect(()=>{const t=setTimeout(()=>{const toasts=[];EARNINGS_CAL.filter(e=>e.daysUntil<=5).forEach(e=>toasts.push({id:Date.now()+Math.random(),type:"earnings",message:`📊 ${e.asset} earnings in ${e.daysUntil} days — ${e.vol} volatility expected`}));ASSETS.filter(detectMarketMovement).forEach(a=>toasts.push({id:Date.now()+Math.random(),type:"alert",message:`⚡ ${a.symbol} ${a.change>0?"▲":"▼"}${Math.abs(a.change).toFixed(2)}% — click asset for details`}));if(toasts.length){setNotifs(p=>[...p,...toasts]);toasts.forEach(t2=>setTimeout(()=>setNotifs(p=>p.filter(n=>n.id!==t2.id)),7000));}},3500);return()=>clearTimeout(t);},[]);

  const toggleWatch=useCallback(sym=>setWatchlist(p=>p.includes(sym)?p.filter(s=>s!==sym):[...p,sym]),[]);

  const analyzeArticle=useCallback(async(index)=>{
    const article=news[index];setAnalyzing(p=>({...p,[index]:true}));
    try{const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`Financial analyst. Respond ONLY valid JSON.\nSchema: {"summary":"2-3 sentences","sentiment":"Bullish"|"Bearish"|"Neutral","reasoning":"1-2 sentences","affectedAssets":["SYMBOL"]}\nSymbols: SPY QQQ AAPL TSLA NVDA MSFT TLT IEF\nTitle: ${article.title}\nSnippet: ${article.snippet||""}`}]})});
    const data=await res.json();const raw=data.content?.find(b=>b.type==="text")?.text||"{}";const analysis=JSON.parse(raw.replace(/```json|```/g,"").trim());setAnalyses(p=>({...p,[index]:analysis}));
    if(isHighImpact(article)){setHiModal(article);addNotif(`⚡ HIGH IMPACT: ${article.title.slice(0,52)}…`,"alert");}else if(detectEarnings(article))addNotif(`📊 Earnings analyzed — see Intelligence tab`,"earnings");else addNotif(`✓ Analyzed: ${article.title.slice(0,52)}…`,"success");}
    catch(err){console.error(err);addNotif("Analysis failed","alert");}
    finally{setAnalyzing(p=>({...p,[index]:false}));}
  },[news,addNotif]);

  const analyzeAll=async()=>{setAnAll(true);for(let i=0;i<news.length;i++){if(!analyses[i]&&!analyzing[i]){await analyzeArticle(i);await new Promise(r=>setTimeout(r,400));}}setAnAll(false);addNotif("✓ All articles analyzed!","success");};

  const allOpps=news.flatMap((article,i)=>{const a=analyses[i];if(!a)return[];return(a.affectedAssets||[]).map(sym=>{const asset=ASSETS.find(x=>x.symbol===sym);if(!asset)return null;return{symbol:sym,name:asset.name,action:a.sentiment==="Bullish"?"BUY":a.sentiment==="Bearish"?"SELL":"HOLD",reason:a.reasoning,sentiment:a.sentiment,newsTitle:article.title};}).filter(Boolean);});
  const filteredOpps=allOpps.map(enhanceOpportunity).filter(o=>{const isPenny=o.price!=null&&o.price<10;if(oppCatF==="Penny Stock")return isPenny;if(oppCatF!=="All"&&o.category!==oppCatF)return false;if(oppActF!=="All"&&o.action!==oppActF)return false;if(oppRiskF!=="All"&&o.riskLevel!==oppRiskF)return false;return true;});
  const filteredAssets=ASSETS.filter(a=>catF==="All"||a.category===catF).sort((a,b)=>{const d=sortBy.dir==="asc"?1:-1;if(sortBy.col==="symbol")return d*a.symbol.localeCompare(b.symbol);if(sortBy.col==="name")return d*a.name.localeCompare(b.name);if(sortBy.col==="price")return d*(a.price-b.price);if(sortBy.col==="change")return d*(a.change-b.change);return 0;});

  const analyzedCount=Object.keys(analyses).length;const moversCount=ASSETS.filter(detectMarketMovement).length;
  const liveInd=liveStatus==="live"?{dot:"#10B981",label:"FINNHUB LIVE"}:liveStatus==="loading"?{dot:"#F59E0B",label:"FETCHING…"}:{dot:"#4B5563",label:"DEMO DATA"};
  const TABS=[{id:"news",label:"News Feed",badge:news.length},{id:"market",label:"Market",badge:ASSETS.length},{id:"summary",label:"Summary",badge:null},{id:"intel",label:"Intelligence",badge:moversCount+news.filter(detectEarnings).length,amber:true},{id:"opps",label:"Opportunities",badge:allOpps.length,amber:allOpps.length>0}];

  return(<div style={{fontFamily:"'Space Mono',monospace",background:"#030712",minHeight:"100vh",color:"#E5E7EB"}}>
    <nav style={{position:"sticky",top:0,zIndex:100,background:"rgba(3,7,18,0.94)",backdropFilter:"blur(18px)",borderBottom:"1px solid #0D1117",padding:"0 24px",display:"flex",alignItems:"center",gap:14,height:54}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:27,height:27,background:"linear-gradient(135deg,#F59E0B,#EF4444)",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>📈</div><span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:"#F1F5F9",letterSpacing:1}}>MARKET<span style={{color:"#F59E0B"}}>INTEL</span></span></div>
      <div style={{display:"flex",alignItems:"center",gap:5,fontSize:10,color:liveInd.dot==="#4B5563"?"#374151":"#4B5563",letterSpacing:1}}><PulsingDot color={liveInd.dot}/>{liveInd.label}</div>
      <div style={{flex:1}}/>
      <div style={{display:"flex",gap:14,fontSize:10}}>{news.filter(isHighImpact).length>0&&<span style={{color:"#EF4444",display:"flex",alignItems:"center",gap:3}}><span style={{animation:"blink 1s infinite"}}>⚡</span>{news.filter(isHighImpact).length} IMPACT</span>}{moversCount>0&&<span style={{color:"#F59E0B"}}>⚡ {moversCount} MOVERS</span>}<span style={{color:"#374151"}}>{lastUpd.toLocaleTimeString()}</span></div>
      <div style={{display:"flex",alignItems:"center",gap:6}}>{autoRef&&<select value={refMins} onChange={e=>setRefMins(+e.target.value)} style={{background:"#0D1117",border:"1px solid #1F2937",borderRadius:4,color:"#6B7280",fontSize:10,padding:"3px 6px",cursor:"pointer",fontFamily:"inherit"}}>{[5,15,30].map(m=><option key={m} value={m}>{m}m</option>)}</select>}<button onClick={()=>setAutoRef(p=>!p)} style={{padding:"5px 10px",background:autoRef?"rgba(16,185,129,0.1)":"transparent",border:`1px solid ${autoRef?"#10B981":"#1F2937"}`,borderRadius:5,color:autoRef?"#10B981":"#4B5563",fontSize:10,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>{autoRef?<><PulsingDot color="#10B981"/>{countdown>0?fmtCD(countdown):"AUTO"}</>:"AUTO OFF"}</button></div>
      <button onClick={()=>{fetchNews();fetchQuotes();}} disabled={fetching} style={{padding:"5px 12px",background:"transparent",border:"1px solid #1F2937",borderRadius:5,color:"#6B7280",fontSize:10,cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontFamily:"inherit"}}>{fetching?<Spinner/>:"↻"} REFRESH</button>
      <button onClick={analyzeAll} disabled={analyzingAll||analyzedCount===news.length} style={{padding:"5px 12px",background:"rgba(245,158,11,0.1)",border:"1px solid rgba(245,158,11,0.3)",borderRadius:5,color:"#F59E0B",fontSize:10,cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontFamily:"inherit"}}>{analyzingAll?<><Spinner/>ANALYZING…</>:`▶ ALL (${analyzedCount}/${news.length})`}</button>
    </nav>

    <div style={{maxWidth:1100,margin:"0 auto",padding:"22px 24px"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:22}}>
        {[{l:"LIVE ARTICLES",v:news.length,c:"#F59E0B"},{l:"ANALYZED",v:analyzedCount,c:"#60A5FA"},{l:"HIGH IMPACT",v:news.filter(isHighImpact).length,c:"#EF4444"},{l:"MOVERS",v:moversCount,c:"#10B981"},{l:"WATCHLIST",v:watchlist.length,c:"#A78BFA"}].map(s=>(<div key={s.l} style={{background:"#0A0A0F",border:"1px solid #111827",borderRadius:8,padding:"11px 14px"}}><div style={{fontSize:8,color:"#374151",letterSpacing:2,marginBottom:4,textTransform:"uppercase"}}>{s.l}</div><div style={{fontSize:24,fontWeight:700,color:s.c,fontFamily:"'Syne',sans-serif"}}>{s.v}</div></div>))}
      </div>
      <div style={{display:"flex",gap:0,marginBottom:20,borderBottom:"1px solid #0D1117"}}>
        {TABS.map(t=>(<button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"9px 16px",background:"transparent",border:"none",cursor:"pointer",fontSize:10,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:tab===t.id?"#F59E0B":"#374151",borderBottom:`2px solid ${tab===t.id?"#F59E0B":"transparent"}`,transition:"all 0.15s",display:"flex",alignItems:"center",gap:7,fontFamily:"inherit"}}>
          {t.label}{t.badge!=null&&t.badge>0&&<span style={{fontSize:9,background:tab===t.id?"rgba(245,158,11,0.18)":t.amber?"rgba(245,158,11,0.07)":"#0D1117",color:tab===t.id?"#F59E0B":t.amber?"#F59E0B70":"#374151",borderRadius:10,padding:"1px 6px",border:`1px solid ${tab===t.id?"rgba(245,158,11,0.3)":t.amber?"rgba(245,158,11,0.15)":"#1F2937"}`}}>{t.badge}</span>}
        </button>))}
      </div>

      {tab==="news"&&(fetching&&news===MOCK_NEWS?<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))",gap:14}}>{[...Array(6)].map((_,i)=><NewsCardSkeleton key={i}/>)}</div>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))",gap:14}}>{news.map((article,i)=>(<NewsCard key={i} index={i} article={article} analysis={analyses[i]} isAnalyzing={!!analyzing[i]} onAnalyze={analyzeArticle}/>))}</div>)}
      {tab==="market"&&<MarketTable assets={filteredAssets} filter={catF} setFilter={setCatF} sortBy={sortBy} onSort={col=>setSortBy(p=>({col,dir:p.col===col&&p.dir==="asc"?"desc":"asc"}))} detailSym={detailSym} onOpenDetail={openDetail} news={news} analyses={analyses} watchlist={watchlist} onToggle={toggleWatch}/>}
      {tab==="summary"&&<SummaryTab assets={ASSETS} news={news}/>}
      {tab==="intel"&&<IntelligenceTab assets={ASSETS} news={news}/>}
      {tab==="opps"&&<div>
        <OppFilters catF={oppCatF} setCatF={setOppCatF} actF={oppActF} setActF={setOppActF} riskF={oppRiskF} setRiskF={setOppRiskF} shown={filteredOpps.length} total={allOpps.length}/>
        {filteredOpps.length===0?<div style={{textAlign:"center",padding:"52px 0"}}><div style={{fontSize:28,marginBottom:12}}>📊</div><div style={{fontSize:13,marginBottom:6,color:"#4B5563"}}>{allOpps.length===0?"No opportunities yet":"No results for current filters"}</div><div style={{fontSize:11,color:"#374151"}}>{allOpps.length===0?"Analyze news articles to generate signals":"Try adjusting the filters above"}</div></div>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))",gap:14}}>{filteredOpps.map((opp,i)=><OpportunityCard key={i} opp={opp} onOpen={setSelOpp}/>)}</div>}
      </div>}

      <div style={{marginTop:36,paddingTop:16,borderTop:"1px solid #0A0A0A",fontSize:9,color:"#1A1A2E",textAlign:"center",letterSpacing:1}}>⚠ FOR EDUCATIONAL PURPOSES ONLY — NOT FINANCIAL ADVICE</div>
    </div>

    <Toast notifications={notifs} onRemove={removeNotif}/>
    <HighImpactModal article={hiModal} onClose={()=>setHiModal(null)}/>

    {/* ── UNIFIED ASSET DETAIL MODAL ── renders from any entry point */}
    <AssetDetailModal symbol={detailSym} news={news} analyses={analyses} watchlist={watchlist} onToggleWatch={toggleWatch} onAnalyze={analyzeArticle} analyzing={analyzing} onClose={closeDetail}/>

    {/* Opportunity detail */}
    <OppDetailModal opp={selOpp} news={news} onClose={()=>setSelOpp(null)} onOpenDetail={sym=>{setSelOpp(null);openDetail(sym);}}/>

    <AIChatWidget news={news} assets={ASSETS} watchlist={watchlist}/>
  </div>);
}
