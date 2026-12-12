node tools/test.mjs 'let prep=async(fn,name)=>{await test(fn);await shot(name)};
await prep(()=>{test.newGame();test.do("gil");test.pass(.47)},"meet2");
await prep(()=>{test.until();["nell","oven","sol","fin"].forEach(a=>test.go(a));test.do("bells");test.until("film");test.pass(6)},"boatsfilm");
await prep(()=>{test.until();test.do("scope");test.until("film");test.pass(7)},"sky2");
await prep(()=>{test.until();test.go("gil");test.do("north");test.until("pilot");test.pass(77);test.until();test.pass(1.3);console.log(test.read().inRoom)},"inside");
await prep(()=>{test.set(0,3.8);test.pass(.9)},"inside2");
await prep(()=>{test.set(0,.74);test.pass(.8)},"inside3");
await prep(()=>{test.act();test.pass(.4)},"roomTalk");
await prep(()=>{test.until("typing");test.pass(.4)},"type");
await prep(()=>{test.click();test.pass(10)},"dream");
await prep(()=>{test.until("talk");test.pass(.5)},"breakfast");
await prep(()=>{test.click();test.click();test.pass(.5)},"reply")'
