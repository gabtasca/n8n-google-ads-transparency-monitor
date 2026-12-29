const w=require('./Tascora.json'),a=require('node:assert/strict'),h=require('node:fs').readFileSync(__dirname+'/Ads.csv','utf8').trim().split(',');
function run(i,items=[],keys=[],limit=1000,budget=.70,live=true){
const js=w.nodes[i].parameters.jsCode.replace('allowLive = false','allowLive = '+live).replace('PASTE_SPREADSHEET_ID','abcdefghijklmnopqrstuvwx').replace('limit = 1000','limit = '+limit).replace('budgetUsd = 0.70','budgetUsd = '+budget);
return Function('$input','$','$runIndex',js)({all:()=>items.map(json=>({json})),first:()=>({json:items[0]})},()=>({first:()=>({json:{headers:h,input:{regions:['US']},keys}})}),0)}
a.throws(()=>run(2,[],[],1000,.70,false),/disabled/);
a.deepEqual(run(2)[0].json.headers,h);
a.equal(run(2)[0].json.input.maxAdsPerTarget,1000);
a.throws(()=>run(2,[],[],5000,.7),/cap/);
a.throws(()=>run(2,[],[],5001,3.46));
a.equal(run(2,[],[],5000,3.46)[0].json.input.maxAdsPerTarget,5000);
a.throws(()=>run(4,[{}]),/CSV/);
a.deepEqual(run(4,[{values:[h,['old']]}])[0].json.keys,['old']);
const ad={domain:null,country:'US',advertiserId:'AR16735076323512287233',creativeId:'CR123',advertiserName:'=1+1',searchType:'brandName',searchTarget:'Nike'};
const v=run(6,[ad,ad])[0].json.values;
a.equal(v.length,1);
a.equal(v[0].length,14);
a.equal(v[0][3],'=1+1');
a.deepEqual(run(6,[ad],[v[0][0]]),[]);
a.deepEqual(run(6,[]),[]);
a.throws(()=>run(6,[{error:true}]));
const chunks=run(6,Array.from({length:5000},(_,i)=>({...ad,creativeId:'CR'+i})));
a.equal(chunks.length,20);
a.equal(chunks.flatMap(c=>c.json.values).length,5000);
const data={id:'test',actId:'TgSdfnw0IuhnlQe7i',status:'RUNNING'};
a.equal(run(10,[{data}])[0].json.status,'RUNNING');
a.throws(()=>run(10,[{data:{...data,status:'FAILED'}}]));
a.equal(run(10,[{data:{...data,status:'SUCCEEDED',defaultDatasetId:'test'}}])[0].json.dataset,'test');
a(!w.active&&w.nodes[1].disabled&&!w.nodes.some(n=>n.credentials));
console.log('20 offline checks passed');
