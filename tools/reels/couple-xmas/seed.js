// Demo account for the couple's Christmas Short: US prices, an Amazon Prime trial ending 2027-01-22.
//   node tools/reels/couple-xmas/seed.js   (local backend on :3000; writes ./tokens)
// Then, in the local database: update users set is_verified = true;
const base='http://127.0.0.1:3000/api';
(async()=>{
  const email='xmas-'+Date.now()+'@example.com';
  const reg=await (await fetch(base+'/auth/register',{method:'POST',headers:{'content-type':'application/json','accept-language':'en'},body:JSON.stringify({email,password:'Preview123',name:'Emma'})})).json();
  const h={'content-type':'application/json','accept-language':'en',authorization:'Bearer '+reg.token};
  const s=await fetch(base+'/trpc/settings.update',{method:'POST',headers:h,body:JSON.stringify({currency:'USD',currencySymbol:'$'})}); console.log('settings',s.status);
  const rows=[['Amazon Prime',14.99,'streaming','2027-01-22','2027-01-22'],['Netflix',19.99,'streaming','2027-01-27'],['Spotify Premium',12.99,'entertainment','2027-02-03']];
  for(const [name,price,category,next,trial] of rows){
    const b={name,price,billingCycle:'monthly',category,currency:'USD',nextBillingDate:next}; if(trial) b.trialEndDate=trial;
    const c=await fetch(base+'/trpc/subscriptions.create',{method:'POST',headers:h,body:JSON.stringify(b)}); console.log(name,c.status,c.ok?'':await c.text());
  }
  require('fs').writeFileSync('tokens',reg.token+' '+reg.refreshToken);
})();
