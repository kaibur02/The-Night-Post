node tools/test.mjs '
let pass=async(t=.21)=>await p.evaluate(t=>window.test.pass(t),t);
let key=async code=>{await p.keyboard.press(code);await pass()};
let check=async(cond)=>{let a=await test(()=>window.test.read());if(!cond(a))throw Error(JSON.stringify(a))};
await p.locator("[data-id=begin]").click();await pass(11);
for(let j=0;j<3;j++)await key("Space");
await check(s=>s.mode==="walk");
await p.keyboard.down("w");await pass(9.35);await p.keyboard.up("w");await pass();
await check(s=>s.focus==="Dad");await key("e");await check(s=>s.mode==="talk");
for(let j=0;j<7;j++)await key("Space");
await check(s=>s.current.ask);await key("ArrowDown");await key("Enter");
for(let j=0;j<59;j++){let a=await test(()=>window.test.read());if(a.mode==="walk")break;await key("e")}
await check(s=>s.flags.met);await key("m");await check(s=>s.menu==="map");
await p.locator("[data-id=back]").click();await key("p");await check(s=>s.menu==="pause");
await p.locator("[data-id=options]").click();await p.locator("select[data-key=font]").selectOption("1");await p.locator("[data-id=back]").click();await p.locator("[data-id=title]").click();await p.locator("[data-id=continue]").click();await check(s=>s.mode==="walk"&&s.flags.met);
await p.mouse.move(500,300);await p.mouse.move(535,300);await p.mouse.wheel(0,100);
await p.keyboard.down("Shift");await p.keyboard.down("w");await pass(2);await p.keyboard.up("w");await p.keyboard.up("Shift");await check(s=>s.pos[2]!==43.51);
console.log("Pass: live keys, mouse, walking, pause, settings, save and resume.");
'
