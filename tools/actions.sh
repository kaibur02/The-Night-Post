node tools/test.mjs 'let snap=async(t,key)=>{await p.evaluate(t=>test.pass(t),t);await shot(key)};
await test(()=>{test.newGame();test.do("stones");test.pass(.4);window.dispatchEvent(new KeyboardEvent("keydown",{code:"Space"}))});await snap(.8,"stone1");
await test(()=>window.dispatchEvent(new KeyboardEvent("keyup",{code:"Space"})));await snap(1.21,"stone2");await snap(.73,"stone3");await snap(1.28,"stone4");
await test(()=>{window.dispatchEvent(new KeyboardEvent("keydown",{code:"Backspace"}));test.go("gil");test.do("nell")});await snap(.53,"nell1");
await test(()=>{test.until();test.go("fin");test.do("bells")});await snap(.89,"bells1");
await test(()=>{test.click();test.until("film")});await snap(5.67,"bells2");
await test(()=>{test.until();test.go("oven");test.go("sol");test.go("scope");test.go("gil");test.do("north");test.until("toy")});await snap(.61,"join");
await test(()=>{test.click();test.until("film");test.click()});await snap(8,"wings")'
