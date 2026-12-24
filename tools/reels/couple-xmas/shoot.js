// The two real screens of the couple's Christmas Short: dash.png and guide.png, 1170x2532.
//   node tools/reels/couple-xmas/shoot.js   (web build on :8091, backend on :3000, ./tokens from seed.js)
// The clock is installed, not frozen, at 21 January 2027: a frozen clock leaves the total at $0.00.
const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{
 const [token,refresh]=fs.readFileSync('tokens','utf8').trim().split(' ');
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,locale:'en-US',timezoneId:'America/New_York',colorScheme:'light'});
 await ctx.addInitScript(([t,r])=>{const s=(k,v)=>localStorage.setItem('ss_'+k,v);
  if(!localStorage.getItem('ss_seeded')){s('seeded','1');s('auth_token',t);s('refresh_token',r);}
  s('onboarding_done','true');s('app_language','en');s('theme_mode','light');
  s('review_renewal_state_v2',JSON.stringify({lastShown:Date.now(),count:3}));
  s('selected_currency',JSON.stringify({code:'USD',symbol:'$',name:'US Dollar'}));s('base_currency_code','USD');},[token,refresh]);
 await ctx.route(/subscription-trimmer-mobile-production\.up\.railway\.app/,async(route)=>{const url=route.request().url().replace(/^https:\/\/[^/]+/,'http://127.0.0.1:3000');
  try{const res=await route.fetch({url});await route.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-allow-headers':'*'}});}catch{await route.abort();}});
 await ctx.route(/posthog|sentry|frankfurter|revenuecat/,r=>r.abort());
 const p=await ctx.newPage(); await p.clock.install({time:new Date('2027-01-21T09:05:00-05:00')});
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
 await p.goto('http://localhost:8091/',{waitUntil:'load'});
 await p.getByText('Trials ending soon').waitFor({timeout:20000}).catch(()=>console.log('no trials text'));
 await p.waitForTimeout(3500); await p.screenshot({path:'dash.png'});
 await p.goto('http://localhost:8091/subscriptions',{waitUntil:'load'}); 
 const btn=p.getByLabel('Actions for Amazon Prime'); await btn.waitFor({timeout:20000}).catch(()=>console.log('no actions')); await btn.click(); await p.waitForTimeout(800);
 await p.getByText('How to cancel',{exact:true}).first().click(); await p.waitForTimeout(1500); await p.screenshot({path:'guide.png'});
 await b.close();
})();
