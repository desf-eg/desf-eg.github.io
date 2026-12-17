// Drive the contact form in headless Chrome over CDP: fill it, break the
// network so the POST fails, and read what the client is shown.
const { spawn } = require("child_process");
const fs = require("fs");

const PORT = 9333;
const URL_PAGE = process.argv[2] || "http://127.0.0.1:8099/contact/";
const OUT = process.argv[3] || "/tmp/shots/form-error.png";
const MODE = process.argv[4] || "fail"; // fail | ok

const chrome = spawn("google-chrome", [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
  `--remote-debugging-port=${PORT}`, "--user-data-dir=/tmp/cdpprof",
  "--window-size=390,844", "--force-device-scale-factor=2", "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  let list;
  for (let i = 0; i < 40; i++) {
    try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (list.length) break; } catch (e) {}
    await sleep(250);
  }
  const target = list.find(t => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id; pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id).res(m.result); pending.delete(m.id); }
  });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: URL_PAGE });
  await sleep(2500);
  const fill = `
    (function(){
      function set(id,v){var e=document.querySelector(id); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}
      set('#f-name','سيف تجربة');
      set('#f-contact','01000000000');
      var s=document.querySelector('#f-service'); if(s){s.value='إعلان منتج';}
      set('#f-product','منتج تجريبي');
      set('#f-details','دي تجربة للتأكد إن الفورم بيشتغل.');
      var d=document.querySelector('#f-deadline'); if(d){d.value='خلال أسبوع';}
      ${MODE === "fail" ? "window.fetch=function(){return Promise.reject(new Error('offline'));};" : ""}
      document.querySelector('#briefForm').requestSubmit();
      return 'submitted';
    })()`;
  const r1 = await send("Runtime.evaluate", { expression: fill, returnByValue: true });
  console.log("submit:", JSON.stringify(r1.result && r1.result.value));
  await sleep(1800);
  const r2 = await send("Runtime.evaluate", {
    expression: "JSON.stringify({url:location.href, msg: (document.querySelector('#briefMsg')||{}).innerText||'', btn:(document.querySelector('#briefForm button[type=submit]')||{}).innerText||''})",
    returnByValue: true
  });
  console.log("after:", r2.result.value);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(OUT, Buffer.from(shot.data, "base64"));
  ws.close(); chrome.kill();
  process.exit(0);
}
main().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
